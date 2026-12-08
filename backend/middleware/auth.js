const jwt = require('jsonwebtoken');
const { unauthorized } = require('../utils/httpError');

// Protege una ruta: exige el encabezado "Authorization: Bearer <token>".
// Si el token falta, es inválido o ya expiró, responde 401.
// Si es válido, deja los datos del usuario en req.user para los controllers.
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(unauthorized('Debes iniciar sesión para realizar esta acción'));
  }

  try {
    // verify revisa la firma con JWT_SECRET y la fecha de expiración
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, rol: payload.rol };
    next();
  } catch (error) {
    next(unauthorized('Token inválido o expirado, inicia sesión de nuevo'));
  }
}

module.exports = auth;
