const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const upload = require("../config/multer");
const authMiddleware = require("../middlewares/authMiddleware");
const requireAdmin = require("../middlewares/requireAdmin");

const {
  createEvent,
  updateEvent,
  deleteEvent,
  getPendingEvents,
  moderateEvent,
  getEventDetails,
  uploadEventImages,
  deleteEventImage,
  createEventComment,
  listEventComments,
  removeEventComment,
  handleCommentMediaErrors,
  archiveEventHandler,
  listArchivedEvents,
  republishEventHandler,
  updateEventScheduleHandler,
  listMyEvents,
  getEventForManagement,
} = require("../controllers/eventsController");

const commentMediaUpload = require("../config/commentMediaUpload");


// =====================================================
// GET /events
// Obtener eventos
// =====================================================

router.get("/", async (req, res) => {

  try {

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

        COALESCE(e.latitude, s.latitude) AS latitude,
        COALESCE(e.longitude, s.longitude) AS longitude,

        e.store_id,
        s.name AS store_name,

        e.event_type_id,
        et.name AS event_type_name,
        et.icon AS event_type_icon,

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

      WHERE e.status = 'approved'
        AND (
          (
            COALESCE(array_length(e.recurrence_days, 1), 0) > 0
            AND (
              e.end_date IS NULL
              OR e.end_date >= (NOW() AT TIME ZONE 'America/Bogota')::date
            )
          )
          OR (
            COALESCE(array_length(e.recurrence_days, 1), 0) = 0
            AND COALESCE(e.end_date, e.start_date) >= (NOW() AT TIME ZONE 'America/Bogota')::date
          )
        )

      ORDER BY
        CASE
          WHEN COALESCE(array_length(e.recurrence_days, 1), 0) > 0
            AND e.start_date < (NOW() AT TIME ZONE 'America/Bogota')::date
          THEN (NOW() AT TIME ZONE 'America/Bogota')::date
          ELSE e.start_date
        END ASC,
        e.start_time ASC,
        e.event_id ASC
    `);


    res.json(result.rows);

  } catch (error) {

    console.error(
      "❌ ERROR GET /events:",
      error
    );

    res.status(500).json({
      message:
        "Error obteniendo los eventos.",
    });

  }

});


router.post(
  "/",
  authMiddleware,
  upload.single("image"),
  createEvent
);


router.put(
  "/:event_id",
  authMiddleware,
  upload.single("image"),
  updateEvent
);


router.delete(
  "/:event_id",
  authMiddleware,
  deleteEvent
);


router.put(
  "/:event_id/moderate",
  authMiddleware,
  requireAdmin,
  moderateEvent
);


router.get(
  "/pending",
  authMiddleware,
  requireAdmin,
  getPendingEvents
);


router.get(
  "/archived/mine",
  authMiddleware,
  listArchivedEvents
);


router.get(
  "/mine",
  authMiddleware,
  listMyEvents
);


router.put(
  "/:event_id/archive",
  authMiddleware,
  archiveEventHandler
);

router.put(
  "/:event_id/republish",
  authMiddleware,
  republishEventHandler
);

router.put(
  "/:event_id/schedule",
  authMiddleware,
  upload.single("image"),
  updateEventScheduleHandler
);

// =====================================================
// GET /events/types
// Catálogo de tipos de evento
// =====================================================

router.get("/types", async (req, res) => {

  try {

    const result = await pool.query(`
      SELECT event_type_id, name, icon
      FROM event_types
      ORDER BY name
    `);

    res.json(result.rows);

  } catch (error) {

    console.error(
      "❌ ERROR GET /events/types:",
      error
    );

    res.status(500).json({
      message:
        "Error obteniendo los tipos de evento.",
    });

  }

});


router.get(
  "/:event_id",
  getEventDetails
);


router.get(
  "/:event_id/manage",
  authMiddleware,
  getEventForManagement
);

router.post(
  "/:event_id/images",
  authMiddleware,
  upload.array("images", 6),
  uploadEventImages
);


router.delete(
  "/:event_id/images/:image_id",
  authMiddleware,
  deleteEventImage
);

router.get(
  "/:event_id/comments",
  listEventComments
);


router.post(
  "/:event_id/comments",
  authMiddleware,
  (req, res, next) => {

    commentMediaUpload.array("media", 3)(req, res, (error) => {

      if (error) {
        return handleCommentMediaErrors(error, req, res, next);
      }

      next();

    });

  },
  createEventComment
);


router.delete(
  "/:event_id/comments/:comment_id",
  authMiddleware,
  removeEventComment
);


module.exports = router;