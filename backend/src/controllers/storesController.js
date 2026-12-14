const storesModel = require("../models/storesModel");
const usersModel = require("../models/usersModel");
const eventsModel = require("../models/eventsModel");
const { validateContact } = require("../utils/contactValidation");
const {
  getStoreStatus
} = require("../utils/hoursUtils");

const fs = require("fs");
const path = require("path");

const MAX_GALLERY_PHOTOS = 6;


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


const createSlug = (name) => {
  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");

  return slug || "establecimiento";
};


const searchStores = async (req, res) => {
  try {

    let {
      q,
      city_id,
      locality_id,
      neighborhood_id,
      category_id,
      lat,
      lng,
      radius,
      only_featured
    } = req.query;


    // =========================
    // BÚSQUEDA GLOBAL
    // =========================

    q = q
      ? q.trim()
      : undefined;


    // =========================
    // CONVERTIR FILTROS
    // =========================

    city_id = city_id
      ? Number(city_id)
      : undefined;


    locality_id = locality_id
      ? Number(locality_id)
      : undefined;


    category_id = category_id
      ? Number(category_id)
      : undefined;


    // =========================
    // BARRIO
    // =========================

    if (neighborhood_id === "null") {

      neighborhood_id = null;

    } else if (neighborhood_id) {

      neighborhood_id =
        Number(neighborhood_id);

    } else {

      neighborhood_id =
        undefined;

    }


    // =========================
    // BUSCAR
    // =========================

    const stores =
      await storesModel.searchStores({

        q,

        city_id,

        locality_id,

        neighborhood_id,

        category_id,

        lat: lat !== undefined ? Number(lat) : undefined,

        lng: lng !== undefined ? Number(lng) : undefined,

        radius: radius !== undefined ? Number(radius) : undefined,

        only_featured

      });


    // =========================
    // FORMATEAR
    // =========================

    const storesFormatted =
      stores.map(store => ({

        ...store,


        status:
          getStoreStatus(
            store.hours
          ),


        whatsapp_link:
          store.whatsapp && store.allow_whatsapp_btn
            ? `https://wa.me/57${store.whatsapp.replace(/\D/g, "")}`
            : null,


        price_label:
          store.price_level === 1
            ? "$"
            : store.price_level === 2
              ? "$$"
              : store.price_level === 3
                ? "$$$"
                : store.price_level === 4
                  ? "$$$$"
                  : null

      }));


    res.json(storesFormatted);


  } catch (error) {

    console.error(
      "Error searchStores:",
      error
    );


    res.status(500).json({

      message:
        "Error al buscar establecimientos"

    });

  }
};


const getStoreById = async (req, res) => {
  try {

    const { store_id } = req.params;
    const skipView = req.query.skip_view === "true";

    const store =
      await storesModel.getStoreById(
        Number(store_id)
      );

    if (!store) {
      return res.status(404).json({
        message: "Establecimiento no encontrado"
      });
    }

    if (!skipView) {
      storesModel.incrementStoreViews(Number(store_id)).catch((err) =>
        console.error("Error sumando vista:", err.message)
      );
    }


    /*
      Estado calculado
      según horarios
    */

    store.status = getStoreStatus(
      store.hours
    );


    /*
      Link listo para WhatsApp
    */

    store.whatsapp_link =
      store.whatsapp
        ? `https://wa.me/57${store.whatsapp.replace(/\D/g, "")}`
        : null;


    /*
      Nivel de precio
    */

    store.price_label =
      store.price_level === 1
        ? "$"
        : store.price_level === 2
          ? "$$"
          : store.price_level === 3
            ? "$$$"
            : store.price_level === 4
              ? "$$$$"
              : null;


    res.json(store);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error obteniendo establecimiento"
    });

  }
};


