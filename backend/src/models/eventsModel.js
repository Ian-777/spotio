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
        status,
        was_approved,
        recurrence_days
      )

      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19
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
      data.status === "approved",
      Array.isArray(data.recurrence_days) ? data.recurrence_days : [],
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


const getPendingEvents = async () => {

  const result = await pool.query(`
    SELECT
      e.event_id,
      e.name,
      e.description,
      e.image_url,

      e.start_date,
      e.start_time,
      e.end_date,
      e.end_time,

      e.address,

      e.city_id,
      c.name AS city_name,

      e.locality_id,
      l.name AS locality_name,

      e.neighborhood_id,
      n.name AS neighborhood_name,

      e.latitude,
      e.longitude,

      e.store_id,
      s.name AS store_name,

      e.event_type_id,
      et.name AS event_type_name,
      et.icon AS event_type_icon,

      e.created_by,
      u.name AS created_by_name,

      e.status,

      e.created_at,
      e.updated_at

    FROM events e

    LEFT JOIN cities c
      ON e.city_id = c.city_id

    LEFT JOIN localities l
      ON e.locality_id = l.locality_id

    LEFT JOIN neighborhoods n
      ON e.neighborhood_id = n.neighborhood_id

    LEFT JOIN stores s
      ON e.store_id = s.store_id

    INNER JOIN event_types et
      ON e.event_type_id = et.event_type_id

    LEFT JOIN users u
      ON e.created_by = u.user_id

    WHERE e.status = 'pending'

    ORDER BY
      e.created_at ASC
  `);

  return result.rows;

};


const updateEventStatus = async (event_id, status) => {

  const result = await pool.query(
    `
      UPDATE events
      SET
        status = $1,
        was_approved = $3,
        updated_at = NOW()
      WHERE event_id = $2
      RETURNING *;
    `,
    [status, event_id, status === "approved"]
  );

  return result.rows[0] || null;

};


const republishEvent = async (event_id, data) => {

  const result = await pool.query(
    `
      UPDATE events
      SET
        start_date = $1,
        start_time = $2,
        end_date = $3,
        end_time = $4,
        status = CASE
          WHEN was_approved THEN 'approved'
          ELSE 'pending'
        END,
        updated_at = NOW()
      WHERE event_id = $5
        AND status = 'archived'
      RETURNING *;
    `,
    [
      data.start_date,
      data.start_time || null,
      data.end_date || null,
      data.end_time || null,
      event_id,
    ]
  );

  return result.rows[0] || null;

};

const getEventsByStore = async (store_id) => {

  const result = await pool.query(`
    SELECT
      e.event_id,
      e.name,
      e.description,
      e.image_url,

      e.start_date,
      e.start_time,
      e.end_date,
      e.end_time,
      e.recurrence_days,

      e.address,

      e.city_id,
      c.name AS city_name,

      e.locality_id,
      l.name AS locality_name,

      e.neighborhood_id,
      n.name AS neighborhood_name,

      e.latitude,
      e.longitude,

      e.store_id,
      s.name AS store_name,

      e.event_type_id,
      et.name AS event_type_name,
      et.icon AS event_type_icon,

      e.created_by,
      e.status,

      e.created_at,
      e.updated_at

    FROM events e

    LEFT JOIN cities c
      ON e.city_id = c.city_id

    LEFT JOIN localities l
      ON e.locality_id = l.locality_id

    LEFT JOIN neighborhoods n
      ON e.neighborhood_id = n.neighborhood_id

    LEFT JOIN stores s
      ON e.store_id = s.store_id

    INNER JOIN event_types et
      ON e.event_type_id = et.event_type_id

    WHERE e.store_id = $1

    ORDER BY
      e.start_date DESC,
      e.start_time DESC,
      e.event_id DESC
  `,
    [store_id]);

  return result.rows;

};

