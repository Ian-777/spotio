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

const getEventById = async (event_id) => {

  const result = await pool.query(
    `
      SELECT *
      FROM events
      WHERE event_id = $1;
    `,
    [event_id]
  );

  return result.rows[0] || null;

};


const updateEvent = async (event_id, data) => {

  const result = await pool.query(
    `
      UPDATE events
      SET
        name = $1,
        description = $2,
        image_url = $3,
        start_date = $4,
        start_time = $5,
        end_date = $6,
        end_time = $7,
        address = $8,
        city_id = $9,
        locality_id = $10,
        neighborhood_id = $11,
        latitude = $12,
        longitude = $13,
        event_type_id = $14,
        updated_at = NOW()
      WHERE event_id = $15
      RETURNING *;
    `,
    [
      data.name,
      data.description || null,
      data.image_url,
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
      data.event_type_id,
      event_id,
    ]
  );

  return result.rows[0];

};


const deleteEventById = async (event_id) => {

  const result = await pool.query(
    `
      DELETE FROM events
      WHERE event_id = $1
      RETURNING image_url;
    `,
    [event_id]
  );

  return result.rows[0]
    ? result.rows[0].image_url
    : null;

};

module.exports = {
  createEvent,
  getEventById,
  updateEvent,
  deleteEventById,
};