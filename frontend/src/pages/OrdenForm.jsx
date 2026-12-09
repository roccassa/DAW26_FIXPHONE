import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SelectRelacion from '../components/SelectRelacion.jsx';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { obtenerPorId, crear, actualizar } from '../services/ordenService.js';
import { MARCAS } from '../utils/marcas.js';
import './Gestion.css';
import './OrdenForm.css';

const FORM_VACIO = {
  marca: '',
  modelo: '',
  falla: '',
  costoManoObra: '',
  costoRefacciones: '',
  cliente: '',
  tecnico: '',
};

// Valida un costo opcional vacío es válido y si trae algo debe ser un número >= 0
function errorCosto(valor) {
  if (valor === '') return undefined;
  const numero = Number(valor);
  if (Number.isNaN(numero)) return 'Debe ser un número';
  if (numero < 0) return 'No puede ser negativo';
  return undefined;
}

// Mismas reglas que el schema Joi del backend para avisar antes de llamar a la API
function validar({ marca, modelo, falla, costoManoObra, costoRefacciones, cliente, tecnico }) {
  const errores = {};

  const m = marca.trim();
  if (!m) errores.marca = 'La marca es obligatoria';
  else if (m.length < 2) errores.marca = 'La marca debe tener al menos 2 caracteres';
  else if (m.length > 50) errores.marca = 'La marca no puede pasar de 50 caracteres';

  const mod = modelo.trim();
  if (!mod) errores.modelo = 'El modelo es obligatorio';
  else if (mod.length > 80) errores.modelo = 'El modelo no puede pasar de 80 caracteres';

  const f = falla.trim();
  if (!f) errores.falla = 'La descripción de la falla es obligatoria';
  else if (f.length < 5) errores.falla = 'La falla debe tener al menos 5 caracteres';
  else if (f.length > 500) errores.falla = 'La falla no puede pasar de 500 caracteres';

  const e1 = errorCosto(costoManoObra);
  if (e1) errores.costoManoObra = e1;
  const e2 = errorCosto(costoRefacciones);
  if (e2) errores.costoRefacciones = e2;

  if (!cliente) errores.cliente = 'Selecciona un cliente';
  if (!tecnico) errores.tecnico = 'Selecciona un técnico';

  return errores;
}

// Vista /ordenes/nueva y /ordenes/:id/editar, el mismo formulario sirve para las dos
function OrdenForm() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(FORM_VACIO);
  const [estadoOrden, setEstadoOrden] = useState('');
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null); // 400, 401, 404 o 409 al guardar
  const [errorCarga, setErrorCarga] = useState(null); // 404 si la orden a editar no existe
  const [cargando, setCargando] = useState(esEdicion);
  const [enviando, setEnviando] = useState(false);

  // En edición se cargan los datos actuales de la orden
  useEffect(() => {
    if (!esEdicion) return;
    let activo = true; // evita actualizar el estado si el usuario ya salió de la vista
    obtenerPorId(id)
      .then((orden) => {
        if (!activo) return;
        setForm({
          marca: orden.marca,
          modelo: orden.modelo,
          falla: orden.falla,
          costoManoObra: String(orden.costoManoObra),
          costoRefacciones: String(orden.costoRefacciones),
          cliente: orden.cliente?.id || '',
          tecnico: orden.tecnico?.id || '',
        });
        setEstadoOrden(orden.estado);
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

    // Un costo vacío se guarda como 0
    const datos = {
      ...form,
      costoManoObra: form.costoManoObra === '' ? '0' : form.costoManoObra,
      costoRefacciones: form.costoRefacciones === '' ? '0' : form.costoRefacciones,
    };

    setEnviando(true);
    try {
      const orden = esEdicion ? await actualizar(id, datos) : await crear(datos);
      // Después de guardar se muestra el detalle de la orden
      navigate(`/ordenes/${orden.id}`);
    } catch (err) {
      setErrorApi(err);
      setEnviando(false);
    }
  };

  if (cargando) return <Loading texto="Cargando orden..." />;

  if (errorCarga) {
    return (
      <main className="gestion">
        <ErrorMessage error={errorCarga} titulo="No se pudo abrir la orden" />
        <p>
          <Link to="/ordenes">Volver a órdenes</Link>
        </p>
      </main>
    );
  }

  // Regla de negocio una orden entregada ya no se edita y la API también responde 409
  const entregada = estadoOrden === 'entregado';

  return (
    <main className="gestion gestion--form">
      <h1>{esEdicion ? 'Editar orden' : 'Nueva orden'}</h1>

      <form className="formulario" onSubmit={handleSubmit} noValidate>
        <ErrorMessage error={errorApi} titulo="No se pudo guardar la orden" />
        {errorApi?.status === 401 && (
          <p className="formulario__nota">
            <Link to="/login">Inicia sesión</Link> para guardar cambios.
          </p>
        )}
        {entregada && (
          <p className="formulario__nota">
            Esta orden ya fue entregada y no se puede editar.
          </p>
        )}

        <div className="formulario__fila">
          <div className="campo">
            <label htmlFor="marca">Marca *</label>
            <input
              id="marca"
              name="marca"
              type="text"
              list="marcas-sugeridas"
              value={form.marca}
              onChange={handleChange}
              maxLength={50}
              aria-invalid={Boolean(errores.marca)}
            />
            <datalist id="marcas-sugeridas">
              {MARCAS.map((marca) => (
                <option key={marca} value={marca} />
              ))}
            </datalist>
            {errores.marca && <span className="campo__error">{errores.marca}</span>}
          </div>

          <div className="campo">
            <label htmlFor="modelo">Modelo *</label>
            <input
              id="modelo"
              name="modelo"
              type="text"
              value={form.modelo}
              onChange={handleChange}
              maxLength={80}
              aria-invalid={Boolean(errores.modelo)}
            />
            {errores.modelo && <span className="campo__error">{errores.modelo}</span>}
          </div>
        </div>

        <div className="campo">
          <label htmlFor="falla">Falla reportada *</label>
          <textarea
            id="falla"
            name="falla"
            rows={3}
            value={form.falla}
            onChange={handleChange}
            maxLength={500}
            aria-invalid={Boolean(errores.falla)}
          />
          {errores.falla && <span className="campo__error">{errores.falla}</span>}
        </div>

        <SelectRelacion
          tipo="cliente"
          name="cliente"
          label="Cliente *"
          placeholder="Selecciona un cliente"
          value={form.cliente}
          onChange={handleChange}
          error={errores.cliente}
        />

        <SelectRelacion
          tipo="tecnico"
          name="tecnico"
          label="Técnico *"
          placeholder="Selecciona un técnico"
          value={form.tecnico}
          onChange={handleChange}
          error={errores.tecnico}
        />

        <div className="formulario__fila">
          <div className="campo">
            <label htmlFor="costoManoObra">Mano de obra (MXN)</label>
            <input
              id="costoManoObra"
              name="costoManoObra"
              type="number"
              min="0"
              step="0.01"
              value={form.costoManoObra}
              onChange={handleChange}
              aria-invalid={Boolean(errores.costoManoObra)}
            />
            {errores.costoManoObra && (
              <span className="campo__error">{errores.costoManoObra}</span>
            )}
          </div>

          <div className="campo">
            <label htmlFor="costoRefacciones">Refacciones (MXN)</label>
            <input
              id="costoRefacciones"
              name="costoRefacciones"
              type="number"
              min="0"
              step="0.01"
              value={form.costoRefacciones}
              onChange={handleChange}
              aria-invalid={Boolean(errores.costoRefacciones)}
            />
            {errores.costoRefacciones && (
              <span className="campo__error">{errores.costoRefacciones}</span>
            )}
          </div>
        </div>

        <div className="formulario__acciones">
          <Link
            to={esEdicion ? `/ordenes/${id}` : '/ordenes'}
            className="boton boton--secundario"
          >
            Cancelar
          </Link>
          <button type="submit" className="boton" disabled={enviando || entregada}>
            {enviando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear orden'}
          </button>
        </div>
      </form>
    </main>
  );
}

export default OrdenForm;