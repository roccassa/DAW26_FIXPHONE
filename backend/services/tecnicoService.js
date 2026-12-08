const mongoose = require('mongoose');
const Tecnico = require('../models/Tecnico');
const { ESPECIALIDADES } = Tecnico;
const Orden = require('../models/Orden');
const { badRequest, notFound, conflict } = require('../utils/httpError');

// Revisa que el id tenga formato de ObjectId antes de consultar la base
const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw badRequest('El id del técnico no es válido');
  }
};

// Escapa los caracteres especiales para usar el texto dentro de una RegExp
const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Lista los técnicos ordenados por nombre. Filtros opcionales:
//   ?search=        busca por nombre
//   ?especialidad=  pantallas | baterias | software | placa | general
//   ?activo=        true | false (el formulario de Orden pide solo los activos)
const listar = async (query = {}) => {
  const { search, especialidad, activo } = query;
  const filtro = {};

  if (search && search.trim()) {
    filtro.nombre = new RegExp(escapar(search.trim()), 'i');
  }

  if (especialidad) {
    if (!ESPECIALIDADES.includes(especialidad)) {
      throw badRequest(`Especialidad inválida. Valores permitidos: ${ESPECIALIDADES.join(', ')}`);
    }
    filtro.especialidad = especialidad;
  }

  // En la URL todo llega como texto, por eso se compara con 'true' / 'false'
  if (activo !== undefined) {
    if (activo !== 'true' && activo !== 'false') {
      throw badRequest('El filtro activo debe ser true o false');
    }
    filtro.activo = activo === 'true';
  }

  return Tecnico.find(filtro).sort({ nombre: 1 });
};

const obtenerPorId = async (id) => {
  validarId(id);
  const tecnico = await Tecnico.findById(id);
  if (!tecnico) throw notFound('Técnico no encontrado');
  return tecnico;
};

const crear = async (datos) => {
  return Tecnico.create(datos);
};

const actualizar = async (id, datos) => {
  validarId(id);
  const tecnico = await Tecnico.findByIdAndUpdate(id, datos, {
    returnDocument: 'after', // devuelve el documento ya modificado
    runValidators: true, // aplica las reglas del modelo también al editar
  });
  if (!tecnico) throw notFound('Técnico no encontrado');
  return tecnico;
};

// Integridad: no se borra un técnico que tenga órdenes asignadas.
// Si ya no trabaja en el taller, se edita con activo: false
const eliminar = async (id) => {
  const tecnico = await obtenerPorId(id); // 400 si el id es inválido, 404 si no existe

  const enUso = await Orden.exists({ tecnico: id });
  if (enUso) {
    throw conflict(
      'No se puede eliminar el técnico porque tiene órdenes asignadas; márcalo como inactivo'
    );
  }

  await Tecnico.findByIdAndDelete(id);
  return tecnico;
};

// La usa ordenService al crear o editar una orden:
// 404 si el técnico no existe y 409 si está inactivo
const verificarDisponible = async (id) => {
  const tecnico = await obtenerPorId(id);
  if (!tecnico.activo) {
    throw conflict(`El técnico ${tecnico.nombre} está inactivo y no puede recibir órdenes`);
  }
  return tecnico;
};

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar, verificarDisponible };
