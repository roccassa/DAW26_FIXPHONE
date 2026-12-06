const mongoose = require('mongoose');

const clienteSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del cliente es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
      maxlength: [80, 'El nombre no puede pasar de 80 caracteres'],
    },
    telefono: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      trim: true,
      match: [/^\d{10}$/, 'El teléfono debe tener exactamente 10 dígitos'],
    },
    // El correo es opcional: muchos clientes solo dejan su teléfono
    correo: {
      type: String,
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true,
  }
);

const Cliente = mongoose.model('Cliente', clienteSchema);

module.exports = Cliente;
