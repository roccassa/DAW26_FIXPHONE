const express = require('express');
const clientesController = require('../controllers/clientesController');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { createClienteSchema, updateClienteSchema } = require('../schemas/clienteSchema');

const router = express.Router();

// Lectura
router.get('/', clientesController.listar);
router.get('/:id', clientesController.obtener);

// Escritura: primero se exige sesión (401 sin token) y luego se valida el body con Joi
router.post('/', auth, validate(createClienteSchema), clientesController.crear);
router.patch('/:id', auth, validate(updateClienteSchema), clientesController.actualizar);
router.delete('/:id', auth, clientesController.eliminar);

module.exports = router;
