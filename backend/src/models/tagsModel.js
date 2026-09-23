const pool = require("../config/db");

const getAllTags = async () => {
  const query = `
    SELECT tag_id, name, icon
    FROM tags
    WHERE is_active = true
    ORDER BY sort_order
  `;

  const result = await pool.query(query);

  return result.rows;
};

module.exports = {
  getAllTags,
};