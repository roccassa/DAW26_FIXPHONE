const { badRequest } = require('../utils/httpError');

// Mensajes de Joi en español {{#label}} es el nombre del campo
const mensajes = {
  'any.required': '{{#label}} es obligatorio',
  'any.only': '{{#label}} debe ser uno de estos valores: {{#valids}}',
  'string.base': '{{#label}} debe ser texto',
  'string.empty': '{{#label}} no puede estar vacío',
  'string.min': '{{#label}} debe tener al menos {{#limit}} caracteres',
  'string.max': '{{#label}} no puede tener más de {{#limit}} caracteres',
  'string.email': '{{#label}} no tiene un formato de correo válido',
  'string.pattern.base': '{{#label}} no tiene un formato válido',
  'number.base': '{{#label}} debe ser un número',
  'number.min': '{{#label}} no puede ser menor a {{#limit}}',
  'object.unknown': '{{#label}} no está permitido',
  'object.min': 'Debes enviar al menos un campo para actualizar',
};

// Recibe un schema de Joi y devuelve un middleware que valida req.body
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false, // reporta todos los errores
    messages: mensajes,
    errors: { wrap: { label: false } }, // nombres de campo sin comillas
  });

  if (error) {
    const details = error.details.map((d) => d.message);
    return next(badRequest('Datos inválidos', details));
  }

  req.body = value; // body ya limpio y validado
  next();
};

module.exports = validate;