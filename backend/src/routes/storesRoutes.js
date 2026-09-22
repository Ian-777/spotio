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
  uploadStoreCoverImage,
  uploadStoreGalleryImages,
  deleteStorePhoto,
  updateStoreSocialLinks,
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


router.post(
  "/:store_id/photos/cover",
  authMiddleware,
  requireStoreRole(["owner"]),
  upload.single("coverImage"),
  uploadStoreCoverImage
);


router.post(
  "/:store_id/photos/gallery",
  authMiddleware,
  requireStoreRole(["owner"]),
  upload.array("gallery", 6),
  uploadStoreGalleryImages
);


router.delete(
  "/:store_id/photos/:image_id",
  authMiddleware,
  requireStoreRole(["owner"]),
  deleteStorePhoto
);


router.put(
  "/:store_id/social-links",
  authMiddleware,
  requireStoreRole(["owner"]),
  updateStoreSocialLinks
);


module.exports = router;