const getEventDetails = async (event_id) => {

  const result = await pool.query(`
    SELECT
      e.event_id,
      e.name,
      e.description,
      e.image_url,

      e.start_date,
      e.start_time,
      e.end_date,
      e.end_time,
      e.recurrence_days,

      e.address,

      e.city_id,
      c.name AS city_name,

      e.locality_id,
      l.name AS locality_name,

      e.neighborhood_id,
      n.name AS neighborhood_name,

      e.latitude,
      e.longitude,

      e.store_id,
      s.name AS store_name,
      s.address AS store_address,

      e.event_type_id,
      et.name AS event_type_name,
      et.icon AS event_type_icon,

            e.created_by,
      e.status,

      e.created_at,
      e.updated_at,

      COALESCE(
        img.images,
        '[]'::jsonb
      ) AS images

    FROM events e

    LEFT JOIN cities c
      ON e.city_id = c.city_id

    LEFT JOIN localities l
      ON e.locality_id = l.locality_id

    LEFT JOIN neighborhoods n
      ON e.neighborhood_id = n.neighborhood_id

    LEFT JOIN stores s
      ON e.store_id = s.store_id

    INNER JOIN event_types et
      ON e.event_type_id = et.event_type_id

    LEFT JOIN (
      SELECT
        event_id,
        JSONB_AGG(
          JSONB_BUILD_OBJECT(
            'event_image_id', event_image_id,
            'image_url', image_url
          )
          ORDER BY event_image_id
        ) AS images
      FROM event_images
      GROUP BY event_id
    ) img
      ON e.event_id = img.event_id

    WHERE e.event_id = $1
  `,
    [event_id]);

  return result.rows[0] || null;

};


const addEventImages = async (event_id, files) => {
  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    for (const file of files) {

      await client.query(
        `
          INSERT INTO event_images (
            event_id,
            image_url
          )

          VALUES (
            $1,
            $2
          );
        `,
        [
          event_id,
          `/uploads/${file.filename}`,
        ]
      );

    }

    await client.query("COMMIT");

    return true;

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }
};


const getEventImages = async (event_id) => {

  const result = await pool.query(
    `
      SELECT event_image_id, image_url
      FROM event_images
      WHERE event_id = $1
      ORDER BY event_image_id;
    `,
    [event_id]
  );

  return result.rows;

};


const getEventImageById = async (event_image_id) => {

  const result = await pool.query(
    `
      SELECT event_image_id, event_id, image_url
      FROM event_images
      WHERE event_image_id = $1;
    `,
    [event_image_id]
  );

  return result.rows[0] || null;

};


const deleteEventImageById = async (event_image_id) => {

  const result = await pool.query(
    `
      DELETE FROM event_images
      WHERE event_image_id = $1
      RETURNING image_url;
    `,
    [event_image_id]
  );

  return result.rows[0]
    ? result.rows[0].image_url
    : null;

};


const addEventComment = async (event_id, user_id, comment) => {

  const result = await pool.query(
    `
      INSERT INTO event_comments (
        event_id,
        user_id,
        comment
      )

      VALUES (
        $1,
        $2,
        $3
      )

      RETURNING *;
    `,
    [event_id, user_id, comment]
  );

  return result.rows[0];

};


const getEventComments = async (event_id) => {

  const result = await pool.query(
    `
      SELECT
        ec.comment_id,
        ec.comment,
        ec.created_at,
        ec.user_id,
        u.name AS user_name,

        COALESCE(
          media.items,
          '[]'::jsonb
        ) AS media

      FROM event_comments ec

      JOIN users u
        ON ec.user_id = u.user_id

      LEFT JOIN (
        SELECT
          comment_id,
          JSONB_AGG(
            JSONB_BUILD_OBJECT(
              'media_id', media_id,
              'media_url', media_url,
              'media_type', media_type
            )
            ORDER BY media_id
          ) AS items
        FROM event_comment_media
        GROUP BY comment_id
      ) media
        ON ec.comment_id = media.comment_id

      WHERE ec.event_id = $1

      ORDER BY ec.created_at DESC;
    `,
    [event_id]
  );

  return result.rows;

};


const getEventCommentById = async (comment_id) => {

  const result = await pool.query(
    `
      SELECT comment_id, event_id, user_id
      FROM event_comments
      WHERE comment_id = $1;
    `,
    [comment_id]
  );

  return result.rows[0] || null;

};


const deleteEventComment = async (comment_id) => {

  await pool.query(
    `
      DELETE FROM event_comments
      WHERE comment_id = $1;
    `,
    [comment_id]
  );

};


