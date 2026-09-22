const eventsModel = require("../models/eventsModel");
const storesModel = require("../models/storesModel");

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
    } = req.body;


    // =========================
    // VALIDACIONES BÁSICAS
    // =========================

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

      status = "approved";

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
        store_id: parsedStoreId,
        event_type_id: Number(event_type_id),
        created_by: req.user.user_id,
        status,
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

module.exports = {
  createEvent,
};