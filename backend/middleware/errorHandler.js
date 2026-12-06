const { HttpError} = require('../utils/httpError');

//Envia el msj 404 si la ruta no existe
function routeNotFound( req, res, next) {
    next(new HttpError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
    let status= 500;
    let message= 'Error interno del servidor';
    let details;

    if (err instanceof HttpError) {
        status= err.status;
        message= err.message;
        details= err.details;

        //Validacion del mongoose
    } else if (err.name === 'ValidationError') {
        status= 400;
        message = 'Datos invalidos';
        details = Object.values(err.errors).map((e) => e.message);

        //Para formato invalido
    } else if (err.name === 'CastError'){
        status= 400;
        message = `Valor inválido para el campo ${err.path}`;
    
    //Indice unico duplicado en MongoDB
    } else if (err.code === 11000) {
        status= 409;
        const campo = Object.keys(err.keyPattern || {})[0] || 'campo';
        message =`Ya existe un registro con ese valor de ${campo}`;
    
    //JSON invalido en el cuerpo de la peticion
    }else if (err.type === 'entity.parse.failed'){
        status= 400;
        message = 'El cuerpo de la peticion no es un JSON valido';

        //Tokens invalidos
    } else if(err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError'){
        status= 401;
        message = 'Token invalido o expirado';
    }

    if (status === 500) {
        console.error(err);
    }

    const body = { error: true, message };
    if (details) body.details = details;

    res.status(status).json(body);
}

module.exports = { errorHandler, routeNotFound };