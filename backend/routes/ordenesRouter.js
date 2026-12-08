const express = require('express');
const ordenesController = require('../controllers/ordenesController');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { crearOrdenSchema, actualizarOrdenSchema } = require('../schemas/ordenSchema');

const router = express.Router();

// Lectura
router.get('/', ordenesController.listar);
router.get('/:id', ordenesController.obtenerPorId);

// primero se exige sesión y luego se valida el body con Joi
router.post('/', auth, validate(crearOrdenSchema), ordenesController.crear);
router.patch('/:id', auth, validate(actualizarOrdenSchema), ordenesController.actualizar);
router.delete('/:id', auth, ordenesController.eliminar);

module.exports = router;