const createStore = async (req, res) => {
  try {

    const {
      name,
      address,
      address_complement,
      city_id,
      locality_id,
      neighborhood_id,
      latitude,
      longitude,
      description,
      phone,
      whatsapp,
      email,
      website,
      instagram,
      categories,
      subcategories,
      tags,
      hours,
    } = req.body;


    const coverImage =
      req.files?.coverImage?.[0] || null;

    const galleryImages =
      req.files?.gallery || [];


    // =========================
    // CONVERTIR DATOS DEL FORM
    // =========================

    const parsedCategories =
      typeof categories === "string"
        ? JSON.parse(categories)
        : categories || [];


    const parsedSubcategories =
      typeof subcategories === "string"
        ? JSON.parse(subcategories)
        : subcategories || [];


    const parsedTags =
      typeof tags === "string"
        ? JSON.parse(tags)
        : tags || [];


    const parsedHours =
      typeof hours === "string"
        ? JSON.parse(hours)
        : hours || [];


    // =========================
    // VALIDACIONES
    // =========================

    if (!name || !name.trim()) {
      return res.status(400).json({
        message:
          "El nombre del establecimiento es obligatorio.",
      });
    }


    if (!city_id) {
      return res.status(400).json({
        message:
          "La ciudad es obligatoria.",
      });
    }


    if (!locality_id) {
      return res.status(400).json({
        message:
          "La localidad es obligatoria.",
      });
    }


    const contactError = validateContact({
      phone,
      whatsapp,
      email,
      website,
    });

    if (contactError) {

      // Multer ya guardó las imágenes; si rechazamos
      // la petición hay que limpiarlas.
      if (coverImage) {
        deleteFileIfExists(`/uploads/${coverImage.filename}`);
      }

      galleryImages.forEach((image) => {
        deleteFileIfExists(`/uploads/${image.filename}`);
      });

      return res.status(400).json({
        message: contactError,
      });

    }


    const hasValue = (value) =>
      value !== undefined &&
      value !== null &&
      value !== "";

    const duplicate =
      await storesModel.findDuplicateStore({
        name: name.trim(),
        address,
        city_id: Number(city_id),
        latitude: hasValue(latitude) ? Number(latitude) : null,
        longitude: hasValue(longitude) ? Number(longitude) : null,
      });

    if (duplicate) {

      // Multer ya guardó las imágenes; hay que limpiarlas.
      if (coverImage) {
        deleteFileIfExists(`/uploads/${coverImage.filename}`);
      }

      galleryImages.forEach((image) => {
        deleteFileIfExists(`/uploads/${image.filename}`);
      });

      return res.status(409).json({
        message:
          "Ya existe un establecimiento con ese nombre en esa ubicación.",
      });

    }


    // =========================
    // CREAR SLUG
    // =========================

    const baseSlug =
      createSlug(name);


    // =========================
    // CREAR ESTABLECIMIENTO
    // =========================

    const store =
      await storesModel.createStore({

        name:
          name.trim(),

        address,

        address_complement:
          address_complement?.trim() || null,

        city_id:
          Number(city_id),

        locality_id:
          Number(locality_id),

        neighborhood_id:
          neighborhood_id
            ? Number(neighborhood_id)
            : null,

        latitude:
          latitude !== null &&
            latitude !== undefined
            ? Number(latitude)
            : null,

        longitude:
          longitude !== null &&
            longitude !== undefined
            ? Number(longitude)
            : null,

        description,

        phone,

        whatsapp,

        email,

        website,

        instagram: (() => {
          const raw = (instagram || "").trim();
          if (!raw) return null;
          if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
          if (raw.includes("instagram.com")) return `https://${raw}`;
          const handle = raw.replace(/^@+/, "");
          return handle ? `https://instagram.com/${handle}` : null;
        })(),

        // =========================
        // RELACIONES
        // =========================

        categories:
          parsedCategories,

        subcategories:
          parsedSubcategories,

        tags:
          parsedTags,

        hours:
          parsedHours,

        coverImage,

        galleryImages,


        slug:
          baseSlug,


        // =========================
        // PROPIETARIO
        // =========================

        owner_user_id:
          req.user.user_id,

      });


    console.log(
      "✅ STORE CREADA:",
      store
    );


    return res.status(201).json({

      message:
        "Establecimiento creado correctamente.",

      store,

    });


  } catch (error) {

    console.error(
      "❌ ERROR CREATE STORE:",
      error
    );


    // Dos registros con el mismo nombre en el mismo instante.
    if (error.code === "23505") {
      return res.status(409).json({
        message:
          "No se pudo crear el establecimiento. Intenta de nuevo.",
      });
    }


    return res.status(500).json({

      message:
        "Error al crear establecimiento.",

    });

  }
};


