const ordenService = require('../services/ordenService');

// El controller recibe la petición, llama al service y responde
// Los errores se mandan al errorHandler con next error
// Misma forma que Clientes y Técnicos:
// listar -> { data, page, limit, total, totalPages }, obtener -> { data }
// crear, actualizar, eliminar y cambiar estado -> { message, data }

const listar = async (req, res, next) => {
  try {
    const resultado = await ordenService.listar(req.query);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

const obtenerPorId = async (req, res, next) => {
  try {
    const orden = await ordenService.obtenerPorId(req.params.id);
    res.status(200).json({ data: orden });
  } catch (error) {
    next(error);
  }
};

const crear = async (req, res, next) => {
  try {
    const orden = await ordenService.crear(req.body);
    res.status(201).json({ message: 'Orden creada correctamente', data: orden });
  } catch (error) {
    next(error);
  }
};

const actualizar = async (req, res, next) => {
  try {
    const orden = await ordenService.actualizar(req.params.id, req.body);
    res.status(200).json({ message: 'Orden actualizada correctamente', data: orden });
  } catch (error) {
    next(error);
  }
};

const eliminar = async (req, res, next) => {
  try {
    const orden = await ordenService.eliminar(req.params.id);
    res.status(200).json({ message: 'Orden eliminada correctamente', data: orden });
  } catch (error) {
    next(error);
  }
};

// PATCH /:id/estado avanza la orden al siguiente estado
const cambiarEstado = async (req, res, next) => {
  try {
    const orden = await ordenService.cambiarEstado(req.params.id, req.body.estado);
    res.status(200).json({ message: `Estado cambiado a "${orden.estado}"`, data: orden });
  } catch (error) {
    next(error);
  }
};

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar, cambiarEstado };