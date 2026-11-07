const nodemailer = require("nodemailer");

let transporter = null;

const isProduction = () =>
  process.env.NODE_ENV === "production";

const isMailConfigured = () =>
  Boolean(process.env.SMTP_HOST);

function getTransporter() {

  if (!isMailConfigured()) {
    return null;
  }

  if (!transporter) {

    const port = Number(process.env.SMTP_PORT) || 587;

    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: isProduction() && port !== 465,
      auth: process.env.SMTP_USER
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          }
        : undefined,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

  }

  return transporter;

}

// Comprueba la conexión y las credenciales con el proveedor.
// No envía ningún correo.
async function verifyMailer() {

  const transport = getTransporter();

  if (!transport) {

    console.warn(
      isProduction()
        ? "⚠️ SMTP no está configurado: los correos de recuperación NO se enviarán."
        : "ℹ️ SMTP no configurado: en desarrollo los códigos salen por consola."
    );

    return false;

  }

  if (!process.env.MAIL_FROM) {

    console.warn(
      "⚠️ Falta MAIL_FROM: el remitente es obligatorio con SMTP."
    );

    return false;

  }

  try {

    await transport.verify();

    console.log("✅ SMTP listo:", process.env.SMTP_HOST);

    return true;

  } catch (error) {

    console.error("❌ SMTP no responde:", error.message);

    return false;

  }

}

async function sendPasswordResetCode(to, code) {

  const transport = getTransporter();

  // Sin SMTP: en desarrollo el código se muestra en consola.
  if (!transport) {

    if (isProduction()) {
      throw new Error("SMTP no está configurado.");
    }

    console.log(`🔑 [DEV] Código de recuperación para ${to}: ${code}`);

    return;

  }

  if (!process.env.MAIL_FROM) {
    throw new Error("Falta MAIL_FROM.");
  }

  await transport.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: "Tu código de recuperación de Spotio",
    text:
      `Tu código para restablecer la contraseña es: ${code}\n\n` +
      `Vence en 15 minutos. Si no lo pediste, ignora este mensaje: ` +
      `tu contraseña no cambiará.`,
    html:
      `<div style="font-family:Arial,sans-serif;max-width:420px">` +
      `<p>Tu código para restablecer la contraseña de <b>Spotio</b> es:</p>` +
      `<p style="font-size:30px;font-weight:700;letter-spacing:6px;margin:16px 0">${code}</p>` +
      `<p style="color:#666">Vence en 15 minutos. Si no lo pediste, ignora este mensaje: tu contraseña no cambiará.</p>` +
      `</div>`,
  });

}

module.exports = {
  sendPasswordResetCode,
  verifyMailer,
  isMailConfigured,
};