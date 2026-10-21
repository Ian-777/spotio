const jwt = require("jsonwebtoken");

const usersModel = require("../models/usersModel");

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "No autorizado. Token no proporcionado.",
    });
  }

  const token = authHeader.split(" ")[1];

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      message: "No autorizado. Token inválido o expirado.",
    });
  }

  try {
    const currentVersion =
      await usersModel.findTokenVersion(decoded.user_id);

    // Usuario borrado, o sesión invalidada por cambio de contraseña.
    // Los tokens antiguos sin "tv" cuentan como versión 0.
    if (
      currentVersion === null ||
      (decoded.tv ?? 0) !== currentVersion
    ) {
      return res.status(401).json({
        message: "Sesión expirada. Inicia sesión de nuevo.",
      });
    }

    req.user = {
      user_id: decoded.user_id,
    };

    next();
  } catch (error) {
    console.error("Error authMiddleware:", error);

    return res.status(500).json({
      message: "Error al verificar la sesión.",
    });
  }
};

module.exports = authMiddleware;