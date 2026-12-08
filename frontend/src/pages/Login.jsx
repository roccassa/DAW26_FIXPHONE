import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//Validacion en el navegadir antes de que se llame a la API
function validar({correo, password}){
    const errores = {};
    if(!correo.trim()) errores.correo = 'El correo es obligatorio';
    else if(!EMAIL_REGEX.test(correo.trim())) errores.correo = 'El correo no tiene un formato valido';
    if(!password) errores.password = 'La contraseña es obligatoria';
    return errores;
}

function Login() {
const { login } = useAuth();
const navigate = useNavigate();
const location = useLocation();

const [form, setForm] = useState({correo: '', password: ''});
const [errores, setErrores] = useState({});
const [errorApi, setErrorApi] = useState(null);
const [enviando, setEnviando] = useState(false);

const destino = location.state?.from?.phatname || '/';

const handleChange = (e) => {
    setForm({...form, [e.target.name]: e.target.value });
};

const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorApi(null);

    const erroresForm = validar(form);
    setErrores(erroresForm);
    if (Object.keys(erroresForm).length > 0) return;

    setEnviando(true);
    try {
        await login({correo: form.correo.trim(), password: form.password});
        navigate(destino, {replace: true});
    } catch (error){
        //Respuesta de la API
        setErrorApi(error);
    } finally{
        setEnviando(false);
    }
};

  return (
    <main>
      <h1>Iniciar sesión</h1>

      <form onSubmit={handleSubmit} noValidate>
        {errorApi && (
          <div role="alert">
            <p>{errorApi.message}</p>
            {errorApi.details?.length > 0 && (
              <ul>
                {errorApi.details.map((detalle) => (
                  <li key={detalle}>{detalle}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div>
          <label htmlFor="correo">Correo</label>
          <input
            id="correo"
            name="correo"
            type="email"
            value={form.correo}
            onChange={handleChange}
            autoComplete="email"
          />
          {errores.correo && <span role="alert">{errores.correo}</span>}
        </div>

        <div>
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
          />
          {errores.password && <span role="alert">{errores.password}</span>}
        </div>

        <button type="submit" disabled={enviando}>
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p>
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </main>
  );
}

export default Login;