const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const usersModel = require("../models/usersModel");

const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(process.env.GOOGLE_WEB_CLIENT_ID);

const {
  normalizeEmail,
  validateRegister,
  validateLogin,
  validateNewPassword,
} = require("../utils/authValidation");

const passwordResetModel = require("../models/passwordResetModel");

const { sendPasswordResetCode } = require("../utils/mailer");

const RESET_MINUTES = 15;
const MAX_RESET_ATTEMPTS = 5;

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const validationError = validateRegister({
      name,
      email,
      password,
    });

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const cleanEmail = normalizeEmail(email);

    const existingUser = await usersModel.findUserByEmail(cleanEmail);

    if (existingUser) {
      return res.status(400).json({
        message: "El correo ya está registrado",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await usersModel.createUser(
      name.trim(),
      cleanEmail,
      hashedPassword
    );

    const token = jwt.sign(
      {
        user_id: user.user_id,
        tv: 0,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.status(201).json({
      token,
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error al registrar usuario",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const validationError = validateLogin({ email, password });

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const user = await usersModel.findUserByEmail(
      normalizeEmail(email)
    );

    if (!user) {
      return res.status(400).json({
        message: "Correo o contraseña incorrectos",
      });
    }

    const validPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!validPassword) {
      return res.status(400).json({
        message: "Correo o contraseña incorrectos",
      });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        tv: user.token_version,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.json({
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error al iniciar sesión",
    });
  }
};

const me = async (req, res) => {
  try {
    const user = await usersModel.findUserById(
      req.user.user_id
    );

    if (!user) {
      return res.status(404).json({
        message: "Usuario no encontrado",
      });
    }

    res.json({
      user_id: user.user_id,
      name: user.name,
      email: user.email,
      is_admin: Boolean(user.is_admin),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error al obtener el usuario",
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Misma respuesta exista o no la cuenta.
    const genericResponse = {
      message:
        "Si el correo está registrado, te enviamos un código.",
    };

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Escribe tu correo.",
      });
    }

    const user = await usersModel.findUserByEmail(
      normalizeEmail(email)
    );

    if (!user) {
      return res.json(genericResponse);
    }

    // Código de 6 dígitos criptográficamente aleatorio.
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");

    const codeHash = await bcrypt.hash(code, 10);

    await passwordResetModel.createReset(
      user.user_id,
      codeHash,
      RESET_MINUTES
    );

    // Sin await: no retrasa la respuesta, así no se nota
    // por el tiempo si la cuenta existe o no.
    sendPasswordResetCode(user.email, code).catch((error) => {
      console.error("Error enviando correo de recuperación:", error);
    });

    res.json(genericResponse);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error al solicitar el código",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    const invalid = {
      message: "Código inválido o vencido.",
    };

    if (
      typeof email !== "string" ||
      typeof code !== "string" ||
      !email.trim() ||
      !code.trim()
    ) {
      return res.status(400).json({
        message: "Completa todos los campos.",
      });
    }

    const passwordError = validateNewPassword(newPassword);

    if (passwordError) {
      return res.status(400).json({
        message: passwordError,
      });
    }

    const user = await usersModel.findUserByEmail(
      normalizeEmail(email)
    );

    if (!user) {
      return res.status(400).json(invalid);
    }

    const reset = await passwordResetModel.getActiveReset(
      user.user_id
    );

    if (!reset || reset.attempts >= MAX_RESET_ATTEMPTS) {
      return res.status(400).json(invalid);
    }

    const validCode = await bcrypt.compare(
      code.trim(),
      reset.code_hash
    );

    if (!validCode) {
      await passwordResetModel.incrementAttempts(reset.reset_id);

      return res.status(400).json(invalid);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await passwordResetModel.applyReset(
      user.user_id,
      hashedPassword
    );

    res.json({
      message: "Contraseña actualizada. Ya puedes iniciar sesión.",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error al restablecer la contraseña",
    });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken || typeof idToken !== "string") {
      return res.status(400).json({
        message: "Token de Google requerido.",
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_WEB_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email || !payload.email_verified) {
      return res.status(400).json({
        message: "No se pudo verificar el correo de Google.",
      });
    }

    const cleanEmail = normalizeEmail(payload.email);
    const displayName =
      (payload.name && payload.name.trim()) ||
      cleanEmail.split("@")[0];

    let user = await usersModel.findUserByEmail(cleanEmail);

    if (!user) {
      const randomSecret = crypto.randomBytes(32).toString("hex");
      const hashedPassword = await bcrypt.hash(randomSecret, 10);

      user = await usersModel.createGoogleUser(
        displayName,
        cleanEmail,
        hashedPassword
      );
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        tv: user.token_version ?? 0,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.json({
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("ERROR GOOGLE LOGIN:", error);

    res.status(401).json({
      message: "No se pudo iniciar sesión con Google.",
    });
  }
};

module.exports = {
  register,
  login,
  googleLogin,
  me,
  forgotPassword,
  resetPassword,
};