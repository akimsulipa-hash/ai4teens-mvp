/**
 * Клієнтська валідація форми зворотного зв'язку на регулярних виразах.
 * Сервер (Netlify Forms) усе одно отримує лише те, що пройшло цю перевірку,
 * але клієнтська валідація — це зручність для користувача, а не захист.
 */

export const PATTERNS = {
  // Ім'я: українські або латинські літери, апостроф, дефіс, пробіл; 2–40 символів.
  name: /^[A-Za-zА-ЩЬЮЯҐЄІЇа-щьюяґєії'’ʼ\- ]{2,40}$/u,
  // Email: локальна частина, @, домен з крапкою, зона з 2+ літер.
  email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
  // Телефон після маски: +38 (0XX) XXX-XX-XX
  phone: /^\+38 \(0\d{2}\) \d{3}-\d{2}-\d{2}$/,
};

export const FORM_MESSAGES = {
  nameEmpty: 'Вкажіть ім’я.',
  name: 'Ім’я — від 2 до 40 літер (можна апостроф, дефіс і пробіл).',
  emailEmpty: 'Вкажіть email.',
  email: 'Перевірте email: він має виглядати як name@example.com.',
  phoneEmpty: 'Вкажіть номер телефону.',
  phone: 'Номер має бути у форматі +38 (0XX) XXX-XX-XX.',
  age: 'Оберіть вік учня.',
  message: 'Повідомлення — до 500 символів.',
  consent: 'Потрібна згода на обробку контактних даних.',
};

/**
 * Маска телефону: з будь-якого введення бере цифри й формує +38 (0XX) XXX-XX-XX.
 * Підтримує введення як «0671234567», так і «380671234567» чи «+38 067…».
 */
export function maskPhone(raw) {
  let digits = String(raw ?? '').replace(/\D/g, '');
  if (digits === '') return '';
  if (digits.startsWith('38')) digits = digits.slice(2);
  // Код оператора завжди починається з одного нуля: прибираємо зайві
  // (наприклад, коли до підставленого «+38 (0» дописали «067…»).
  const national = digits.replace(/^0+/, '').slice(0, 9);
  if (national === '') return '+38 (0';
  const d = '0' + national;
  let out = '+38 (' + d.slice(0, 3);
  if (d.length >= 3) out += ')';
  if (d.length > 3) out += ' ' + d.slice(3, 6);
  if (d.length > 6) out += '-' + d.slice(6, 8);
  if (d.length > 8) out += '-' + d.slice(8, 10);
  return out;
}

/** Перевіряє одне поле. Повертає текст помилки або '' якщо все гаразд. */
export function validateField(name, value, extra = {}) {
  const v = typeof value === 'string' ? value.trim() : value;
  switch (name) {
    case 'name':
      if (!v) return FORM_MESSAGES.nameEmpty;
      return PATTERNS.name.test(v) ? '' : FORM_MESSAGES.name;
    case 'email':
      if (!v) return FORM_MESSAGES.emailEmpty;
      return PATTERNS.email.test(v) && v.length <= 254 ? '' : FORM_MESSAGES.email;
    case 'phone':
      if (!v) return FORM_MESSAGES.phoneEmpty;
      return PATTERNS.phone.test(v) ? '' : FORM_MESSAGES.phone;
    case 'age':
      return /^(1[2-7])$/.test(String(v)) ? '' : FORM_MESSAGES.age;
    case 'message':
      return String(v ?? '').length <= 500 ? '' : FORM_MESSAGES.message;
    case 'consent':
      return extra.checked ? '' : FORM_MESSAGES.consent;
    default:
      return '';
  }
}

/** Перевіряє всю форму: { field: error }. Порожній об'єкт означає успіх. */
export function validateForm(data) {
  const errors = {};
  for (const field of ['name', 'email', 'phone', 'age', 'message']) {
    const err = validateField(field, data[field]);
    if (err) errors[field] = err;
  }
  const consentErr = validateField('consent', null, { checked: Boolean(data.consent) });
  if (consentErr) errors.consent = consentErr;
  return errors;
}
