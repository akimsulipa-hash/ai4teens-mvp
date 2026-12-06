/**
 * Фільтрація та сортування каталогу (чиста функція, покрита тестами).
 */

const LEVEL_ORDER = ['beginner', 'intermediate', 'advanced'];

/**
 * @param {Array} courses
 * @param {{q?:string, category?:string, levels?:string[], age?:string, maxPrice?:number, sort?:string}} f
 * @returns {{items: Array, ageError: string}}
 */
export function filterCourses(courses, f = {}) {
  const query = String(f.q || '').trim().toLowerCase();
  let ageError = '';
  let age = null;

  const ageText = String(f.age ?? '').trim();
  if (ageText !== '') {
    if (!/^\d{1,2}$/.test(ageText) || Number(ageText) < 12 || Number(ageText) > 17) {
      ageError = 'Вкажіть вік цілим числом від 12 до 17.';
    } else {
      age = Number(ageText);
    }
  }

  const maxPrice = Number.isFinite(f.maxPrice) && f.maxPrice > 0 ? f.maxPrice : Infinity;
  const levels = Array.isArray(f.levels) ? f.levels : [];

  const items = courses.filter((c) => {
    if (query && !`${c.title} ${c.summary}`.toLowerCase().includes(query)) return false;
    if (f.category && c.category !== f.category) return false;
    if (levels.length && !levels.includes(c.level)) return false;
    if (age !== null && (age < c.ageMin || age > c.ageMax)) return false;
    if (c.pricePerMonth > maxPrice) return false;
    return true;
  });

  const sorters = {
    popular: (a, b) => Number(b.hit) - Number(a.hit) || LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level),
    'price-asc': (a, b) => a.pricePerMonth - b.pricePerMonth,
    'price-desc': (a, b) => b.pricePerMonth - a.pricePerMonth,
    duration: (a, b) => a.durationMonths - b.durationMonths,
  };
  items.sort(sorters[f.sort] || sorters.popular);

  return { items, ageError };
}
