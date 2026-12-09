import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ESPECIALIDADES,
  listarTecnicos,
  actualizarTecnico,
  eliminarTecnico,
} from '../services/tecnicoService';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import './Gestion.css';

// Convierte el filtro del select ('', 'true', 'false') en lo que espera el servicio
const aFiltroActivo = (valor) => (valor === '' ? undefined : valor === 'true');

// Vista /tecnicos: listado con búsqueda, filtros, activar/desactivar, editar y eliminar
function TecnicosList() {
  const location = useLocation();
  const navigate = useNavigate();

  const [tecnicos, setTecnicos] = useState([]);
  const [filtros, setFiltros] = useState({ search: '', especialidad: '', activo: '' });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null); // error al cargar la lista
  const [errorAccion, setErrorAccion] = useState(null); // error al eliminar o cambiar estado
  const [ocupadoId, setOcupadoId] = useState(null); // técnico con una acción en curso
  const [aviso, setAviso] = useState(location.state?.aviso || null);

  // El aviso ya se leyó: se borra del historial para que no reaparezca al recargar
  useEffect(() => {
    if (location.state?.aviso) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  // Cuenta las peticiones para ignorar respuestas viejas
  const ultimaPeticion = useRef(0);

  const cargar = useCallback(async ({ search, especialidad, activo }) => {
    const numero = ++ultimaPeticion.current;
    setCargando(true);
    setError(null);
    try {
      const datos = await listarTecnicos({
        search,
        especialidad,
        activo: aFiltroActivo(activo),
      });
      if (numero === ultimaPeticion.current) setTecnicos(datos);
    } catch (err) {
      if (numero === ultimaPeticion.current) setError(err);
    } finally {
      if (numero === ultimaPeticion.current) setCargando(false);
    }
  }, []);

  // El texto de búsqueda espera 300 ms; los selects y la primera carga son inmediatos
  useEffect(() => {
    const espera = setTimeout(() => cargar(filtros), filtros.search ? 300 : 0);
    return () => clearTimeout(espera);
  }, [filtros, cargar]);

  const handleFiltro = (e) => setFiltros({ ...filtros, [e.target.name]: e.target.value });

  const hayFiltros = Boolean(filtros.search || filtros.especialidad || filtros.activo);

  // Activar / desactivar sin entrar al formulario
  const handleCambiarActivo = async (tecnico) => {
    setErrorAccion(null);
    setAviso(null);
    setOcupadoId(tecnico.id);
    try {
      const actualizado = await actualizarTecnico(tecnico.id, { activo: !tecnico.activo });
      setTecnicos((lista) => {
        const nueva = lista.map((t) => (t.id === actualizado.id ? actualizado : t));
        // Si hay filtro de activos/inactivos, el técnico ya no pertenece a la lista
        return filtros.activo ? nueva.filter((t) => String(t.activo) === filtros.activo) : nueva;
      });
      setAviso(
        `${actualizado.nombre} ahora está ${actualizado.activo ? 'activo' : 'inactivo'}`
      );
    } catch (err) {
      setErrorAccion(err);
    } finally {
      setOcupadoId(null);
    }
  };

  const handleEliminar = async (tecnico) => {
    if (!window.confirm(`¿Eliminar al técnico "${tecnico.nombre}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    setErrorAccion(null);
    setAviso(null);
    setOcupadoId(tecnico.id);
    try {
      await eliminarTecnico(tecnico.id);
      setTecnicos((lista) => lista.filter((t) => t.id !== tecnico.id));
      setAviso(`Técnico "${tecnico.nombre}" eliminado`);
    } catch (err) {
      // 409: tiene órdenes asignadas -> la API sugiere marcarlo como inactivo
      setErrorAccion(err);
    } finally {
      setOcupadoId(null);
    }
  };

  const renderContenido = () => {
    if (cargando && tecnicos.length === 0) return <Loading texto="Cargando técnicos..." />;

    if (error) {
      return (
        <ErrorMessage
          error={error}
          titulo="No se pudieron cargar los técnicos"
          onRetry={() => cargar(filtros)}
        />
      );
    }

    if (tecnicos.length === 0) {
      return hayFiltros ? (
        <EmptyState mensaje="Ningún técnico coincide con los filtros." />
      ) : (
        <EmptyState titulo="Aún no hay técnicos" mensaje="Registra al primer técnico del taller.">
          <Link to="/tecnicos/nuevo" className="boton">Agregar técnico</Link>
        </EmptyState>
      );
    }

    return (
      <table className={`tabla ${cargando ? 'tabla--actualizando' : ''}`}>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Especialidad</th>
            <th>Estado</th>
            <th aria-label="Acciones" />
          </tr>
        </thead>
        <tbody>
          {tecnicos.map((tecnico) => {
            const ocupado = ocupadoId === tecnico.id;
            return (
              <tr key={tecnico.id}>
                <td data-label="Nombre">{tecnico.nombre}</td>
                <td data-label="Especialidad">{tecnico.especialidadTexto}</td>
                <td data-label="Estado">
                  <span className={`etiqueta ${tecnico.activo ? 'etiqueta--activo' : 'etiqueta--inactivo'}`}>
                    {tecnico.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="tabla__acciones">
                  <Link to={`/tecnicos/${tecnico.id}/editar`} className="boton boton--secundario">
                    Editar
                  </Link>
                  <button
                    type="button"
                    className="boton boton--secundario"
                    onClick={() => handleCambiarActivo(tecnico)}
                    disabled={ocupado}
                  >
                    {tecnico.activo ? 'Desactivar' : 'Activar'}
                  </button>
                  <button
                    type="button"
                    className="boton boton--peligro"
                    onClick={() => handleEliminar(tecnico)}
                    disabled={ocupado}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  };

  return (
    <main className="gestion">
      <header className="gestion__encabezado">
        <h1>Técnicos</h1>
        <Link to="/tecnicos/nuevo" className="boton">+ Nuevo técnico</Link>
      </header>

      <div className="gestion__filtros">
        <input
          type="search"
          name="search"
          placeholder="Buscar por nombre..."
          value={filtros.search}
          onChange={handleFiltro}
          aria-label="Buscar técnicos"
        />
        <select
          name="especialidad"
          value={filtros.especialidad}
          onChange={handleFiltro}
          aria-label="Filtrar por especialidad"
        >
          <option value="">Todas las especialidades</option>
          {ESPECIALIDADES.map((e) => (
            <option key={e.value} value={e.value}>{e.label}</option>
          ))}
        </select>
        <select name="activo" value={filtros.activo} onChange={handleFiltro} aria-label="Filtrar por estado">
          <option value="">Activos e inactivos</option>
          <option value="true">Solo activos</option>
          <option value="false">Solo inactivos</option>
        </select>
      </div>

      {aviso && <p className="aviso" role="status">{aviso}</p>}
      <ErrorMessage error={errorAccion} titulo="No se pudo completar la acción" />

      {renderContenido()}
    </main>
  );
}

export default TecnicosList;
