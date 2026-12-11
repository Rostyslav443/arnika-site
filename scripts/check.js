/* Перевірка production-збірки: кожне локальне посилання, зображення, скрипт і якір
   мають вказувати на існуючий файл з ТОЧНИМ збігом регістру (Vercel працює на Linux). */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const exactExists = (rel) => {
  let dir = ROOT;
  for (const part of rel.split('/').filter(Boolean)) {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory() || !fs.readdirSync(dir).includes(part)) return false;
    dir = path.join(dir, part);
  }
  return fs.existsSync(dir);
};

const pages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html'));
const ids = {};
for (const f of pages) ids[f] = new Set([...fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));

const errors = [];
let refs = 0;
for (const f of pages) {
  const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const isRootBased = /<base href="\/">/.test(html);
  for (const m of html.matchAll(/\s(?:href|src|data-src)="([^"]+)"/g)) {
    const url = m[1].replace(/&amp;/g, '&');
    refs++;
    if (/^(https?:|mailto:|tel:|about:|data:)/.test(url) || url === '#') continue;
    const [p, hash] = url.split('#');
    const rel = decodeURI(p.replace(/^\//, ''));
    const target = rel || f;
    if (rel && !exactExists(rel)) errors.push(`${f}: файл не знайдено (або інший регістр) → ${url}`);
    else if (hash && target.endsWith('.html') && !(ids[target] || new Set()).has(hash)) errors.push(`${f}: якір не знайдено → ${url}`);
    if (!isRootBased && p.startsWith('/')) errors.push(`${f}: абсолютний шлях без <base> → ${url}`);
  }
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${f}: немає <title>`);
}
for (const req of ['index.html', '404.html', 'assets/css/style.css', 'assets/js/main.js', 'assets/js/search-index.js']) if (!exactExists(req)) errors.push(`Відсутній обов'язковий файл: ${req}`);

if (errors.length) { console.error(errors.join('\n')); console.error(`\n✗ ${errors.length} помилок`); process.exit(1); }
console.log(`✓ ${pages.length} сторінок, ${refs} посилань і ресурсів — без помилок`);
