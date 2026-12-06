/**
 * Тест навчальних інтересів: питання, підрахунок балів і підбір курсів.
 * Чисті функції, покриті тестами (tests/quiz.test.js).
 *
 * Кожна відповідь додає бали до одного або кількох напрямів:
 *   ai, programming, web, design, games, security, creative
 * Окремо збираємо вік (фільтр курсів) і досвід (рекомендований рівень).
 */

export const DIMENSIONS = {
  ai: 'Штучний інтелект',
  programming: 'Програмування',
  web: 'Веб-розробка',
  design: 'Дизайн інтерфейсів',
  games: 'Розробка ігор',
  security: 'Кібербезпека',
  creative: 'Цифрова творчість',
};

export const QUESTIONS = [
  {
    id: 'age',
    type: 'profile',
    text: 'Скільки тобі років?',
    options: [
      { value: '12', label: '12–13 років', age: 12 },
      { value: '14', label: '14–15 років', age: 14 },
      { value: '16', label: '16–17 років', age: 16 },
    ],
  },
  {
    id: 'experience',
    type: 'profile',
    text: 'Чи програмував(-ла) ти раніше?',
    options: [
      { value: 'none', label: 'Ні, ніколи', level: 'beginner' },
      { value: 'some', label: 'Трохи: Scratch, шкільна інформатика', level: 'beginner' },
      { value: 'good', label: 'Так, пишу код самостійно', level: 'intermediate' },
      { value: 'strong', label: 'Так, маю власні проєкти', level: 'advanced' },
    ],
  },
  {
    id: 'freeTime',
    text: 'Як ти найчастіше проводиш вільний час за комп’ютером?',
    options: [
      { value: 'play', label: 'Граю в ігри й думаю, як їх зроблено', scores: { games: 3, programming: 1 } },
      { value: 'draw', label: 'Малюю, монтую відео, роблю меми', scores: { creative: 3, design: 1 } },
      { value: 'chat', label: 'Експериментую з ChatGPT чи іншими ШІ', scores: { ai: 3, creative: 1 } },
      { value: 'tinker', label: 'Налаштовую систему, розбираюсь, як усе влаштовано', scores: { security: 2, programming: 2 } },
    ],
  },
  {
    id: 'subject',
    text: 'Який шкільний предмет тобі найцікавіший?',
    options: [
      { value: 'math', label: 'Математика або фізика', scores: { ai: 2, programming: 2 } },
      { value: 'art', label: 'Мистецтво', scores: { design: 2, creative: 2 } },
      { value: 'it', label: 'Інформатика', scores: { programming: 2, web: 2 } },
      { value: 'lang', label: 'Мови та література', scores: { creative: 2, ai: 1, web: 1 } },
    ],
  },
  {
    id: 'result',
    text: 'Що тобі було б найприємніше показати друзям?',
    options: [
      { value: 'site', label: 'Свій сайт, який відкривається з будь-якого телефона', scores: { web: 3, design: 1 } },
      { value: 'game', label: 'Гру, в яку можна пограти', scores: { games: 3, programming: 1 } },
      { value: 'model', label: 'Нейромережу, яка щось розпізнає', scores: { ai: 3, programming: 1 } },
      { value: 'art', label: 'Серію ілюстрацій або короткий фільм', scores: { creative: 3, ai: 1 } },
    ],
  },
  {
    id: 'problem',
    text: 'Яке завдання ти обрав(-ла) б на хакатоні?',
    options: [
      { value: 'protect', label: 'Знайти вразливість і захистити застосунок', scores: { security: 3 } },
      { value: 'ux', label: 'Зробити застосунок зручним і красивим', scores: { design: 3, web: 1 } },
      { value: 'bot', label: 'Написати бота, що автоматизує рутину', scores: { programming: 3, ai: 1 } },
      { value: 'predict', label: 'Передбачити щось за даними', scores: { ai: 3, programming: 1 } },
    ],
  },
  {
    id: 'style',
    text: 'Як тобі легше вчитися?',
    options: [
      { value: 'visual', label: 'Бачу результат одразу на екрані', scores: { web: 2, design: 1, games: 1 } },
      { value: 'logic', label: 'Розбираю задачу крок за кроком', scores: { programming: 2, security: 1, ai: 1 } },
      { value: 'experiment', label: 'Пробую різні варіанти й дивлюсь, що вийде', scores: { creative: 2, ai: 2 } },
      { value: 'story', label: 'Через історію або сюжет', scores: { games: 2, creative: 2 } },
    ],
  },
  {
    id: 'future',
    text: 'Ким ти можеш уявити себе через 5–7 років?',
    options: [
      { value: 'ml', label: 'Інженером машинного навчання', scores: { ai: 3, programming: 1 } },
      { value: 'front', label: 'Веб-розробником або дизайнером', scores: { web: 2, design: 2 } },
      { value: 'gamedev', label: 'Розробником ігор', scores: { games: 3, creative: 1 } },
      { value: 'sec', label: 'Фахівцем з кібербезпеки', scores: { security: 3, programming: 1 } },
    ],
  },
];

