const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");
const {
    loginLimiter,
    registerLimiter,
} = require("../middlewares/rateLimiters");
router.post("/register", registerLimiter, authController.register);
router.post("/login", loginLimiter, authController.login);
router.get("/me", authMiddleware, authController.me);
module.exports = router;