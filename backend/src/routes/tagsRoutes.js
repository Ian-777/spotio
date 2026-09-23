const express = require("express");
const router = express.Router();
const tagsController = require("../controllers/tagsController");

// GET /tags
router.get("/", tagsController.getTags);

module.exports = router;