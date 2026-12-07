const mongoose = require('mongoose');
const Orden = require('../models/Orden');
const { ESTADOS } = Orden;
const { badRequest, notFound } = require('../utils/httpError');

// Revisa que el id tenga formato válido antes de consultar la base
const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw badRequest('El id no es válido');
  }
};


const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Genera el siguiente folio: F-0001, F-0002 y asi se va :3
const generarFolio = async () => {
  const ultima = await Orden.findOne().sort({ folio: -1 }).select('folio');
  const siguiente = ultima ? parseInt(ultima.folio.split('-')[1], 10) + 1 : 1;
  return `F-${String(siguiente).padStart(4, '0')}`;
};

const listar = async (query = {}) => {
  const { search, estado, tecnico, marca } = query;

  // Paginación, page mínimo 1, limit entre 1 y 100 que por defecto son 10
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);

  const filtro = {};

  // Búsqueda por folio o modelo 
  if (search && search.trim()) {
    const regex = new RegExp(escapar(search.trim()), 'i');
    filtro.$or = [{ folio: regex }, { modelo: regex }];
  }

  // Filtro 1 estado
  if (estado) {
    if (!ESTADOS.includes(estado)) {
      throw badRequest(`Estado inválido. Valores permitidos: ${ESTADOS.join(', ')}`);
    }
    filtro.estado = estado;
  }

  // Filtro 2 técnico
  if (tecnico) {
    validarId(tecnico);
    filtro.tecnico = tecnico;
  }

  // Filtro 3 marca coincidencia exacta
  if (marca && marca.trim()) {
    filtro.marca = new RegExp(`^${escapar(marca.trim())}$`, 'i');
  }

  const [data, total] = await Promise.all([
    Orden.find(filtro)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Orden.countDocuments(filtro),
  ]);

  return {
    data,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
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