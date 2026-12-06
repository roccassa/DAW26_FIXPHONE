const mongoose = require('mongoose');

const ESTADOS = ['recibido', 'diagnostico', 'reparacion', 'listo', 'entregado'];

const ordenSchema = new mongoose.Schema(
  {
    folio: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    marca: {
      type: String,
      required: [true, 'La marca es obligatoria'],
      trim: true,
    },
    modelo: {
      type: String,
      required: [true, 'El modelo es obligatorio'],
      trim: true,
    },
    falla: {
      type: String,
      required: [true, 'La descripción de la falla es obligatoria'],
      trim: true,
    },
    estado: {
      type: String,
      enum: ESTADOS,
      default: 'recibido',
    },
    costoManoObra: {
      type: Number,
      min: [0, 'El costo de mano de obra no puede ser negativo'],
      default: 0,
    },
    costoRefacciones: {
      type: Number,
      min: [0, 'El costo de refacciones no puede ser negativo'],
      default: 0,
    },
    fechaIngreso: {
      type: Date,
      default: Date.now,
    },
    cliente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cliente',
      required: [true, 'El cliente es obligatorio'],
    },
    tecnico: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tecnico',
      required: [true, 'El técnico es obligatorio'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// El total no se guarda en la base, se calcula cada vez que se consulta
ordenSchema.virtual('total').get(function () {
  return this.costoManoObra + this.costoRefacciones;
});

const Orden = mongoose.model('Orden', ordenSchema);

module.exports = Orden;
module.exports.ESTADOS = ESTADOS;