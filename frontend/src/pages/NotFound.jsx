import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Gestion.css';
import './NotFound.css';

// Página 404: se muestra con la ruta comodín "*" de App.jsx
// cuando la URL no coincide con ninguna ruta del frontend.
// Muestra la dirección que se intentó abrir y ofrece cómo salir de ahí.

const SECCIONES = [
  { to: '/', texto: 'Inicio' },
  { to: '/ordenes', texto: 'Órdenes' },
  { to: '/clientes', texto: 'Clientes' },
  { to: '/tecnicos', texto: 'Técnicos' },
];

function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();

  // Si la página se abrió escribiendo la URL o desde otro sitio,
  // no hay a dónde regresar dentro de la app (idx 0 en el historial de React Router)
  const puedeRegresar = window.history.state?.idx > 0;

  return (
    <main className="no-encontrada">
      <p className="no-encontrada__codigo" aria-hidden="true">404</p>
      <h1>Página no encontrada</h1>
      <p>
        La dirección <code className="no-encontrada__ruta">{location.pathname}</code> no existe
        en FixPhone. Puede que el enlace esté mal escrito o que la página se haya movido.
      </p>

      <div className="no-encontrada__acciones">
        <Link className="boton" to="/">Ir al inicio</Link>
        {puedeRegresar && (
          <button type="button" className="boton boton--secundario" onClick={() => navigate(-1)}>
            Regresar
          </button>
        )}
      </div>

      <nav className="no-encontrada__secciones" aria-label="Secciones de FixPhone">
        <p>O ve directo a una sección:</p>
        <ul>
          {SECCIONES.map((seccion) => (
            <li key={seccion.to}>
              <Link to={seccion.to}>{seccion.texto}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}

export default NotFound;
