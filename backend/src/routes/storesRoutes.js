const express = require("express");
const router = express.Router();

const upload = require("../config/multer");

const {
  createStore,
  searchStores,
  getStoreById,
} = require("../controllers/storesController");

const authMiddleware = require("../middlewares/authMiddleware");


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
  "/:store_id",
  getStoreById
);


module.exports = router;