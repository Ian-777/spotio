const pool = require("../config/db");

// Borra los códigos anteriores del usuario y crea uno nuevo.
const createReset = async (user_id, code_hash, minutes) => {

  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    await client.query(
      `DELETE FROM password_resets WHERE user_id = $1;`,
      [user_id]
    );

    await client.query(
      `
        INSERT INTO password_resets (user_id, code_hash, expires_at)
        VALUES ($1, $2, NOW() + ($3 || ' minutes')::interval);
      `,
      [user_id, code_hash, String(minutes)]
    );

    await client.query("COMMIT");

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }

};

const getActiveReset = async (user_id) => {

  const result = await pool.query(
    `
      SELECT reset_id, code_hash, attempts
      FROM password_resets
      WHERE user_id = $1
        AND expires_at > NOW()
      ORDER BY reset_id DESC
      LIMIT 1;
    `,
    [user_id]
  );

  return result.rows[0] || null;

};

const incrementAttempts = async (reset_id) => {

  await pool.query(
    `UPDATE password_resets SET attempts = attempts + 1 WHERE reset_id = $1;`,
    [reset_id]
  );

};

// Cambia la contraseña y elimina todos los códigos del usuario.
const applyReset = async (user_id, password_hash) => {

  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    await client.query(
            `UPDATE users
       SET password = $1,
           token_version = token_version + 1
       WHERE user_id = $2;`,
      [password_hash, user_id]
    );

    await client.query(
      `DELETE FROM password_resets WHERE user_id = $1;`,
      [user_id]
    );

    await client.query("COMMIT");

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }

};

module.exports = {
  createReset,
  getActiveReset,
  incrementAttempts,
  applyReset,
};