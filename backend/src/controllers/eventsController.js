const eventsModel = require("../models/eventsModel");
const storesModel = require("../models/storesModel");

const fs = require("fs");
const path = require("path");


const parseRecurrenceDays = (raw) => {
  if (!raw) return [];
  try {
    const arr = Array.isArray(raw) ? raw : JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return [...new Set(arr.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b);
  } catch {
    return [];
  }
};

const deleteFileIfExists = (imageUrl) => {

  if (!imageUrl) {
    return;
  }

  const filename = path.basename(imageUrl);

  const filePath = path.join(
    __dirname,
    "../uploads",
    filename
  );

  fs.unlink(filePath, (error) => {
    if (error) {
      console.log(
        "No se pudo eliminar archivo físico:",
        filePath,
        error.message
      );
    }
  });

};


const canManageEvent = async (event, user_id) => {

  if (event.created_by === user_id) {
    return true;
  }

  if (event.store_id) {

    const role =
      await storesModel.getUserRoleInStore(
        event.store_id,
        user_id
      );

    if (role) {
      return true;
    }

  }

  return false;

};

const createEvent = async (req, res) => {
  try {

    const {
      name,
      description,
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
      recurrence_days,
    } = req.body;

    const parsedRecurrenceDays = parseRecurrenceDays(recurrence_days);
    const effectiveStartDate =
      start_date ||
      (parsedRecurrenceDays.length > 0
        ? new Date().toISOString().slice(0, 10)
        : null);


    // =========================
    // VALIDACIONES BÁSICAS
    // =========================

    if (!name || !name.trim()) {
      return res.status(400).json({
        message:
          "El nombre del evento es obligatorio.",
      });
    }

    if (!effectiveStartDate) {
      return res.status(400).json({
        message:
          "La fecha de inicio o los días de repetición son obligatorios.",
      });
    }

    if (!event_type_id) {
      return res.status(400).json({
        message:
          "El tipo de evento es obligatorio.",
      });
    }


    // =========================
    // STORE_ID (OPCIONAL)
    //
    // Si el evento se asocia a un
    // establecimiento, se verifica que
    // el usuario tenga permiso sobre él.
    // Si tiene permiso, el evento se
    // aprueba automáticamente.
    //
    // Si NO trae store_id, el evento
    // queda pendiente de moderación.
    // =========================

    let parsedStoreId = null;
    let status = "pending";

    if (store_id) {

      parsedStoreId = Number(store_id);

      const role =
        await storesModel.getUserRoleInStore(
          parsedStoreId,
          req.user.user_id
        );

      if (!role) {
        return res.status(403).json({
          message:
            "No tienes permiso para crear eventos en ese establecimiento.",
        });
      }

      const verified =
        await storesModel.isStoreVerified(
          parsedStoreId
        );

      status = verified ? "approved" : "pending";

    }


    // =========================
    // IMAGEN (OPCIONAL)
    // =========================

    const image_url =
      req.file
        ? `/uploads/${req.file.filename}`
        : null;


    // =========================
    // CREAR EVENTO
    // =========================

    const event =
      await eventsModel.createEvent({
        name: name.trim(),
        description,
        image_url,
        start_date: effectiveStartDate,
        start_time,
        end_date,
        end_time,
        address,
        city_id: city_id ? Number(city_id) : null,
        locality_id: locality_id ? Number(locality_id) : null,
        neighborhood_id: neighborhood_id ? Number(neighborhood_id) : null,
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        store_id: parsedStoreId,
        event_type_id: Number(event_type_id),
        created_by: req.user.user_id,
        status,
        recurrence_days: parsedRecurrenceDays,
      });


    res.status(201).json({
      message:
        status === "approved"
          ? "Evento creado y publicado correctamente."
          : "Evento creado. Será publicado luego de ser revisado.",
      event,
    });


  } catch (error) {

    console.error(
      "❌ ERROR createEvent:",
      error
    );

    res.status(500).json({
      message:
        "Error al crear el evento.",
    });

  }
};

const updateEvent = async (req, res) => {
  try {

    const { event_id } = req.params;

    const existingEvent =
      await eventsModel.getEventById(
        Number(event_id)
      );

    if (!existingEvent) {
      return res.status(404).json({
        message:
          "Evento no encontrado.",
      });
    }


    const allowed =
      await canManageEvent(
        existingEvent,
        req.user.user_id
      );

    if (!allowed) {
      return res.status(403).json({
        message:
          "No tienes permiso para editar este evento.",
      });
    }


    const {
      name,
      description,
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
      event_type_id,
    } = req.body;


    if (!name || !name.trim()) {
      return res.status(400).json({
        message:
          "El nombre del evento es obligatorio.",
      });
    }

    if (!start_date) {
      return res.status(400).json({
        message:
          "La fecha de inicio es obligatoria.",
      });
    }

    if (!event_type_id) {
      return res.status(400).json({
        message:
          "El tipo de evento es obligatorio.",
      });
    }


    let image_url = existingEvent.image_url;

    if (req.file) {
      image_url = `/uploads/${req.file.filename}`;
    }


    const updatedEvent =
      await eventsModel.updateEvent(
        Number(event_id),
        {
          name: name.trim(),
          description,
          image_url,
          start_date,
          start_time,
          end_date,
          end_time,
          address,
          city_id: city_id ? Number(city_id) : null,
          locality_id: locality_id ? Number(locality_id) : null,
          neighborhood_id: neighborhood_id ? Number(neighborhood_id) : null,
          latitude: latitude ? Number(latitude) : null,
          longitude: longitude ? Number(longitude) : null,
          event_type_id: Number(event_type_id),
        }
      );


    if (
      req.file &&
      existingEvent.image_url
    ) {
      deleteFileIfExists(existingEvent.image_url);
    }


    res.json({
      message:
        "Evento actualizado correctamente.",
      event: updatedEvent,
    });


  } catch (error) {

    console.error(
      "❌ ERROR updateEvent:",
      error
    );

    res.status(500).json({
      message:
        "Error al actualizar el evento.",
    });

  }
};


const deleteEvent = async (req, res) => {
  try {

    const { event_id } = req.params;

    const existingEvent =
      await eventsModel.getEventById(
        Number(event_id)
      );

    if (!existingEvent) {
      return res.status(404).json({
        message:
          "Evento no encontrado.",
      });
    }


    const allowed =
      await canManageEvent(
        existingEvent,
        req.user.user_id
      );

    if (!allowed) {
      return res.status(403).json({
        message:
          "No tienes permiso para eliminar este evento.",
      });
    }


    const deletedImageUrl =
      await eventsModel.deleteEventById(
        Number(event_id)
      );

    deleteFileIfExists(deletedImageUrl);


    res.json({
      message:
        "Evento eliminado correctamente.",
    });


  } catch (error) {

    console.error(
      "❌ ERROR deleteEvent:",
      error
    );

    res.status(500).json({
      message:
        "Error al eliminar el evento.",
    });

  }
};


const getPendingEvents = async (req, res) => {
  try {

    const events =
      await eventsModel.getPendingEvents();

    res.json(events);

  } catch (error) {

    console.error(
      "❌ ERROR getPendingEvents:",
      error
    );

    res.status(500).json({
      message:
        "Error al obtener eventos pendientes.",
    });

  }
};


const moderateEvent = async (req, res) => {
  try {

    const { event_id } = req.params;

    const { status } = req.body;


    if (
      !status ||
      !["approved", "rejected"].includes(status)
    ) {
      return res.status(400).json({
        message:
          "El estado debe ser 'approved' o 'rejected'.",
      });
    }


    const existingEvent =
      await eventsModel.getEventById(
        Number(event_id)
      );

    if (!existingEvent) {
      return res.status(404).json({
        message:
          "Evento no encontrado.",
      });
    }

    if (existingEvent.status !== "pending") {
      return res.status(400).json({
        message:
          "Solo se pueden moderar eventos pendientes.",
      });
    }


    const updatedEvent =
      await eventsModel.updateEventStatus(
        Number(event_id),
        status
      );


    res.json({
      message:
        status === "approved"
          ? "Evento aprobado correctamente."
          : "Evento rechazado correctamente.",
      event: updatedEvent,
    });


  } catch (error) {

    console.error(
      "❌ ERROR moderateEvent:",
      error
    );

    res.status(500).json({
      message:
        "Error al moderar el evento.",
    });

  }
};

const getEventDetails = async (req, res) => {
  try {

    const { event_id } = req.params;

    const event =
      await eventsModel.getEventDetails(
        Number(event_id)
      );

    if (!event) {
      return res.status(404).json({
        message: "Evento no encontrado.",
      });
    }

    if (event.status !== "approved") {
      return res.status(404).json({
        message: "Evento no encontrado.",
      });
    }

    res.json(event);


  } catch (error) {

    console.error(
      "❌ ERROR getEventDetails:",
      error
    );

    res.status(500).json({
      message: "Error al obtener el evento.",
    });

  }
};


const MAX_EVENT_GALLERY_PHOTOS = 6;


const uploadEventImages = async (req, res) => {
  try {

    const { event_id } = req.params;

    const existingEvent =
      await eventsModel.getEventById(
        Number(event_id)
      );

    if (!existingEvent) {
      return res.status(404).json({
        message: "Evento no encontrado.",
      });
    }


    const allowed =
      await canManageEvent(
        existingEvent,
        req.user.user_id
      );

    if (!allowed) {
      return res.status(403).json({
        message:
          "No tienes permiso para agregar fotos a este evento.",
      });
    }


    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message: "Debes enviar al menos una imagen.",
      });
    }


    const currentImages =
      await eventsModel.getEventImages(
        Number(event_id)
      );

    if (
      currentImages.length + req.files.length >
      MAX_EVENT_GALLERY_PHOTOS
    ) {

      req.files.forEach((file) => {
        deleteFileIfExists(`/uploads/${file.filename}`);
      });

      return res.status(400).json({
        message: `Puedes agregar hasta ${MAX_EVENT_GALLERY_PHOTOS} fotos en total. Actualmente tienes ${currentImages.length}.`,
      });

    }


    await eventsModel.addEventImages(
      Number(event_id),
      req.files
    );


    const images =
      await eventsModel.getEventImages(
        Number(event_id)
      );


    res.json({
      message: "Fotos agregadas correctamente.",
      images,
    });


  } catch (error) {

    console.error(
      "❌ ERROR uploadEventImages:",
      error
    );

    res.status(500).json({
      message: "Error al agregar fotos al evento.",
    });

  }
};


