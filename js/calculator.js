/**
 * Інтерфейс калькулятора вартості. Розрахунок — у js/lib/pricing.js.
 * Курси приходять з data.json; попередній вибір можна передати через
 * ?courses=id1,id2 (з тесту інтересів або каталогу).
 * Результат передається на сторінку контактів через sessionStorage.
 */
import { loadData, renderDataError } from './data.js';
import { calculatePrice, PRICING } from './lib/pricing.js';
import { escapeHTML as e, formatUAH, plural } from './lib/format.js';

export const CALC_KEY = 'ai4teens-calc';

const form = document.getElementById('calc');
const coursesBox = document.getElementById('calc-courses');
const formatsBox = document.getElementById('calc-formats');
const monthsInput = document.getElementById('months');
const monthsRange = document.getElementById('months-range');
const promoInput = document.getElementById('promo');
const totalEl = document.getElementById('sum-total');
const monthEl = document.getElementById('sum-month');
const details = document.getElementById('sum-details');
const cta = document.getElementById('sum-cta');
const copyBtn = document.getElementById('sum-copy');
const copyStatus = document.getElementById('sum-copy-status');

const fields = {
  courses: { error: document.getElementById('err-courses') },
  months: { error: document.getElementById('err-months'), input: monthsInput },
  format: { error: document.getElementById('err-format') },
  promo: { error: document.getElementById('err-promo'), input: promoInput },
};

let catalog = [];
let lastResult = null;
const touched = new Set(); // помилки показуємо лише для полів, яких користувач уже торкнувся

function readInput() {
  const fd = new FormData(form);
  return {
    courseIds: fd.getAll('course').map(String),
    months: String(fd.get('months') ?? ''),
    format: String(fd.get('format') ?? ''),
    prepay: fd.get('prepay') === 'on',
    promo: String(fd.get('promo') ?? ''),
  };
}

function showErrors(errors) {
  for (const [name, f] of Object.entries(fields)) {
    const msg = touched.has(name) ? errors[name] || '' : '';
    f.error.textContent = msg;
    f.input?.setAttribute('aria-invalid', String(Boolean(msg)));
  }
}

function summaryText(r) {
  const lines = [
    'Розрахунок вартості AI4Teens',
    `Курси: ${r.courses.map((c) => c.title).join(', ')}`,
    `Тривалість: ${r.months} ${plural(r.months, ['місяць', 'місяці', 'місяців'])}`,
    `Формат: ${r.formatLabel}`,
    `Без знижок: ${formatUAH(r.subtotal)}`,
    `Знижка: ${Math.round(r.discountRate * 100)}% (−${formatUAH(r.discount)})`,
    `Разом: ${formatUAH(r.total)} (≈ ${formatUAH(r.perMonth)}/міс)`,
  ];
  return lines.join('\n').replace(/ /g, ' ');
}

function render() {
  const result = calculatePrice(readInput(), catalog);

  if (!result.ok) {
    // Помилку про курси показуємо, щойно форма стала «порожньою» після взаємодії.
    showErrors(result.errors);
    lastResult = null;
    totalEl.textContent = '—';
    monthEl.textContent = '';
    details.innerHTML = `<div class="text-slate-600 dark:text-slate-400">${e(
      Object.values(result.errors)[0]
    )}</div>`;
    cta.setAttribute('aria-disabled', 'true');
    copyBtn.disabled = true;
    return;
  }

  showErrors({});
  lastResult = result;
  totalEl.textContent = formatUAH(result.total);
  monthEl.textContent = `≈ ${formatUAH(result.perMonth)} на місяць · ${result.months} ${plural(result.months, ['місяць', 'місяці', 'місяців'])}`;

  const discountRows = result.discounts
    .map(
      (d) => `<div class="flex justify-between gap-4 text-emerald-700 dark:text-emerald-300"><dt>${e(d.label)}</dt><dd>−${Math.round(d.rate * 100)}%</dd></div>`
    )
    .join('');

  details.innerHTML = `
    ${result.courses
      .map(
        (c) => `<div class="flex justify-between gap-4"><dt class="text-slate-600 dark:text-slate-400">${e(c.title)}</dt><dd class="whitespace-nowrap font-medium">${formatUAH(c.pricePerMonth)}/міс</dd></div>`
      )
      .join('')}
    <div class="flex justify-between gap-4"><dt class="text-slate-600 dark:text-slate-400">${e(result.formatLabel)}</dt><dd class="whitespace-nowrap font-medium">${formatUAH(result.monthlyBase)}/міс</dd></div>
    <div class="flex justify-between gap-4 border-t border-slate-200 pt-3 dark:border-white/10"><dt>Без знижок</dt><dd class="font-medium">${formatUAH(result.subtotal)}</dd></div>
    ${discountRows}
    ${
      result.discount > 0
        ? `<div class="flex justify-between gap-4 font-semibold text-emerald-700 dark:text-emerald-300"><dt>Економія${result.discountCapped ? ' (макс. 30%)' : ''}</dt><dd>−${formatUAH(result.discount)}</dd></div>`
        : ''
    }`;

  cta.setAttribute('aria-disabled', 'false');
  copyBtn.disabled = false;
  copyStatus.textContent = '';
  try {
    sessionStorage.setItem(CALC_KEY, summaryText(result));
  } catch {
    /* ignore */
  }
}

