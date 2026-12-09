import { useEffect, useState } from 'react';
import OrdenList from '../components/OrdenList.jsx';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { listar } from '../services/ordenService.js';
import './OrdenesList.css';

// Página de listado de órdenes pide los datos a la API y muestra
// uno de estos estados cargando, error, sin resultados o la lista
function OrdenesList() {
  // Parámetros de la consulta 
  const [params] = useState({ page: 1, limit: 9 });
  // Contador para el botón Reintentar
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    let cancelado = false;

    listar(params)
      .then((data) => {
        if (!cancelado) setResultado({ params, intento, data, error: null });
      })
      .catch((error) => {
        if (!cancelado) setResultado({ params, intento, data: null, error });
      });

    // Evita actualizar el estado si la página se cerró o cambió la consulta
    return () => {
      cancelado = true;
    };
  }, [params, intento]);

  // Está cargando mientras el resultado guardado no corresponda a la consulta actual
  const cargando =
    !resultado || resultado.params !== params || resultado.intento !== intento;
  const error = resultado?.error;
  const ordenes = resultado?.data?.data ?? [];

  return (
    <main className="ordenes-page">
      <h1>Órdenes</h1>

      {cargando && <Loading texto="Cargando órdenes..." />}

      {!cargando && error && (
        <ErrorMessage
          error={error}
          titulo="No se pudieron cargar las órdenes"
          onRetry={() => setIntento((n) => n + 1)}
        />
      )}

      {!cargando && !error && ordenes.length === 0 && (
        <EmptyState
          titulo="No hay órdenes"
          mensaje="Todavía no se ha registrado ninguna orden."
        />
      )}

      {!cargando && !error && ordenes.length > 0 && <OrdenList ordenes={ordenes} />}
    </main>
  );
}

export default OrdenesList;