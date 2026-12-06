/**
 * Бізнес-логіка калькулятора вартості навчання.
 * Чисті функції без доступу до DOM: їх перевіряють автотести (tests/pricing.test.js).
 *
 * Формула:
 *   місячна база   = сума цін обраних курсів × коефіцієнт формату
 *   без знижок     = місячна база × кількість місяців
 *   знижки (сумуються, але не більше MAX_DISCOUNT):
 *     - за тривалість: від 6 міс. −10 %, від 9 міс. −15 %
 *     - за кілька курсів: −5 % за кожен курс понад перший, але не більше −10 %
 *     - повна передоплата: −5 %
 *     - промокод: −5 %
 */

export const PRICING = {
  minMonths: 1,
  maxMonths: 12,
  formats: {
    group: { label: 'Міні-група (до 8 учнів)', factor: 1 },
    duo: { label: 'Пара з другом', factor: 1.4 },
    individual: { label: 'Індивідуально з ментором', factor: 2.2 },
  },
  durationDiscounts: [
    { fromMonths: 9, rate: 0.15 },
    { fromMonths: 6, rate: 0.1 },
  ],
  bundleRatePerCourse: 0.05,
  bundleMaxRate: 0.1,
  prepayRate: 0.05,
  promoRate: 0.05,
  maxDiscount: 0.3,
  promoCodes: ['AI4T-2026', 'AI4T-TEEN'],
};

/** Формат промокоду: AI4T- і рівно 4 латинські літери або цифри. */
export const PROMO_PATTERN = /^AI4T-[A-Z0-9]{4}$/;

export const MESSAGES = {
  noCourses: 'Оберіть хоча б один курс, щоб розрахувати вартість.',
  unknownCourse: 'Один з обраних курсів не знайдено в каталозі. Оновіть сторінку.',
  months: `Тривалість має бути цілим числом від ${PRICING.minMonths} до ${PRICING.maxMonths} місяців.`,
  format: 'Оберіть формат навчання зі списку.',
  promoFormat: 'Промокод має вигляд AI4T-XXXX (латинські літери та цифри).',
  promoUnknown: 'Такого промокоду не існує або він уже не діє.',
};

/**
 * Перевіряє тривалість. Приймає рядок або число.
 * Відхиляє порожнє значення, дробові числа, NaN, Infinity та значення поза діапазоном.
 */
export function validateMonths(raw) {
  const text = String(raw ?? '').trim();
  if (!/^\d{1,2}$/.test(text)) return { ok: false, error: MESSAGES.months };
  const value = Number(text);
  if (value < PRICING.minMonths || value > PRICING.maxMonths) {
    return { ok: false, error: MESSAGES.months };
  }
  return { ok: true, value };
}

/**
 * Перевіряє промокод. Порожній рядок — це «без промокоду», а не помилка.
 * Повертає { ok, applied, code?, error? }.
 */
export function validatePromo(raw) {
  const code = String(raw ?? '').trim().toUpperCase();
  if (code === '') return { ok: true, applied: false };
  if (!PROMO_PATTERN.test(code)) return { ok: false, applied: false, error: MESSAGES.promoFormat };
  if (!PRICING.promoCodes.includes(code)) return { ok: false, applied: false, error: MESSAGES.promoUnknown };
  return { ok: true, applied: true, code };
}

/** Знижка за тривалість навчання. */
export function durationRate(months) {
  const rule = PRICING.durationDiscounts.find((r) => months >= r.fromMonths);
  return rule ? rule.rate : 0;
}

/** Знижка за кілька курсів одночасно. */
export function bundleRate(courseCount) {
  if (courseCount < 2) return 0;
  return Math.min((courseCount - 1) * PRICING.bundleRatePerCourse, PRICING.bundleMaxRate);
}

/**
 * Основний розрахунок.
 * @param {object} input   { courseIds: string[], months, format, prepay: boolean, promo: string }
 * @param {Array}  catalog курси з data.json
 * @returns {{ok:true, ...} | {ok:false, errors: Record<string,string>}}
 */
export function calculatePrice(input, catalog) {
  const errors = {};
  const ids = Array.isArray(input.courseIds) ? [...new Set(input.courseIds)] : [];
  const courses = ids.map((id) => catalog.find((c) => c.id === id));

  if (ids.length === 0) errors.courses = MESSAGES.noCourses;
  else if (courses.some((c) => !c)) errors.courses = MESSAGES.unknownCourse;

  const months = validateMonths(input.months);
  if (!months.ok) errors.months = months.error;

  const format = PRICING.formats[input.format];
  if (!format) errors.format = MESSAGES.format;

  const promo = validatePromo(input.promo);
  if (!promo.ok) errors.promo = promo.error;

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const monthlyBase = courses.reduce((sum, c) => sum + c.pricePerMonth, 0) * format.factor;
  const subtotal = monthlyBase * months.value;

  const parts = [
    { key: 'duration', label: 'За тривалість', rate: durationRate(months.value) },
    { key: 'bundle', label: 'За кілька курсів', rate: bundleRate(courses.length) },
    { key: 'prepay', label: 'Повна передоплата', rate: input.prepay ? PRICING.prepayRate : 0 },
    { key: 'promo', label: 'Промокод', rate: promo.applied ? PRICING.promoRate : 0 },
  ].filter((p) => p.rate > 0);

  const rawRate = parts.reduce((s, p) => s + p.rate, 0);
  const totalRate = Math.min(rawRate, PRICING.maxDiscount);
  const discount = Math.round(subtotal * totalRate);
  const total = Math.round(subtotal) - discount;

  return {
    ok: true,
    courses,
    months: months.value,
    formatLabel: format.label,
    monthlyBase: Math.round(monthlyBase),
    subtotal: Math.round(subtotal),
    discounts: parts,
    discountRate: totalRate,
    discountCapped: rawRate > PRICING.maxDiscount,
    discount,
    total,
    perMonth: Math.round(total / months.value),
  };
}