const getMyStores = async (req, res) => {
  try {

    const stores =
      await storesModel.getStoresByUser(
        req.user.user_id
      );

    res.json(stores);

  } catch (error) {

    console.error(
      "Error getMyStores:",
      error
    );

    res.status(500).json({
      message:
        "Error al obtener tus establecimientos",
    });

  }
};

const updateStore = async (req, res) => {
  try {

    const { store_id } = req.params;

    const {
      name,
      address,
      address_complement,
      description,
      phone,
      whatsapp,
      email,
      website,
    } = req.body;


    if (!name || !name.trim()) {
      return res.status(400).json({
        message:
          "El nombre del establecimiento es obligatorio.",
      });
    }


    const contactError = validateContact({
      phone,
      whatsapp,
      email,
      website,
    });

    if (contactError) {
      return res.status(400).json({
        message: contactError,
      });
    }


    const current =
      await storesModel.getStoreById(
        Number(store_id)
      );

    const nameChanged =
      current.name !== name.trim();

    const addressChanged =
      (current.address || "") !== (address || "");

    if (nameChanged || addressChanged) {

      const duplicate =
        await storesModel.findDuplicateStore({
          name: name.trim(),
          address,
          city_id: current.city_id,
          latitude: current.latitude
            ? Number(current.latitude)
            : null,
          longitude: current.longitude
            ? Number(current.longitude)
            : null,
          excludeStoreId: Number(store_id),
        });

      if (duplicate) {
        return res.status(409).json({
          message:
            "Ya existe un establecimiento con ese nombre en esa ubicación.",
        });
      }

    }


    await storesModel.updateStoreBasicInfo(
      Number(store_id),
      {
        name: name.trim(),
        address,
        address_complement:
          address_complement?.trim() || null,
        description,
        phone,
        whatsapp,
        email,
        website,
      }
    );


    const store =
      await storesModel.getStoreById(
        Number(store_id)
      );

    store.status = getStoreStatus(store.hours);

    store.whatsapp_link =
      store.whatsapp
        ? `https://wa.me/57${store.whatsapp.replace(/\D/g, "")}`
        : null;

    store.price_label =
      store.price_level === 1
        ? "$"
        : store.price_level === 2
          ? "$$"
          : store.price_level === 3
            ? "$$$"
            : store.price_level === 4
              ? "$$$$"
              : null;


    res.json({
      message:
        "Establecimiento actualizado correctamente.",
      store,
    });


  } catch (error) {

    console.error(
      "Error updateStore:",
      error
    );

    res.status(500).json({
      message:
        "Error al actualizar establecimiento.",
    });

  }
};

const updateStoreHours = async (req, res) => {
  try {

    const { store_id } = req.params;

    const { hours } = req.body;

    const parsedHours =
      typeof hours === "string"
        ? JSON.parse(hours)
        : hours || [];


    if (!Array.isArray(parsedHours)) {
      return res.status(400).json({
        message:
          "El formato de horarios no es válido.",
      });
    }


    await storesModel.replaceStoreHours(
      Number(store_id),
      parsedHours
    );


    const store =
      await storesModel.getStoreById(
        Number(store_id)
      );


    res.json({
      message:
        "Horarios actualizados correctamente.",
      hours: store.hours,
    });


  } catch (error) {

    console.error(
      "Error updateStoreHours:",
      error
    );

    res.status(500).json({
      message:
        "Error al actualizar horarios.",
    });

  }
};

const uploadStoreCoverImage = async (req, res) => {
  try {

    const { store_id } = req.params;

    if (!req.file) {
      return res.status(400).json({
        message:
          "Debes enviar una imagen de portada.",
      });
    }


    const oldImageUrl =
      await storesModel.replaceStoreCoverImage(
        Number(store_id),
        req.file
      );


    deleteFileIfExists(oldImageUrl);


    res.json({
      message:
        "Foto de portada actualizada correctamente.",
      coverImage: `/uploads/${req.file.filename}`,
    });


  } catch (error) {

    console.error(
      "Error uploadStoreCoverImage:",
      error
    );

    res.status(500).json({
      message:
        "Error al actualizar la foto de portada.",
    });

  }
};


