const ErrorHandler = require("./errorHandler");

// The form in which a browser's FileReader gives a picture. No SVG, because it can hold scripts.
const PICTURE_DATA =
  /^data:image\/(?:png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/]+={0,2}$/;

// Call this before you upload a picture, and before you delete the one it replaces.
module.exports = (value) => {
  if (typeof value !== "string" || !PICTURE_DATA.test(value)) {
    throw new ErrorHandler("Choose a PNG, JPEG, WebP, GIF or AVIF picture.", 400);
  }
};
