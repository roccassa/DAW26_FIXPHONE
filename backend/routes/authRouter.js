const express = require('express');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { registerSchema, loginSchema } = require('../schemas/authSchema');

const router = express.Router();

//POST register
router.post('/register', validate(registerSchema), authController.register);

//POST login
router.post('/login', validate(loginSchema), authController.login);

module.exports = router;
