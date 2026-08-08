const express = require("express");

const router = express.Router();

const {
  searchAddress,
} = require("../controllers/locationController");

router.get("/search", searchAddress);

//router.get("/reverse", reverseGeocode);

module.exports = router;