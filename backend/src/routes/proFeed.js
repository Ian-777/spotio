const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const requireAdmin = require("../middlewares/requireAdmin");

const {
  getProFeed,
  createReservationHandler,
  redeemReservationHandler,
  updateDiscountHandler,
  getAdminReservationStats,
} = require("../controllers/proFeedController");

// Público: feed de tiendas Pro
router.get("/", getProFeed);

// Autenticado: cliente genera su reserva/QR
router.post("/reservations", authMiddleware, createReservationHandler);

// Autenticado (dueño/staff de la tienda): validar QR/PIN
router.post("/reservations/redeem", authMiddleware, redeemReservationHandler);

// Autenticado (dueño/staff de la tienda): configurar descuento %
router.put("/stores/:store_id/discount", authMiddleware, updateDiscountHandler);

// Admin: estadísticas de clics vs redimidos por tienda
router.get("/admin/stats", authMiddleware, requireAdmin, getAdminReservationStats);

module.exports = router;