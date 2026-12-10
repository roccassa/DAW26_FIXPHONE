import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EstadoBadge from '../components/EstadoBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { obtenerPorId, eliminar } from '../services/ordenService.js';
import { formatoMoneda, formatoFecha } from '../utils/formato.js';
import './Gestion.css';
import './OrdenDetail.css';

const ESPECIALIDADES = {
  pantallas: 'Pantallas',
  baterias: 'Baterías',
  software: 'Software',
  placa: 'Placa',
  general: 'General',
};

// Una fila "etiqueta / valor" del detalle
function Dato({ etiqueta, valor }) {
  return (
    <div className="orden-detail__dato">
      <dt>{etiqueta}</dt>
      <dd>{valor || '—'}</dd>
    </div>
  );
}

// Página de detalle de una orden, con los datos de su cliente y su técnico
function OrdenDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Contador para el botón "Reintentar"
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState(null);

  // Estado de la ventana de confirmación para eliminar
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState(null); // 401, 404 o 500 al borrar

  useEffect(() => {
    let cancelado = false;

    obtenerPorId(id)
      .then((orden) => {
        if (!cancelado) setResultado({ id, intento, orden, error: null });
      })
      .catch((error) => {
        if (!cancelado) setResultado({ id, intento, orden: null, error });
      });

    // Evita actualizar el estado si cambió la orden o se cerró la página
    return () => {
      cancelado = true;
    };
  }, [id, intento]);

  const cancelarEliminar = () => {
    setConfirmando(false);
    setErrorEliminar(null);
  };

  const confirmarEliminar = async () => {
    setEliminando(true);
    setErrorEliminar(null);
    try {
      await eliminar(id);
      // Después de borrar se vuelve al listado
      navigate('/ordenes', { state: { aviso: 'Orden eliminada correctamente' } });
    } catch (err) {
      setErrorEliminar(err);
      setEliminando(false);
    }
  };

  // Está cargando mientras el resultado guardado no corresponda a esta orden
  const cargando = !resultado || resultado.id !== id || resultado.intento !== intento;
  const error = resultado?.error;
  const orden = resultado?.orden;

  return (
    <main className="orden-detail">
      <Link to="/ordenes" className="orden-detail__volver">
        ← Volver al listado
      </Link>

      {cargando && <Loading texto="Cargando orden..." />}

      {!cargando && error && (
        <ErrorMessage
          error={error}
          titulo="No se pudo cargar la orden"
          // En un 404 reintentar no sirve porque la orden no existe
          onRetry={error.status === 404 ? undefined : () => setIntento((n) => n + 1)}
        />
      )}

      {!cargando && orden && (
        <article>
          <header className="orden-detail__encabezado">
            <div>
              <span className="orden-detail__folio">{orden.folio}</span>
              <h1>
                {orden.marca} {orden.modelo}
              </h1>
            </div>
            <div className="orden-detail__acciones">
              <EstadoBadge estado={orden.estado} />
              <Link to={`/ordenes/${orden.id}/editar`} className="boton boton--secundario">
                Editar
              </Link>
              <button
                type="button"
                className="boton boton--peligro"
                onClick={() => setConfirmando(true)}
              >
                Eliminar
              </button>
            </div>
          </header>

          <section className="orden-detail__bloque">
            <h2>Falla reportada</h2>
            <p>{orden.falla}</p>
            <p className="orden-detail__nota">Ingreso: {formatoFecha(orden.fechaIngreso)}</p>
          </section>

          <div className="orden-detail__columnas">
            <section className="orden-detail__bloque">
              <h2>Cliente</h2>
              {orden.cliente ? (
                <dl>
                  <Dato etiqueta="Nombre" valor={orden.cliente.nombre} />
                  <Dato etiqueta="Teléfono" valor={orden.cliente.telefono} />
                  <Dato etiqueta="Correo" valor={orden.cliente.correo} />
                </dl>
              ) : (
                <p>Sin cliente asignado</p>
              )}
            </section>

            <section className="orden-detail__bloque">
              <h2>Técnico</h2>
              {orden.tecnico ? (
                <dl>
                  <Dato etiqueta="Nombre" valor={orden.tecnico.nombre} />
                  <Dato
                    etiqueta="Especialidad"
                    valor={ESPECIALIDADES[orden.tecnico.especialidad] || orden.tecnico.especialidad}
                  />
                  <Dato
                    etiqueta="Situación"
                    valor={orden.tecnico.activo ? 'Activo' : 'Inactivo'}
                  />
                </dl>
              ) : (
                <p>Sin técnico asignado</p>
              )}
            </section>

            <section className="orden-detail__bloque">
              <h2>Costos</h2>
              <dl>
                <Dato etiqueta="Mano de obra" valor={formatoMoneda(orden.costoManoObra)} />
                <Dato etiqueta="Refacciones" valor={formatoMoneda(orden.costoRefacciones)} />
                <Dato etiqueta="Total" valor={formatoMoneda(orden.total)} />
              </dl>
            </section>
          </div>

          <ConfirmModal
            abierto={confirmando}
            titulo="Eliminar orden"
            mensaje={`¿Seguro que quieres eliminar la orden ${orden.folio}? Esta acción no se puede deshacer.`}
            textoConfirmar="Eliminar"
            cargando={eliminando}
            onConfirmar={confirmarEliminar}
            onCancelar={cancelarEliminar}
          >
            <ErrorMessage error={errorEliminar} titulo="No se pudo eliminar la orden" />
            {errorEliminar?.status === 401 && (
              <p>
                <Link to="/login">Inicia sesión</Link> para eliminar órdenes.
              </p>
            )}
          </ConfirmModal>
        </article>
      )}
    </main>
  );
}

export default OrdenDetail;