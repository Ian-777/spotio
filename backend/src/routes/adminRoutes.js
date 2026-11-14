const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const requireAdmin = require("../middlewares/requireAdmin");

const {
    listStores,
    verifyStore,
    listPlans,
    assignPlan,
    getMetrics,
} = require("../controllers/adminController");

router.use(authMiddleware, requireAdmin);

router.get("/metrics", getMetrics);
router.get("/stores", listStores);
router.put("/stores/:store_id/verify", verifyStore);

// Nuevas rutas para planes y activación con cobro
router.get("/plans", listPlans);
router.post("/stores/:store_id/activate-plan", assignPlan);

module.exports = router;