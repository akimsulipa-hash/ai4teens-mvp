import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculatePrice, validateMonths, validatePromo, bundleRate, durationRate, MESSAGES } from '../js/lib/pricing.js';

const { courses } = JSON.parse(readFileSync(new URL('../data.json', import.meta.url)));
const base = { courseIds: ['python-start'], months: '3', format: 'group', prepay: false, promo: '' };

test('один курс, 3 місяці, група: без знижок', () => {
  const r = calculatePrice(base, courses);
  assert.equal(r.ok, true);
  assert.equal(r.subtotal, 3600);
  assert.equal(r.total, 3600);
  assert.equal(r.perMonth, 1200);
});

test('6 місяців дають −10%, 9 місяців −15%', () => {
  assert.equal(durationRate(5), 0);
  assert.equal(durationRate(6), 0.1);
  assert.equal(durationRate(9), 0.15);
  const r = calculatePrice({ ...base, months: '6' }, courses);
  assert.equal(r.total, 7200 - 720);
});

test('знижка за кілька курсів не перевищує 10%', () => {
  assert.equal(bundleRate(1), 0);
  assert.equal(bundleRate(2), 0.05);
  assert.equal(bundleRate(5), 0.1);
});

test('сумарна знижка обмежена 30%', () => {
  const r = calculatePrice(
    { courseIds: ['python-start', 'ai-intro', 'web-dev'], months: '12', format: 'individual', prepay: true, promo: 'AI4T-2026' },
    courses
  );
  // 15 + 10 + 5 + 5 = 35% → 30%
  assert.equal(r.discountRate, 0.3);
  assert.equal(r.discountCapped, true);
  assert.equal(r.total, Math.round(r.subtotal) - Math.round(r.subtotal * 0.3));
});

test('формат «індивідуально» множить ціну на 2,2', () => {
  const r = calculatePrice({ ...base, months: '1', format: 'individual' }, courses);
  assert.equal(r.total, 2640);
});

test('порожній вибір курсів повертає помилку, а не 0 грн', () => {
  const r = calculatePrice({ ...base, courseIds: [] }, courses);
  assert.equal(r.ok, false);
  assert.equal(r.errors.courses, MESSAGES.noCourses);
});

test('невідомий курс і невідомий формат', () => {
  const r = calculatePrice({ ...base, courseIds: ['hack'], format: 'vip' }, courses);
  assert.equal(r.errors.courses, MESSAGES.unknownCourse);
  assert.equal(r.errors.format, MESSAGES.format);
});

test('тривалість: некоректні значення відхиляються', () => {
  for (const bad of ['', ' ', '0', '13', '-1', '2.5', '1e1', 'abc', 'Infinity', null, undefined, '٣']) {
    assert.equal(validateMonths(bad).ok, false, `має відхилити ${JSON.stringify(bad)}`);
  }
  assert.deepEqual(validateMonths(' 12 '), { ok: true, value: 12 });
});

test('промокод: формат і наявність', () => {
  assert.deepEqual(validatePromo(''), { ok: true, applied: false });
  assert.equal(validatePromo('ai4t-2026').applied, true);
  assert.equal(validatePromo('AI4T-20').error, MESSAGES.promoFormat);
  assert.equal(validatePromo('<script>').error, MESSAGES.promoFormat);
  assert.equal(validatePromo('AI4T-ZZZZ').error, MESSAGES.promoUnknown);
});

test('дублікати курсів рахуються один раз', () => {
  const r = calculatePrice({ ...base, courseIds: ['python-start', 'python-start'] }, courses);
  assert.equal(r.courses.length, 1);
});
