const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        trim: true,
        minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
        maxlength: [67, 'El nombre no puede tener mas de 67 caracteres']
    },
    correo: {
        type: String,
        required: [true, 'El correo es obligatorio'],
        unique: true,
        lowercase: true,
        trim: true,
    },
    //Almacenamiento del hash de bcrypt
    password: {
        type: String,
        required: [true, 'La contraseña es obligatoria'],
        select: false,
    },
    rol: {
        type: String,
        enum: ['admin', 'recepcion'],
        default: 'recepcion',
    },
},
{
    //Garantiza que el hash de la contraseña no se incluya en la respuesta JSON
    timestamps: true,
    toJSON: {
        transform: (doc, ret) => {
            delete ret.password;
            delete ret.__v;
            return ret;
        },
    },
});

module.exports = mongoose.model('User', userSchema);