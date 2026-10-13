const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Devuelve un mensaje de error, o null si todo está bien.
const validateContact = ({
  phone,
  whatsapp,
  email,
  website,
}) => {

  const clean = (value) =>
    typeof value === "string" ? value.trim() : "";

  const p = clean(phone);
  const w = clean(whatsapp);
  const e = clean(email);
  const s = clean(website);

  if (!p && !w && !e && !s) {
    return "Agrega al menos un medio de contacto.";
  }

  if (e && !EMAIL_REGEX.test(e)) {
    return "El correo no tiene un formato válido.";
  }

  if (s && (/\s/.test(s) || !s.includes("."))) {
    return "El sitio web no tiene un formato válido.";
  }

  return null;

};

module.exports = {
  validateContact,
};