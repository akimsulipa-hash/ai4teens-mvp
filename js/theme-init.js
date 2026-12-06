/* Виконується синхронно в <head>: ставить клас .dark до першого відмальовування.
   Пріоритет: збережений вибір користувача → системна тема. */
(function () {
  var theme = null;
  try {
    theme = localStorage.getItem('ai4teens-theme');
  } catch (e) {
    /* сховище недоступне */
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  if (theme === 'dark') document.documentElement.classList.add('dark');
})();
