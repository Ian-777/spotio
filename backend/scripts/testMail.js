require("dotenv").config();

const {
  sendPasswordResetCode,
  verifyMailer,
  isMailConfigured,
} = require("../src/utils/mailer");

async function main() {

  const to = process.argv[2];

  if (!to) {
    throw new Error("Uso: node scripts/testMail.js correo@ejemplo.com");
  }

  console.log("SMTP configurado:", isMailConfigured());
  console.log("Remitente:", process.env.MAIL_FROM || "(sin MAIL_FROM)");

  const ok = await verifyMailer();

  if (isMailConfigured() && !ok) {
    throw new Error("La conexión con el proveedor falló. Revisa las variables.");
  }

  await sendPasswordResetCode(to, "000000");

  console.log(
    isMailConfigured()
      ? `✅ Correo de prueba enviado a ${to}. Revisa la bandeja y el spam.`
      : "ℹ️ Sin SMTP: el código de prueba salió por consola."
  );

}

main().catch((error) => {
  console.error("\nERROR:", error.message);
  process.exitCode = 1;
});