const Joi = require('joi');
const { ESPECIALIDADES } = require('../models/Tecnico');

// Reglas de cada campo, compartidas por el alta y la edición
const nombre = Joi.string().trim().min(3).max(80).messages({
  'string.base': 'El nombre debe ser texto',
  'string.empty': 'El nombre no puede estar vacío',
  'string.min': 'El nombre debe tener al menos 3 caracteres',
  'string.max': 'El nombre no puede pasar de 80 caracteres',
  'any.required': 'El nombre es obligatorio',
});

const especialidad = Joi.string()
  .valid(...ESPECIALIDADES)
  .messages({
    'string.base': 'La especialidad debe ser texto',
    'any.only': `La especialidad debe ser una de: ${ESPECIALIDADES.join(', ')}`,
  });

const activo = Joi.boolean().messages({
  'boolean.base': 'El campo activo debe ser verdadero o falso',
});

// POST /tecnicos: solo el nombre es obligatorio
// (especialidad y activo toman su valor por defecto del modelo)
const createTecnicoSchema = Joi.object({
  nombre: nombre.required(),
  especialidad,
  activo,
});

// PATCH /tecnicos/:id: todo es opcional, pero debe venir al menos un campo
const updateTecnicoSchema = Joi.object({
  nombre,
  especialidad,
  activo,
})
  .min(1)
  .messages({
    'object.min': 'Debes enviar al menos un campo para actualizar',
  });

module.exports = { createTecnicoSchema, updateTecnicoSchema };
