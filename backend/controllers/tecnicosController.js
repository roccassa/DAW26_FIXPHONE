const tecnicoService = require('../services/tecnicoService');

// El controller solo traduce HTTP <-> service: lee req, llama al service y responde.
// Express 5 manda solo los errores de las funciones async al errorHandler,
// por eso no hace falta try/catch aquí.

// GET /api/v1/tecnicos
const listar = async (req, res) => {
  const tecnicos = await tecnicoService.listar(req.query);
  res.json({ data: tecnicos, total: tecnicos.length });
};

// GET /api/v1/tecnicos/:id
const obtener = async (req, res) => {
  const tecnico = await tecnicoService.obtenerPorId(req.params.id);
  res.json({ data: tecnico });
};

// POST /api/v1/tecnicos
const crear = async (req, res) => {
  const tecnico = await tecnicoService.crear(req.body);
  res.status(201).json({ message: 'Técnico creado', data: tecnico });
};

// PATCH /api/v1/tecnicos/:id
const actualizar = async (req, res) => {
  const tecnico = await tecnicoService.actualizar(req.params.id, req.body);
  res.json({ message: 'Técnico actualizado', data: tecnico });
};

// DELETE /api/v1/tecnicos/:id
const eliminar = async (req, res) => {
  const tecnico = await tecnicoService.eliminar(req.params.id);
  res.json({ message: 'Técnico eliminado', data: tecnico });
};

module.exports = { listar, obtener, crear, actualizar, eliminar };
