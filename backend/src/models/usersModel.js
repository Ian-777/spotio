const pool = require("../config/db");

const createUser = async (name, email, password) => {
  const query = `
    INSERT INTO users (name, email, password)
    VALUES ($1, $2, $3)
    RETURNING user_id, name, email
  `;

  const values = [name, email, password];

  const result = await pool.query(query, values);

  return result.rows[0];
};

const findUserByEmail = async (email) => {
  const query = `
    SELECT * FROM users
    WHERE LOWER(email) = LOWER($1)
    ORDER BY user_id
    LIMIT 1
  `;

  const result = await pool.query(query, [email]);

  return result.rows[0];
};

const findUserById = async (user_id) => {
  const query = `
    SELECT * FROM users
    WHERE user_id = $1
  `;

  const result = await pool.query(query, [user_id]);

  return result.rows[0];
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
};