const deleteEventImage = async (req, res) => {
  try {

    const { event_id, image_id } = req.params;

    const existingEvent =
      await eventsModel.getEventById(
        Number(event_id)
      );

    if (!existingEvent) {
      return res.status(404).json({
        message: "Evento no encontrado.",
      });
    }


    const allowed =
      await canManageEvent(
        existingEvent,
        req.user.user_id
      );

    if (!allowed) {
      return res.status(403).json({
        message:
          "No tienes permiso para eliminar fotos de este evento.",
      });
    }


    const image =
      await eventsModel.getEventImageById(
        Number(image_id)
      );

    if (
      !image ||
      image.event_id !== Number(event_id)
    ) {
      return res.status(404).json({
        message: "Imagen no encontrada.",
      });
    }


    const deletedUrl =
      await eventsModel.deleteEventImageById(
        Number(image_id)
      );

    deleteFileIfExists(deletedUrl);


    res.json({
      message: "Imagen eliminada correctamente.",
    });


  } catch (error) {

    console.error(
      "❌ ERROR deleteEventImage:",
      error
    );

    res.status(500).json({
      message: "Error al eliminar la imagen.",
    });

  }
};


const createEventComment = async (req, res) => {
  try {

    const { event_id } = req.params;

    const { comment } = req.body;

    if (!comment || !comment.trim()) {
      return res.status(400).json({
        message: "El comentario no puede estar vacío.",
      });
    }


    const existingEvent =
      await eventsModel.getEventById(
        Number(event_id)
      );

    if (!existingEvent) {
      return res.status(404).json({
        message: "Evento no encontrado.",
      });
    }


    const newComment =
      await eventsModel.addEventComment(
        Number(event_id),
        req.user.user_id,
        comment.trim()
      );


    if (req.files && req.files.length > 0) {

      await eventsModel.addEventCommentMedia(
        newComment.comment_id,
        req.files
      );

    }


    const [comments] = [
      await eventsModel.getEventComments(
        Number(event_id)
      ),
    ];

    const commentWithMedia = comments.find(
      (item) => item.comment_id === newComment.comment_id
    );


    res.status(201).json(
      commentWithMedia || newComment
    );


  } catch (error) {

    console.error(
      "❌ ERROR createEventComment:",
      error
    );

    res.status(500).json({
      message: "Error al publicar el comentario.",
    });

  }
};


