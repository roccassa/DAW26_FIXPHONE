const express = require('express');
const ordenesController = require('../controllers/ordenesController');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const {
  crearOrdenSchema,
  actualizarOrdenSchema,
  cambiarEstadoSchema,
} = require('../schemas/ordenSchema');

const router = express.Router();

// Lectura
router.get('/', ordenesController.listar);
router.get('/:id', ordenesController.obtenerPorId);

// primero se exige sesión y luego se valida el body con Joi
router.post('/', auth, validate(crearOrdenSchema), ordenesController.crear);
router.patch('/:id', auth, validate(actualizarOrdenSchema), ordenesController.actualizar);
// Acción de negocio: avanzar el estado (recibido -> diagnostico -> reparacion -> listo -> entregado)
router.patch('/:id/estado', auth, validate(cambiarEstadoSchema), ordenesController.cambiarEstado);
router.delete('/:id', auth, ordenesController.eliminar);

module.exports = router;