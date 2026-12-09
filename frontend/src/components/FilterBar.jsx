import { ESTADOS, ETIQUETAS_ESTADO } from '../utils/estados.js';
import { MARCAS } from '../utils/marcas.js';
import './FilterBar.css';

// Filtros del listado de órdenes estado y marca
// Props:
//   estado, marca: valores actuales '' significa "todos"
//   onCambiar:     función campo, valor que se llama al elegir una opción
//   hayFiltros:    si es true se habilita el botón Limpiar
//   onLimpiar:     función que quita búsqueda y filtros
function FilterBar({ estado = '', marca = '', onCambiar, hayFiltros = false, onLimpiar }) {
  return (
    <div className="filter-bar">
      <label className="filter-bar__campo">
        <span>Estado</span>
        <select value={estado} onChange={(e) => onCambiar('estado', e.target.value)}>
          <option value="">Todos</option>
          {ESTADOS.map((valor) => (
            <option key={valor} value={valor}>
              {ETIQUETAS_ESTADO[valor]}
            </option>
          ))}
        </select>
      </label>

      <label className="filter-bar__campo">
        <span>Marca</span>
        <select value={marca} onChange={(e) => onCambiar('marca', e.target.value)}>
          <option value="">Todas</option>
          {MARCAS.map((valor) => (
            <option key={valor} value={valor}>
              {valor}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className="filter-bar__limpiar"
        onClick={onLimpiar}
        disabled={!hayFiltros}
      >
        Limpiar
      </button>
    </div>
  );
}

export default FilterBar;