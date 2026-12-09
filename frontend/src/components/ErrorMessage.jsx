import './Estados.css';

// Muestra un error de la API (400, 401, 404, 409, 500 o sin conexión).
// Props:
//   error:   ApiError del apiClient, un Error común o un texto. Si es null no muestra nada,
//            así se puede dejar siempre en la vista: <ErrorMessage error={error} />
//   titulo:  encabezado opcional, por ejemplo "No se pudieron cargar los clientes"
//   onRetry: función opcional; si se pasa, aparece el botón "Reintentar"
function ErrorMessage({ error, titulo, onRetry }) {
  if (!error) return null;

  const mensaje = typeof error === 'string' ? error : error.message || 'Ocurrió un error inesperado';
  // details trae la lista de errores de validación que manda la API en un 400
  const detalles = Array.isArray(error.details) ? error.details : [];

  return (
    <div className="estado estado--error" role="alert">
      {titulo && <h2 className="estado__titulo">{titulo}</h2>}
      <p>{mensaje}</p>

      {detalles.length > 0 && (
        <ul className="estado__detalles">
          {detalles.map((detalle) => (
            <li key={detalle}>{detalle}</li>
          ))}
        </ul>
      )}

      {onRetry && (
        <button type="button" className="estado__boton" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