function renderControls(preselected) {
  coursesBox.innerHTML = catalog
    .map(
      (c) => `
      <label class="choice">
        <input type="checkbox" name="course" value="${e(c.id)}" class="mt-1 h-4 w-4 accent-brand-600" ${preselected.includes(c.id) ? 'checked' : ''}>
        <span class="min-w-0"><span class="block font-medium text-slate-900 dark:text-white">${e(c.title)}</span><span class="text-sm text-slate-600 dark:text-slate-400">${formatUAH(c.pricePerMonth)}/міс</span></span>
      </label>`
    )
    .join('');

  formatsBox.innerHTML = Object.entries(PRICING.formats)
    .map(
      ([key, f], i) => `
      <label class="choice">
        <input type="radio" name="format" value="${e(key)}" class="mt-1 h-4 w-4 accent-brand-600" ${i === 0 ? 'checked' : ''}>
        <span><span class="block font-medium text-slate-900 dark:text-white">${e(f.label)}</span><span class="text-sm text-slate-600 dark:text-slate-400">${f.factor === 1 ? 'базова ціна' : '×' + String(f.factor).replace('.', ',')}</span></span>
      </label>`
    )
    .join('');
}

async function init() {
  coursesBox.setAttribute('aria-busy', 'true');
  try {
    const data = await loadData();
    catalog = data.courses;
  } catch (err) {
    renderDataError(coursesBox, err.message, init);
    return;
  } finally {
    coursesBox.setAttribute('aria-busy', 'false');
  }

  const fromUrl = (new URLSearchParams(location.search).get('courses') || '')
    .split(',')
    .map((s) => s.trim())
    .filter((id) => catalog.some((c) => c.id === id));
  renderControls(fromUrl);
  render();

  form.addEventListener('submit', (ev) => ev.preventDefault());
  form.addEventListener('input', (ev) => {
    const name = ev.target.name;
    if (name === 'course') touched.add('courses');
    else if (name) touched.add(name);
    if (ev.target === promoInput) promoInput.value = promoInput.value.toUpperCase();
    if (ev.target === monthsInput) {
      const v = Number(monthsInput.value);
      if (Number.isInteger(v) && v >= 1 && v <= 12) monthsRange.value = String(v);
    }
    render();
  });
  monthsRange.addEventListener('input', () => {
    monthsInput.value = monthsRange.value;
    touched.add('months');
    render();
  });

  cta.addEventListener('click', (ev) => {
    if (cta.getAttribute('aria-disabled') === 'true') {
      ev.preventDefault();
      touched.add('courses');
      render();
      coursesBox.querySelector('input')?.focus();
    }
  });

  copyBtn.addEventListener('click', async () => {
    if (!lastResult) return;
    try {
      await navigator.clipboard.writeText(summaryText(lastResult));
      copyStatus.textContent = 'Розрахунок скопійовано в буфер обміну.';
    } catch {
      copyStatus.textContent = 'Не вдалося скопіювати автоматично. Виділіть суму вручну.';
    }
  });
}

init();
