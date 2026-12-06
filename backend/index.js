require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const logger = require('./middleware/logger');
const router = require('./routes/router');
const {errorHandler, routeNotFound} = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

//Cors permite que el frontend consuma la API
app.use(cors({ origin: process.env.CORS_ORIGIN }));

// Permite leer el cuerpo de las peticiones en formato JSON
app.use(express.json());

//Registra las peticiones en consola
app.use(logger);

// Todas las rutas de la API cuelgan de /api/v1
app.use('/api/v1', router);

//Rutas inexistentes y manejo de errores
app.use(routeNotFound);
app.use(errorHandler);

// Conexion a MongoDB y levantamiento del servidor
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
});