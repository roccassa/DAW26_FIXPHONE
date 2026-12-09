import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerCliente, crearCliente, actualizarCliente } from '../services/clienteService';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import './Gestion.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mismas reglas que el schema Joi del backend, para avisar antes de llamar a la API
function validar({ nombre, telefono, correo }) {
  const errores = {};
  const n = nombre.trim();
  if (!n) errores.nombre = 'El nombre es obligatorio';
  else if (n.length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres';
  else if (n.length > 80) errores.nombre = 'El nombre no puede pasar de 80 caracteres';

  if (!telefono.trim()) errores.telefono = 'El teléfono es obligatorio';
  else if (!/^\d{10}$/.test(telefono.trim())) errores.telefono = 'El teléfono debe tener exactamente 10 dígitos';

  if (correo.trim() && !EMAIL_REGEX.test(correo.trim())) {
    errores.correo = 'El correo no tiene un formato válido';
  }
  return errores;
}

// Vista /clientes/nuevo y /clientes/:id/editar (el mismo formulario sirve para las dos)
function ClienteForm() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({ nombre: '', telefono: '', correo: '' });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null); // 400, 401, 404 o 409 al guardar
  const [errorCarga, setErrorCarga] = useState(null); // 404 si el cliente a editar no existe
  const [cargando, setCargando] = useState(esEdicion);
  const [enviando, setEnviando] = useState(false);

  // En edición se cargan los datos actuales del cliente
  useEffect(() => {
    if (!esEdicion) return;
    let activo = true; // evita actualizar el estado si el usuario ya salió de la vista
    obtenerCliente(id)
      .then((cliente) => {
        if (activo) setForm({ nombre: cliente.nombre, telefono: cliente.telefono, correo: cliente.correo });
      })
      .catch((err) => activo && setErrorCarga(err))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [id, esEdicion]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    // Al corregir un campo se quita su mensaje de error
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
        await actualizarCliente(id, form);
      } else {
        await crearCliente(form);
      }
      navigate('/clientes', {
        state: { aviso: esEdicion ? 'Cliente actualizado' : 'Cliente creado' },
      });
    } catch (err) {
      setErrorApi(err);
      setEnviando(false);
    }
  };

  if (cargando) return <Loading texto="Cargando cliente..." />;

  if (errorCarga) {
    return (
      <main className="gestion">
        <ErrorMessage error={errorCarga} titulo="No se pudo abrir el cliente" />
        <p><Link to="/clientes">Volver a clientes</Link></p>
      </main>
    );
  }

  return (
    <main className="gestion gestion--form">
      <h1>{esEdicion ? 'Editar cliente' : 'Nuevo cliente'}</h1>

      <form className="formulario" onSubmit={handleSubmit} noValidate>
        <ErrorMessage error={errorApi} titulo="No se pudo guardar el cliente" />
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
          <label htmlFor="telefono">Teléfono * (10 dígitos)</label>
          <input
            id="telefono"
            name="telefono"
            type="tel"
            inputMode="numeric"
            value={form.telefono}
            onChange={handleChange}
            maxLength={10}
            aria-invalid={Boolean(errores.telefono)}
          />
          {errores.telefono && <span className="campo__error">{errores.telefono}</span>}
        </div>

        <div className="campo">
          <label htmlFor="correo">Correo (opcional)</label>
          <input
            id="correo"
            name="correo"
            type="email"
            value={form.correo}
            onChange={handleChange}
            aria-invalid={Boolean(errores.correo)}
          />
          {errores.correo && <span className="campo__error">{errores.correo}</span>}
        </div>

        <div className="formulario__acciones">
          <Link to="/clientes" className="boton boton--secundario">Cancelar</Link>
          <button type="submit" className="boton" disabled={enviando}>
            {enviando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear cliente'}
          </button>
        </div>
      </form>
    </main>
  );
}

export default ClienteForm;
