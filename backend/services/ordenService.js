const mongoose = require('mongoose');
const Orden = require('../models/Orden');
const { badRequest, notFound } = require('../utils/httpError');

// Revisa que el id tenga formato válido antes de consultar la base
const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw badRequest('El id no es válido');
  }
};

// Genera el siguiente folio F-0001, F-0002 y asi se va
const generarFolio = async () => {
  const ultima = await Orden.findOne().sort({ folio: -1 }).select('folio');
  const siguiente = ultima ? parseInt(ultima.folio.split('-')[1], 10) + 1 : 1;
  return `F-${String(siguiente).padStart(4, '0')}`;
};

const listar = async () => {
  return Orden.find().sort({ createdAt: -1 });
};

const obtenerPorId = async (id) => {
  validarId(id);
  const orden = await Orden.findById(id);
  if (!orden) throw notFound('Orden no encontrada');
  return orden;
};

const crear = async (datos) => {
  const folio = await generarFolio();
  return Orden.create({ ...datos, folio });
};

const actualizar = async (id, datos) => {
  validarId(id);
  const orden = await Orden.findByIdAndUpdate(id, datos, {
    new: true,
    runValidators: true,
  });
  if (!orden) throw notFound('Orden no encontrada');
  return orden;
};

const eliminar = async (id) => {
  validarId(id);
  const orden = await Orden.findByIdAndDelete(id);
  if (!orden) throw notFound('Orden no encontrada');
  return orden;
};

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };