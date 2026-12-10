import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Navbar.css';

// NavLink agrega la clase "activo" al enlace de la sección en la que estás
const claseEnlace = ({ isActive }) => `navbar__enlace${isActive ? ' navbar__enlace--activo' : ''}`;

function Navbar(){
const { user, isAuthenticated, cargando, logout } = useAuth();
  const navigate = useNavigate();
  // En celular el menú se abre y cierra con el botón "Menú"
  const [abierto, setAbierto] = useState(false);
  const cerrarMenu = () => setAbierto(false);

  const handleLogout = () => {
    logout();
    cerrarMenu();
    navigate('/login');
};

return (
    <header className="navbar">
      <nav className="navbar__contenido" aria-label="Navegación principal">
        <Link to="/" className="navbar__marca" onClick={cerrarMenu}>
          FixPhone
        </Link>

        <button
          type="button"
          className="navbar__menu-boton"
          aria-expanded={abierto}
          aria-controls="navbar-menu"
          onClick={() => setAbierto(!abierto)}
        >
          {abierto ? 'Cerrar' : 'Menú'}
        </button>

        <div id="navbar-menu" className={`navbar__menu${abierto ? ' navbar__menu--abierto' : ''}`}>
          <div className="navbar__secciones">
            <NavLink to="/ordenes" className={claseEnlace} onClick={cerrarMenu}>Órdenes</NavLink>
            <NavLink to="/clientes" className={claseEnlace} onClick={cerrarMenu}>Clientes</NavLink>
            <NavLink to="/tecnicos" className={claseEnlace} onClick={cerrarMenu}>Técnicos</NavLink>
          </div>

          {/* Mientras se verifica el token no se muestra ninguna de las dos opciones */}
          {!cargando &&
            (isAuthenticated ? (
              <div className="navbar__sesion">
                <span className="navbar__usuario">
                  {user.nombre} <span className="navbar__rol">({user.rol})</span>
                </span>
                <button type="button" className="navbar__salir" onClick={handleLogout}>
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <div className="navbar__sesion">
                <NavLink to="/login" className={claseEnlace} onClick={cerrarMenu}>Iniciar sesión</NavLink>
                <NavLink to="/registro" className="navbar__registro" onClick={cerrarMenu}>Registrarse</NavLink>
              </div>
            ))}
        </div>
      </nav>
    </header>
)
}

export default Navbar;
