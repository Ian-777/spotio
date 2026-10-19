const nodemailer = require("nodemailer");

let transporter = null;

function getTransporter() {

  if (!process.env.SMTP_HOST) {
    return null;
  }

  if (!transporter) {

    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

  }

  return transporter;

}

async function sendPasswordResetCode(to, code) {

  const transport = getTransporter();

  // Sin SMTP: en desarrollo el código se muestra en consola.
  if (!transport) {

    if (process.env.NODE_ENV === "production") {
      throw new Error("SMTP no está configurado.");
    }

    console.log(`🔑 [DEV] Código de recuperación para ${to}: ${code}`);

    return;

  }

  await transport.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Tu código de recuperación de Spotio",
    text:
      `Tu código para restablecer la contraseña es: ${code}\n\n` +
      `Vence en 15 minutos. Si no lo pediste, ignora este mensaje.`,
    html:
      `<p>Tu código para restablecer la contraseña es:</p>` +
      `<p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p>` +
      `<p>Vence en 15 minutos. Si no lo pediste, ignora este mensaje.</p>`,
  });

}

module.exports = {
  sendPasswordResetCode,
};