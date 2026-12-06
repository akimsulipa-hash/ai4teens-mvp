/**
 * Google Analytics 4. Скрипт підключається, лише якщо вказано справжній
 * ідентифікатор вимірювання і сторінка відкрита не з localhost.
 * Ідентифікатор GA — публічний (його видно в коді будь-якого сайту), тому це не секрет.
 */
const GA_ID = 'G-XXXXXXXXXX';

const isPlaceholder = !/^G-[A-Z0-9]{6,12}$/.test(GA_ID) || GA_ID === 'G-XXXXXXXXXX';
const isLocal = ['localhost', '127.0.0.1', ''].includes(location.hostname);

if (!isPlaceholder && !isLocal) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { anonymize_ip: true });

  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(s);

  // Подія конверсії: успішно надіслана заявка
  window.addEventListener('ai4teens:lead', () => window.gtag('event', 'generate_lead'));
}
