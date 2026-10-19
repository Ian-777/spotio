const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeEmail = (email) =>
  typeof email === "string"
    ? email.trim().toLowerCase()
    : "";

// Devuelven un mensaje de error, o null si todo está bien.
const validateRegister = ({ name, email, password }) => {

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Datos de registro no válidos.";
  }

  const cleanName = name.trim();
  const cleanEmail = normalizeEmail(email);

  if (cleanName.length < 2 || cleanName.length > 100) {
    return "El nombre debe tener entre 2 y 100 caracteres.";
  }

  if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 150) {
    return "El correo no tiene un formato válido.";
  }

  if (password.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return "La contraseña es demasiado larga (máximo 72 caracteres).";
  }

  return null;

};

const validateLogin = ({ email, password }) => {

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Escribe tu correo y tu contraseña.";
  }

  return null;

};

const validateNewPassword = (password) => {

  if (typeof password !== "string") {
    return "Datos no válidos.";
  }

  if (password.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return "La contraseña es demasiado larga (máximo 72 caracteres).";
  }

  return null;

};

module.exports = {
  normalizeEmail,
  validateRegister,
  validateLogin,
  validateNewPassword,
};