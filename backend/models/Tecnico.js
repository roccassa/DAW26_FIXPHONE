const mongoose = require('mongoose');

const ESPECIALIDADES = ['pantallas', 'baterias', 'software', 'placa', 'general'];

const tecnicoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del técnico es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
      maxlength: [80, 'El nombre no puede pasar de 80 caracteres'],
    },
    especialidad: {
      type: String,
      enum: {
        values: ESPECIALIDADES,
        message: 'La especialidad no es válida',
      },
      default: 'general',
    },
    // Un técnico inactivo sigue existiendo (por sus órdenes pasadas),
    // pero ya no se le pueden asignar órdenes nuevas
    activo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Tecnico = mongoose.model('Tecnico', tecnicoSchema);

module.exports = Tecnico;
module.exports.ESPECIALIDADES = ESPECIALIDADES;
