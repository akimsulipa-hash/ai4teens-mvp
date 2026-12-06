/**
 * Сторінка «Про нас»: галерея проєктів (Fancybox), команда та FAQ з data.json.
 */
import { loadData, renderDataError } from './data.js';
import { escapeHTML as e } from './lib/format.js';

const gallery = document.getElementById('gallery');
const team = document.getElementById('team');
const faq = document.getElementById('faq');

function initLightbox() {
  // Без Fancybox посилання просто відкривають зображення в новій вкладці.
  if (!window.Fancybox) return;
  window.Fancybox.bind('[data-fancybox="projects"]', {
    l10n: { CLOSE: 'Закрити', NEXT: 'Далі', PREV: 'Назад', MODAL: 'Закрити вікно Esc' },
  });
}

function initials(name) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2);
}

async function render() {
  gallery.setAttribute('aria-busy', 'true');
  try {
    const data = await loadData();

    gallery.innerHTML = (data.gallery || [])
      .map(
        (g) => `
        <a href="${e(g.src)}" data-fancybox="projects" data-caption="${e(g.title)} — ${e(g.author)}" target="_blank" rel="noopener" class="group card block overflow-hidden">
          <img src="${e(g.src)}" alt="${e(g.title)}, проєкт курсу «${e(g.author)}»" width="800" height="600" loading="lazy" class="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105">
          <span class="block px-4 py-3 text-sm"><span class="font-semibold text-slate-900 dark:text-white">${e(g.title)}</span><br><span class="text-slate-500 dark:text-slate-400">${e(g.author)}</span></span>
        </a>`
      )
      .join('');

    team.innerHTML = (data.team || [])
      .map(
        (m) => `
        <article class="card p-6">
          <div class="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-neon-600 font-heading text-lg font-extrabold text-white" aria-hidden="true">${e(initials(m.name))}</div>
          <h3 class="mt-4 font-bold text-slate-900 dark:text-white">${e(m.name)}</h3>
          <p class="text-sm font-medium text-brand-700 dark:text-brand-300">${e(m.role)}</p>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-400">${e(m.bio)}</p>
        </article>`
      )
      .join('');

    faq.innerHTML = (data.faq || [])
      .map(
        (f) => `
        <details class="card group p-5">
          <summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 dark:text-white">
            ${e(f.q)}
            <svg class="h-5 w-5 shrink-0 transition group-open:rotate-45" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>
          </summary>
          <p class="mt-3 text-slate-600 dark:text-slate-400">${e(f.a)}</p>
        </details>`
      )
      .join('');

    if (window.Fancybox) initLightbox();
    else window.addEventListener('load', initLightbox, { once: true });
  } catch (err) {
    renderDataError(gallery, err.message, render);
  } finally {
    gallery.setAttribute('aria-busy', 'false');
  }
}

render();
