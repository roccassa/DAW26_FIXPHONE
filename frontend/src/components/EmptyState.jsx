import './Estados.css';

// Se muestra cuando la petición salió bien pero no hay datos que mostrar
// (lista vacía o búsqueda/filtros sin coincidencias).
// Props:
//   titulo:   texto principal (por defecto "Sin resultados")
//   mensaje:  explicación opcional, por ejemplo "Prueba con otro filtro"
//   children: acción opcional, por ejemplo <Link to="/clientes/nuevo">Agregar cliente</Link>
function EmptyState({ titulo = 'Sin resultados', mensaje, children }) {
  return (
    <div className="estado estado--vacio">
      <span className="estado__icono" aria-hidden="true">∅</span>
      <h2 className="estado__titulo">{titulo}</h2>
      {mensaje && <p>{mensaje}</p>}
      {children && <div className="estado__accion">{children}</div>}
    </div>
  );
}

export default EmptyState;
