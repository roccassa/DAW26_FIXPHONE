/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

//Envuelve la aplicacion para que todos los componentes puedan acceder al contexto
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // Solo hay que esperar la verificación si existe un token guardado
  const [cargando, setCargando] = useState(() => authService.hasSession());

  //Al abrir o recargar la pagina, recupera la sesion pidiendo el usuario a la API
  useEffect(() => {
    if (!authService.hasSession()) return;

    authService
      .getCurrentUser()
      .then(setUser)
      .catch((error) => {
        //El token vencio
        if (error.status === 401) authService.logout();
      })
      .finally(() => setCargando(false));
  }, []);

  //Inicia sesion y guarda el usuario en el estado
  const login = async (credenciales) => {
    const usuario = await authService.login(credenciales);
    setUser(usuario);
    return usuario;
  };

  //El registro no inicia sesion
  const register = (datos) => authService.register(datos);

  //Se borra el token y cierra la sesion
  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    cargando,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

//Hook para acceder al contexto de autenticacion
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}