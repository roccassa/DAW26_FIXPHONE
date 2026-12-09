import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

//Se verifica si la sesion fue iniciada, si no, redirige a login
function ProtectedRoute() {
  const { isAuthenticated, cargando } = useAuth();
  const location = useLocation();


//Carga el token
  if (cargando) {
    return <p>Verificando sesión...</p>;
  }

  if (!isAuthenticated) {
    // Guarda la página que queria ver para volver a ella después del login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  //Con sesion iniciada permite pasar a las rutas hijas
  return <Outlet />;
}

export default ProtectedRoute;