const LEVEL_ORDER = ['beginner', 'intermediate', 'advanced'];

/** Чи на всі питання дано допустимі відповіді. Повертає список id без відповіді. */
export function findUnanswered(answers) {
  return QUESTIONS.filter((q) => !q.options.some((o) => o.value === answers?.[q.id])).map((q) => q.id);
}

/** Сумує бали за напрямами. */
export function scoreAnswers(answers) {
  const totals = Object.fromEntries(Object.keys(DIMENSIONS).map((k) => [k, 0]));
  for (const q of QUESTIONS) {
    const option = q.options.find((o) => o.value === answers[q.id]);
    if (option?.scores) {
      for (const [dim, pts] of Object.entries(option.scores)) totals[dim] += pts;
    }
  }
  return totals;
}

/**
 * Ранжує напрями. Відсоток рахується від максимально можливого результату
 * серед напрямів, щоб лідер мав 100 %, а решта — пропорційно.
 * При рівності балів порядок стабільний (як у DIMENSIONS).
 */
export function rankDimensions(totals) {
  const keys = Object.keys(DIMENSIONS);
  const max = Math.max(...keys.map((k) => totals[k]), 0);
  return keys
    .map((k, i) => ({ key: k, label: DIMENSIONS[k], score: totals[k], percent: max ? Math.round((totals[k] / max) * 100) : 0, order: i }))
    .sort((a, b) => b.score - a.score || a.order - b.order);
}

/** Профіль учня з відповідей: вік і рекомендований рівень. */
export function getProfile(answers) {
  const ageOpt = QUESTIONS[0].options.find((o) => o.value === answers.age);
  const expOpt = QUESTIONS[1].options.find((o) => o.value === answers.experience);
  return { age: ageOpt?.age ?? null, level: expOpt?.level ?? 'beginner' };
}

/**
 * Підбирає до `limit` курсів.
 * Бал курсу = сума балів його напрямів (перший напрям курсу важить удвічі більше).
 * Курси, що не підходять за віком, відкидаються. Курси, рівень яких вищий
 * за рекомендований більш ніж на один крок, теж відкидаються.
 */
export function recommendCourses(answers, catalog, limit = 3) {
  const missing = findUnanswered(answers);
  if (missing.length) return { ok: false, missing };

  const totals = scoreAnswers(answers);
  const ranking = rankDimensions(totals);
  const profile = getProfile(answers);
  const maxLevel = LEVEL_ORDER.indexOf(profile.level) + 1;

  const scored = catalog
    .filter((c) => profile.age === null || (profile.age + 1 >= c.ageMin && profile.age <= c.ageMax))
    .filter((c) => LEVEL_ORDER.indexOf(c.level) <= maxLevel)
    .map((c) => ({
      course: c,
      score: c.interests.reduce((s, dim, i) => s + (totals[dim] || 0) * (i === 0 ? 2 : 1), 0),
    }))
    .sort((a, b) => b.score - a.score || a.course.pricePerMonth - b.course.pricePerMonth);

  return {
    ok: true,
    totals,
    ranking,
    profile,
    top: ranking[0],
    courses: scored.slice(0, limit).map((s) => s.course),
  };
}
