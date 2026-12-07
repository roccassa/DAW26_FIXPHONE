const express = require('express');
const clientesController = require('../controllers/clientesController');
const validate = require('../middleware/validate');
const { createClienteSchema, updateClienteSchema } = require('../schemas/clienteSchema');

const router = express.Router();

// Lectura
router.get('/', clientesController.listar);
router.get('/:id', clientesController.obtener);

// Escritura: el body se valida con Joi antes de llegar al controller
// (la protección con token la agrega el middleware auth en A9)
router.post('/', validate(createClienteSchema), clientesController.crear);
router.patch('/:id', validate(updateClienteSchema), clientesController.actualizar);
router.delete('/:id', clientesController.eliminar);

module.exports = router;
