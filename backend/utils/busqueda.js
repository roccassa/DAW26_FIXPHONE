// Herramientas para las búsquedas de texto de los listados

// Escapa los caracteres especiales para usar el texto dentro de una RegExp
const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Cada letra acepta también sus versiones con acento
const VARIANTES = {
  a: '[aáàäâ]',
  e: '[eéèëê]',
  i: '[iíìïî]',
  o: '[oóòöô]',
  u: '[uúùüû]',
  n: '[nñ]',
};

// Crea una RegExp que no distingue mayúsculas ni acentos:
// "lopez" encuentra "López" y "maria" encuentra "María"
const regexBusqueda = (texto) => {
  const base = escapar(
    texto
      .trim()
      .toLowerCase()
      .normalize('NFD') // separa la letra de su acento: "ó" -> "o" + "´"
      .replace(/[̀-ͯ]/g, '') // quita los acentos
  );
  const patron = base.replace(/[aeioun]/g, (letra) => VARIANTES[letra]);
  return new RegExp(patron, 'i');
};

module.exports = { escapar, regexBusqueda };
