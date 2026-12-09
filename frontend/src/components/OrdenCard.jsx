import { Link } from 'react-router-dom';
import EstadoBadge from './EstadoBadge.jsx';
import './OrdenCard.css';

const formatoMoneda = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
});

function formatoFecha(fecha) {
  if (!fecha) return '—';
  return new Date(fecha).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// Tarjeta con el resumen de una orden
// Props, orden (objeto ya adaptado por ordenservice: id, folio, marca, modelo,
// falla, estado, total, fechaIngreso, cliente, tecnico
function OrdenCard({ orden }) {
  const { id, folio, marca, modelo, falla, estado, total, fechaIngreso, cliente, tecnico } = orden;

  return (
    <article className="orden-card">
      <header className="orden-card__encabezado">
        <span className="orden-card__folio">{folio}</span>
        <EstadoBadge estado={estado} />
      </header>

      <h3 className="orden-card__equipo">
        {marca} {modelo}
      </h3>
      <p className="orden-card__falla">{falla}</p>

      <dl className="orden-card__datos">
        <div>
          <dt>Cliente</dt>
          <dd>{cliente?.nombre || 'Sin cliente'}</dd>
        </div>
        <div>
          <dt>Técnico</dt>
          <dd>{tecnico?.nombre || 'Sin técnico'}</dd>
        </div>
        <div>
          <dt>Ingreso</dt>
          <dd>{formatoFecha(fechaIngreso)}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatoMoneda.format(total)}</dd>
        </div>
      </dl>

      <Link className="orden-card__enlace" to={`/ordenes/${id}`}>
        Ver detalle
      </Link>
    </article>
  );
}

export default OrdenCard;