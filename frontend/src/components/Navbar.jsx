import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Navbar(){
const { user, isAuthenticated, cargando, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
};

return (
    <header>
      <nav aria-label="Navegación principal">
        <Link to="/">FixPhone</Link>

        <NavLink to="/ordenes">Órdenes</NavLink>
        <NavLink to="/clientes">Clientes</NavLink>
        <NavLink to="/tecnicos">Técnicos</NavLink>

        {/* Mientras se verifica el token no se muestra ninguna de las dos opciones */}
        {!cargando &&
          (isAuthenticated ? (
            <div>
              <span>
                {user.nombre} ({user.rol})
              </span>
              <button type="button" onClick={handleLogout}>
                Cerrar sesión
              </button>
            </div>
          ) : (
            <div>
              <NavLink to="/login">Iniciar sesión</NavLink>
              <NavLink to="/registro">Registrarse</NavLink>
            </div>
          ))}
      </nav>
    </header>
)
}

export default Navbar;