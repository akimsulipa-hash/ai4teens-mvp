/**
 * Головна сторінка: популярні курси та відгуки з data.json, слайдер Swiper.
 */
import { loadData, renderDataError } from './data.js';
import { courseCard } from './components.js';
import { escapeHTML as e } from './lib/format.js';

const coursesBox = document.getElementById('popular-courses');
const reviewsBox = document.getElementById('reviews-list');

function initSlider() {
  // Swiper підключено з CDN з defer; якщо CDN недоступний, відгуки лишаються списком.
  if (typeof window.Swiper !== 'function') return;
  // eslint-disable-next-line no-new
  new window.Swiper('.reviews-slider', {
    slidesPerView: 1,
    spaceBetween: 20,
    loop: true,
    autoHeight: false,
    a11y: {
      enabled: true,
      prevSlideMessage: 'Попередній відгук',
      nextSlideMessage: 'Наступний відгук',
      paginationBulletMessage: 'Перейти до відгуку {{index}}',
      slideLabelMessage: 'Відгук {{index}} з {{slidesLength}}',
    },
    keyboard: { enabled: true },
    pagination: { el: '.swiper-pagination', clickable: true },
    navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    breakpoints: { 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } },
  });
}

async function render() {
  coursesBox.setAttribute('aria-busy', 'true');
  try {
    const data = await loadData();
    const popular = [...data.courses].sort((a, b) => Number(b.hit) - Number(a.hit)).slice(0, 3);
    coursesBox.innerHTML = popular.map((c) => courseCard(c, data)).join('');
    document.querySelectorAll('[data-course-count]').forEach((el) => (el.textContent = String(data.courses.length)));

    reviewsBox.innerHTML = (data.reviews || [])
      .map(
        (r) => `
        <div class="swiper-slide h-auto">
          <figure class="card h-full p-6">
            <blockquote class="text-slate-700 dark:text-slate-200">«${e(r.text)}»</blockquote>
            <figcaption class="mt-4 text-sm"><span class="font-semibold text-slate-900 dark:text-white">${e(r.author)}</span><br><span class="text-slate-500 dark:text-slate-400">${e(r.course)}</span></figcaption>
          </figure>
        </div>`
      )
      .join('');

    if (window.Swiper) initSlider();
    else window.addEventListener('load', initSlider, { once: true });
  } catch (err) {
    renderDataError(coursesBox, err.message, render);
  } finally {
    coursesBox.setAttribute('aria-busy', 'false');
  }
}

render();