const listEventComments = async (req, res) => {
  try {

    const { event_id } = req.params;

    const comments =
      await eventsModel.getEventComments(
        Number(event_id)
      );

    res.json(comments);


  } catch (error) {

    console.error(
      "❌ ERROR listEventComments:",
      error
    );

    res.status(500).json({
      message: "Error al obtener los comentarios.",
    });

  }
};


const removeEventComment = async (req, res) => {
  try {

    const { event_id, comment_id } = req.params;

    const comment =
      await eventsModel.getEventCommentById(
        Number(comment_id)
      );

    if (
      !comment ||
      comment.event_id !== Number(event_id)
    ) {
      return res.status(404).json({
        message: "Comentario no encontrado.",
      });
    }


    const isAuthor =
      comment.user_id === req.user.user_id;

    let allowed = isAuthor;

    if (!allowed) {

      const existingEvent =
        await eventsModel.getEventById(
          Number(event_id)
        );

      if (existingEvent) {
        allowed = await canManageEvent(
          existingEvent,
          req.user.user_id
        );
      }

    }

    if (!allowed) {
      return res.status(403).json({
        message:
          "No tienes permiso para eliminar este comentario.",
      });
    }


        // Las filas de media se borran por cascada;
    // hay que leer las rutas antes para limpiar los archivos.
    const mediaUrls =
      await eventsModel.getEventCommentMedia(
        Number(comment_id)
      );

    await eventsModel.deleteEventComment(
      Number(comment_id)
    );

    mediaUrls.forEach((url) => deleteFileIfExists(url));


    res.json({
      message: "Comentario eliminado correctamente.",
    });


  } catch (error) {

    console.error(
      "❌ ERROR removeEventComment:",
      error
    );

    res.status(500).json({
      message: "Error al eliminar el comentario.",
    });

  }
};

