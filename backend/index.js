require('dotenv').config();
const express = require('express');
const connectDB = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Permite leer el cuerpo de las peticiones en formato JSON
app.use(express.json());

// Ruta de prueba para verificar que el servidor responde
app.get('/api/v1/health', (req, res) => {
  res.json({ ok: true, message: 'FixPhone API funcionando' });
});

// Conexion a MongoDB y levantamiento del servidor
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
});