const express = require("express");
const router = express.Router();

const {
  searchStores,
  getStoreById,
  createStore
} = require("../controllers/storesController");

router.get(
  "/search",
  searchStores
);

router.post(
  "/",
  createStore
);

router.get(
  "/:store_id",
  getStoreById
);


module.exports = router;