const uploadStoreGalleryImages = async (req, res) => {
  try {

    const { store_id } = req.params;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message:
          "Debes enviar al menos una imagen.",
      });
    }


    const currentCount =
      await storesModel.getGalleryImagesCount(
        Number(store_id)
      );


    if (
      currentCount + req.files.length >
      MAX_GALLERY_PHOTOS
    ) {

      // Multer ya escribió los archivos en disco;
      // como rechazamos la operación, hay que
      // limpiarlos para no dejar huérfanos.

      req.files.forEach((file) => {
        deleteFileIfExists(
          `/uploads/${file.filename}`
        );
      });

      return res.status(400).json({
        message: `Puedes agregar hasta ${MAX_GALLERY_PHOTOS} fotos en total. Actualmente tienes ${currentCount}.`,
      });

    }


    await storesModel.addGalleryImages(
      Number(store_id),
      req.files
    );


    const store =
      await storesModel.getStoreById(
        Number(store_id)
      );


    res.json({
      message:
        "Fotos agregadas correctamente.",
      images: store.images,
    });


  } catch (error) {

    console.error(
      "Error uploadStoreGalleryImages:",
      error
    );

    res.status(500).json({
      message:
        "Error al agregar fotos a la galería.",
    });

  }
};


const deleteStorePhoto = async (req, res) => {
  try {

    const { store_id, image_id } = req.params;

    const image =
      await storesModel.getImageById(
        Number(image_id)
      );


    if (
      !image ||
      image.store_id !== Number(store_id)
    ) {
      return res.status(404).json({
        message:
          "Imagen no encontrada.",
      });
    }


    if (image.image_type === "cover") {
      return res.status(400).json({
        message:
          "No puedes eliminar la portada. Sube una nueva foto de portada para reemplazarla.",
      });
    }


    const deletedImageUrl =
      await storesModel.deleteStoreImageById(
        Number(image_id)
      );


    deleteFileIfExists(deletedImageUrl);


    res.json({
      message:
        "Imagen eliminada correctamente.",
    });


  } catch (error) {

    console.error(
      "Error deleteStorePhoto:",
      error
    );

    res.status(500).json({
      message:
        "Error al eliminar la imagen.",
    });

  }
};

//EDITAR REDES
const updateStoreSocialLinks = async (req, res) => {
  try {

    const { store_id } = req.params;

    const { social_links } = req.body;

    const parsedLinks =
      typeof social_links === "string"
        ? JSON.parse(social_links)
        : social_links || [];


    if (!Array.isArray(parsedLinks)) {
      return res.status(400).json({
        message:
          "El formato de redes sociales no es válido.",
      });
    }


    await storesModel.replaceStoreSocialLinks(
      Number(store_id),
      parsedLinks
    );


    const store =
      await storesModel.getStoreById(
        Number(store_id)
      );


    res.json({
      message:
        "Redes sociales actualizadas correctamente.",
      social_links: store.social_links,
    });


  } catch (error) {

    console.error(
      "Error updateStoreSocialLinks:",
      error
    );

    res.status(500).json({
      message:
        "Error al actualizar redes sociales.",
    });

  }
};

//gestion de roles de usuarios del establecimiento
const listStoreAdmins = async (req, res) => {
  try {

    const { store_id } = req.params;

    const admins =
      await storesModel.getStoreUsers(
        Number(store_id)
      );

    res.json(admins);


  } catch (error) {

    console.error(
      "Error listStoreAdmins:",
      error
    );

    res.status(500).json({
      message:
        "Error al obtener los administradores.",
    });

  }
};


const addStoreAdmin = async (req, res) => {
  try {

    const { store_id } = req.params;

    const { email, role } = req.body;


    if (!email || !email.trim()) {
      return res.status(400).json({
        message:
          "El correo es obligatorio.",
      });
    }

    if (!["manager", "editor"].includes(role)) {
      return res.status(400).json({
        message:
          "El rol debe ser 'manager' o 'editor'.",
      });
    }


    const user =
      await usersModel.findUserByEmail(
        email.trim()
      );

    if (!user) {
      return res.status(404).json({
        message:
          "No existe ningún usuario registrado con ese correo.",
      });
    }


    const existingRole =
      await storesModel.getUserRoleInStore(
        Number(store_id),
        user.user_id
      );

    if (existingRole) {
      return res.status(400).json({
        message:
          "Este usuario ya tiene un rol asignado en este establecimiento.",
      });
    }


    await storesModel.addStoreUser(
      Number(store_id),
      user.user_id,
      role
    );


    const admins =
      await storesModel.getStoreUsers(
        Number(store_id)
      );


    res.status(201).json({
      message:
        "Administrador agregado correctamente.",
      admins,
    });


  } catch (error) {

    console.error(
      "Error addStoreAdmin:",
      error
    );

    res.status(500).json({
      message:
        "Error al agregar administrador.",
    });

  }
};


