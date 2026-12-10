import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import OrdenList from '../components/OrdenList.jsx';
import SearchBar from '../components/SearchBar.jsx';
import FilterBar from '../components/FilterBar.jsx';
import Pagination from '../components/Pagination.jsx';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { listar } from '../services/ordenService.js';
import './Gestion.css';
import './OrdenesList.css';

const PARAMS_INICIALES = { page: 1, limit: 9, search: '', estado: '', marca: '' };

// Página de listado de órdenes con búsqueda, filtros y paginación
// Muestra uno de estos estados cargando, error, sin resultados o la lista
function OrdenesList() {
  // Mensaje que manda otra vista al volver aquí por ejemplo tras eliminar una orden
  const { state } = useLocation();
  // Parámetros de la consulta que se envían a la API
  const [params, setParams] = useState(PARAMS_INICIALES);
  // Contador para el botón Reintentar
  const [intento, setIntento] = useState(0);
  // Contador para reiniciar la caja de búsqueda al limpiar
  const [reinicio, setReinicio] = useState(0);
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

    // Evita actualizar el estado si cambió la consulta o se cerró la página
    return () => {
      cancelado = true;
    };
  }, [params, intento]);

  // Cambia un filtro y vuelve a la página 1. Si el valor no cambió, no hace nada
  const cambiarFiltro = useCallback((campo, valor) => {
    setParams((anterior) =>
      anterior[campo] === valor ? anterior : { ...anterior, [campo]: valor, page: 1 }
    );
  }, []);

  const buscar = useCallback((texto) => cambiarFiltro('search', texto), [cambiarFiltro]);

  const cambiarPagina = (page) => setParams((anterior) => ({ ...anterior, page }));

  const limpiar = () => {
    setParams(PARAMS_INICIALES);
    setReinicio((n) => n + 1);
  };

  const hayFiltros = Boolean(params.search || params.estado || params.marca);

  // Está cargando mientras el resultado guardado no corresponda a la consulta actual
  const cargando =
    !resultado || resultado.params !== params || resultado.intento !== intento;
  const error = resultado?.error;
  const ordenes = resultado?.data?.data ?? [];

  return (
    <main className="ordenes-page">
      <div className="gestion__encabezado">
        <h1>Órdenes</h1>
        <Link to="/ordenes/nueva" className="boton">
          Nueva orden
        </Link>
      </div>

      {state?.aviso && <p className="aviso">{state.aviso}</p>}

      <div className="ordenes-page__herramientas">
        <SearchBar
          key={reinicio}
          onBuscar={buscar}
          placeholder="Buscar por folio o modelo..."
        />
        <FilterBar
          estado={params.estado}
          marca={params.marca}
          onCambiar={cambiarFiltro}
          hayFiltros={hayFiltros}
          onLimpiar={limpiar}
        />
      </div>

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
          mensaje={
            hayFiltros
              ? 'Ninguna orden coincide con la búsqueda o los filtros.'
              : 'Todavía no se ha registrado ninguna orden.'
          }
        >
          {hayFiltros && (
            <button type="button" className="estado__boton" onClick={limpiar}>
              Limpiar búsqueda y filtros
            </button>
          )}
        </EmptyState>
      )}

      {!cargando && !error && ordenes.length > 0 && (
        <>
          <OrdenList ordenes={ordenes} />
          <Pagination
            page={resultado.data.page}
            totalPages={resultado.data.totalPages}
            total={resultado.data.total}
            onCambiarPagina={cambiarPagina}
          />
        </>
      )}
    </main>
  );
}

export default OrdenesList;