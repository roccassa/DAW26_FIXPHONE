const mongoose = require('mongoose');
const Orden = require('../models/Orden');
require('../models/Cliente');
require('../models/Tecnico');
const { ESTADOS } = Orden;
const { badRequest, notFound } = require('../utils/httpError');
const clienteService = require('./clienteService');
const tecnicoService = require('./tecnicoService');

// Revisa que el id tenga formato válido antes de consultar la base
const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw badRequest('El id no es válido');
  }
};

// Escapa caracteres especiales para usar texto del usuario dentro de una regex
const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Genera el siguiente folio: F-0001, F-0002, ...
const generarFolio = async () => {
  const ultima = await Orden.findOne().sort({ folio: -1 }).select('folio');
  const siguiente = ultima ? parseInt(ultima.folio.split('-')[1], 10) + 1 : 1;
  return `F-${String(siguiente).padStart(4, '0')}`;
};

const listar = async (query = {}) => {
  const { search, estado, tecnico, marca } = query;

  // Paginación: page mínimo 1, limit entre 1 y 100 (por defecto 10)
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);

  const filtro = {};

  // Búsqueda por folio o modelo (sin importar mayúsculas)
  if (search && search.trim()) {
    const regex = new RegExp(escapar(search.trim()), 'i');
    filtro.$or = [{ folio: regex }, { modelo: regex }];
  }

  // Filtro 1: estado
  if (estado) {
    if (!ESTADOS.includes(estado)) {
      throw badRequest(`Estado inválido. Valores permitidos: ${ESTADOS.join(', ')}`);
    }
    filtro.estado = estado;
  }

  // Filtro 2: técnico
  if (tecnico) {
    validarId(tecnico);
    filtro.tecnico = tecnico;
  }

  // Filtro 3: marca (coincidencia exacta, sin importar mayúsculas)
  if (marca && marca.trim()) {
    filtro.marca = new RegExp(`^${escapar(marca.trim())}$`, 'i');
  }

  const [data, total] = await Promise.all([
    Orden.find(filtro)
      .populate('cliente', 'nombre telefono correo')
      .populate('tecnico', 'nombre especialidad activo')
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
  const orden = await Orden.findById(id)
    .populate('cliente', 'nombre telefono correo')
    .populate('tecnico', 'nombre especialidad activo');
  if (!orden) throw notFound('Orden no encontrada');
  return orden;
};

const crear = async (datos) => {
  // Integridad: 404 si el cliente o el técnico no existen, 409 si el técnico está inactivo
  await clienteService.obtenerPorId(datos.cliente);
  await tecnicoService.verificarDisponible(datos.tecnico);

  const folio = await generarFolio();
  return Orden.create({ ...datos, folio });
};

const actualizar = async (id, datos) => {
  validarId(id);

  // Integridad: solo se revisan las referencias que vienen en el body
  if (datos.cliente || datos.tecnico) {
    // Sin populate: aquí solo se necesita el id del técnico actual para compararlo
    const actual = await Orden.findById(id).select('tecnico');
    if (!actual) throw notFound('Orden no encontrada');
    if (datos.cliente) await clienteService.obtenerPorId(datos.cliente);
    // Solo se exige técnico activo si se cambia de técnico; así una orden vieja
    // de un técnico que ya se dio de baja todavía se puede editar
    if (datos.tecnico && datos.tecnico !== String(actual.tecnico)) {
      await tecnicoService.verificarDisponible(datos.tecnico);
    }
  }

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