const updateStoreAdminRole = async (req, res) => {
  try {

    const { store_id, user_id } = req.params;

    const { role } = req.body;


    if (!["manager", "editor"].includes(role)) {
      return res.status(400).json({
        message:
          "El rol debe ser 'manager' o 'editor'.",
      });
    }


    const currentRole =
      await storesModel.getUserRoleInStore(
        Number(store_id),
        Number(user_id)
      );

    if (!currentRole) {
      return res.status(404).json({
        message:
          "Ese usuario no administra este establecimiento.",
      });
    }

    if (currentRole === "owner") {
      return res.status(400).json({
        message:
          "No puedes cambiar el rol del propietario.",
      });
    }


    const updated =
      await storesModel.updateStoreUserRole(
        Number(store_id),
        Number(user_id),
        role
      );


    res.json({
      message:
        "Rol actualizado correctamente.",
      admin: updated,
    });


  } catch (error) {

    console.error(
      "Error updateStoreAdminRole:",
      error
    );

    res.status(500).json({
      message:
        "Error al actualizar el rol.",
    });

  }
};


const removeStoreAdmin = async (req, res) => {
  try {

    const { store_id, user_id } = req.params;


    const currentRole =
      await storesModel.getUserRoleInStore(
        Number(store_id),
        Number(user_id)
      );

    if (!currentRole) {
      return res.status(404).json({
        message:
          "Ese usuario no administra este establecimiento.",
      });
    }

    if (currentRole === "owner") {
      return res.status(400).json({
        message:
          "No puedes eliminar al propietario del establecimiento.",
      });
    }


    await storesModel.removeStoreUser(
      Number(store_id),
      Number(user_id)
    );


    res.json({
      message:
        "Administrador eliminado correctamente.",
    });


  } catch (error) {

    console.error(
      "Error removeStoreAdmin:",
      error
    );

    res.status(500).json({
      message:
        "Error al eliminar administrador.",
    });

  }
};

//EVENTOS
const listStoreEvents = async (req, res) => {
  try {

    const { store_id } = req.params;

    const events =
      await eventsModel.getEventsByStore(
        Number(store_id)
      );

    res.json(events);


  } catch (error) {

    console.error(
      "Error listStoreEvents:",
      error
    );

    res.status(500).json({
      message:
        "Error al obtener los eventos del establecimiento.",
    });

  }
};

const getStoreTags = async (req, res) => {
  try {

    const { store_id } = req.params;

    const tagIds =
      await storesModel.getStoreTagIds(
        Number(store_id)
      );

    res.json({ tag_ids: tagIds });


  } catch (error) {

    console.error(
      "Error getStoreTags:",
      error
    );

    res.status(500).json({
      message:
        "Error al obtener las características.",
    });

  }
};


const updateStoreTags = async (req, res) => {
  try {

    const { store_id } = req.params;

    const { tag_ids } = req.body;

    const parsedTagIds =
      typeof tag_ids === "string"
        ? JSON.parse(tag_ids)
        : tag_ids || [];


    if (!Array.isArray(parsedTagIds)) {
      return res.status(400).json({
        message:
          "El formato de características no es válido.",
      });
    }


    await storesModel.replaceStoreTags(
      Number(store_id),
      parsedTagIds
    );


    res.json({
      message:
        "Características actualizadas correctamente.",
      tag_ids: parsedTagIds,
    });


  } catch (error) {

    console.error(
      "Error updateStoreTags:",
      error
    );

    res.status(500).json({
      message:
        "Error al actualizar las características.",
    });

  }
};

