/**
 * Інтерфейс тесту інтересів: покрокова форма, прогрес, валідація відповіді,
 * результат з рейтингом напрямів і рекомендаціями курсів з data.json.
 * Логіка підрахунку — у js/lib/quiz-engine.js.
 */
import { QUESTIONS, recommendCourses } from './lib/quiz-engine.js';
import { loadData, renderDataError } from './data.js';
import { courseCard } from './components.js';
import { escapeHTML as e } from './lib/format.js';

const RESULT_KEY = 'ai4teens-quiz';

const form = document.getElementById('quiz');
const step = document.getElementById('quiz-step');
const error = document.getElementById('quiz-error');
const prevBtn = document.getElementById('quiz-prev');
const nextBtn = document.getElementById('quiz-next');
const label = document.getElementById('quiz-progress-label');
const percent = document.getElementById('quiz-percent');
const bar = document.getElementById('quiz-bar');
const barFill = document.getElementById('quiz-bar-fill');
const resultBox = document.getElementById('quiz-result');
const savedBox = document.getElementById('quiz-saved');

const total = QUESTIONS.length;
let index = 0;
let answers = {};

function setProgress(done) {
  const p = Math.round((done / total) * 100);
  percent.textContent = `${p}%`;
  barFill.style.width = `${p}%`;
  bar.setAttribute('aria-valuenow', String(done));
}

function renderStep() {
  const q = QUESTIONS[index];
  label.textContent = `Питання ${index + 1} з ${total}`;
  setProgress(index);
  error.textContent = '';
  step.innerHTML = `
    <legend class="text-xl font-bold text-slate-900 dark:text-white">${e(q.text)}</legend>
    <div class="mt-5 grid gap-3">
      ${q.options
        .map(
          (o) => `
        <label class="choice">
          <input type="radio" name="${e(q.id)}" value="${e(o.value)}" class="mt-1 h-4 w-4 accent-brand-600" ${answers[q.id] === o.value ? 'checked' : ''}>
          <span class="text-slate-800 dark:text-slate-100">${e(o.label)}</span>
        </label>`
        )
        .join('')}
    </div>`;
  prevBtn.disabled = index === 0;
  nextBtn.textContent = index === total - 1 ? 'Показати результат' : 'Далі';
}

function focusFirstOption() {
  step.querySelector('input:checked, input')?.focus();
}

function saveResult(courseIds, topKey) {
  try {
    localStorage.setItem(RESULT_KEY, JSON.stringify({ answers, courseIds, topKey, date: new Date().toISOString() }));
  } catch {
    /* без збереження */
  }
}

async function showResult() {
  form.hidden = true;
  resultBox.hidden = false;
  resultBox.innerHTML = '<div class="card h-64 animate-pulse"></div>';

  let data;
  try {
    data = await loadData();
  } catch (err) {
    renderDataError(resultBox, err.message, showResult);
    return;
  }

  const res = recommendCourses(answers, data.courses);
  if (!res.ok) {
    // Теоретично недосяжно через валідацію кроків, але не лишаємо користувача без відповіді.
    form.hidden = false;
    resultBox.hidden = true;
    index = QUESTIONS.findIndex((q) => q.id === res.missing[0]);
    renderStep();
    error.textContent = 'Відповідай, будь ласка, на це питання.';
    return;
  }

  const ids = res.courses.map((c) => c.id);
  saveResult(ids, res.top.key);

  const bars = res.ranking
    .slice(0, 4)
    .map(
      (r) => `
      <li>
        <div class="flex justify-between text-sm"><span class="font-medium text-slate-800 dark:text-slate-100">${e(r.label)}</span><span class="text-slate-500 dark:text-slate-400">${r.percent}%</span></div>
        <div class="mt-1 h-2.5 rounded-full bg-slate-200 dark:bg-white/10"><div class="h-full rounded-full bg-gradient-to-r from-brand-500 to-neon-500" style="width:${r.percent}%"></div></div>
      </li>`
    )
    .join('');

  const coursesHtml = res.courses.length
    ? `<div class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${res.courses.map((c) => courseCard(c, data)).join('')}</div>`
    : `<p class="mt-4 text-slate-600 dark:text-slate-400">Для твого віку й рівня поки немає точного збігу. Переглянь <a class="underline" href="courses.html">увесь каталог</a> або напиши нам.</p>`;

  resultBox.innerHTML = `
    <div class="card p-6 sm:p-8">
      <p class="eyebrow">Твій результат</p>
      <h2 id="result-title" class="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">${e(res.top.label)}</h2>
      <p class="mt-2 text-slate-600 dark:text-slate-400">Напрями, які тобі найближчі, за відповідями в тесті:</p>
      <ol class="mt-6 space-y-4">${bars}</ol>
    </div>
    <h3 class="mt-10 text-2xl font-extrabold text-slate-900 dark:text-white">Рекомендовані курси</h3>
    ${coursesHtml}
    <div class="mt-8 flex flex-wrap gap-3">
      ${ids.length ? `<a class="btn-primary" href="calculator.html?courses=${ids.map(encodeURIComponent).join(',')}">Розрахувати вартість цих курсів</a>` : ''}
      <button type="button" class="btn-secondary" data-restart>Пройти тест ще раз</button>
    </div>`;
  setProgress(total);
  resultBox.focus();
}

function restart() {
  answers = {};
  index = 0;
  resultBox.hidden = true;
  savedBox.hidden = true;
  form.hidden = false;
  try {
    localStorage.removeItem(RESULT_KEY);
  } catch {
    /* ignore */
  }
  renderStep();
  focusFirstOption();
}

function showSavedNotice() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(RESULT_KEY) || 'null');
  } catch {
    saved = null;
  }
  if (!saved?.answers) return;
  savedBox.hidden = false;
  savedBox.innerHTML = `
    <div class="rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-100">
      Ти вже проходив(-ла) тест. <button type="button" class="font-semibold underline" data-show-saved>Показати попередній результат</button>
    </div>`;
  savedBox.querySelector('[data-show-saved]').addEventListener('click', () => {
    answers = saved.answers;
    savedBox.hidden = true;
    showResult();
  });
}

form.addEventListener('change', (ev) => {
  if (ev.target.type === 'radio') {
    answers[ev.target.name] = ev.target.value;
    error.textContent = '';
  }
});

form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const q = QUESTIONS[index];
  if (!answers[q.id]) {
    error.textContent = 'Обери один з варіантів відповіді, щоб продовжити.';
    focusFirstOption();
    return;
  }
  if (index < total - 1) {
    index += 1;
    renderStep();
    focusFirstOption();
  } else {
    showResult();
  }
});

prevBtn.addEventListener('click', () => {
  if (index > 0) {
    index -= 1;
    renderStep();
    focusFirstOption();
  }
});

resultBox.addEventListener('click', (ev) => {
  if (ev.target.closest('[data-restart]')) restart();
});

renderStep();
showSavedNotice();
