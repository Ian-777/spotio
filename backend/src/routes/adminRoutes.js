const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const requireAdmin = require("../middlewares/requireAdmin");

const {
    listStores,
    verifyStore,
} = require("../controllers/adminController");

router.use(authMiddleware, requireAdmin);

router.get("/stores", listStores);

router.put("/stores/:store_id/verify", verifyStore);

module.exports = router;