const uploadStoreVideo = async (req, res) => {

  const discardUploadedFile = () => {
    if (req.file) {
      deleteFileIfExists(`/uploads/${req.file.filename}`);
    }
  };

  try {

    const { store_id } = req.params;

    if (!req.file) {
      return res.status(400).json({
        message: "Debes enviar un video.",
      });
    }

    const videoUrl = `/uploads/${req.file.filename}`;

    const oldVideoUrl =
      await storesModel.replaceStoreVideo(
        Number(store_id),
        videoUrl
      );

    if (oldVideoUrl) {
      deleteFileIfExists(oldVideoUrl);
    }

    res.json({
      message: "Video guardado correctamente.",
      video_url: videoUrl,
    });

  } catch (error) {

    discardUploadedFile();

    console.error("Error uploadStoreVideo:", error);

    res.status(500).json({
      message: "Error al guardar el video.",
    });

  }

};


const removeStoreVideo = async (req, res) => {
  try {

    const { store_id } = req.params;

    const deletedUrl =
      await storesModel.deleteStoreVideo(
        Number(store_id)
      );

    if (!deletedUrl) {
      return res.status(404).json({
        message: "Este establecimiento no tiene video.",
      });
    }

    deleteFileIfExists(deletedUrl);

    res.json({
      message: "Video eliminado correctamente.",
    });

  } catch (error) {

    console.error("Error removeStoreVideo:", error);

    res.status(500).json({
      message: "Error al eliminar el video.",
    });

  }
};

const registerWhatsappClick = async (req, res) => {
  try {
    const { store_id } = req.params;
    await storesModel.incrementWhatsappClicks(Number(store_id));
    res.json({ ok: true });
  } catch (error) {
    console.error("Error registerWhatsappClick:", error);
    res.status(500).json({ message: "Error registrando clic" });
  }
};

const listStorePayments = async (req, res) => {
  try {
    const { store_id } = req.params;
    const payments = await storesModel.getStorePaymentsHistory(Number(store_id));
    res.json(payments);
  } catch (error) {
    console.error("Error listStorePayments:", error);
    res.status(500).json({ message: "Error obteniendo historial de pagos" });
  }
};

const getStoreCategories = async (req, res) => {
  try {
    const { store_id } = req.params;

    const assignments =
      await storesModel.getStoreCategoryAssignments(
        Number(store_id)
      );

    res.json(assignments);
  } catch (error) {
    console.error("Error getStoreCategories:", error);
    res.status(500).json({
      message: "Error al obtener las categorías del establecimiento.",
    });
  }
};

const updateStoreCategories = async (req, res) => {
  try {
    const { store_id } = req.params;
    const { category_ids, subcategory_ids } = req.body;

    const parsedCategoryIds =
      typeof category_ids === "string"
        ? JSON.parse(category_ids)
        : category_ids || [];

    const parsedSubcategoryIds =
      typeof subcategory_ids === "string"
        ? JSON.parse(subcategory_ids)
        : subcategory_ids || [];

    if (!Array.isArray(parsedCategoryIds) || parsedCategoryIds.length === 0) {
      return res.status(400).json({
        message: "Debes seleccionar al menos una categoría.",
      });
    }

    if (!Array.isArray(parsedSubcategoryIds)) {
      return res.status(400).json({
        message: "El formato de subcategorías no es válido.",
      });
    }

    await storesModel.replaceStoreCategoriesAndSubcategories(
      Number(store_id),
      parsedCategoryIds,
      parsedSubcategoryIds
    );

    const updated =
      await storesModel.getStoreCategoryAssignments(
        Number(store_id)
      );

    res.json({
      message: "Categorías y subcategorías actualizadas correctamente.",
      ...updated,
    });
  } catch (error) {
    console.error("Error updateStoreCategories:", error);
    res.status(500).json({
      message: "Error al actualizar categorías y subcategorías.",
    });
  }
};

module.exports = {
  searchStores,
  getStoreById,
  createStore,
  getMyStores,
  updateStore,
  updateStoreHours,
  uploadStoreCoverImage,
  uploadStoreGalleryImages,
  deleteStorePhoto,
  updateStoreSocialLinks,
  listStoreAdmins,
  addStoreAdmin,
  updateStoreAdminRole,
  removeStoreAdmin,
  listStoreEvents,
  getStoreTags,
  updateStoreTags,
  getStoreCategories,
  updateStoreCategories,
  uploadStoreVideo,
  removeStoreVideo,
  registerWhatsappClick,
  listStorePayments,
};