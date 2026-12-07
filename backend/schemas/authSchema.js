const Joi = require('joi');

//Validacion del registro POST bajo /api/v1/auth/register
const registerSchema = Joi.object({
    nombre: Joi.string().trim().min(3).max(67).required().messages({
        'string.empty': 'El nombre es obligatorio',
        'string.min': 'El nombre debe tener al menos 3 caracteres',
        'string.max': 'El nombre no puede tener más de 67 caracteres',
        'any.required': 'El nombre es obligatorio'
    }),
    correo: Joi.string().trim().email().required().messages({
        'string.empty': 'El correo es obligatorio',
        'string.email': 'El correo no tiene un formato valido',
        'any.required': 'El correo es obligatorio',
    }),
    password: Joi.string().min(6).max(72).required().messages({
        'string.empty': 'La contraseña es obligatoria',
        'string.min': 'La contraseña debe tener al menos 6 caracteres',
        'string.max': 'La contraseña no puede tener más de 72 caracteres',
        'any.required': 'La contraseña es obligatoria',
    }),
});

//validacion del login: POST bajo /api/v1/auth/login
const loginSchema = Joi.object({
    correo: Joi.string().trim().email().required().messages({
        'string.empty': 'El correo es obligatorio',
        'string.email': 'El correo no tiene un formato valido',
        'any.required': 'El correo es obligatorio',
    }),
    password: Joi.string().required().messages({
        'string.empty': 'La contraseña es obligatoria',
        'any.required': 'La contraseña es obligatoria',
    }),
});

module.exports = {registerSchema, loginSchema};
