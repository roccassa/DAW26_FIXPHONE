const express = require('express');
const tecnicosController = require('../controllers/tecnicosController');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { createTecnicoSchema, updateTecnicoSchema } = require('../schemas/tecnicoSchema');

const router = express.Router();

// Lectura
router.get('/', tecnicosController.listar);
router.get('/:id', tecnicosController.obtener);

// Escritura: primero se exige sesión (401 sin token) y luego se valida el body con Joi
router.post('/', auth, validate(createTecnicoSchema), tecnicosController.crear);
router.patch('/:id', auth, validate(updateTecnicoSchema), tecnicosController.actualizar);
router.delete('/:id', auth, tecnicosController.eliminar);

module.exports = router;
