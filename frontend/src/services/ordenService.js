import apiClient from './apiClient';

// Adaptadores 
// Convierten lo que responde la API en objetos cómodos para los componentes
// así los componentes no dependen de la forma exacta del JSON del backend
// cliente y tecnico llegan poblados en el listado y en el detalle
// Si llegara solo el id, se devuelve un objeto mínimo

function adaptarRelacion(relacion) {
  if (!relacion) return null;
  if (typeof relacion === 'string') return { id: relacion };
  return { ...relacion, id: relacion._id || relacion.id };
}

export function adaptarOrden(orden) {
  const costoManoObra = Number(orden.costoManoObra) || 0;
  const costoRefacciones = Number(orden.costoRefacciones) || 0;

  return {
    id: orden._id || orden.id,
    folio: orden.folio,
    marca: orden.marca,
    modelo: orden.modelo,
    falla: orden.falla,
    estado: orden.estado,
    costoManoObra,
    costoRefacciones,
    // La API calcula el total, si no viniera se calcula aqui
    total: orden.total ?? costoManoObra + costoRefacciones,
    fechaIngreso: orden.fechaIngreso,
    cliente: adaptarRelacion(orden.cliente),
    tecnico: adaptarRelacion(orden.tecnico),
  };
}

// Convierte "" en undefined y el texto de un input en número
function aNumero(valor) {
  if (valor === '' || valor === undefined || valor === null) return undefined;
  return Number(valor);
}

// Prepara lo que se envía a la API y Joi rechaza campos que no conoce
// como folio, estado, total, _id..., por eso solo se mandan los permitidos
export function aDatosApi(formulario) {
  const datos = {
    marca: formulario.marca?.trim(),
    modelo: formulario.modelo?.trim(),
    falla: formulario.falla?.trim(),
    costoManoObra: aNumero(formulario.costoManoObra),
    costoRefacciones: aNumero(formulario.costoRefacciones),
    cliente: formulario.cliente,
    tecnico: formulario.tecnico,
  };

  // Se quitan los campos vacíos para que no viajen como undefined o ""
  return Object.fromEntries(
    Object.entries(datos).filter(([, valor]) => valor !== undefined && valor !== '')
  );
}

// Llamadas a la API

// GET /ordenes con búsqueda, filtros y paginación.
// params puede traer page, limit, search, estado, tecnico, marca
export async function listar(params = {}) {
  const respuesta = await apiClient.get('/ordenes', params);
  return {
    data: respuesta.data.map(adaptarOrden),
    page: respuesta.page,
    limit: respuesta.limit,
    total: respuesta.total,
    totalPages: respuesta.totalPages,
  };
}

// La API responde { data } o { message, data }; la orden viene en data

// GET /ordenes/:id con cliente y técnico poblados
export async function obtenerPorId(id) {
  const respuesta = await apiClient.get(`/ordenes/${id}`);
  return adaptarOrden(respuesta.data);
}

// POST /ordenes esto requiere sesión
export async function crear(formulario) {
  const respuesta = await apiClient.post('/ordenes', aDatosApi(formulario));
  return adaptarOrden(respuesta.data);
}

// PATCH /ordenes/:id tambien requiere sesión, apiClient.put envía PATCH
export async function actualizar(id, formulario) {
  const respuesta = await apiClient.put(`/ordenes/${id}`, aDatosApi(formulario));
  return adaptarOrden(respuesta.data);
}

// PATCH /ordenes/:id/estado requiere sesión
// La API solo acepta el estado siguiente (400 si no) y rechaza órdenes entregadas (409)
// Responde la orden con cliente y técnico poblados
export async function cambiarEstado(id, estado) {
  const respuesta = await apiClient.put(`/ordenes/${id}/estado`, { estado });
  return adaptarOrden(respuesta.data);
}

// DELETE /ordenes/:id igual requiere sesión
export function eliminar(id) {
  return apiClient.delete(`/ordenes/${id}`);
}