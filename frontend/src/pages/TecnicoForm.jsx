import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ESPECIALIDADES,
  obtenerTecnico,
  crearTecnico,
  actualizarTecnico,
} from '../services/tecnicoService';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import './Gestion.css';

// Mismas reglas que el schema Joi del backend
function validar({ nombre, especialidad }) {
  const errores = {};
  const n = nombre.trim();
  if (!n) errores.nombre = 'El nombre es obligatorio';
  else if (n.length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres';
  else if (n.length > 80) errores.nombre = 'El nombre no puede pasar de 80 caracteres';

  if (!ESPECIALIDADES.some((e) => e.value === especialidad)) {
    errores.especialidad = 'Selecciona una especialidad';
  }
  return errores;
}

// Vista /tecnicos/nuevo y /tecnicos/:id/editar
function TecnicoForm() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({ nombre: '', especialidad: 'general', activo: true });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [errorCarga, setErrorCarga] = useState(null);
  const [cargando, setCargando] = useState(esEdicion);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!esEdicion) return;
    let activo = true;
    obtenerTecnico(id)
      .then((t) => {
        if (activo) setForm({ nombre: t.nombre, especialidad: t.especialidad, activo: t.activo });
      })
      .catch((err) => activo && setErrorCarga(err))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [id, esEdicion]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    // La casilla "activo" usa checked en lugar de value
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
    if (errores[name]) setErrores({ ...errores, [name]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorApi(null);

    const erroresForm = validar(form);
    setErrores(erroresForm);
    if (Object.keys(erroresForm).length > 0) return;

    setEnviando(true);
    try {
      if (esEdicion) {
        await actualizarTecnico(id, form);
      } else {
        await crearTecnico(form);
      }
      navigate('/tecnicos', {
        state: { aviso: esEdicion ? 'Técnico actualizado' : 'Técnico creado' },
      });
    } catch (err) {
      setErrorApi(err);
      setEnviando(false);
    }
  };

  if (cargando) return <Loading texto="Cargando técnico..." />;

  if (errorCarga) {
    return (
      <main className="gestion">
        <ErrorMessage error={errorCarga} titulo="No se pudo abrir el técnico" />
        <p><Link to="/tecnicos">Volver a técnicos</Link></p>
      </main>
    );
  }

  return (
    <main className="gestion gestion--form">
      <h1>{esEdicion ? 'Editar técnico' : 'Nuevo técnico'}</h1>

      <form className="formulario" onSubmit={handleSubmit} noValidate>
        <ErrorMessage error={errorApi} titulo="No se pudo guardar el técnico" />
        {errorApi?.status === 401 && (
          <p className="formulario__nota">
            <Link to="/login">Inicia sesión</Link> para guardar cambios.
          </p>
        )}

        <div className="campo">
          <label htmlFor="nombre">Nombre *</label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            value={form.nombre}
            onChange={handleChange}
            maxLength={80}
            aria-invalid={Boolean(errores.nombre)}
          />
          {errores.nombre && <span className="campo__error">{errores.nombre}</span>}
        </div>

        <div className="campo">
          <label htmlFor="especialidad">Especialidad *</label>
          <select
            id="especialidad"
            name="especialidad"
            value={form.especialidad}
            onChange={handleChange}
            aria-invalid={Boolean(errores.especialidad)}
          >
            {ESPECIALIDADES.map((e) => (
              <option key={e.value} value={e.value}>{e.label}</option>
            ))}
          </select>
          {errores.especialidad && <span className="campo__error">{errores.especialidad}</span>}
        </div>

        <div className="campo campo--check">
          <input
            id="activo"
            name="activo"
            type="checkbox"
            checked={form.activo}
            onChange={handleChange}
          />
          <label htmlFor="activo">Activo (puede recibir órdenes nuevas)</label>
        </div>

        <div className="formulario__acciones">
          <Link to="/tecnicos" className="boton boton--secundario">Cancelar</Link>
          <button type="submit" className="boton" disabled={enviando}>
            {enviando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear técnico'}
          </button>
        </div>
      </form>
    </main>
  );
}

export default TecnicoForm;
