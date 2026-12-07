const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { conflict } = require('../utils/httpError');

const SALT_ROUNDS = 10;

// Registra un usuario nuevo. Si el correo existe lanza un error 409
async function register({ nombre, correo, password }) {
  const existente = await User.findOne({ correo: correo.toLowerCase() });
  if (existente) {
    throw conflict('Ya existe un usuario registrado con ese correo');
  }

  // Nunca se guarda la contraseña en texto plano, solo su hash
  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  // El rol no se recibe del cliente
  const user = await User.create({ nombre, correo, password: hash });

  // toJSON del modelo elimina el hash
  return user;
}

module.exports = { register };