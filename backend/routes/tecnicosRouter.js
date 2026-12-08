const express = require('express');
const tecnicosController = require('../controllers/tecnicosController');
const validate = require('../middleware/validate');
const { createTecnicoSchema, updateTecnicoSchema } = require('../schemas/tecnicoSchema');

const router = express.Router();

// Lectura
router.get('/', tecnicosController.listar);
router.get('/:id', tecnicosController.obtener);

// Escritura: el body se valida con Joi antes de llegar al controller
// (la protección con token la agrega el middleware auth en A9)
router.post('/', validate(createTecnicoSchema), tecnicosController.crear);
router.patch('/:id', validate(updateTecnicoSchema), tecnicosController.actualizar);
router.delete('/:id', tecnicosController.eliminar);

module.exports = router;
