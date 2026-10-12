const pool = require("../config/db");

const searchStoresForAdmin = async (q) => {

    const result = await pool.query(
        `
      SELECT
        s.store_id,
        s.name,
        s.address,
        c.name AS city_name,
        l.name AS locality_name,
        COALESCE(sp.is_verified, false) AS is_verified,

        (
          SELECT u.name
          FROM store_users su
          JOIN users u ON u.user_id = su.user_id
          WHERE su.store_id = s.store_id
            AND su.role = 'owner'
          LIMIT 1
        ) AS owner_name

      FROM stores s

      JOIN cities c
        ON s.city_id = c.city_id

      JOIN localities l
        ON s.locality_id = l.locality_id

      LEFT JOIN store_profiles sp
        ON sp.store_id = s.store_id

      WHERE ($1::text IS NULL OR s.name ILIKE $1)

      ORDER BY s.name
      LIMIT 100;
    `,
        [q ? `%${q}%` : null]
    );

    return result.rows;

};


const setStoreVerified = async (store_id, is_verified) => {

    const result = await pool.query(
        `
      UPDATE store_profiles
      SET is_verified = $1
      WHERE store_id = $2
      RETURNING store_id, is_verified;
    `,
        [is_verified, store_id]
    );

    return result.rows[0] || null;

};

module.exports = {
    searchStoresForAdmin,
    setStoreVerified,
};