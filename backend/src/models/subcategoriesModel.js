const pool = require("../config/db");

// Obtener subcategorías por categoría
const getSubcategoriesByCategory = async (
  category_id
) => {
  const result = await pool.query(
    `SELECT *
     FROM subcategories
     WHERE category_id = $1
     ORDER BY sort_order`,
    [category_id]
  );

  return result.rows;
};

module.exports = {
  getSubcategoriesByCategory,
};