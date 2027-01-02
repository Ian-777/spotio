require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const citiesRoutes = require("./routes/citiesRoutes");
const localitiesRoutes = require("./routes/localitiesRoutes");
const categoriesRoutes = require("./routes/categoriesRoutes");
const tagsRoutes = require("./routes/tagsRoutes");
const neighborhoodsRoutes = require("./routes/neighborhoodsRoutes");
const subcategoriesRoutes = require("./routes/subcategoriesRoutes");
const storesRoutes = require("./routes/storesRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const favoritesRoutes = require("./routes/favoritesRoutes");
const ratingsRoutes = require("./routes/ratingsRoutes");
const reviewsRoutes = require("./routes/reviewsRoutes");
const photosRoutes = require("./routes/photosRoutes");
const locationRoutes = require("./routes/locationRoutes");
const eventsRoutes = require("./routes/events");

const proFeedRoutes = require("./routes/proFeed");

const app = express();

app.use(cors());
app.use(express.json());

/* =========================
   ARCHIVOS ESTÁTICOS
========================= */

const GCS_BUCKET_NAME = process.env.GCS_BUCKET_NAME || "skodi-uploads-prod";

app.use("/uploads/:filename", (req, res) => {
   res.redirect(301, `https://storage.googleapis.com/${GCS_BUCKET_NAME}/${req.params.filename}`);
});

app.use(
   "/admin",
   express.static(
      path.join(__dirname, "public", "admin")
   )
);

/* =========================
   RUTAS API
========================= */

app.use("/api/cities", citiesRoutes);
app.use("/api/localities", localitiesRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/tags", tagsRoutes);
app.use("/api/neighborhoods", neighborhoodsRoutes);
app.use("/api/subcategories", subcategoriesRoutes);
app.use("/stores", storesRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/favorites", favoritesRoutes);
app.use("/api/ratings", ratingsRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/photos", photosRoutes);
app.use("/api/location", locationRoutes);
app.use("/events", eventsRoutes);
app.use("/pro-feed", proFeedRoutes);


/* =========================
   RUTA PRINCIPAL
========================= */

app.get("/", (req, res) => {
   res.send("API funcionando 🚀");
});

/* =========================
   EXPORTAR APP
========================= */

// Avisa al arrancar si el correo no está bien configurado.
require("./utils/mailer")
  .verifyMailer()
  .catch(() => {});

module.exports = app;