/**
 * Спільні шаблони карток. Усі дані з JSON проходять через escapeHTML,
 * тому навіть зіпсований data.json не зможе вставити на сторінку скрипт.
 */
import { escapeHTML as e, formatUAH, plural } from './lib/format.js';

const CATEGORY_STYLE = {
  programming: 'from-sky-500 to-brand-600',
  ai: 'from-neon-500 to-brand-600',
  web: 'from-emerald-500 to-sky-600',
  design: 'from-pink-500 to-neon-600',
  games: 'from-amber-500 to-rose-600',
  security: 'from-slate-600 to-ink-900',
};

/** Картка курсу. options.categories / levels — словники з data.json. */
export function courseCard(course, { categories = {}, levels = {}, withDetails = false } = {}) {
  const months = `${course.durationMonths} ${plural(course.durationMonths, ['місяць', 'місяці', 'місяців'])}`;
  return `
    <article class="card flex flex-col overflow-hidden">
      <div class="relative h-24 bg-gradient-to-br ${CATEGORY_STYLE[course.category] || 'from-brand-500 to-neon-600'}">
        <span class="absolute bottom-3 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">${e(categories[course.category] || course.category)}</span>
        ${course.hit ? '<span class="absolute right-4 top-3 rounded-full bg-amber-300 px-2.5 py-0.5 text-xs font-bold text-amber-950">ХІТ</span>' : ''}
      </div>
      <div class="flex flex-1 flex-col p-5">
        <h3 class="text-lg font-bold text-slate-900 dark:text-white">${e(course.title)}</h3>
        <p class="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-400">${e(course.summary)}</p>
        <ul class="mt-4 flex flex-wrap gap-2" aria-label="Характеристики курсу">
          <li class="chip">${e(levels[course.level] || course.level)}</li>
          <li class="chip">${e(course.ageMin)}–${e(course.ageMax)} років</li>
          <li class="chip">${e(months)}</li>
        </ul>
        <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p class="whitespace-nowrap font-heading text-lg font-extrabold text-slate-900 dark:text-white">${formatUAH(course.pricePerMonth)}<span class="text-sm font-medium text-slate-500 dark:text-slate-400">/міс</span></p>
          ${
            withDetails
              ? `<button type="button" class="btn-secondary px-3 py-2" data-course-details="${e(course.id)}">Детальніше<span class="sr-only"> про курс «${e(course.title)}»</span></button>`
              : `<a class="btn-secondary px-3 py-2" href="courses.html#${e(course.id)}">Детальніше<span class="sr-only"> про курс «${e(course.title)}»</span></a>`
          }
        </div>
      </div>
    </article>`;
}
