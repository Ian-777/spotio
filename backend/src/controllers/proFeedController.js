const crypto = require("crypto");
const proFeedModel = require("../models/proFeedModel");
const storesModel = require("../models/storesModel");

const generatePinCode = () => {
  const num = crypto.randomInt(1000, 9999);
  const letters = crypto.randomBytes(1).toString("hex").toUpperCase();
  return `SK-${letters}${num}`;
};

const getProFeed = async (req, res) => {
  try {
    const stores = await proFeedModel.getProFeedStores();
    res.json(stores);
  } catch (error) {
    console.error("❌ ERROR getProFeed:", error);
    res.status(500).json({ message: "Error cargando el feed Pro." });
  }
};

const createReservationHandler = async (req, res) => {
  try {
    const { store_id } = req.body;

    if (!store_id) {
      return res.status(400).json({ message: "store_id es obligatorio." });
    }

    const store = await storesModel.getStoreById(Number(store_id));

    if (!store) {
      return res.status(404).json({ message: "Establecimiento no encontrado." });
    }

    if (!store.is_pro) {
      return res.status(400).json({
        message: "Este establecimiento no tiene activo el plan Pro.",
      });
    }

    const pin_code = generatePinCode();

    const reservation = await proFeedModel.createReservation({
      store_id: Number(store_id),
      user_id: req.user.user_id,
      pin_code,
      discount_percent: Number(store.discount_percent || 0),
      discount_label: store.discount_label || null,
    });

    res.status(201).json({
      message: "Reserva generada correctamente.",
      reservation: {
        ...reservation,
        store_name: store.name,
      },
    });
  } catch (error) {
    console.error("❌ ERROR createReservationHandler:", error);
    res.status(500).json({ message: "Error generando la reserva." });
  }
};

const redeemReservationHandler = async (req, res) => {
  try {
    const { pin_code } = req.body;

    if (!pin_code || !pin_code.trim()) {
      return res.status(400).json({ message: "El código PIN es obligatorio." });
    }

    const reservation = await proFeedModel.getReservationByPin(pin_code.trim());

    if (!reservation) {
      return res.status(404).json({ message: "Código no encontrado." });
    }

    const role = await storesModel.getUserRoleInStore(
      reservation.store_id,
      req.user.user_id
    );

    if (!role) {
      return res.status(403).json({
        message: "No tienes permiso para validar reservas en este establecimiento.",
      });
    }

    if (reservation.status === "redeemed") {
      return res.status(400).json({
        message: "Este código ya fue redimido anteriormente.",
      });
    }

    if (new Date(reservation.expires_at) < new Date()) {
      return res.status(400).json({
        message: "Este código ya expiró.",
      });
    }

    const redeemed = await proFeedModel.redeemReservation(
      reservation.reservation_id,
      req.user.user_id
    );

    res.json({
      message: `Descuento del ${reservation.discount_percent}% validado para ${reservation.user_name}.`,
      reservation: redeemed,
    });
  } catch (error) {
    console.error("❌ ERROR redeemReservationHandler:", error);
    res.status(500).json({ message: "Error validando el código." });
  }
};

const updateDiscountHandler = async (req, res) => {
  try {
    const { store_id } = req.params;
    const { discount_percent, discount_label } = req.body;

    const parsedDiscount = Number(discount_percent);
    if (
      Number.isNaN(parsedDiscount) ||
      parsedDiscount < 0 ||
      parsedDiscount > 100
    ) {
      return res.status(400).json({
        message: "El descuento debe ser un número entre 0 y 100.",
      });
    }

    const role = await storesModel.getUserRoleInStore(
      Number(store_id),
      req.user.user_id
    );

    if (!role) {
      return res.status(403).json({
        message: "No tienes permiso para editar este establecimiento.",
      });
    }

    const updated = await proFeedModel.updateStoreDiscount(
      Number(store_id),
      parsedDiscount,
      discount_label
    );

    res.json({
      message: "Descuento actualizado correctamente.",
      store: updated,
    });
  } catch (error) {
    console.error("❌ ERROR updateDiscountHandler:", error);
    res.status(500).json({ message: "Error actualizando el descuento." });
  }
};

const getAdminReservationStats = async (req, res) => {
  try {
    const stats = await proFeedModel.getReservationStats();
    res.json(stats);
  } catch (error) {
    console.error("❌ ERROR getAdminReservationStats:", error);
    res.status(500).json({ message: "Error obteniendo estadísticas." });
  }
};

module.exports = {
  getProFeed,
  createReservationHandler,
  redeemReservationHandler,
  updateDiscountHandler,
  getAdminReservationStats,
};