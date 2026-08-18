const subcategoriesModel = require("../models/subcategoriesModel");

const getSubcategories = async (req, res) => {
  try {
    const { category_id } = req.params;

    const subcategories =
      await subcategoriesModel.getSubcategoriesByCategory(
        category_id
      );

    res.json(subcategories);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Error al obtener subcategorías",
    });
  }
};

module.exports = {
  getSubcategories,
};