const handleCommentMediaErrors = (error, req, res, next) => {

  if (error) {

    return res.status(400).json({
      message:
        error.message ||
        "Error al procesar los archivos adjuntos.",
    });

  }

  next();

};

const archiveEventHandler = async (req, res) => {
  try {

    const { event_id } = req.params;

    const existingEvent =
      await eventsModel.getEventById(
        Number(event_id)
      );

    if (!existingEvent) {
      return res.status(404).json({
        message: "Evento no encontrado.",
      });
    }


    const allowed =
      await canManageEvent(
        existingEvent,
        req.user.user_id
      );

    if (!allowed) {
      return res.status(403).json({
        message:
          "No tienes permiso para archivar este evento.",
      });
    }


    const archived =
      await eventsModel.archiveEvent(
        Number(event_id)
      );


    res.json({
      message: "Evento archivado correctamente.",
      event: archived,
    });


  } catch (error) {

    console.error(
      "❌ ERROR archiveEventHandler:",
      error
    );

    res.status(500).json({
      message: "Error al archivar el evento.",
    });

  }
};


const listArchivedEvents = async (req, res) => {
  try {

    const events =
      await eventsModel.getArchivedEventsForUser(
        req.user.user_id
      );

    res.json(events);


  } catch (error) {

    console.error(
      "❌ ERROR listArchivedEvents:",
      error
    );

    res.status(500).json({
      message: "Error al obtener los eventos archivados.",
    });

  }
};

const republishEventHandler = async (req, res) => {
  try {

    const { event_id } = req.params;

    const {
      start_date,
      start_time,
      end_date,
      end_time,
    } = req.body;

    if (!start_date) {
      return res.status(400).json({
        message: "La fecha de inicio es obligatoria.",
      });
    }

    const existingEvent =
      await eventsModel.getEventById(
        Number(event_id)
      );

    if (!existingEvent) {
      return res.status(404).json({
        message: "Evento no encontrado.",
      });
    }

    if (existingEvent.status !== "archived") {
      return res.status(400).json({
        message: "Solo se pueden republicar eventos archivados.",
      });
    }

    const allowed =
      await canManageEvent(
        existingEvent,
        req.user.user_id
      );

    if (!allowed) {
      return res.status(403).json({
        message: "No tienes permiso para republicar este evento.",
      });
    }

    const event =
      await eventsModel.republishEvent(
        Number(event_id),
        { start_date, start_time, end_date, end_time }
      );

    res.json({
      message:
        event.status === "approved"
          ? "Evento republicado correctamente."
          : "Evento republicado. Será visible luego de ser revisado.",
      event,
    });

  } catch (error) {

    console.error("❌ ERROR republishEventHandler:", error);

    res.status(500).json({
      message: "Error al republicar el evento.",
    });

  }
};

