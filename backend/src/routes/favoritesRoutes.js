const express = require("express");

const router = express.Router();

const {
  addFavorite,
  getFavorites,
  removeFavorite,
} = require("../controllers/favoritesController");

const authMiddleware = require("../middlewares/authMiddleware");

router.post("/", authMiddleware, addFavorite);

router.get("/", authMiddleware, getFavorites);

router.delete(
  "/:store_id",
  authMiddleware,
  removeFavorite
);

module.exports = router;