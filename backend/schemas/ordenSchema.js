const Joi = require('joi');
const { ESTADOS } = require('../models/Orden');

const objectId = Joi.string()
  .hex()
  .length(24)
  .messages({
    'string.hex': '{{#label}} debe ser un id válido',
    'string.length': '{{#label}} debe ser un id válido',
  });

// POST campos obligatorios completos
const crearOrdenSchema = Joi.object({
  marca: Joi.string().trim().min(2).max(50).required(),
  modelo: Joi.string().trim().min(1).max(80).required(),
  falla: Joi.string().trim().min(5).max(500).required(),
  costoManoObra: Joi.number().min(0).default(0),
  costoRefacciones: Joi.number().min(0).default(0),
  cliente: objectId.required(),
  tecnico: objectId.required(),
});

// PATCH todo opcional pero al menos un campo
const actualizarOrdenSchema = Joi.object({
  marca: Joi.string().trim().min(2).max(50),
  modelo: Joi.string().trim().min(1).max(80),
  falla: Joi.string().trim().min(5).max(500),
  costoManoObra: Joi.number().min(0),
  costoRefacciones: Joi.number().min(0),
  cliente: objectId,
  tecnico: objectId,
}).min(1);


const cambiarEstadoSchema = Joi.object({
  estado: Joi.string()
    .valid(...ESTADOS)
    .required()
    .messages({
      'string.base': 'El estado debe ser texto',
      'any.only': `El estado debe ser uno de: ${ESTADOS.join(', ')}`,
      'any.required': 'El estado es obligatorio',
    }),
});

module.exports = { crearOrdenSchema, actualizarOrdenSchema, cambiarEstadoSchema };