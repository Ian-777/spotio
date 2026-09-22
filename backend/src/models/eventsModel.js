const pool = require("../config/db");

const createEvent = async (data) => {

  const result = await pool.query(
    `
      INSERT INTO events (
        name,
        description,
        image_url,
        start_date,
        start_time,
        end_date,
        end_time,
        address,
        city_id,
        locality_id,
        neighborhood_id,
        latitude,
        longitude,
        store_id,
        event_type_id,
        created_by,
        status
      )

      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13, $14, $15, $16, $17
      )

      RETURNING *;
    `,
    [
      data.name,
      data.description || null,
      data.image_url || null,
      data.start_date,
      data.start_time || null,
      data.end_date || null,
      data.end_time || null,
      data.address || null,
      data.city_id || null,
      data.locality_id || null,
      data.neighborhood_id || null,
      data.latitude || null,
      data.longitude || null,
      data.store_id || null,
      data.event_type_id,
      data.created_by,
      data.status,
    ]
  );

  return result.rows[0];

};

module.exports = {
  createEvent,
};