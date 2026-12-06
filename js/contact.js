/**
 * Форма заявки: маска телефону, валідація регулярними виразами (js/lib/validators.js),
 * повідомлення про помилки біля полів, відправка у Netlify Forms через fetch.
 */
import { maskPhone, validateField, validateForm } from './lib/validators.js';

const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');
const phone = document.getElementById('phone');
const message = document.getElementById('message');
const counter = document.getElementById('message-counter');
const insertCalc = document.getElementById('insert-calc');

const FIELDS = ['name', 'age', 'email', 'phone', 'message', 'consent'];
const touched = new Set();

function setError(name, text) {
  const input = form.elements[name];
  const box = document.getElementById(`${name}-error`);
  if (box) box.textContent = text;
  input?.setAttribute('aria-invalid', String(Boolean(text)));
}

function checkField(name) {
  const input = form.elements[name];
  const err = validateField(name, input.type === 'checkbox' ? null : input.value, { checked: input.checked });
  setError(name, err);
  return !err;
}

function showStatus(kind, text) {
  const styles = {
    success: 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-100',
    error: 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-100',
  };
  status.className = `rounded-xl border p-4 text-sm ${styles[kind]}`;
  status.textContent = text;
}

// Маска телефону з коректним положенням курсора в кінці введення
phone.addEventListener('input', () => {
  phone.value = maskPhone(phone.value);
});
phone.addEventListener('focus', () => {
  if (!phone.value) phone.value = '+38 (0';
});
phone.addEventListener('blur', () => {
  if (phone.value === '+38 (0') phone.value = '';
});

message.addEventListener('input', () => {
  counter.textContent = `${message.value.length} / 500`;
});

// Валідація «на льоту»: після першого виходу з поля помилка оновлюється при введенні
FIELDS.forEach((name) => {
  const input = form.elements[name];
  input.addEventListener('blur', () => {
    touched.add(name);
    checkField(name);
  });
  input.addEventListener(input.type === 'checkbox' || input.tagName === 'SELECT' ? 'change' : 'input', () => {
    if (touched.has(name)) checkField(name);
  });
});

// Розрахунок з калькулятора (sessionStorage) можна додати до повідомлення
let calcText = '';
try {
  calcText = sessionStorage.getItem('ai4teens-calc') || '';
} catch {
  calcText = '';
}
if (calcText) {
  insertCalc.classList.remove('hidden');
  insertCalc.addEventListener('click', () => {
    const next = (message.value ? message.value + '\n\n' : '') + calcText;
    message.value = next.slice(0, 500);
    message.dispatchEvent(new Event('input'));
    insertCalc.classList.add('hidden');
    message.focus();
  });
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  status.textContent = '';
  status.className = '';

  const data = Object.fromEntries(new FormData(form));
  data.consent = form.elements.consent.checked;
  const errors = validateForm(data);
  FIELDS.forEach((name) => {
    touched.add(name);
    setError(name, errors[name] || '');
  });

  const firstInvalid = FIELDS.find((name) => errors[name]);
  if (firstInvalid) {
    showStatus('error', `Перевірте форму: ${Object.keys(errors).length} поле(-ів) заповнено некоректно.`);
    form.elements[firstInvalid].focus();
    return;
  }

  // Бот заповнив приховане поле — мовчки імітуємо успіх
  if (form.elements.company.value) {
    form.reset();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Надсилаємо…';
  try {
    const body = new URLSearchParams(new FormData(form)).toString();
    const response = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    form.reset();
    counter.textContent = '0 / 500';
    touched.clear();
    FIELDS.forEach((name) => setError(name, ''));
    showStatus('success', 'Дякуємо! Заявку отримано. Ми зв’яжемося з вами протягом робочого дня.');
    window.dispatchEvent(new CustomEvent('ai4teens:lead'));
  } catch {
    showStatus(
      'error',
      'Не вдалося надіслати заявку: сервер форм недоступний або немає інтернету. Спробуйте ще раз або напишіть на hello@ai4teens.example.'
    );
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Надіслати заявку';
  }
});
