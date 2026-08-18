const express = require("express");

const router = express.Router();

const subcategoriesController =
  require("../controllers/subcategoriesController");

// GET /subcategories/:category_id
router.get(
  "/:category_id",
  subcategoriesController.getSubcategories
);

module.exports = router;