const multer = require("multer");
const path = require("path");
const { Storage } = require("@google-cloud/storage");

const storageClient = process.env.GCP_CREDENTIALS_JSON
  ? new Storage({ credentials: JSON.parse(process.env.GCP_CREDENTIALS_JSON) })
  : new Storage({ keyFilename: path.join(__dirname, "../../gcp-key.json") });

const bucketName = process.env.GCS_BUCKET_NAME || "skodi-uploads-prod";
const bucket = storageClient.bucket(bucketName);

const gcsStorageEngine = {
  _handleFile(req, file, cb) {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);

    const blob = bucket.file(uniqueName);
    const blobStream = blob.createWriteStream({
      resumable: false,
      metadata: {
        contentType: file.mimetype,
      },
    });

    blobStream.on("error", (err) => cb(err));

    blobStream.on("finish", () => {
      cb(null, {
        filename: uniqueName,
        path: `https://storage.googleapis.com/${bucketName}/${uniqueName}`,
      });
    });

    file.stream.pipe(blobStream);
  },

  _removeFile(req, file, cb) {
    if (!file.filename) return cb(null);
    bucket
      .file(file.filename)
      .delete()
      .then(() => cb(null))
      .catch(() => cb(null));
  },
};

const upload = multer({
  storage: gcsStorageEngine,
});

module.exports = upload;