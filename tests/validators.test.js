import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maskPhone, validateField, validateForm, FORM_MESSAGES } from '../js/lib/validators.js';

test('маска телефону з різних форматів введення', () => {
  assert.equal(maskPhone('0671234567'), '+38 (067) 123-45-67');
  assert.equal(maskPhone('+380671234567'), '+38 (067) 123-45-67');
  assert.equal(maskPhone('38 067 123 45 67 999'), '+38 (067) 123-45-67');
  assert.equal(maskPhone('67'), '+38 (067)');
  assert.equal(maskPhone('abc'), '');
  // підставлений префікс «+38 (0» + введений номер з нулем не дає «(006)»
  assert.equal(maskPhone('+38 (00671234567'), '+38 (067) 123-45-67');
  assert.equal(maskPhone('+38 (0'), '+38 (0');
});

test('email', () => {
  for (const ok of ['name@example.com', 'a.b+tag@mail.co.ua', 'x_y@sub.domain.org']) assert.equal(validateField('email', ok), '');
  for (const bad of ['name@', 'name@site', '@site.com', 'name@@site.com', 'name site@x.com', 'name@site.c']) {
    assert.equal(validateField('email', bad), FORM_MESSAGES.email, bad);
  }
  assert.equal(validateField('email', '  '), FORM_MESSAGES.emailEmpty);
});

test('ім’я: українські й латинські літери, апостроф, дефіс', () => {
  for (const ok of ['Аким', 'Олег', 'Ян', 'Мар’яна', "Д'Артаньян", 'Anna-Maria', 'Ївга Іщенко']) assert.equal(validateField('name', ok), '', ok);
  for (const bad of ['А', 'Олег123', '<b>Іра</b>', 'x'.repeat(41)]) assert.equal(validateField('name', bad), FORM_MESSAGES.name, bad);
});

test('телефон має відповідати масці', () => {
  assert.equal(validateField('phone', '+38 (067) 123-45-67'), '');
  assert.equal(validateField('phone', '+38 (067) 123-45'), FORM_MESSAGES.phone);
  assert.equal(validateField('phone', '0671234567'), FORM_MESSAGES.phone);
});

test('вік лише 12–17, повідомлення до 500 символів, згода обов’язкова', () => {
  assert.equal(validateField('age', '12'), '');
  assert.equal(validateField('age', '18'), FORM_MESSAGES.age);
  assert.equal(validateField('message', 'a'.repeat(501)), FORM_MESSAGES.message);
  assert.equal(validateField('consent', null, { checked: false }), FORM_MESSAGES.consent);
});

test('validateForm повертає всі помилки одразу', () => {
  const errors = validateForm({ name: '', email: 'bad', phone: '', age: '', message: '', consent: false });
  assert.deepEqual(Object.keys(errors).sort(), ['age', 'consent', 'email', 'name', 'phone']);
  const ok = validateForm({ name: 'Аким', email: 'a@b.ua', phone: '+38 (067) 123-45-67', age: '15', message: '', consent: true });
  assert.deepEqual(ok, {});
});
