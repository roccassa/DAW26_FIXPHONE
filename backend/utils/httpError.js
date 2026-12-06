class HttpError extends Error {
    constructor(status, message, details){
        super(message);
        this.name = 'HttpError';
        this.status = status;
        this.details = details;
        }
    }

    const badRequest = (message = 'Solicitud incorrecta', details) => 
        new HttpError(400, message, details);

    const unauthorized = (message = 'No autorizado', details) => 
        new HttpError(401, message);

    const notFound = (message = 'No encontrado', details) => 
        new HttpError(404, message);

    const conflict = (message = 'Conflicto', details) => 
        new HttpError(409, message);

    module.exports = { HttpError, badRequest, unauthorized, notFound, conflict };