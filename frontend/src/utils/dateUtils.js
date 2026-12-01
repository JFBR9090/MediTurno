/**
 * Formatea un objeto Date local como YYYY-MM-DD sin desplazamiento UTC.
 */
export function formatDateLocalISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Retorna la siguiente fecha hábil (omitiendo domingos) en formato YYYY-MM-DD.
 */
export function getNextBusinessDateISO(offsetDays = 1) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  while (d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  return formatDateLocalISO(d);
}
