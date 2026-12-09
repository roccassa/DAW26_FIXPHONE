// Estados de una orden en el orden en que avanzan
export const ESTADOS = ['recibido', 'diagnostico', 'reparacion', 'listo', 'entregado'];

// Texto que ve el usuario para cada estado
export const ETIQUETAS_ESTADO = {
  recibido: 'Recibido',
  diagnostico: 'Diagnóstico',
  reparacion: 'En reparación',
  listo: 'Listo',
  entregado: 'Entregado',
};