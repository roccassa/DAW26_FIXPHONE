import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EstadoBadge from '../components/EstadoBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { listar } from '../services/ordenService.js';
import { ESTADOS } from '../utils/estados.js';
import './Gestion.css';
import './Home.css';

// Accesos a las tres secciones de la app
const SECCIONES = [
  {
    to: '/ordenes',
    titulo: 'Órdenes',
    texto: 'Registra los equipos que llegan al taller y sigue su reparación paso a paso.',
  },
  {
    to: '/clientes',
    titulo: 'Clientes',
    texto: 'Consulta y actualiza los datos de contacto de cada cliente.',
  },
  {
    to: '/tecnicos',
    titulo: 'Técnicos',
    texto: 'Administra al equipo del taller, su especialidad y si recibe órdenes.',
  },
];

// Pide a la API cuántas órdenes hay en cada estado.
// Con limit=1 la API casi no manda órdenes, pero sí el "total" de cada filtro.
async function contarPorEstado() {
  const respuestas = await Promise.all(
    ESTADOS.map((estado) => listar({ estado, limit: 1 }))
  );
  return ESTADOS.map((estado, i) => ({ estado, total: respuestas[i].total }));
}

// Página de inicio: presentación, resumen del taller y accesos rápidos
function Home() {
  const { user, isAuthenticated } = useAuth();
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    let cancelado = false;
    contarPorEstado()
      .then((conteos) => {
        if (!cancelado) setResultado({ intento, conteos, error: null });
      })
      .catch((error) => {
        if (!cancelado) setResultado({ intento, conteos: null, error });
      });
    return () => {
      cancelado = true;
    };
  }, [intento]);

  const cargando = !resultado || resultado.intento !== intento;
  const conteos = resultado?.conteos;
  // En el taller: todas las que todavía no se entregan
  const enTaller = conteos
    ?.filter((c) => c.estado !== 'entregado')
    .reduce((suma, c) => suma + c.total, 0);

  return (
    <main className="inicio">
      <section className="inicio__portada">
        <p className="inicio__saludo">
          {isAuthenticated ? `Hola, ${user.nombre}` : 'Taller de reparación de celulares'}
        </p>
        <h1>FixPhone</h1>
        <p className="inicio__descripcion">
          Lleva el control de cada celular que entra al taller: quién lo trajo, qué falla tiene,
          qué técnico lo repara, cuánto cuesta y en qué paso va.
        </p>
        <div className="inicio__acciones">
          {isAuthenticated ? (
            <Link to="/ordenes/nueva" className="boton">Registrar una orden</Link>
          ) : (
            <Link to="/login" className="boton">Iniciar sesión</Link>
          )}
          <Link to="/ordenes" className="boton boton--secundario">Ver órdenes</Link>
        </div>
      </section>

      <section className="inicio__bloque" aria-labelledby="inicio-resumen">
        <div className="inicio__bloque-encabezado">
          <h2 id="inicio-resumen">Resumen del taller</h2>
          {conteos && (
            <p>
              <strong>{enTaller}</strong> {enTaller === 1 ? 'orden en el taller' : 'órdenes en el taller'}
            </p>
          )}
        </div>

        {cargando && <Loading texto="Cargando resumen..." />}

        {!cargando && (
          <ErrorMessage
            error={resultado.error}
            titulo="No se pudo cargar el resumen"
            onRetry={() => setIntento((n) => n + 1)}
          />
        )}

        {!cargando && conteos && (
          <ul className="inicio__conteos">
            {conteos.map(({ estado, total }) => (
              <li key={estado} className="inicio__conteo">
                <span className="inicio__numero">{total}</span>
                <EstadoBadge estado={estado} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="inicio-secciones">
        <h2 id="inicio-secciones" className="inicio__titulo-secciones">Secciones</h2>
        <ul className="inicio__secciones">
          {SECCIONES.map((seccion) => (
            <li key={seccion.to}>
              <Link to={seccion.to} className="inicio__tarjeta">
                <h3>{seccion.titulo}</h3>
                <p>{seccion.texto}</p>
                <span className="inicio__ir" aria-hidden="true">Ir a {seccion.titulo} →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export default Home;
