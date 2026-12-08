import apiClient from './apiClient';

// Adaptador: convierte el cliente como lo manda la API al formato que usan los componentes.
// Si mañana cambia la API (por ejemplo _id -> id), solo se corrige aquí.
export function adaptarCliente(api) {
  return {
    id: api._id,
    nombre: api.nombre,
    telefono: api.telefono,
    correo: api.correo || '', // opcional: '' para que los inputs no queden en undefined
    creado: api.createdAt ? new Date(api.createdAt) : null,
  };
}

// Adaptador inverso: arma el body que espera la API a partir del formulario
function aApi({ nombre, telefono, correo }) {
  return {
    nombre: nombre?.trim(),
    telefono: telefono?.trim(),
    correo: correo?.trim() ?? '',
  };
}

// GET /clientes -> arreglo de clientes. search es opcional (busca por nombre o teléfono)
export async function listarClientes(search) {
  const { data } = await apiClient.get('/clientes', { search });
  return data.map(adaptarCliente);
}

// GET /clientes/:id
export async function obtenerCliente(id) {
  const { data } = await apiClient.get(`/clientes/${id}`);
  return adaptarCliente(data);
}

// POST /clientes (requiere sesión)
export async function crearCliente(datos) {
  const { data } = await apiClient.post('/clientes', aApi(datos));
  return adaptarCliente(data);
}

// PATCH /clientes/:id (requiere sesión). apiClient.put envía el método PATCH
export async function actualizarCliente(id, datos) {
  const { data } = await apiClient.put(`/clientes/${id}`, aApi(datos));
  return adaptarCliente(data);
}

// DELETE /clientes/:id (requiere sesión). Si tiene órdenes la API responde 409
export async function eliminarCliente(id) {
  await apiClient.delete(`/clientes/${id}`);
}
