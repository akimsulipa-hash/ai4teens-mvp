/**
 * Збірка статичного сайту в папку dist/.
 *  1. Бере сторінки з src/pages і вставляє спільні частини:
 *       <!--@head {json}-->  → src/partials/head.html з підстановкою {{змінних}}
 *       <!--@header-->       → src/partials/header.html
 *       <!--@footer-->       → src/partials/footer.html
 *     Так шапка й футер існують в одному місці, а не копіюються в 7 файлів.
 *  2. Копіює js/, assets/, data.json, robots.txt, _headers.
 *  3. Генерує sitemap.xml.
 * CSS збирає окремо Tailwind CLI (див. package.json → scripts.build).
 *
 * Адреса сайту для canonical та Open Graph: змінна оточення SITE_URL.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE_URL = (process.env.SITE_URL || 'https://ai4teens-shulypa.netlify.app').replace(/\/$/, '');
const COPY = ['js', 'assets', 'data.json', 'robots.txt', '_headers'];

const read = (p) => fs.readFile(path.join(ROOT, p), 'utf8');

function fill(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in vars)) throw new Error(`Невідома змінна шаблону: ${key}`);
    return vars[key];
  });
}

const escapeAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

async function buildPages() {
  const [head, header, footer] = await Promise.all([
    read('src/partials/head.html'),
    read('src/partials/header.html'),
    read('src/partials/footer.html'),
  ]);
  const files = (await fs.readdir(path.join(ROOT, 'src/pages'))).filter((f) => f.endsWith('.html'));
  const sitemap = [];

  for (const file of files) {
    let html = await read(`src/pages/${file}`);
    const match = html.match(/<!--@head (\{.*?\})-->/s);
    if (!match) throw new Error(`${file}: немає блоку <!--@head {...}-->`);
    const meta = JSON.parse(match[1]);
    const url = SITE_URL + meta.path;
    const headHtml = fill(head, {
      title: escapeAttr(meta.title),
      description: escapeAttr(meta.description),
      url,
      siteUrl: SITE_URL,
      extraHead: meta.extraHead || '',
    });
    // 404 віддається з будь-якої адреси, тому відносним шляхам потрібна база "/"
    const base = file === '404.html' ? '<base href="/">\n  ' : '';
    html = html
      .replace(match[0], base + headHtml)
      .replace('<!--@header-->', header)
      .replace('<!--@footer-->', footer);
    if (html.includes('<!--@')) throw new Error(`${file}: залишилась необроблена директива`);
    await fs.writeFile(path.join(DIST, file), html);

    if (!/noindex/.test(meta.extraHead || '')) sitemap.push(url);
  }
  return sitemap;
}

async function writeSitemap(urls) {
  const today = new Date().toISOString().slice(0, 10);
  const body = urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n');
  await fs.writeFile(
    path.join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
  );
  const robots = await read('robots.txt');
  await fs.writeFile(path.join(DIST, 'robots.txt'), robots.replace('{{siteUrl}}', SITE_URL));
}

await fs.rm(DIST, { recursive: true, force: true });
await fs.mkdir(path.join(DIST, 'css'), { recursive: true });
for (const item of COPY) {
  await fs.cp(path.join(ROOT, item), path.join(DIST, item), { recursive: true });
}
const urls = await buildPages();
await writeSitemap(urls);
console.log(`Зібрано ${urls.length} індексованих сторінок у dist/ (SITE_URL=${SITE_URL})`);
