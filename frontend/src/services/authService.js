import apiClient, { setToken, removeToken, getToken} from './apiClient';

//POST devuelve el usuario creado
export function register({ nombre, correo, password }){
    return apiClient.post('/auth/register', { nombre, correo, password});
}

//POST guarda el token y devuelve el usuario
export async function login({ correo, password }){
    const { token, user } = await apiClient.post('/auth/login', { correo, password });
    setToken(token);
    return user;
}

//GET devuelve el usuario de la sesion actual
export function getCurrentUser(){
    return apiClient.get('/auth/me');
}

//Cerrar sesion al olvidar el token
export function logout(){
    removeToken();
}

//Indica si hay un token en el almacenamiento local
export function hasSession(){
    return Boolean(getToken());
}