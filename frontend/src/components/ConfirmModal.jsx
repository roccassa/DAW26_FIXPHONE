import { useEffect } from 'react';
import '../pages/Gestion.css';
import './ConfirmModal.css';

// Ventana de confirmación para acciones que no se pueden deshacer
// Props:
//   abierto:       si es false no se muestra
//   titulo:        encabezado de la ventana
//   mensaje:       texto que explica qué se va a hacer
//   textoConfirmar / textoCancelar: texto de los botones
//   cargando:      true mientras se espera la respuesta de la API desactiva los botones
//   onConfirmar:   función que se llama al confirmar
//   onCancelar:    función que se llama al cancelar, al pulsar Escape o fuera de la ventana
//   children:      contenido opcional debajo del mensaje por ejemplo un error de la API
function ConfirmModal({
  abierto,
  titulo = 'Confirmar acción',
  mensaje,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  cargando = false,
  onConfirmar,
  onCancelar,
  children,
}) {
  // Escape cierra la ventana (salvo mientras se está guardando)
  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e) => {
      if (e.key === 'Escape' && !cargando) onCancelar();
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [abierto, cargando, onCancelar]);

  if (!abierto) return null;

  return (
    <div className="confirm-modal__fondo" onClick={() => !cargando && onCancelar()}>
      {/* stopPropagation: un clic dentro de la ventana no debe cerrarla */}
      <div
        className="confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-modal-titulo">{titulo}</h2>
        {mensaje && <p>{mensaje}</p>}
        {children}

        <div className="confirm-modal__acciones">
          <button
            type="button"
            className="boton boton--secundario"
            onClick={onCancelar}
            disabled={cargando}
          >
            {textoCancelar}
          </button>
          <button
            type="button"
            className="boton boton--peligro"
            onClick={onConfirmar}
            disabled={cargando}
          >
            {cargando ? 'Eliminando...' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;