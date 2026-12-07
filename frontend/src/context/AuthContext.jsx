import { createContext, useContext, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

//ENvuelve la aplicacion para que todos los componentes puedan acceder al contexto
export function AuthProvider({ children }){
    const [user, setUser] = useState(null);

    //Inicia sesion y guarda el usuario en el estado
    const login = async (credenciales) => {
        const usuario = await authService.login(credenciales);
        setUser(usuario);
        return usuario;
    };

    const register = (datos) => authService.register(datos);

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    const value = {
        user, 
        isLoggedIn: Boolean(user),
        login,
        register,
        logout
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

//Hook para acceder al contexto de autenticacion
/* eslint-disable react-refresh/only-export-components */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;

}