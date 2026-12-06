// Registra en consola cada peticion con metodo, ruta, codigo y duracion
function logger(req, res, next) {
  const inicio = Date.now();

  //finish se utiliza cuando la respuesta es enviada
  res.on('finish', () => {
    const duracion = Date.now() - inicio;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${duracion}ms`);
  });

  next();
}

module.exports = logger;