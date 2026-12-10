import { useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorMessage from './ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { cambiarEstado, obtenerPorId } from '../services/ordenService.js';
import { ESTADOS, ETIQUETAS_ESTADO } from '../utils/estados.js';
import './CambiarEstado.css';

// Devuelve el estado que sigue en ESTADOS, o null si ya es el último
function siguienteEstado(estado) {
  const posicion = ESTADOS.indexOf(estado);
  if (posicion === -1 || posicion === ESTADOS.length - 1) return null;
  return ESTADOS[posicion + 1];
}

// Muestra en qué paso va la orden y un botón para avanzarla al estado siguiente.
// Igual que la API, solo deja avanzar un paso a la vez.
// Props:
//   orden     orden adaptada por ordenService (necesita id, folio y estado)
//   onCambio  recibe la orden actualizada para que la página la muestre
function CambiarEstado({ orden, onCambio }) {
  const { isAuthenticated, cargando: cargandoSesion } = useAuth();
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState('');

  const posicionActual = ESTADOS.indexOf(orden.estado);
  const siguiente = siguienteEstado(orden.estado);

  const handleAvanzar = async () => {
    // Entregar es el último paso: después ya no se puede editar la orden
    if (
      siguiente === 'entregado' &&
      !window.confirm(
        `¿Marcar la orden ${orden.folio} como entregada? Después ya no se podrá editar ni cambiar su estado.`
      )
    ) {
      return;
    }

    setGuardando(true);
    setError(null);
    setAviso('');
    try {
      const actualizada = await cambiarEstado(orden.id, siguiente);
      setAviso(`La orden pasó a "${ETIQUETAS_ESTADO[actualizada.estado]}"`);
      onCambio(actualizada);
    } catch (err) {
      setError(err);
      // 400 o 409: la orden cambió por otro lado (otra pestaña u otro usuario).
      // Se vuelve a pedir para mostrar su estado real y el botón correcto.
      if (err.status === 400 || err.status === 409) {
        try {
          onCambio(await obtenerPorId(orden.id));
          setAviso('Se actualizó la información de la orden; revisa su estado actual');
        } catch {
          // Si tampoco se puede recargar, se queda el mensaje de error
        }
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="cambiar-estado" aria-labelledby="cambiar-estado-titulo">
      <h2 id="cambiar-estado-titulo">Seguimiento</h2>

      {/* Línea de pasos: los anteriores quedan marcados y el actual resaltado */}
      <ol className="cambiar-estado__pasos">
        {ESTADOS.map((estado, posicion) => {
          let clase = 'pendiente';
          if (posicion < posicionActual) clase = 'hecho';
          if (posicion === posicionActual) clase = 'actual';
          return (
            <li
              key={estado}
              className={`cambiar-estado__paso cambiar-estado__paso--${clase}`}
              aria-current={clase === 'actual' ? 'step' : undefined}
            >
              <span className="cambiar-estado__punto" aria-hidden="true">
                {clase === 'hecho' ? '✓' : posicion + 1}
              </span>
              {ETIQUETAS_ESTADO[estado]}
            </li>
          );
        })}
      </ol>

      {aviso && (
        <p className="aviso" role="status">
          {aviso}
        </p>
      )}

      <ErrorMessage error={error} titulo="No se pudo cambiar el estado" />
      {error?.status === 401 && (
        <p>
          <Link to="/login">Inicia sesión</Link> para cambiar el estado.
        </p>
      )}

      {!siguiente && (
        <p className="cambiar-estado__nota">
          La orden ya fue entregada; no se puede cambiar su estado ni editarla.
        </p>
      )}

      {siguiente && !cargandoSesion && !isAuthenticated && (
        <p className="cambiar-estado__nota">
          <Link to="/login">Inicia sesión</Link> para avanzar la orden a "{ETIQUETAS_ESTADO[siguiente]}".
        </p>
      )}

      {siguiente && (cargandoSesion || isAuthenticated) && (
        <button type="button" className="boton" onClick={handleAvanzar} disabled={guardando}>
          {guardando ? 'Guardando...' : `Avanzar a: ${ETIQUETAS_ESTADO[siguiente]} ▸`}
        </button>
      )}
    </section>
  );
}

export default CambiarEstado;
