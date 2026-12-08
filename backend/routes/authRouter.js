const express = require('express');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { registerSchema, loginSchema } = require('../schemas/authSchema');

const router = express.Router();

//POST register
router.post('/register', validate(registerSchema), authController.register);

//POST login
router.post('/login', validate(loginSchema), authController.login);

//GET usuario de la sesion (requiere token)
router.get('/me', auth, authController.me);

module.exports = router;
