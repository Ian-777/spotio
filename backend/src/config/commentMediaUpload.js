const multer = require("multer");
const path = require("path");

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/quicktime",
];

const MAX_FILE_SIZE = 30 * 1024 * 1024; // 30 MB

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "src/uploads");
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9);

    cb(
      null,
      uniqueName +
        path.extname(file.originalname)
    );
  },
});

const fileFilter = (req, file, cb) => {

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {

    return cb(
      new Error(
        "Tipo de archivo no permitido. Solo se aceptan imágenes y videos cortos."
      )
    );

  }

  cb(null, true);

};

const commentMediaUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

module.exports = commentMediaUpload;