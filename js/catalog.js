/**
 * Каталог курсів: фільтрація (пошук, напрям, рівень, вік, ціна), сортування,
 * модальне вікно з деталями (нативний <dialog>), відкриття за якорем #id.
 */
import { loadData, renderDataError } from './data.js';
import { courseCard } from './components.js';
import { escapeHTML as e, formatUAH, plural } from './lib/format.js';
import { filterCourses } from './lib/catalog-filter.js';

const form = document.getElementById('filters');
const list = document.getElementById('course-list');
const count = document.getElementById('results-count');
const priceOut = document.getElementById('f-price-out');
const ageInput = document.getElementById('f-age');
const ageError = document.getElementById('f-age-error');
const dialog = document.getElementById('course-dialog');

let data = null;
let lastHtml = '';

/** Оновлює список лише якщо розмітка змінилась (інакше клік по кнопці «губиться» при перемальовуванні). */
function setList(html) {
  if (html === lastHtml) return;
  lastHtml = html;
  list.innerHTML = html;
}

function readFilters() {
  const fd = new FormData(form);
  return {
    q: String(fd.get('q') || ''),
    category: String(fd.get('category') || ''),
    levels: fd.getAll('level').map(String),
    age: String(fd.get('age') || ''),
    maxPrice: Number(fd.get('maxPrice')),
    sort: String(fd.get('sort') || 'popular'),
  };
}

function render() {
  const filters = readFilters();
  priceOut.textContent = formatUAH(filters.maxPrice);

  const result = filterCourses(data.courses, filters);
  ageError.textContent = result.ageError || '';
  ageInput.setAttribute('aria-invalid', String(Boolean(result.ageError)));

  const n = result.items.length;
  count.textContent = `Знайдено ${n} ${plural(n, ['курс', 'курси', 'курсів'])} з ${data.courses.length}`;

  if (n === 0) {
    setList(`
      <div class="card col-span-full p-8 text-center">
        <p class="text-lg font-semibold text-slate-900 dark:text-white">За цими фільтрами курсів немає</p>
        <p class="mt-2 text-slate-600 dark:text-slate-400">Спробуй збільшити бюджет або обрати інший рівень.</p>
        <button type="button" class="btn-primary mt-5" data-reset>Скинути фільтри</button>
      </div>`);
    return;
  }
  setList(result.items.map((c) => courseCard(c, { ...data, withDetails: true })).join(''));
}

function openDetails(id) {
  const c = data.courses.find((x) => x.id === id);
  if (!c) return;
  document.getElementById('dialog-title').textContent = c.title;
  const months = `${c.durationMonths} ${plural(c.durationMonths, ['місяць', 'місяці', 'місяців'])}`;
  document.getElementById('dialog-body').innerHTML = `
    <p class="text-slate-600 dark:text-slate-300">${e(c.summary)}</p>
    <dl class="mt-6 grid grid-cols-2 gap-4 text-sm">
      <div><dt class="text-slate-500 dark:text-slate-400">Напрям</dt><dd class="font-semibold">${e(data.categories[c.category])}</dd></div>
      <div><dt class="text-slate-500 dark:text-slate-400">Рівень</dt><dd class="font-semibold">${e(data.levels[c.level])}</dd></div>
      <div><dt class="text-slate-500 dark:text-slate-400">Вік</dt><dd class="font-semibold">${e(c.ageMin)}–${e(c.ageMax)} років</dd></div>
      <div><dt class="text-slate-500 dark:text-slate-400">Тривалість</dt><dd class="font-semibold">${e(months)}, ${e(c.lessonsPerWeek)} заняття/тиж.</dd></div>
    </dl>
    <h3 class="mt-6 font-bold text-slate-900 dark:text-white">Після курсу ти:</h3>
    <ul class="mt-2 list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-300">${c.outcomes.map((o) => `<li>${e(o)}</li>`).join('')}</ul>
    <div class="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-white/10">
      <p class="font-heading text-2xl font-extrabold text-slate-900 dark:text-white">${formatUAH(c.pricePerMonth)}<span class="text-base font-medium text-slate-500">/міс</span></p>
      <a class="btn-primary" href="calculator.html?courses=${encodeURIComponent(c.id)}">Розрахувати вартість</a>
    </div>`;
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  history.replaceState(null, '', `#${c.id}`);
}

function closeDetails() {
  dialog.close?.();
  dialog.removeAttribute('open');
}

function fillControls() {
  const select = document.getElementById('f-category');
  for (const [value, label] of Object.entries(data.categories)) {
    select.add(new Option(label, value));
  }
  document.getElementById('f-levels').innerHTML = Object.entries(data.levels)
    .map(
      ([value, label]) => `
      <label class="flex items-center gap-2 text-sm">
        <input type="checkbox" name="level" value="${e(value)}" class="h-4 w-4 accent-brand-600"> ${e(label)}
      </label>`
    )
    .join('');
  const maxPrice = Math.max(...data.courses.map((c) => c.pricePerMonth));
  const range = document.getElementById('f-price');
  range.max = String(Math.ceil(maxPrice / 100) * 100);
  range.value = range.max;
}

async function init() {
  list.setAttribute('aria-busy', 'true');
  try {
    data = await loadData();
  } catch (err) {
    count.textContent = '';
    lastHtml = '';
    renderDataError(list, err.message, init);
    return;
  } finally {
    list.setAttribute('aria-busy', 'false');
  }

  fillControls();
  render();

  // Подія input спрацьовує і для текстових полів, і для select/checkbox/range.
  form.addEventListener('input', render);
  form.addEventListener('submit', (ev) => ev.preventDefault());
  form.addEventListener('reset', () => setTimeout(render, 0));

  list.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-course-details]');
    if (btn) openDetails(btn.dataset.courseDetails);
    if (ev.target.closest('[data-reset]')) {
      form.reset(); // reset() синхронно повертає значення, тож можна одразу рендерити
      render();
      document.getElementById('f-search').focus();
    }
  });

  dialog.addEventListener('click', (ev) => {
    if (ev.target === dialog || ev.target.closest('[data-close-dialog]')) closeDetails();
  });
  dialog.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));

  const openFromHash = () => {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash) openDetails(hash);
  };
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
}

init();
