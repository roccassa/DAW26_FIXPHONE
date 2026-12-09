import './Pagination.css';

// Botones para moverse entre las páginas de resultados
// Props:
//   page:             página actual
//   totalPages:       total de páginas, si es 1 o menos no se muestra nada
//   total:            total de resultados
//   onCambiarPagina:  función que recibe el número de la nueva página
function Pagination({ page, totalPages, total, onCambiarPagina }) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Paginación">
      <button type="button" disabled={page <= 1} onClick={() => onCambiarPagina(page - 1)}>
        Anterior
      </button>

      <span className="pagination__info">
        Página {page} de {totalPages} · {total} resultados
      </span>

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onCambiarPagina(page + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}

export default Pagination;