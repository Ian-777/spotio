const pool = require("../config/db");

// Feed de tiendas Pro con video, imágenes, promedio y últimas reseñas
const getProFeedStores = async () => {
  const result = await pool.query(`
    SELECT
      s.store_id,
      s.name,
      s.address,
      s.latitude,
      s.longitude,
      vid.video_url,
      s.is_pro,
      s.discount_percent,
      s.discount_label,

      COALESCE(r_stats.avg_rating, 0)::numeric(3,1) AS average_rating,
      COALESCE(r_stats.total_ratings, 0)::int AS total_ratings,

      COALESCE(imgs.images, '[]'::jsonb) AS images,
      COALESCE(revs.recent_reviews, '[]'::jsonb) AS recent_reviews,

      COALESCE(res_stats.total_reservations, 0)::int AS total_reservations

    FROM stores s

    LEFT JOIN store_videos vid
      ON s.store_id = vid.store_id

    LEFT JOIN (
      SELECT
        store_id,
        AVG(rating) AS avg_rating,
        COUNT(*) AS total_ratings
      FROM ratings
      GROUP BY store_id
    ) r_stats ON s.store_id = r_stats.store_id

    LEFT JOIN (
      SELECT
        store_id,
        JSONB_AGG(
          JSONB_BUILD_OBJECT(
            'image_id', image_id,
            'image_url', image_url,
            'image_type', image_type
          )
          ORDER BY
            CASE WHEN image_type = 'cover' THEN 0 ELSE 1 END,
            image_id ASC
        ) AS images
      FROM store_images
      GROUP BY store_id
    ) imgs ON s.store_id = imgs.store_id

    LEFT JOIN (
      SELECT
        rv.store_id,
        JSONB_AGG(
          JSONB_BUILD_OBJECT(
            'review_id', rv.review_id,
            'comment', rv.comment,
            'user_name', rv.user_name,
            'created_at', rv.created_at
          )
          ORDER BY rv.created_at DESC
        ) AS recent_reviews
      FROM (
        SELECT
          r.review_id,
          r.store_id,
          r.comment,
          u.name AS user_name,
          r.created_at,
          ROW_NUMBER() OVER (PARTITION BY r.store_id ORDER BY r.created_at DESC) AS rn
        FROM reviews r
        JOIN users u ON r.user_id = u.user_id
      ) rv
      WHERE rv.rn <= 3
      GROUP BY rv.store_id
    ) revs ON s.store_id = revs.store_id

    LEFT JOIN (
      SELECT
        store_id,
        COUNT(*) AS total_reservations
      FROM reservations
      GROUP BY store_id
    ) res_stats ON s.store_id = res_stats.store_id

    WHERE s.is_pro = true

    ORDER BY
      s.discount_percent DESC,
      COALESCE(r_stats.avg_rating, 0) DESC,
      s.store_id DESC
  `);

  return result.rows;
};

// Crear reserva con código PIN único
const createReservation = async ({
  store_id,
  user_id,
  pin_code,
  discount_percent,
  discount_label,
}) => {
  const result = await pool.query(
    `
      INSERT INTO reservations (
        store_id,
        user_id,
        pin_code,
        discount_percent,
        discount_label,
        status,
        expires_at
      )
      VALUES ($1, $2, $3, $4, $5, 'pending', NOW() + INTERVAL '6 hours')
      RETURNING *;
    `,
    [store_id, user_id, pin_code, discount_percent, discount_label || null]
  );

  return result.rows[0];
};

// Buscar reserva por PIN
const getReservationByPin = async (pin_code) => {
  const result = await pool.query(
    `
      SELECT
        r.*,
        s.name AS store_name,
        u.name AS user_name
      FROM reservations r
      JOIN stores s ON r.store_id = s.store_id
      JOIN users u ON r.user_id = u.user_id
      WHERE UPPER(r.pin_code) = UPPER($1)
      LIMIT 1;
    `,
    [pin_code]
  );

  return result.rows[0] || null;
};

// Marcar reserva como redimida (QR escaneado/validado)
const redeemReservation = async (reservation_id, redeemed_by) => {
  const result = await pool.query(
    `
      UPDATE reservations
      SET
        status = 'redeemed',
        redeemed_at = NOW(),
        redeemed_by = $2
      WHERE reservation_id = $1
        AND status = 'pending'
      RETURNING *;
    `,
    [reservation_id, redeemed_by]
  );

  return result.rows[0] || null;
};

// Actualizar descuento de una tienda
const updateStoreDiscount = async (store_id, discount_percent, discount_label) => {
  const result = await pool.query(
    `
      UPDATE stores
      SET
        discount_percent = $2,
        discount_label = $3
      WHERE store_id = $1
      RETURNING store_id, name, is_pro, discount_percent, discount_label;
    `,
    [store_id, discount_percent, discount_label || null]
  );

  return result.rows[0] || null;
};

// Estadísticas para el panel de admin (clics/reservas generadas vs redimidas)
const getReservationStats = async () => {
  const result = await pool.query(`
    SELECT
      s.store_id,
      s.name AS store_name,
      s.discount_percent,
      COUNT(r.reservation_id)::int AS total_clicks,
      COUNT(r.reservation_id) FILTER (WHERE r.status = 'redeemed')::int AS total_redeemed,
      COUNT(r.reservation_id) FILTER (
        WHERE r.status = 'pending' AND r.expires_at > NOW()
      )::int AS active_pending
    FROM stores s
    LEFT JOIN reservations r ON s.store_id = r.store_id
    WHERE s.is_pro = true
    GROUP BY s.store_id, s.name, s.discount_percent
    ORDER BY total_clicks DESC, s.store_id DESC;
  `);

  return result.rows;
};

module.exports = {
  getProFeedStores,
  createReservation,
  getReservationByPin,
  redeemReservation,
  updateStoreDiscount,
  getReservationStats,
};