const updateEventScheduleHandler = async (req, res) => {

  const discardUploadedFile = () => {
    if (req.file) {
      deleteFileIfExists(`/uploads/${req.file.filename}`);
    }
  };

  try {

    const { event_id } = req.params;

    const {
      start_date,
      start_time,
      end_date,
      end_time,
      recurrence_days,
    } = req.body;

    const parsedRecurrenceDays = parseRecurrenceDays(recurrence_days);
    const effectiveStartDate =
      start_date ||
      existingEvent.start_date ||
      (parsedRecurrenceDays.length > 0
        ? new Date().toISOString().slice(0, 10)
        : null);

    if (!effectiveStartDate) {
      discardUploadedFile();

      return res.status(400).json({
        message: "La fecha de inicio es obligatoria.",
      });
    }

    const existingEvent =
      await eventsModel.getEventById(
        Number(event_id)
      );

    if (!existingEvent) {
      discardUploadedFile();

      return res.status(404).json({
        message: "Evento no encontrado.",
      });
    }

    if (
      !["approved", "pending"].includes(existingEvent.status)
    ) {
      discardUploadedFile();

      return res.status(400).json({
        message:
          "Solo se pueden editar eventos publicados o pendientes. Si está archivado, usa Republicar.",
      });
    }

    const allowed =
      await canManageEvent(
        existingEvent,
        req.user.user_id
      );

    if (!allowed) {
      discardUploadedFile();

      return res.status(403).json({
        message: "No tienes permiso para editar este evento.",
      });
    }

    const newImageUrl =
      req.file
        ? `/uploads/${req.file.filename}`
        : null;

    // Portada nueva en un evento que no es de un
    // establecimiento verificado: vuelve a moderación.
    let backToModeration = false;

    if (newImageUrl) {

      const verified = existingEvent.store_id
        ? await storesModel.isStoreVerified(
          existingEvent.store_id
        )
        : false;

      backToModeration = !verified;

    }

    const event =
      await eventsModel.updateEventSchedule(
        Number(event_id),
        {
          start_date: effectiveStartDate,
          start_time,
          end_date,
          end_time,
          recurrence_days: parsedRecurrenceDays,
          image_url: newImageUrl,
          backToModeration,
        }
      );

    if (newImageUrl && existingEvent.image_url) {
      deleteFileIfExists(existingEvent.image_url);
    }

    res.json({
      message: backToModeration
        ? "Evento actualizado. Será visible de nuevo luego de ser revisado."
        : "Evento actualizado correctamente.",
      event,
    });

  } catch (error) {

    discardUploadedFile();

    console.error("❌ ERROR updateEventScheduleHandler:", error);

    res.status(500).json({
      message: "Error al actualizar el evento.",
    });

  }
};

const listMyEvents = async (req, res) => {
  try {

    const { status } = req.query;

    if (!["pending", "archived"].includes(status)) {
      return res.status(400).json({
        message: "El estado debe ser 'pending' o 'archived'.",
      });
    }

    const events =
      await eventsModel.getMyEventsByStatus(
        req.user.user_id,
        status
      );

    res.json(events);

  } catch (error) {

    console.error("❌ ERROR listMyEvents:", error);

    res.status(500).json({
      message: "Error al obtener tus eventos.",
    });

  }
};


const getEventForManagement = async (req, res) => {
  try {

    const { event_id } = req.params;

    const existingEvent =
      await eventsModel.getEventById(
        Number(event_id)
      );

    if (!existingEvent) {
      return res.status(404).json({
        message: "Evento no encontrado.",
      });
    }

    const allowed =
      await canManageEvent(
        existingEvent,
        req.user.user_id
      );

    if (!allowed) {
      return res.status(403).json({
        message: "No tienes permiso sobre este evento.",
      });
    }

    const event =
      await eventsModel.getEventDetails(
        Number(event_id)
      );

    res.json(event);

  } catch (error) {

    console.error("❌ ERROR getEventForManagement:", error);

    res.status(500).json({
      message: "Error al obtener el evento.",
    });

  }
};

module.exports = {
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
};