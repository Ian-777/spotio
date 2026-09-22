const storesModel = require("../models/storesModel");

const requireStoreRole = (allowedRoles) => {

  return async (req, res, next) => {
    try {

      const { store_id } = req.params;

      const role = await storesModel.getUserRoleInStore(
        Number(store_id),
        req.user.user_id
      );

      if (!role) {
        return res.status(403).json({
          message:
            "No tienes permiso sobre este establecimiento.",
        });
      }

      if (!allowedRoles.includes(role)) {
        return res.status(403).json({
          message:
            "Tu rol no tiene permiso para realizar esta acción.",
        });
      }

      req.storeRole = role;

      next();

    } catch (error) {

      console.error(
        "Error requireStoreRole:",
        error
      );

      res.status(500).json({
        message:
          "Error al verificar permisos sobre el establecimiento.",
      });

    }
  };

};

module.exports = requireStoreRole;