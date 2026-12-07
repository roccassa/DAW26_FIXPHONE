const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';
const TOKEN_KEY = 'fixphone_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);   

//Msj que se envia a los componentes cuando la API responde con un error
export class ApiError extends Error{
    constructor(status, message, details){
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details || [];
    }
}

//Funcion base para que las peticiones pasen
async function request(path, { method = 'GET', body, params} = {}){
    let url = `${API_URL}${path}`;
    if (params) {
        const query = new URLSearchParams(
            Object.entries(params).filter(
                ([, value]) => value !== undefined && value !== null && value !== ''
            )
        ).toString();
        if (query) url += `?${query}`;
    }

    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    //Si hay sesion, el token se envia en cada peticion
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    let response;
    try{
        response = await fetch(url, {
            method, 
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined, 
        });
    } catch {
        //fetch solo falla por problemas de red
        throw new ApiError(0, 'No se pudo conectar con el servidor');
    }

    //DELETE y 204 no tienen cuerpo, por lo que no se puede llamar a response.json()
   const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message || 'Ocurrió un error inesperado',
      data?.details
    );
  }

  return data;
}

//Atajos por metodo HTTP
const apiClient = {
    get: (path, params) => request(path, { params}),
    post: (path, body) => request(path, { method: 'POST', body}),
    put: (path, body) => request(path, { method: 'PATCH', body}),
    delete: (path) => request(path, { method: 'DELETE'}),
};

export default apiClient;