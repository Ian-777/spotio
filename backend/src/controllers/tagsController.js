const tagsModel = require("../models/tagsModel");

const getTags = async (req, res) => {
  try {
    const tags = await tagsModel.getAllTags();
    res.json(tags);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener tags" });
  }
};

module.exports = {
  getTags,
};