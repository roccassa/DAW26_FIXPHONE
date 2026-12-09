import { ETIQUETAS_ESTADO } from '../utils/estados.js';
import './EstadoBadge.css';

// Etiqueta de color con el estado de una orden
function EstadoBadge({ estado }) {
  return (
    <span className={`estado-badge estado-badge--${estado}`}>
      {ETIQUETAS_ESTADO[estado] || estado}
    </span>
  );
}

export default EstadoBadge;