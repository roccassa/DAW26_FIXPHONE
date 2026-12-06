const Joi = require('joi');

// Reglas de cada campo, compartidas por el alta y la edición
const nombre = Joi.string().trim().min(3).max(80).messages({
  'string.base': 'El nombre debe ser texto',
  'string.empty': 'El nombre no puede estar vacío',
  'string.min': 'El nombre debe tener al menos 3 caracteres',
  'string.max': 'El nombre no puede pasar de 80 caracteres',
  'any.required': 'El nombre es obligatorio',
});

const telefono = Joi.string().trim().pattern(/^\d{10}$/).messages({
  'string.base': 'El teléfono debe ser texto',
  'string.empty': 'El teléfono no puede estar vacío',
  'string.pattern.base': 'El teléfono debe tener exactamente 10 dígitos',
  'any.required': 'El teléfono es obligatorio',
});

// Opcional: se permite mandarlo vacío para quitarlo
const correo = Joi.string().trim().lowercase().email().allow('').messages({
  'string.base': 'El correo debe ser texto',
  'string.email': 'El correo no tiene un formato válido',
});

// POST /clientes: nombre y teléfono son obligatorios
const createClienteSchema = Joi.object({
  nombre: nombre.required(),
  telefono: telefono.required(),
  correo,
});

// PATCH /clientes/:id: todo es opcional, pero debe venir al menos un campo
const updateClienteSchema = Joi.object({
  nombre,
  telefono,
  correo,
})
  .min(1)
  .messages({
    'object.min': 'Debes enviar al menos un campo para actualizar',
  });

module.exports = { createClienteSchema, updateClienteSchema };
