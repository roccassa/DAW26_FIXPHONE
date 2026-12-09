import { useEffect, useState } from 'react';
import './SearchBar.css';

// Caja de búsqueda, espera un momento después de que el usuario deja de escribir
// para avisar al padre, así no se hace una petición a la API por cada letra
// Props:
//   valor:       texto inicial
//   onBuscar:    función que recibe el texto buscado 
//   placeholder: texto de ayuda
//   espera:      milisegundos de espera antes de buscar, por defecto 400
function SearchBar({ valor = '', onBuscar, placeholder = 'Buscar...', espera = 400 }) {
  const [texto, setTexto] = useState(valor);

  useEffect(() => {
    const temporizador = setTimeout(() => onBuscar(texto.trim()), espera);
    return () => clearTimeout(temporizador);
  }, [texto, onBuscar, espera]);

  return (
    <input
      type="search"
      className="search-bar"
      value={texto}
      onChange={(e) => setTexto(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
    />
  );
}

export default SearchBar;