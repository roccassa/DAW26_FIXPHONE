const { badRequest } = require('../utils/httpError');

// Recibe un schema de Joi y devuelve un middleware que valida req.body :3
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false, // reporta todos los errores
  });

  if (error) {
    const details = error.details.map((d) => d.message);
    return next(badRequest('Datos inválidos', details));
  }

  req.body = value; 
  next();
};

module.exports = validate;