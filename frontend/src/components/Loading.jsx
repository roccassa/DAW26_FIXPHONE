import './Estados.css';

// Indicador de carga mientras se espera una respuesta de la API.
// Props:
//   texto: mensaje que acompaña al indicador (por defecto "Cargando...")
function Loading({ texto = 'Cargando...' }) {
  return (
    // role="status" hace que los lectores de pantalla anuncien el mensaje
    <div className="estado estado--cargando" role="status" aria-live="polite">
      <span className="estado__spinner" aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

export default Loading;
