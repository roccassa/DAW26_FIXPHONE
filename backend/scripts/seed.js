require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const Cliente = require('../models/Cliente');
const Tecnico = require('../models/Tecnico');
const Orden = require('../models/Orden');

const clientes = [
  { nombre: 'María Fernanda López', telefono: '4621234501', correo: 'maria.lopez@correo.com' },
  { nombre: 'Carlos Ramírez Soto', telefono: '4621234502', correo: 'carlos.ramirez@correo.com' },
  { nombre: 'Ana Sofía Hernández', telefono: '4621234503', correo: 'ana.hernandez@correo.com' },
  { nombre: 'Luis Alberto Gómez', telefono: '4621234504' },
  { nombre: 'Daniela Torres Ruiz', telefono: '4621234505', correo: 'daniela.torres@correo.com' },
  { nombre: 'Jorge Martínez Vega', telefono: '4621234506' },
];

const tecnicos = [
  { nombre: 'Ricardo Salinas', especialidad: 'pantallas', activo: true },
  { nombre: 'Patricia Delgado', especialidad: 'baterias', activo: true },
  { nombre: 'Miguel Ángel Cruz', especialidad: 'software', activo: true },
  { nombre: 'Elena Navarro', especialidad: 'placa', activo: true },
  { nombre: 'Héctor Morales', especialidad: 'general', activo: false },
];

// marca, modelo, falla, estado, costoManoObra, costoRefacciones
const ordenesBase = [
  ['Apple', 'iPhone 11', 'Pantalla estrellada', 'recibido', 0, 0],
  ['Samsung', 'Galaxy A32', 'No carga la batería', 'diagnostico', 0, 0],
  ['Xiaomi', 'Redmi Note 10', 'Se reinicia constantemente', 'reparacion', 250, 0],
  ['Motorola', 'Moto G9', 'Micrófono no funciona', 'listo', 200, 120],
  ['Apple', 'iPhone XR', 'Cambio de batería', 'entregado', 300, 650],
  ['Samsung', 'Galaxy S21', 'Pantalla con líneas verdes', 'reparacion', 400, 1800],
  ['Huawei', 'P30 Lite', 'No enciende', 'diagnostico', 0, 0],
  ['Apple', 'iPhone 12', 'Cámara trasera borrosa', 'recibido', 0, 0],
  ['Xiaomi', 'Poco X3', 'Puerto de carga flojo', 'listo', 180, 90],
  ['Motorola', 'Moto E7', 'Software desactualizado y lento', 'entregado', 150, 0],
  ['Samsung', 'Galaxy A12', 'Se mojó y no responde', 'diagnostico', 0, 0],
  ['Apple', 'iPhone 13', 'Cristal trasero roto', 'reparacion', 350, 900],
  ['Huawei', 'Y9 2019', 'Altavoz sin sonido', 'recibido', 0, 0],
  ['Xiaomi', 'Redmi 9', 'Botón de encendido atorado', 'listo', 120, 60],
  ['Samsung', 'Galaxy Note 10', 'Batería inflada', 'reparacion', 300, 700],
  ['Motorola', 'Edge 20', 'Pantalla táctil no responde', 'entregado', 350, 1500],
  ['Apple', 'iPhone SE', 'Restauración y desbloqueo', 'recibido', 0, 0],
  ['Huawei', 'Nova 5T', 'Falla en la placa, sin señal', 'diagnostico', 0, 0],
];

const seed = async () => {
  // Misma conexión que el servidor: valida MONGO_URI y usa DNS públicos
  // para resolver la dirección de Atlas en redes que bloquean esa consulta
  await connectDB();

  // Limpia las colecciones para poder ejecutar el seed varias veces
  await Orden.deleteMany({});
  await Cliente.deleteMany({});
  await Tecnico.deleteMany({});

  const clientesDocs = await Cliente.insertMany(clientes);
  const tecnicosDocs = await Tecnico.insertMany(tecnicos);

  // Solo se asignan órdenes a técnicos activos - regla de negocio
  const tecnicosActivos = tecnicosDocs.filter((t) => t.activo);

  const ordenes = ordenesBase.map(
    ([marca, modelo, falla, estado, costoManoObra, costoRefacciones], i) => ({
      folio: `F-${String(i + 1).padStart(4, '0')}`,
      marca,
      modelo,
      falla,
      estado,
      costoManoObra,
      costoRefacciones,
      fechaIngreso: new Date(Date.now() - (ordenesBase.length - i) * 24 * 60 * 60 * 1000),
      cliente: clientesDocs[i % clientesDocs.length]._id,
      tecnico: tecnicosActivos[i % tecnicosActivos.length]._id,
    })
  );

  await Orden.insertMany(ordenes);

  console.log(
    `Seed completado: ${clientesDocs.length} clientes, ${tecnicosDocs.length} técnicos, ${ordenes.length} órdenes`
  );
};

seed()
  .catch((error) => {
    console.error('Error en el seed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());