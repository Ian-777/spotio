const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const usersModel = require("../models/usersModel");

const {
  normalizeEmail,
  validateRegister,
  validateLogin,
} = require("../utils/authValidation");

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

module.exports = {
  register,
  login,
  me,
};