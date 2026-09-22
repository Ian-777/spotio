const usersModel = require("../models/usersModel");

const requireAdmin = async (req, res, next) => {
  try {

    const user =
      await usersModel.findUserById(
        req.user.user_id
      );

    if (!user || !user.is_admin) {
      return res.status(403).json({
        message:
          "No tienes permiso para realizar esta acción.",
      });
    }

    next();

  } catch (error) {

    console.error(
      "Error requireAdmin:",
      error
    );

    res.status(500).json({
      message:
        "Error al verificar permisos de administrador.",
    });

  }
};

module.exports = requireAdmin;