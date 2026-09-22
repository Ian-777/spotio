const express = require("express");
const router = express.Router();

const upload = require("../config/multer");

const {
  createStore,
  searchStores,
  getStoreById,
  getMyStores,
  updateStore,
  updateStoreHours,
} = require("../controllers/storesController");

const authMiddleware = require("../middlewares/authMiddleware");
const requireStoreRole = require("../middlewares/storeAccessMiddleware");


router.post(
  "/",
  authMiddleware,
  upload.fields([
    {
      name: "coverImage",
      maxCount: 1,
    },
    {
      name: "gallery",
      maxCount: 10,
    },
  ]),
  createStore
);


router.get(
  "/search",
  searchStores
);


router.get(
  "/mine",
  authMiddleware,
  getMyStores
);


router.get(
  "/:store_id",
  getStoreById
);


router.put(
  "/:store_id",
  authMiddleware,
  requireStoreRole(["owner"]),
  updateStore
);


router.put(
  "/:store_id/hours",
  authMiddleware,
  requireStoreRole(["owner"]),
  updateStoreHours
);


module.exports = router;