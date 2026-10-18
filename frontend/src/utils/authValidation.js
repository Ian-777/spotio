const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Devuelven un mensaje de error, o null si todo está bien.
export function validateRegisterForm({ name, email, password }) {

  if (name.trim().length < 2) {
    return "Escribe tu nombre (mínimo 2 caracteres).";
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    return "El correo no tiene un formato válido.";
  }

  if (password.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }

  return null;

}

export function validateLoginForm({ email, password }) {

  if (!email.trim() || !password) {
    return "Escribe tu correo y tu contraseña.";
  }

  return null;

}