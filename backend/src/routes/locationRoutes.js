const express = require("express");

const router = express.Router();

const {
  searchAddress,
  reverseGeocode,
} = require("../controllers/locationController");

router.get("/search", searchAddress);

router.get("/reverse", reverseGeocode);

module.exports = router;