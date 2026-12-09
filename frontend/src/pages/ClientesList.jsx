import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { listarClientes, eliminarCliente } from '../services/clienteService';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import './Gestion.css';

// Vista /clientes: listado con búsqueda, editar y eliminar
function ClientesList() {
  const location = useLocation();
  const navigate = useNavigate();

  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null); // error al cargar la lista
  const [errorAccion, setErrorAccion] = useState(null); // error al eliminar (ej. 409)
  const [eliminandoId, setEliminandoId] = useState(null);
  // Aviso que manda el formulario al guardar, ej. "Cliente creado"
  const [aviso, setAviso] = useState(location.state?.aviso || null);

  // El aviso ya se leyó: se borra del historial para que no reaparezca al recargar
  useEffect(() => {
    if (location.state?.aviso) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  // Cuenta las peticiones para ignorar respuestas viejas si el usuario sigue escribiendo
  const ultimaPeticion = useRef(0);

  const cargar = useCallback(async (texto) => {
    const numero = ++ultimaPeticion.current;
    setCargando(true);
    setError(null);
    try {
      const datos = await listarClientes(texto);
      if (numero === ultimaPeticion.current) setClientes(datos);
    } catch (err) {
      if (numero === ultimaPeticion.current) setError(err);
    } finally {
      if (numero === ultimaPeticion.current) setCargando(false);
    }
  }, []);

  // Busca 300 ms después de que el usuario deja de escribir (la primera carga es inmediata)
  useEffect(() => {
    const espera = setTimeout(() => cargar(busqueda), busqueda ? 300 : 0);
    return () => clearTimeout(espera);
  }, [busqueda, cargar]);

  const handleEliminar = async (cliente) => {
    // Confirmación antes de una acción que no se puede deshacer
    if (!window.confirm(`¿Eliminar al cliente "${cliente.nombre}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    setErrorAccion(null);
    setAviso(null);
    setEliminandoId(cliente.id);
    try {
      await eliminarCliente(cliente.id);
      setClientes((lista) => lista.filter((c) => c.id !== cliente.id));
      setAviso(`Cliente "${cliente.nombre}" eliminado`);
    } catch (err) {
      // 409 si tiene órdenes, 401 sin sesión, 404 si ya no existía
      setErrorAccion(err);
    } finally {
      setEliminandoId(null);
    }
  };

  const renderContenido = () => {
    if (cargando && clientes.length === 0) return <Loading texto="Cargando clientes..." />;

    if (error) {
      return (
        <ErrorMessage
          error={error}
          titulo="No se pudieron cargar los clientes"
          onRetry={() => cargar(busqueda)}
        />
      );
    }

    if (clientes.length === 0) {
      return busqueda ? (
        <EmptyState mensaje={`Ningún cliente coincide con "${busqueda}".`} />
      ) : (
        <EmptyState titulo="Aún no hay clientes" mensaje="Registra el primer cliente del taller.">
          <Link to="/clientes/nuevo" className="boton">Agregar cliente</Link>
        </EmptyState>
      );
    }

    return (
      <table className={`tabla ${cargando ? 'tabla--actualizando' : ''}`}>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Teléfono</th>
            <th>Correo</th>
            <th aria-label="Acciones" />
          </tr>
        </thead>
        <tbody>
          {clientes.map((cliente) => (
            <tr key={cliente.id}>
              {/* data-label se usa en celular, donde cada fila se ve como tarjeta */}
              <td data-label="Nombre">{cliente.nombre}</td>
              <td data-label="Teléfono">{cliente.telefono}</td>
              <td data-label="Correo">{cliente.correo || <span className="texto-tenue">Sin correo</span>}</td>
              <td className="tabla__acciones">
                <Link to={`/clientes/${cliente.id}/editar`} className="boton boton--secundario">
                  Editar
                </Link>
                <button
                  type="button"
                  className="boton boton--peligro"
                  onClick={() => handleEliminar(cliente)}
                  disabled={eliminandoId === cliente.id}
                >
                  {eliminandoId === cliente.id ? 'Eliminando...' : 'Eliminar'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <main className="gestion">
      <header className="gestion__encabezado">
        <h1>Clientes</h1>
        <Link to="/clientes/nuevo" className="boton">+ Nuevo cliente</Link>
      </header>

      <input
        type="search"
        className="gestion__buscador"
        placeholder="Buscar por nombre o teléfono..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        aria-label="Buscar clientes"
      />

      {aviso && <p className="aviso" role="status">{aviso}</p>}
      <ErrorMessage error={errorAccion} titulo="No se pudo eliminar el cliente" />

      {renderContenido()}
    </main>
  );
}

export default ClientesList;
