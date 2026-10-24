const multer = require("multer");
const path = require("path");

const ALLOWED_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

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
        "Formato no permitido. Sube un video MP4 o MOV."
      )
    );
  }

  cb(null, true);

};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
});

// Middleware listo para usar en la ruta. Convierte los errores
// de multer en respuestas JSON claras (400) en vez de un 500.
const receiveStoreVideo = (req, res, next) => {

  upload.single("video")(req, res, (error) => {

    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {

      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          message: "El video supera el máximo de 50 MB.",
        });
      }

      return res.status(400).json({
        message: "No se pudo procesar el video.",
      });

    }

    return res.status(400).json({
      message:
        error.message || "No se pudo procesar el video.",
    });

  });

};

module.exports = receiveStoreVideo;