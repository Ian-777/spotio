const rateLimit = require("express-rate-limit");

// Login: 10 intentos fallidos cada 15 minutos por IP.
// Los intentos exitosos no cuentan.
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message:
            "Demasiados intentos. Intenta de nuevo en unos minutos.",
    },
});

// Registro: 10 cuentas por hora por IP.
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message:
            "Demasiados registros desde esta conexión. Intenta más tarde.",
    },
});

module.exports = {
    loginLimiter,
    registerLimiter,
};