const mongoose = require('mongoose');
const Cliente = require('../models/Cliente');
const Orden = require('../models/Orden');
const { badRequest, notFound, conflict } = require('../utils/httpError');

// Revisa que el id tenga formato de ObjectId antes de consultar la base
const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw badRequest('El id del cliente no es válido');
  }
};

// Escapa los caracteres especiales para usar el texto dentro de una RegExp
const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Lista los clientes ordenados por nombre.
// Con ?search= busca por nombre o teléfono (sirve para el select del formulario de Orden)
const listar = async (query = {}) => {
  const filtro = {};

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapar(query.search.trim()), 'i');
    filtro.$or = [{ nombre: regex }, { telefono: regex }];
  }

  return Cliente.find(filtro).sort({ nombre: 1 });
};

const obtenerPorId = async (id) => {
  validarId(id);
  const cliente = await Cliente.findById(id);
  if (!cliente) throw notFound('Cliente no encontrado');
  return cliente;
};

const crear = async (datos) => {
  return Cliente.create(datos);
};

const actualizar = async (id, datos) => {
  validarId(id);
  const cliente = await Cliente.findByIdAndUpdate(id, datos, {
    returnDocument: 'after', // devuelve el documento ya modificado
    runValidators: true, // aplica las reglas del modelo también al editar
  });
  if (!cliente) throw notFound('Cliente no encontrado');
  return cliente;
};

// Integridad: no se borra un cliente que tenga órdenes, porque esas órdenes
// quedarían apuntando a un documento que ya no existe
const eliminar = async (id) => {
  const cliente = await obtenerPorId(id); // 400 si el id es inválido, 404 si no existe

  const enUso = await Orden.exists({ cliente: id });
  if (enUso) {
    throw conflict('No se puede eliminar el cliente porque tiene órdenes registradas');
  }

  await Cliente.findByIdAndDelete(id);
  return cliente;
};

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };
