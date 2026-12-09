import { useEffect, useState } from 'react';
import { listarClientes, obtenerCliente } from '../services/clienteService';
import { listarTecnicos, obtenerTecnico } from '../services/tecnicoService';
import './SelectRelacion.css';

// Cómo carga y muestra sus opciones cada tipo de relación.
// Agregar otra entidad es solo agregar otra entrada aquí.
const CONFIG = {
  cliente: {
    listar: () => listarClientes(),
    obtener: obtenerCliente,
    texto: (c) => `${c.nombre} · ${c.telefono}`,
    vacio: 'No hay clientes registrados',
  },
  tecnico: {
    // soloActivos: el formulario de Orden no debe ofrecer técnicos inactivos (la API daría 409)
    listar: (soloActivos) => listarTecnicos(soloActivos ? { activo: true } : {}),
    obtener: obtenerTecnico,
    texto: (t) => `${t.nombre} (${t.especialidadTexto})${t.activo ? '' : ' · inactivo'}`,
    vacio: 'No hay técnicos disponibles',
  },
};

// <select> cuyas opciones vienen de la API (clientes o técnicos).
// Props:
//   tipo:        'cliente' | 'tecnico'
//   name, id:    atributos del <select>; onChange recibe el evento normal,
//                así sirve el mismo handleChange del formulario (e.target.name / e.target.value)
//   value:       id seleccionado ('' si no hay)
//   label:       texto de la etiqueta (opcional)
//   placeholder: texto de la opción vacía, ej. "Selecciona un técnico" o "Todos los técnicos"
//   soloActivos: solo para tecnico; true por defecto
//   error:       mensaje de validación que muestra debajo (opcional)
//   disabled, required
function SelectRelacion({
  tipo,
  name,
  id = name,
  value = '',
  onChange,
  label,
  placeholder = 'Selecciona una opción',
  soloActivos = true,
  error,
  disabled = false,
  required = false,
}) {
  const config = CONFIG[tipo];

  const [opciones, setOpciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null);
  const [intento, setIntento] = useState(0); // al cambiar, vuelve a pedir las opciones

  useEffect(() => {
    if (!config) return;
    let activo = true; // evita actualizar el estado si el componente ya se desmontó

    config
      .listar(soloActivos)
      .then((lista) => {
        if (!activo) return;
        setOpciones(lista);
        setErrorCarga(null);
      })
      .catch((err) => activo && setErrorCarga(err))
      .finally(() => activo && setCargando(false));

    return () => {
      activo = false;
    };
  }, [config, soloActivos, intento]);

  // Al editar una orden, el valor guardado puede no estar en la lista
  // (por ejemplo, un técnico que ya se marcó como inactivo). Se pide aparte
  // y se agrega para que el select no se quede en blanco ni cambie el dato sin querer.
  useEffect(() => {
    if (!config || cargando || !value || opciones.some((o) => o.id === value)) return;
    let activo = true;
    config
      .obtener(value)
      .then((actual) => activo && setOpciones((lista) => [...lista, actual]))
      .catch(() => {}); // si ya no existe, la API lo avisará al guardar (404)
    return () => {
      activo = false;
    };
  }, [cargando, value, opciones, config]);

  if (!config) {
    return <p className="select-relacion__error">SelectRelacion: tipo "{tipo}" no válido</p>;
  }

  const reintentar = () => {
    setCargando(true);
    setIntento((n) => n + 1);
  };

  const sinOpciones = !cargando && !errorCarga && opciones.length === 0;

  return (
    <div className="select-relacion">
      {label && <label htmlFor={id}>{label}</label>}

      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled || cargando || Boolean(errorCarga)}
        required={required}
        aria-invalid={Boolean(error)}
        aria-busy={cargando}
      >
        <option value="">{cargando ? 'Cargando...' : placeholder}</option>
        {opciones.map((opcion) => (
          <option key={opcion.id} value={opcion.id}>
            {config.texto(opcion)}
          </option>
        ))}
      </select>

      {errorCarga && (
        <span className="select-relacion__error" role="alert">
          No se pudieron cargar las opciones: {errorCarga.message}{' '}
          <button type="button" className="select-relacion__reintentar" onClick={reintentar}>
            Reintentar
          </button>
        </span>
      )}
      {sinOpciones && <span className="select-relacion__nota">{config.vacio}</span>}
      {error && <span className="select-relacion__error">{error}</span>}
    </div>
  );
}

export default SelectRelacion;
