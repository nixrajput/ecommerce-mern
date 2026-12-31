const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const cloudinary = require("cloudinary");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server-core");

// Stub Stripe before the controllers load it. retrieve() waits until two calls arrive,
// so both order requests pass the exists() check before either one inserts.
const stripePath = require.resolve("../utils/stripe");
let waiting = [];
const intents = {};
require.cache[stripePath] = {
  id: stripePath,
  filename: stripePath,
  loaded: true,
  exports: () => ({
    paymentIntents: {
      retrieve: (id) =>
        new Promise((resolve) => {
          waiting.push(() => resolve(intents[id]));
          if (waiting.length === 2) {
            waiting.forEach((release) => release());
            waiting = [];
          }
        }),
    },
  }),
};

const connectDatabase = require("../helpers/connectDB");
const { runApp, closeApp } = require("../app");
const initModules = require("../initModules");
const User = require("../modules/user/models/userModel");
const Product = require("../modules/product/models/productModel");
const Order = require("../modules/order/models/orderModel");

let mongo;
let server;
let base;

const call = async (method, url, body, token) => {
  const res = await fetch(base + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.DB_URI = mongo.getUri();
  process.env.DB_NAME = "zz-dummy-test";
  process.env.JWT_SECRET = "zz-dummy-test-secret";
  await connectDatabase();
  await Order.init();

  const app = runApp();
  initModules(app);
  closeApp(app);
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(async () => {
  server.close();
  await mongoose.disconnect();
  await mongo.stop();
});

test("login issues a fresh token and stores none", async () => {
  await User.create({ name: "zz-dummy-alice", email: "zz-dummy-alice@example.test", password: "alice-pass-1" });
  const login = () => call("POST", "/login", { email: "zz-dummy-alice@example.test", password: "alice-pass-1" });

  const first = await login();
  assert.equal(first.status, 200);
  assert.equal(first.body.result.token, undefined);
  assert.equal(typeof first.body.expiresAt, "number");

  const raw = await User.collection.findOne({ email: "zz-dummy-alice@example.test" });
  assert.equal(raw.token, undefined);
  assert.equal(raw.expiresAt, undefined);

  const me = await call("GET", "/user/me", null, first.body.token);
  assert.equal(me.status, 200);
  assert.equal(me.body.result.email, "zz-dummy-alice@example.test");
});

test("user JSON hides tokens that older versions stored", async () => {
  await User.collection.insertOne({
    name: "zz-dummy-legacy",
    email: "zz-dummy-legacy@example.test",
    password: "x",
    role: "user",
    token: "legacy.jwt.value",
    expiresAt: "9999999999",
  });
  const legacy = await User.findOne({ email: "zz-dummy-legacy@example.test" });
  const json = JSON.parse(JSON.stringify(legacy));

  assert.equal(json.token, undefined);
  assert.equal(json.expiresAt, undefined);
  assert.equal(json.password, undefined);
});

test("two concurrent orders with one payment create one order", async () => {
  const user = await User.create({ name: "zz-dummy-bob", email: "zz-dummy-bob@example.test", password: "bob-pass-12" });
  const token = user.generateToken();
  const product = await Product.create({
    name: "zz-dummy-phone",
    price: 500,
    category: "Mobile Phone",
    stock: 10,
    user: user._id,
    images: [{ public_id: "p", url: "https://example.test/p.png" }],
  });
  intents.pi_race = {
    id: "pi_race",
    status: "succeeded",
    currency: "inr",
    amount: 59000,
    metadata: { user: user._id.toString() },
  };

  const body = {
    shippingInfo: { address: "a", city: "c", state: "s", country: "IN", pinCode: 1, phoneNo: 1 },
    orderItems: [{ product: product._id.toString(), quantity: 1 }],
    paymentInfo: { id: "pi_race" },
  };
  const results = await Promise.all([
    call("POST", "/order/new", body, token),
    call("POST", "/order/new", body, token),
  ]);

  assert.deepEqual(results.map((r) => r.status).sort(), [200, 400]);
  assert.equal(results.find((r) => r.status === 400).body.message, "This payment is already used.");
  assert.equal(await Order.countDocuments({ "paymentInfo.id": "pi_race" }), 1);
});

// A real 1x1 PNG, in the form that a browser's FileReader gives.
const PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const NOT_PICTURES = [
  "picture.png",
  "https://example.test/picture.png",
  "data:image/svg+xml;base64,PHN2Zy8+",
  "data:application/pdf;base64,JVBERi0=",
  "data:image/png,plain",
  "data:image/png;base64,",
  PNG.replace("data:", "DATA:"),
  PNG.replace("image/png", "image/PNG"),
  `${PNG}\n`,
  `${PNG}\npicture.png`,
  `picture.png\n${PNG}`,
  { path: "picture.png" },
  [PNG],
];
const PICTURE_MESSAGE = "Choose a PNG, JPEG, WebP, GIF or AVIF picture.";

// Replaces Cloudinary, so no test sends or deletes a picture.
const fakeCloudinary = (t) => ({
  upload: t.mock.method(cloudinary.v2.uploader, "upload", async () => ({
    public_id: "new",
    secure_url: "https://example.test/new.png",
  })),
  destroy: t.mock.method(cloudinary.v2.uploader, "destroy", async () => ({})),
});

test("the profile accepts only picture data as an avatar", async (t) => {
  const { upload, destroy } = fakeCloudinary(t);
  const user = await User.create({
    name: "zz-dummy-carol",
    email: "zz-dummy-carol@example.test",
    password: "carol-pass-1",
    avatar: { public_id: "old", url: "https://example.test/old.png" },
  });
  const token = user.generateToken();
  const savedAvatar = async () => (await User.findById(user._id)).avatar.public_id;

  for (const avatar of NOT_PICTURES) {
    const res = await call("PUT", "/user/me/update", { avatar }, token);
    assert.equal(res.status, 400, JSON.stringify(avatar));
    assert.deepEqual(res.body, { success: false, message: PICTURE_MESSAGE });
  }
  assert.equal(upload.mock.callCount(), 0);
  assert.equal(destroy.mock.callCount(), 0);
  assert.equal(await savedAvatar(), "old");

  // The website sends the picture as a form field.
  const form = new FormData();
  form.set("avatar", PNG);
  const res = await fetch(`${base}/user/me/update`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  assert.equal(res.status, 200);
  assert.equal(upload.mock.calls[0].arguments[0], PNG);
  assert.equal(destroy.mock.calls[0].arguments[0], "old");
  assert.equal(await savedAvatar(), "new");
});

test("products accept only picture data as images", async (t) => {
  const { upload, destroy } = fakeCloudinary(t);
  const admin = await User.create({
    name: "zz-dummy-dave",
    email: "zz-dummy-dave@example.test",
    password: "dave-pass-12",
    role: "admin",
  });
  const token = admin.generateToken();
  const fields = { name: "zz-dummy-camera", price: 100, category: "Camera", stock: 1 };
  const product = await Product.create({
    ...fields,
    user: admin._id,
    images: [{ public_id: "old", url: "https://example.test/old.png" }],
  });
  const create = (images) => call("POST", "/admin/product/create", { ...fields, images }, token);
  const update = (images) => call("PUT", `/admin/product/${product._id}`, { images }, token);

  for (const send of [create, update]) {
    for (const value of NOT_PICTURES) {
      // A list of pictures is allowed here, so each value is also sent after a real picture.
      const lists = Array.isArray(value) ? [[value]] : [value, [PNG, value]];
      for (const images of lists) {
        const res = await send(images);
        assert.equal(res.status, 400, JSON.stringify(images));
        if (typeof value === "string") assert.equal(res.body.message, PICTURE_MESSAGE);
      }
    }
  }
  assert.equal(upload.mock.callCount(), 0);
  assert.equal(destroy.mock.callCount(), 0);
  assert.equal(await Product.countDocuments({ name: fields.name }), 1);
  assert.equal((await Product.findById(product._id)).images[0].public_id, "old");

  assert.equal((await create(PNG)).status, 201);
  assert.equal(destroy.mock.callCount(), 0);
  assert.equal((await update([PNG, PNG])).status, 200);
  assert.deepEqual(upload.mock.calls.map((made) => made.arguments[0]), [PNG, PNG, PNG]);
  assert.equal(destroy.mock.calls[0].arguments[0], "old");
});
