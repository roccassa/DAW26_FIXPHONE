const clienteService = require('../services/clienteService');

// El controller solo traduce HTTP <-> service: lee req, llama al service y responde.
// Express 5 manda solo los errores de las funciones async al errorHandler,
// por eso no hace falta try/catch aquí.

// GET /api/v1/clientes
const listar = async (req, res) => {
  const clientes = await clienteService.listar(req.query);
  res.json({ data: clientes, total: clientes.length });
};

// GET /api/v1/clientes/:id
const obtener = async (req, res) => {
  const cliente = await clienteService.obtenerPorId(req.params.id);
  res.json({ data: cliente });
};

// POST /api/v1/clientes
const crear = async (req, res) => {
  const cliente = await clienteService.crear(req.body);
  res.status(201).json({ message: 'Cliente creado', data: cliente });
};

// PATCH /api/v1/clientes/:id
const actualizar = async (req, res) => {
  const cliente = await clienteService.actualizar(req.params.id, req.body);
  res.json({ message: 'Cliente actualizado', data: cliente });
};

// DELETE /api/v1/clientes/:id
const eliminar = async (req, res) => {
  const cliente = await clienteService.eliminar(req.params.id);
  res.json({ message: 'Cliente eliminado', data: cliente });
};

module.exports = { listar, obtener, crear, actualizar, eliminar };
