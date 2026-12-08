const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { conflict, unauthorized } = require('../utils/httpError');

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

//Inicio de sesion
async function login({ correo, password }) {
  //El modelo oculta el hash por defecto
  const user = await User.findOne({ correo: correo.toLowerCase()}).select('+password');

  //Msj para indicar cual fue el fallo
  if (!user) {
    throw unauthorized('Correo o contraseña incorrectos');
  }

  const coincide = await bcrypt.compare(password, user.password);
  if (!coincide) {
    throw unauthorized('Correo o contraseña incorrectos');
  }

  //Se genera un token el cual contiene el id y rol del usuario, con una duracion de 1 hora
  const token = jwt.sign(
    { id: user._id, rol: user.rol },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  return { token, user };
}

//Usuario de la sesion actual (el id viene del token ya verificado por el middleware auth)
async function me(id) {
  const user = await User.findById(id);

  //El token es valido pero el usuario ya no existe en la base
  if (!user) {
    throw unauthorized('La sesión ya no es válida');
  }

  return user;
}

module.exports = { register, login, me };