const addEventCommentMedia = async (comment_id, files) => {
  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    for (const file of files) {

      const mediaType =
        file.mimetype.startsWith("video")
          ? "video"
          : "image";

      await client.query(
        `
          INSERT INTO event_comment_media (
            comment_id,
            media_url,
            media_type
          )

          VALUES (
            $1,
            $2,
            $3
          );
        `,
        [
          comment_id,
          `/uploads/${file.filename}`,
          mediaType,
        ]
      );

    }

    await client.query("COMMIT");

    return true;

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }
};

const archiveEvent = async (event_id) => {

  const result = await pool.query(
    `
      UPDATE events
      SET
        status = 'archived',
        updated_at = NOW()
      WHERE event_id = $1
      RETURNING *;
    `,
    [event_id]
  );

  return result.rows[0] || null;

};


const getArchivedEventsForUser = async (user_id) => {

  const result = await pool.query(`
    SELECT DISTINCT

      e.event_id,
      e.name,
      e.description,
      e.image_url,

      e.start_date,
      e.start_time,
      e.end_date,
      e.end_time,
      e.recurrence_days,

      e.address,
      e.city_id,
      e.locality_id,
      e.neighborhood_id,
      e.latitude,
      e.longitude,

      e.store_id,
      s.name AS store_name,

      e.event_type_id,
      et.name AS event_type_name,
      et.icon AS event_type_icon,

      e.created_by,
      e.status,
      e.updated_at

    FROM events e

    LEFT JOIN stores s
      ON e.store_id = s.store_id

    LEFT JOIN store_users su
      ON e.store_id = su.store_id
      AND su.user_id = $1

    INNER JOIN event_types et
      ON e.event_type_id = et.event_type_id

    WHERE e.status = 'archived'
      AND (
        e.created_by = $1
        OR su.user_id = $1
      )

    ORDER BY e.updated_at DESC
  `,
    [user_id]);

  return result.rows;

};

const updateEventSchedule = async (event_id, data) => {

  const result = await pool.query(
    `
      UPDATE events
      SET
        start_date = $1,
        start_time = $2,
        end_date = $3,
        end_time = $4,
        recurrence_days = $5,
        image_url = COALESCE($6, image_url),
        status = CASE WHEN $7::boolean THEN 'pending' ELSE status END,
        was_approved = CASE WHEN $7::boolean THEN false ELSE was_approved END,
        updated_at = NOW()
      WHERE event_id = $8
      RETURNING *;
    `,
    [
      data.start_date,
      data.start_time || null,
      data.end_date || null,
      data.end_time || null,
      Array.isArray(data.recurrence_days) ? data.recurrence_days : [],
      data.image_url || null,
      data.backToModeration,
      event_id,
    ]
  );

  return result.rows[0] || null;

};

const getMyEventsByStatus = async (user_id, status) => {

  const result = await pool.query(`
    SELECT
      e.event_id,
      e.name,
      e.description,
      e.image_url,

      e.start_date,
      e.start_time,
      e.end_date,
      e.end_time,
      e.recurrence_days,

      e.store_id,
      s.name AS store_name,

      e.event_type_id,
      et.name AS event_type_name,

      e.created_by,
      e.status,
      e.was_approved,
      e.updated_at

    FROM events e

    LEFT JOIN stores s
      ON e.store_id = s.store_id

    LEFT JOIN store_users su
      ON e.store_id = su.store_id
      AND su.user_id = $1

    INNER JOIN event_types et
      ON e.event_type_id = et.event_type_id

    WHERE e.status = $2
      AND (
        e.created_by = $1
        OR su.user_id = $1
      )

    ORDER BY e.updated_at DESC
  `,
    [user_id, status]);

  return result.rows;

};

const getEventCommentMedia = async (comment_id) => {

  const result = await pool.query(
    `
      SELECT media_url
      FROM event_comment_media
      WHERE comment_id = $1;
    `,
    [comment_id]
  );

  return result.rows.map((row) => row.media_url);

};

module.exports = {
  createEvent,
  getEventById,
  updateEvent,
  deleteEventById,
  getPendingEvents,
  updateEventStatus,
  getEventsByStore,
  getEventDetails,
  addEventImages,
  getEventImages,
  getEventImageById,
  deleteEventImageById,
  addEventComment,
  getEventComments,
  getEventCommentById,
  deleteEventComment,
  addEventCommentMedia,
  archiveEvent,
  getArchivedEventsForUser,
  republishEvent,
  updateEventSchedule,
  getMyEventsByStatus,
  getEventCommentMedia,
};