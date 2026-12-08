import apiClient from './apiClient';

// Mismos valores que el modelo Tecnico del backend, con su texto para mostrar en pantalla.
// Lo usan los selects y filtros de las vistas de Técnico y Orden.
export const ESPECIALIDADES = [
  { value: 'pantallas', label: 'Pantallas' },
  { value: 'baterias', label: 'Baterías' },
  { value: 'software', label: 'Software' },
  { value: 'placa', label: 'Placa' },
  { value: 'general', label: 'General' },
];

const etiquetaEspecialidad = (value) =>
  ESPECIALIDADES.find((e) => e.value === value)?.label || value;

// Adaptador: convierte el técnico como lo manda la API al formato de los componentes
export function adaptarTecnico(api) {
  return {
    id: api._id,
    nombre: api.nombre,
    especialidad: api.especialidad,
    especialidadTexto: etiquetaEspecialidad(api.especialidad),
    activo: api.activo,
    creado: api.createdAt ? new Date(api.createdAt) : null,
  };
}

// Adaptador inverso: solo manda los campos que la API acepta
function aApi({ nombre, especialidad, activo }) {
  const body = {};
  if (nombre !== undefined) body.nombre = nombre.trim();
  if (especialidad !== undefined) body.especialidad = especialidad;
  if (activo !== undefined) body.activo = Boolean(activo);
  return body;
}

// GET /tecnicos -> arreglo de técnicos.
// filtros opcionales: { search, especialidad, activo } (activo: true para el select de Orden)
export async function listarTecnicos(filtros = {}) {
  const { data } = await apiClient.get('/tecnicos', filtros);
  return data.map(adaptarTecnico);
}

// GET /tecnicos/:id
export async function obtenerTecnico(id) {
  const { data } = await apiClient.get(`/tecnicos/${id}`);
  return adaptarTecnico(data);
}

// POST /tecnicos (requiere sesión)
export async function crearTecnico(datos) {
  const { data } = await apiClient.post('/tecnicos', aApi(datos));
  return adaptarTecnico(data);
}

// PATCH /tecnicos/:id (requiere sesión). apiClient.put envía el método PATCH
export async function actualizarTecnico(id, datos) {
  const { data } = await apiClient.put(`/tecnicos/${id}`, aApi(datos));
  return adaptarTecnico(data);
}

// DELETE /tecnicos/:id (requiere sesión). Si tiene órdenes la API responde 409
export async function eliminarTecnico(id) {
  await apiClient.delete(`/tecnicos/${id}`);
}
