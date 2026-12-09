import OrdenCard from './OrdenCard.jsx';
import './OrdenList.css';

// Lista de tarjetas de órdenes
// Props ordenes
// Los estados de carga, error y sin resultados los maneja la página que la usa
function OrdenList({ ordenes = [] }) {
  return (
    <section className="orden-list">
      {ordenes.map((orden) => (
        <OrdenCard key={orden.id} orden={orden} />
      ))}
    </section>
  );
}

export default OrdenList;