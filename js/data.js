/**
 * Асинхронне завантаження контенту з data.json.
 * Один запит на сторінку (результат кешується в промісі), тайм-аут 8 с,
 * перевірка HTTP-статусу та структури даних.
 */

const DATA_URL = 'data.json';
const TIMEOUT_MS = 8000;
let cache = null;

export class DataError extends Error {}

async function request() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(DATA_URL, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) throw new DataError(`Сервер повернув помилку ${response.status}.`);
    const data = await response.json();
    if (!data || !Array.isArray(data.courses)) throw new DataError('Файл даних має неправильну структуру.');
    return data;
  } catch (err) {
    if (err.name === 'AbortError') throw new DataError('Сервер не відповідає. Перевірте з’єднання з інтернетом.');
    if (err instanceof DataError) throw err;
    if (err instanceof SyntaxError) throw new DataError('Файл даних пошкоджено.');
    throw new DataError('Не вдалося завантажити дані. Перевірте з’єднання з інтернетом.');
  } finally {
    clearTimeout(timer);
  }
}

/** Повертає дані сайту. Після помилки наступний виклик робить новий запит. */
export function loadData() {
  if (!cache) {
    cache = request().catch((err) => {
      cache = null;
      throw err;
    });
  }
  return cache;
}

/**
 * Показує в контейнері повідомлення про помилку з кнопкою «Спробувати ще раз».
 * @param {HTMLElement} container
 * @param {string} message
 * @param {() => void} onRetry
 */
export function renderDataError(container, message, onRetry) {
  container.innerHTML = '';
  const box = document.createElement('div');
  box.setAttribute('role', 'alert');
  box.className =
    'col-span-full rounded-2xl border border-rose-300 bg-rose-50 p-6 text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-100';
  const text = document.createElement('p');
  text.className = 'font-medium';
  text.textContent = message;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn-secondary mt-4';
  btn.textContent = 'Спробувати ще раз';
  btn.addEventListener('click', onRetry);
  box.append(text, btn);
  container.append(box);
}
