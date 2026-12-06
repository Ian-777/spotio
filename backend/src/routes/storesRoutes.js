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
  listStoreAdmins,
  addStoreAdmin,
  updateStoreAdminRole,
  removeStoreAdmin,
  listStoreEvents,
  getStoreTags,
  updateStoreTags,
  getStoreCategories,
  updateStoreCategories,
  uploadStoreVideo,
  removeStoreVideo,
  registerWhatsappClick,
  listStorePayments,
} = require("../controllers/storesController");

const receiveStoreVideo = require("../config/storeVideoUpload");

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


router.get(
  "/:store_id/admins",
  authMiddleware,
  requireStoreRole(["owner", "manager", "editor"]),
  listStoreAdmins
);


router.post(
  "/:store_id/admins",
  authMiddleware,
  requireStoreRole(["owner"]),
  addStoreAdmin
);


router.put(
  "/:store_id/admins/:user_id",
  authMiddleware,
  requireStoreRole(["owner"]),
  updateStoreAdminRole
);


router.delete(
  "/:store_id/admins/:user_id",
  authMiddleware,
  requireStoreRole(["owner"]),
  removeStoreAdmin
);


router.get(
  "/:store_id/events",
  authMiddleware,
  requireStoreRole(["owner", "manager", "editor"]),
  listStoreEvents
);


router.get(
  "/:store_id/tags",
  authMiddleware,
  requireStoreRole(["owner", "manager", "editor"]),
  getStoreTags
);


router.put(
  "/:store_id/tags",
  authMiddleware,
  requireStoreRole(["owner"]),
  updateStoreTags
);


router.get(
  "/:store_id/categories",
  authMiddleware,
  requireStoreRole(["owner", "manager", "editor"]),
  getStoreCategories
);


router.put(
  "/:store_id/categories",
  authMiddleware,
  requireStoreRole(["owner"]),
  updateStoreCategories
);


router.post(
  "/:store_id/video",
  authMiddleware,
  requireStoreRole(["owner"]),
  receiveStoreVideo,
  uploadStoreVideo
);


router.delete(
  "/:store_id/video",
  authMiddleware,
  requireStoreRole(["owner"]),
  removeStoreVideo
);

router.post(
  "/:store_id/whatsapp-click",
  registerWhatsappClick
);

router.get(
  "/:store_id/payments",
  authMiddleware,
  requireStoreRole(["owner", "manager"]),
  listStorePayments
);


module.exports = router;