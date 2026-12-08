import { useState } from 'react';
import { Link, useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validar({nombre, correo, password, confirmar}){
    const errores = {};

    if(!nombre.trim()) errores.nombre = 'El nombre es obligatorio';
    else if (nombre.trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres';
    else if (nombre.trim().length > 67) errores.nombre = 'El nombre no puede tener mas de 67 caracteres';

    if(!correo.trim()) errores.correo = 'El correo es obligatorio';
    else if (!EMAIL_REGEX.test(correo.trim())) errores.correo = 'EL correo no tiene un formato valido';

    if(!password) errores.password = 'La contraseña es obligatoria';
    else if (password.length < 6) errores.password = 'La contraseña debe tener al menos 6 caracteres';
    else if(password.length > 72) errores.password = 'La contraseña no puede tener mas de 72 caracteres';

    //Este formulario no se envia a la API
    if (confirmar !== password) errores.confirmar = 'Las contraseñas no coinciden';

    return errores;
}

function Register(){
    const { register, login } = useAuth();
    const navigate = useNavigate();

  const [form, setForm] = useState({ nombre: '', correo: '', password: '', confirmar: '' });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    setForm({...form, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorApi(null);

    const erroresForm = validar(form);
    setErrores(erroresForm);
    if(Object.keys(erroresForm).length > 0) return;

    setEnviando(true);
    try{
        const datos = {
            nombre: form.nombre.trim(),
            correo: form.correo.trim(),
            password: form.password,
        };
        await register(datos);
        //La API solo crea el usuario, asi que se inicia sesion con los mismos datos
        await login({correo: datos.correo, password: datos.password});
        navigate('/', {replace: true});
    } catch (error){
        setErrorApi(error);
    } finally {
        setEnviando(false);
    }
  };

  return (
    <main>
      <h1>Crear cuenta</h1>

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
          <label htmlFor="nombre">Nombre</label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            value={form.nombre}
            onChange={handleChange}
            autoComplete="name"
          />
          {errores.nombre && <span role="alert">{errores.nombre}</span>}
        </div>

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
            autoComplete="new-password"
          />
          {errores.password && <span role="alert">{errores.password}</span>}
        </div>

        <div>
          <label htmlFor="confirmar">Confirmar contraseña</label>
          <input
            id="confirmar"
            name="confirmar"
            type="password"
            value={form.confirmar}
            onChange={handleChange}
            autoComplete="new-password"
          />
          {errores.confirmar && <span role="alert">{errores.confirmar}</span>}
        </div>

        <button type="submit" disabled={enviando}>
          {enviando ? 'Creando cuenta...' : 'Registrarme'}
        </button>
      </form>

      <p>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </main>
  );

}

export default Register;