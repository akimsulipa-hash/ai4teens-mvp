/**
 * Допоміжні функції форматування та безпечного виводу.
 */

/** 12500 -> "12 500 грн" (нерозривний пробіл між розрядами). */
export function formatUAH(amount) {
  const rounded = Math.round(Number(amount) || 0);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' грн';
}

/** Відмінювання: plural(5, ['місяць','місяці','місяців']) -> "місяців". */
export function plural(n, forms) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

/** Екранування тексту перед вставкою в innerHTML (захист від XSS з даних). */
export function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
