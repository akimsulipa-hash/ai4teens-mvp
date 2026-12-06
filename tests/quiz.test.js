import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { QUESTIONS, scoreAnswers, rankDimensions, recommendCourses, findUnanswered } from '../js/lib/quiz-engine.js';
import { filterCourses } from '../js/lib/catalog-filter.js';

const { courses } = JSON.parse(readFileSync(new URL('../data.json', import.meta.url)));

const aiFan = { age: '16', experience: 'strong', freeTime: 'chat', subject: 'math', result: 'model', problem: 'predict', style: 'experiment', future: 'ml' };
const young = { age: '12', experience: 'none', freeTime: 'play', subject: 'it', result: 'game', problem: 'bot', style: 'story', future: 'gamedev' };

test('кожне питання має унікальний id і щонайменше 3 варіанти', () => {
  const ids = new Set(QUESTIONS.map((q) => q.id));
  assert.equal(ids.size, QUESTIONS.length);
  QUESTIONS.forEach((q) => assert.ok(q.options.length >= 3, q.id));
});

test('незавершений тест не дає рекомендацій', () => {
  const r = recommendCourses({ age: '14' }, courses);
  assert.equal(r.ok, false);
  assert.ok(r.missing.includes('experience'));
  assert.deepEqual(findUnanswered({ ...aiFan, future: 'неіснуюча-відповідь' }), ['future']);
});

test('любитель ШІ отримує ШІ першим напрямом і курс з нейромереж', () => {
  const r = recommendCourses(aiFan, courses);
  assert.equal(r.top.key, 'ai');
  assert.equal(r.top.percent, 100);
  assert.ok(r.courses.some((c) => c.id === 'ml-neural'));
});

test('12-річному новачку не радять курси 15+ і просунутого рівня', () => {
  const r = recommendCourses(young, courses);
  assert.ok(r.courses.length > 0);
  r.courses.forEach((c) => {
    assert.ok(c.ageMin <= 13, c.id);
    assert.notEqual(c.level, 'advanced');
  });
  assert.equal(r.top.key, 'games');
});

test('рейтинг стабільний при рівних балах і без ділення на нуль', () => {
  const zero = rankDimensions(scoreAnswers({}));
  assert.ok(zero.every((d) => d.percent === 0));
  assert.equal(zero[0].key, 'ai');
});

test('фільтр каталогу: вік, ціна, категорія, пошук', () => {
  assert.equal(filterCourses(courses, { age: '12' }).items.every((c) => c.ageMin <= 12), true);
  assert.equal(filterCourses(courses, { maxPrice: 1300 }).items.every((c) => c.pricePerMonth <= 1300), true);
  assert.equal(filterCourses(courses, { category: 'games' }).items.length, 1);
  assert.equal(filterCourses(courses, { q: 'PYTHON' }).items.length, 2);
  assert.equal(filterCourses(courses, { age: '25' }).ageError !== '', true);
  const sorted = filterCourses(courses, { sort: 'price-asc' }).items.map((c) => c.pricePerMonth);
  assert.deepEqual(sorted, [...sorted].sort((a, b) => a - b));
});

test('усі курси в data.json мають обов’язкові поля', () => {
  for (const c of courses) {
    for (const key of ['id', 'title', 'category', 'level', 'ageMin', 'ageMax', 'pricePerMonth', 'interests']) assert.ok(key in c, `${c.id}: ${key}`);
    assert.ok(c.pricePerMonth > 0 && c.ageMin <= c.ageMax);
  }
});
