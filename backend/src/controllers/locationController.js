const axios = require("axios");

const searchAddress = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res
        .status(400)
        .json({
          message: "La dirección es requerida.",
        });
    }

    const response = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q,
          format: "jsonv2",
          addressdetails: 1,
          limit: 1,
        },
        headers: {
          "User-Agent":
            `SKODI/1.0 (${process.env.GEOCODER_CONTACT || "sin-contacto"})`,
        },
      }
    );

    if (!response.data.length) {
      return res.json(null);
    }

    const place = response.data[0];

    res.json({
      latitude: Number(place.lat),
      longitude: Number(place.lon),
      displayName: place.display_name,
      address: place.address,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Error al buscar la dirección.",
    });
  }
};


const reverseGeocode = async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res
        .status(400)
        .json({
          message:
            "La latitud y longitud son requeridas.",
        });
    }

    const response = await axios.get(
      "https://nominatim.openstreetmap.org/reverse",
      {
        params: {
          lat,
          lon,
          format: "jsonv2",
          addressdetails: 1,
          zoom: 18,
        },
        headers: {
          "User-Agent":
            `SKODI/1.0 (${process.env.GEOCODER_CONTACT || "sin-contacto"})`,
        },
      }
    );

    if (!response.data) {
      return res.json(null);
    }

    const place = response.data;

    const road =
      place.address?.road ||
      place.address?.pedestrian ||
      place.address?.street ||
      "";

    const houseNumber =
      place.address?.house_number ||
      "";

    let shortAddress = road;

    if (road && houseNumber) {
      shortAddress = `${road} # ${houseNumber}`;
    }

    res.json({
      latitude: Number(place.lat),
      longitude: Number(place.lon),
      displayName: place.display_name,
      address: place.address,
      shortAddress,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Error al obtener la dirección.",
    });
  }
};


module.exports = {
  searchAddress,
  reverseGeocode,
};