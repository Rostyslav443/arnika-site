/* Генератор сайту «Арніка».
   Увесь контент береться з build/data/site.json (знімок старого сайту) —
   тексти, зображення, документи та посилання переносяться без змін.
   Запуск: node build/build.js  */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const site = require('./data/site.json');
const titles = require('./data/titles.json');
const imgs = require('./data/imgs.json');

/* ------------------------------------------------------------------ */
/* Pages: original path → new file, display title, hierarchy, options  */
/* ------------------------------------------------------------------ */
const OB = '/початкова-школа/інформаційна-відкритість';
const PAGES = [
  { p: '/головна', slug: 'index', title: 'Головна', custom: 'home' },
  { p: '/головна/партнерам-і-благодійникам', slug: 'partners', title: 'Партнерам і благодійникам', parent: 'index', custom: 'partners' },
  { p: '/ліцензія-на-освітню-діяльність', slug: 'license', title: 'Ліцензія на освітню діяльність', parent: 'index', imgMode: 'duo' },
  { p: '/статут-початкової-школи-арніка', slug: 'statute', title: 'Статут початкової школи «Арніка»', parent: 'index' },
  { p: '/колективний-договір-пш-арніка-лмр', slug: 'collective-agreement', title: 'Колективний договір ПШ «Арніка» ЛМР', parent: 'index' },
  { p: '/положення-про-академічну-доброчесність-пш-арніка-лмр', slug: 'academic-integrity', title: 'Положення про академічну доброчесність ПШ «Арніка» ЛМР', parent: 'index' },
  { p: '/положення-про-запобігання-та-протидію-насильству-та-жорстокому-поводженню', slug: 'violence-regulation', title: 'Положення про запобігання та протидію насильству та жорстокому поводженню', parent: 'index' },
  { p: '/овітня-програма-пш-арніка-лмр', slug: 'education-program', title: 'Освітня програма ПШ «Арніка» ЛМР', parent: 'index' },
  { p: '/правила-внутрішнього-трудового-розпорядку-пш-арніка-лмр', slug: 'labor-rules', title: 'Правила внутрішнього трудового розпорядку ПШ «Арніка» ЛМР', parent: 'index' },
  { p: '/порядок-дій-при-повітряній-загрозі', slug: 'air-alert', title: 'Порядок дій при повітряній загрозі', parent: 'index', imgMode: 'scans' },
  { p: '/шкільне-життя-в-обєктиві', slug: 'school-life', title: 'Шкільне життя в об’єктиві', parent: 'index', imgMode: 'photos', hero: 'school/p10-s03-1.webp' },
  { p: '/brandbookarnika', slug: 'brandbook', title: 'BrandBookArnika', parent: 'index' },
  { p: '/початкова-школа', slug: 'primary-school', title: 'Початкова школа', parent: 'index', hub: true, hero: 'gen/crafts.webp', lead: 'Усе про навчання в «Арніці»: розклад, гуртки, групи продовженого дня, зарахування, безпека та інформаційна відкритість закладу.' },
  { p: '/початкова-школа/внутрішня-система-забезпечення-якості-освіти', slug: 'quality-system', title: 'Внутрішня система забезпечення якості освіти', parent: 'primary-school' },
  { p: OB, slug: 'openness', title: 'Інформаційна відкритість', parent: 'primary-school', hub: true },
  { p: OB + '/харчування-з-турботою', slug: 'nutrition', title: 'Харчування з турботою', parent: 'openness', custom: 'nutrition', hero: 'gen/lunch.webp' },
  { p: OB + '/мова-освітнього-процесу', slug: 'language', title: 'Мова освітнього процесу', parent: 'openness', custom: 'language' },
  { p: OB + '/освітня-програма-перелік-освітніх-компонентів', slug: 'program-components', title: 'Освітня програма. Перелік освітніх компонентів', nav: 'Освітня програма. Перелік освітніх компонентів', parent: 'openness', imgMode: 'duo' },
  { p: OB + '/результати-моніторингу-якості-освіти', slug: 'monitoring', title: 'Результати моніторингу якості освіти', parent: 'openness', imgMode: 'scans' },
  { p: OB + '/наявність-вакантних-посад', slug: 'vacancies', title: 'Наявність вакантних посад', parent: 'openness', custom: 'vacancies' },
  { p: OB + '/паспорт-закладу-освіти', slug: 'safety-passport', title: 'Паспорт безпеки закладу освіти', nav: 'Паспорт закладу освіти', parent: 'openness' },
  { p: OB + '/батьківська-рада-школи', slug: 'parents-council', title: 'Батьківська Рада Школи', parent: 'openness' },
  { p: OB + '/матеріально-технічне-забезпечення-пш-арніка', slug: 'facilities', title: 'Матеріально-технічне забезпечення ПШ «Арніка»', parent: 'openness', imgMode: 'photos', hero: 'school/p22-s04-2.webp' },
  { p: OB + '/річний-звіт-про-діяльність-закладу-освіти', slug: 'annual-report', title: 'Річний звіт про діяльність закладу освіти', parent: 'openness' },
  { p: OB + '/ліцензований-обсяг', slug: 'licensed-volume', title: 'Ліцензований обсяг', parent: 'openness' },
  { p: OB + '/умови-доступності-закладу-освіти-для-навчання-осіб-з-особливими-освітніми', slug: 'accessibility', title: 'Умови доступності закладу освіти для навчання осіб з особливими освітніми потребами', nav: 'Умови доступності закладу освіти', parent: 'openness', hero: 'gen/support.webp' },
  { p: OB + '/атестація-педагогічних-працівників', slug: 'attestation', title: 'Атестація педагогічних працівників', parent: 'openness', imgMode: 'scans' },
  { p: OB + '/перелік-додаткових-освітніх-та-інших-послуг-їх-вартість-і-порядок-надання', slug: 'extra-services', title: 'Перелік додаткових освітніх та інших послуг, їх вартість і порядок надання', nav: 'Перелік додаткових освітніх та інших послуг', parent: 'openness' },
  { p: OB + '/протидія-булінгу', slug: 'anti-bullying', title: 'Протидія булінгу', parent: 'openness', hub: true, imgMode: 'posters' },
  { p: OB + '/протидія-булінгу/положення-про-запобігання-та-протидію-насильству-та-жорстокому-поводженню-з', slug: 'bullying-violence-regulation', title: 'Положення про запобігання та протидію насильству та жорстокому поводженню з дітьми', nav: 'Положення про запобігання та протидію насильству', parent: 'anti-bullying' },
  { p: OB + '/протидія-булінгу/правила-поведінки-здобувача-освіти-в-закладі-освіти', slug: 'behavior-rules', title: 'Правила поведінки здобувача освіти в закладі освіти', parent: 'anti-bullying' },
  { p: OB + '/протидія-булінгу/план-заходів-спрямованих-на-запобігання-та-протидію-булінгу', slug: 'bullying-plan', title: 'План заходів, спрямованих на запобігання та протидію булінгу', parent: 'anti-bullying', imgMode: 'single' },
  { p: OB + '/протидія-булінгу/порядок-подання-та-розгляду-заяв-про-випадки-булінгу', slug: 'bullying-reporting', title: 'Порядок подання та розгляду заяв про випадки булінгу', parent: 'anti-bullying' },
  { p: OB + '/протидія-булінгу/порядок-реагування-на-доведені-випадки-булінгу-в-закладах-освіти', slug: 'bullying-response', title: 'Порядок реагування на доведені випадки булінгу в закладах освіти', parent: 'anti-bullying' },
  { p: OB + '/фінансова-звітність', slug: 'financial-reports', title: 'Фінансова звітність', parent: 'openness', hub: true, imgMode: 'scans', finance: true },
  { p: OB + '/фінансова-звітність/2026', slug: 'financial-2026', title: 'Фінансова звітність 2026', nav: '2026', parent: 'financial-reports', finance: true },
  { p: OB + '/процес-зарахування-учнів', slug: 'enrollment', title: 'Процес зарахування учнів', parent: 'openness', hub: true },
  { p: OB + '/процес-зарахування-учнів/закріплена-за-закладом-територія-обслуговування', slug: 'territory-assigned', title: 'Закріплена за закладом територія обслуговування', parent: 'enrollment' },
  { p: OB + '/процес-зарахування-учнів/список-зарахованих-учнів', slug: 'enrolled-list', title: 'Список зарахованих учнів', parent: 'enrollment', imgMode: 'duo' },
  { p: OB + '/школа-повного-дня', slug: 'full-day', title: 'Школа повного дня', parent: 'openness' },
  { p: OB + '/фсб-стане-ким-завгодно-щоб-ти-став-зрадником', slug: 'sbu-campaign', title: '«фсб стане ким завгодно, щоб ти став зрадником»', parent: 'openness', imgMode: 'posters4' },
  { p: '/початкова-школа/розклад-уроків-2026-2027', slug: 'schedule', title: 'Розклад уроків 2026–2027', parent: 'primary-school' },
  { p: '/початкова-школа/структура-та-органи-управління', slug: 'structure', title: 'Структура та органи управління', parent: 'primary-school', custom: 'structure', hub: true },
  { p: '/початкова-школа/структура-та-органи-управління/господарсько-адміністративна-команда', slug: 'admin-team', title: 'Господарсько-адміністративна команда', parent: 'structure', custom: 'cards' },
  { p: '/початкова-школа/школа-успіху-гурткова-діяльність', slug: 'clubs', title: 'Школа успіху. Гурткова діяльність', parent: 'primary-school', imgMode: 'clubs', hero: 'gen/painting.webp' },
  { p: '/початкова-школа/групи-продовженного-дня', slug: 'extended-day', title: 'Групи продовженого дня', parent: 'primary-school', hero: 'gen/reading.webp' },
  { p: '/початкова-школа/територія-обсуговування', slug: 'territory', title: 'Територія обслуговування', parent: 'primary-school', imgMode: 'single' },
  { p: '/початкова-школа/безпека-життєдіяльності-та-цивільний-захист', slug: 'civil-protection', title: 'Безпека життєдіяльності та цивільний захист', parent: 'primary-school' },
  { p: '/початкова-школа/школа-дозвілля-2026', slug: 'leisure', title: 'Школа дозвілля 2026', parent: 'primary-school', imgMode: 'scans' },
  { p: '/початкова-школа/зарахування-до-першого-класу-2026-2027н-р', slug: 'first-grade', title: 'Зарахування до першого класу 2026–2027 н.р.', parent: 'primary-school', imgMode: 'posters', hero: 'gen/first-day.webp' },
  { p: '/дошкільні-групи', slug: 'preschool', title: 'Дошкільні групи', parent: 'index', hub: true, hero: 'gen/preschool.webp' },
  { p: '/дошкільні-групи/оголошення', slug: 'preschool-announcement', title: 'Оголошення', parent: 'preschool' },
  { p: '/дошкільні-групи/колектив-дошкілля', slug: 'preschool-team', title: 'Колектив дошкілля', parent: 'preschool', custom: 'cards' },
];
const bySlug = Object.fromEntries(PAGES.map(p => [p.slug, p]));
const byPath = Object.fromEntries(site.map(s => [s.path, s]));
PAGES.forEach(p => { p.data = byPath[p.p]; if (!p.data) throw new Error('No data for ' + p.p); p.children = PAGES.filter(c => c.parent === p.slug && c.slug !== 'index'); });
const href = (slug, hash = '') => (slug === 'index' ? 'index.html' : slug + '.html') + hash;
const navName = (p) => p.nav || p.title;

/* menu */
const MENU = [
  { label: 'Про школу', intro: 'Історія, команда та життя «Арніки» — з 1966 року на вул. Братів Дужих, 12.', more: ['Про нас', 'index.html#about'],
    items: [['Про нас', 'index.html#about'], 'partners', 'school-life', 'structure', 'admin-team', 'brandbook'] },
  { label: 'Документи', intro: 'Установчі документи, положення та правила закладу.', more: ['Ліцензія', 'license.html'],
    items: ['license', 'statute', 'collective-agreement', 'academic-integrity', 'violence-regulation', 'education-program', 'labor-rules', 'air-alert'] },
  { label: 'Початкова школа', intro: 'Навчання, розклад, гуртки, групи продовженого дня та зарахування.', more: ['Розділ', 'primary-school.html'],
    items: ['schedule', 'clubs', 'extended-day', 'leisure', 'first-grade', 'territory', 'civil-protection', 'quality-system', 'structure'] },
  { label: 'Інформаційна відкритість', wide: true, intro: 'Відкрита інформація про діяльність закладу відповідно до законодавства.', more: ['Усі матеріали', 'openness.html'],
    items: ['nutrition', 'language', 'program-components', 'monitoring', 'vacancies', 'safety-passport', 'parents-council', 'facilities', 'annual-report', 'licensed-volume', 'accessibility', 'attestation', 'extra-services', 'anti-bullying', 'financial-reports', 'enrollment', 'full-day', 'sbu-campaign'] },
  { label: 'Дошкільні групи', intro: 'Дошкільний підрозділ Початкової школи «Арніка».', more: ['Розділ', 'preschool.html'],
    items: ['preschool', 'preschool-announcement', 'preschool-team'] },
];
const menuItem = (it) => typeof it === 'string' ? [navName(bySlug[it]), href(it), it] : [it[0], it[1], null];
const sectionOf = (slug) => { // which menu group a page belongs to (for aria-current)
  for (const g of MENU) if (g.items.some(i => typeof i === 'string' && i === slug)) return g.label;
  let p = bySlug[slug];
  while (p && p.parent) { for (const g of MENU) if (g.items.includes(p.parent)) return g.label; p = bySlug[p.parent]; }
  return null;
};

/* ------------------------------------------------------------------ */
/* helpers                                                              */
/* ------------------------------------------------------------------ */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ICON = {
  arrow: '<svg class="arr" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ne: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M5 13 13 5M6 5h7v7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="m2 3.5 3 3 3-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  zoom: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="4.5" stroke="#1D213B" stroke-width="1.6"/><path d="m10.5 10.5 3 3M7 5v4M5 7h4" stroke="#1D213B" stroke-width="1.6" stroke-linecap="round"/></svg>',
  info: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.6"/><path d="M10 9v5M10 6.2v.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  eye: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.5"/></svg>',
  dl: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v8m-3.5-3.5L8 10l3.5-3.5M2.5 13.5h11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ext: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M9 2.5h4.5V7M13.5 2.5 7 9M11.5 9.5v4h-9v-9h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  close: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  left: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m12 4-6 6 6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m8 4 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  up: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 16V4m-5 5 5-5 5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  copy: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" stroke="currentColor" stroke-width="1.5"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.8"/><path d="m13.5 13.5 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="3.2" stroke="currentColor" stroke-width="1.8"/><path d="M3 19c.8-3.4 3.2-5 6-5s5.2 1.6 6 5M16 5.2a3 3 0 0 1 0 5.6M18 14.3c1.6.6 2.6 2 3 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" stroke="currentColor" stroke-width="1.8"/></svg>',
};

const CONTACT = {
  addr: 'вулиця Братів Дужих (колишня Комарова), 12, Львів, Львівська область, 79000',
  phone1: ['(032) 239-52-19', '+380322395219'],
  phone2: ['(032) 235-50-43', '+380322355043'],
  email: 'arnika.lviv@gmail.com',
  maps: 'https://www.google.com/maps/place/%D0%9D%D0%92%D0%9A+%D0%90%D1%80%D0%BD%D1%96%D0%BA%D0%B0/@49.8443481,24.0020424,18z/data=!3m1!4b1!4m6!3m5!1s0x473add9b97f99ef5:0x2ddb487f2ef00685!8m2!3d49.8443481!4d24.003125!16s%2Fg%2F1q2vxyql2?authuser=0&entry=ttu',
  embed: 'https://maps.google.com/maps?hl=uk&ll=49.844165,24.003084&q=%D0%B2%D1%83%D0%BB%D0%B8%D1%86%D1%8F+%D0%9A%D0%BE%D0%BC%D0%B0%D1%80%D0%BE%D0%B2%D0%B0,+12,+%D0%9B%D1%8C%D0%B2%D1%96%D0%B2,+79000+(%D0%9D%D0%92%D0%9A+%D0%90%D1%80%D0%BD%D1%96%D0%BA%D0%B0)&z=16&output=embed',
  fb: 'https://www.facebook.com/arnika.lviv',
  old: 'https://arnikanvk.blogspot.com/',
  edbo: 'https://registry.edbo.gov.ua/institution/147317/',
};

/* ------------------------------------------------------------------ */
/* content parsing                                                      */
/* ------------------------------------------------------------------ */
const isFooterSec = (s) => s.text.some(t => t.includes('Залишайтеся з нами'));
function parseLine(raw) {
  let line = raw, links = [];
  const m = line.match(/\s*\[LINKS: (.*)\]$/);
  if (m) {
    line = line.slice(0, m.index);
    links = m[1].split(' | ').map(x => { const i = x.lastIndexOf(' -> '); return [x.slice(0, i).trim(), x.slice(i + 4).trim()]; })
      .filter(([t, u]) => u && !u.includes('#h.') && t);
  }
  return { line, links };
}
function inline(text, links = []) {
  let h = esc(text);
  const used = new Set();
  for (const [t, u] of links) {
    const et = esc(t.replace(/\s+/g, ' '));
    const norm = h.replace(/\s+/g, ' ');
    if (norm.includes(et)) { h = norm.replace(et, `<a href="${esc(u)}" target="_blank" rel="noopener">${et}</a>`); used.add(u); }
  }
  // auto-link bare urls, emails, t.me
  if (!h.includes('<a ')) {
    h = h.replace(/(https?:\/\/[^\s<]+[^\s<.,;)])/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
    h = h.replace(/\b(t\.me\/[\w_]+)/g, (u) => `<a href="https://${u}" target="_blank" rel="noopener">${u}</a>`);
  }
  h = h.replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, (e) => `<a href="mailto:${e}">${e}</a>`);
  return h;
}
function docsOf(sec) {
  const ids = new Map();
  for (const e of sec.iframes) {
    if (!e || e.includes('thumbnail')) continue;
    const m = e.match(/(?:\/d\/|id=)([\w-]{20,})/); if (!m) continue;
    const t = e.includes('docs.google.com/document') ? 'gdoc' : 'file';
    if (!ids.has(m[1]) || t === 'gdoc') ids.set(m[1], t);
  }
  return [...ids].map(([id, t]) => docInfo(id, t));
}
function docInfo(id, t) {
  const meta = titles[id] || {};
  const raw = meta.title && meta.status === 200 ? meta.title : null;
  let ext = raw && (raw.match(/\.(pdf|docx?|xlsx)$/i) || [])[1];
  ext = ext ? ext.toUpperCase() : (t === 'gdoc' ? 'GDOC' : 'PDF');
  let title = raw ? raw.replace(/\.(pdf|docx?|xlsx)$/i, '') : null, sub = raw || '', period = null;
  if (title) {
    const fm = title.match(/^(\d{4})_(\d{2})_(\d{2})[ _](.+?)[ _](\d{6,})[ _]/);
    if (fm) {
      period = `${fm[3]}.${fm[2]}.${fm[1]}`;
      const name = fm[4].replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
      title = name; sub = `Станом на ${period} · № ${fm[5]}`;
    } else title = title.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const isDoc = t === 'gdoc';
  return {
    id, t, ext, title: title || 'Документ', sub, period,
    broken: meta.status && meta.status !== 200,
    preview: isDoc ? `https://docs.google.com/document/d/${id}/preview` : `https://drive.google.com/file/d/${id}/preview`,
    open: isDoc ? `https://docs.google.com/document/d/${id}/edit` : `https://drive.google.com/file/d/${id}/view`,
    download: isDoc ? `https://docs.google.com/document/d/${id}/export?format=docx` : `https://drive.google.com/uc?id=${id}&export=download`,
  };
}
const extLabel = (e) => ({ GDOC: 'DOC' }[e] || e);
function docCard(d) {
  if (d.broken) return `<article class="doc"><div class="doc__head"><span class="doc__ico" data-t="${d.ext}">${extLabel(d.ext)}</span><div><div class="doc__title">${esc(d.title === 'Документ' ? 'Документ за посиланням' : d.title)}</div></div></div>
  <p class="doc__warn">На старому сайті цей файл недоступний (Google Drive повертає помилку доступу). Посилання збережено без змін.</p>
  <div class="doc__actions"><a href="${d.open}" target="_blank" rel="noopener">${ICON.ext} Відкрити посилання</a></div></article>`;
  return `<article class="doc"><div class="doc__head"><span class="doc__ico" data-t="${d.ext}">${extLabel(d.ext)}</span><div><div class="doc__title">${esc(d.title)}</div>${d.sub && d.sub !== d.title ? `<div class="doc__sub">${esc(d.sub)}</div>` : ''}</div></div>
  <div class="doc__actions"><button type="button" class="primary" data-preview="${d.preview}" data-open="${d.open}" data-title="${esc(d.title)}">${ICON.eye} Переглянути</button><a href="${d.open}" target="_blank" rel="noopener">${ICON.ext} Відкрити</a>${d.t === 'file' || d.t === 'gdoc' ? `<a href="${d.download}" target="_blank" rel="noopener">${ICON.dl} Завантажити</a>` : ''}</div></article>`;
}
function docFeature(d) {
  if (d.broken) return `<div class="docs">${docCard(d)}</div>`;
  return `<article class="doc doc--feature rv"><div class="doc__body"><div class="doc__head"><span class="doc__ico" data-t="${d.ext}">${extLabel(d.ext)}</span><div><div class="doc__title">${esc(d.title)}</div>${d.sub && d.sub !== d.title ? `<div class="doc__sub">${esc(d.sub)}</div>` : ''}</div></div>
  <p style="margin:0;color:var(--muted);font-size:15px">Документ розміщено на Google Диску закладу. Його можна переглянути просто тут, відкрити в новій вкладці або завантажити.</p>
  <div class="doc__actions"><button type="button" class="primary" data-preview="${d.preview}" data-open="${d.open}" data-title="${esc(d.title)}">${ICON.eye} На весь екран</button><a href="${d.open}" target="_blank" rel="noopener">${ICON.ext} Відкрити</a><a href="${d.download}" target="_blank" rel="noopener">${ICON.dl} Завантажити</a></div></div>
  <div class="doc__preview"><div class="ph">Завантаження перегляду…</div><iframe data-src="${d.preview}" title="${esc(d.title)}" loading="lazy" allow="autoplay"></iframe></div></article>`;
}

let gcount = 0;
function imgTag(file, alt, cls = '', thumb = true) {
  const m = imgs[file] || { w: 1200, h: 900 };
  const src = thumb ? `assets/img/school/t/${file}` : `assets/img/school/${file}`;
  const tw = thumb ? Math.min(720, m.w) : m.w, th = Math.round(m.h * tw / m.w);
  return `<img src="${src}" width="${tw}" height="${th}" alt="${esc(alt)}" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ''}>`;
}
function gItem(file, alt, group, extraCls = '') {
  const m = imgs[file] || { w: 4, h: 3 };
  const tall = m.h > m.w * 1.1 ? ' tall' : '';
  const portrait = m.h > m.w ? ' portrait' : '';
  return `<a class="g${tall}${portrait}${extraCls}" href="assets/img/school/${file}" data-group="${group}" aria-label="${esc(alt)} — збільшити">${imgTag(file, alt)}<span class="g__zoom">${ICON.zoom}</span></a>`;
}
const isScan = (f) => (imgs[f] || {}).lum > 214;
function gallery(files, mode, alt) {
  const grp = 'g' + (++gcount);
  if (!files.length) return '';
  if (mode === 'auto') {
    const scans = files.filter(isScan).length;
    const land = files.filter(f => imgs[f].w > imgs[f].h * 1.25).length;
    mode = files.length === 1 ? 'single' : scans >= files.length * .6 ? 'scans' : land === files.length && files.length > 3 ? 'slides' : 'photos';
  }
  const kind = mode === 'scans' || mode === 'single' || mode === 'duo' ? 'документ' : 'фото';
  const a = (i) => `${alt} — ${kind} ${i + 1}`;
  if (mode === 'slides') {
    return `<div class="slides rv"><div class="slides__track">${files.map((f, i) => gItem(f, `${alt} — слайд ${i + 1}`, grp)).join('')}</div>
    <div class="slides__bar"><span class="slides__count"><b>1</b> / ${files.length}</span><span class="progress"><i></i></span><span class="slides__btns"><button class="icon-btn" type="button" data-prev aria-label="Попередній слайд">${ICON.left}</button><button class="icon-btn" type="button" data-next aria-label="Наступний слайд">${ICON.right}</button></span></div></div>`;
  }
  const cls = { photos: 'gal--photos', scans: 'gal--scans', single: 'gal--single', duo: 'gal--duo', posters: 'gal--posters', posters4: 'gal--posters', clubs: 'clubs' }[mode] || 'gal--photos';
  return `<div class="gal ${cls} rv">${files.map((f, i) => gItem(f, a(i), grp)).join('')}</div>`;
}

/* Turn a section's text lines into HTML blocks */
function textBlocks(lines, { skipHeadings = false } = {}) {
  const out = [];
  let list = null, listType = null, streets = null, head = null;
  const flushList = () => { if (list) { out.push(`<${listType}>${list.join('')}</${listType}>`); list = null; } };
  const flushStreets = () => { if (streets) { out.push(`<ul class="streets">${streets.join('')}</ul>`); streets = null; } };
  const flushHead = () => { if (head) { if (!skipHeadings) out.push(`<h${head.lvl}>${head.parts.join(' ')}</h${head.lvl}>`); head = null; } };
  for (const raw of lines) {
    const { line, links } = parseLine(raw);
    let t = line.trim(); if (!t || t === '​') continue;
    t = t.replace(/^​/, '');
    const hm = t.match(/^(#{2,6})\s+(.*)$/);
    if (hm) {
      flushList(); flushStreets();
      const lvl = Math.min(4, Math.max(2, hm[1].length - 1 + 1 - 1));
      const txt = inline(hm[2], links);
      if (head && /^[a-zа-яіїєґ]/.test(hm[2].trim())) head.parts.push(txt); else { flushHead(); head = { lvl: lvl < 2 ? 2 : lvl, parts: [txt] }; }
      continue;
    }
    flushHead();
    if (/^вул\.\s/.test(t)) { flushList(); (streets = streets || []).push(`<li>${inline(t.replace(/[;.]$/, ''), links)}</li>`); continue; }
    flushStreets();
    let lm;
    if ((lm = t.match(/^[-►]\s*(.*)$/))) { if (listType !== 'ul') flushList(); listType = 'ul'; (list = list || []).push(`<li>${inline(lm[1], links)}</li>`); continue; }
    if ((lm = t.match(/^(\d+)\.\s*(.*)$/)) && lm[2].length > 12) { if (listType !== 'ol') flushList(); listType = 'ol'; (list = list || []).push(`<li>${inline(lm[2], links)}</li>`); continue; }
    flushList();
    out.push(`<p>${inline(t, links)}</p>`);
  }
  flushList(); flushStreets(); flushHead();
  return out.join('\n');
}

/* Generic page body: walk original sections in order */
function genericBody(pg) {
  const secs = pg.data.sections.filter(s => !isFooterSec(s));
  const blocks = [];
  const seenDocs = new Set();
  let pendingImgs = [];
  const flushImgs = () => { if (pendingImgs.length) { blocks.push({ k: 'img', files: pendingImgs }); pendingImgs = []; } };
  secs.forEach((s, si) => {
    const files = (pg.secImgs[si] || []);
    const docs = docsOf(s).filter(d => !seenDocs.has(d.id) && seenDocs.add(d.id));
    const text = si === 0 ? s.text.filter(t => !/^#{2,}/.test(t)) : s.text;
    const hasText = text.some(t => parseLine(t).line.trim().replace(/​/g, ''));
    if (hasText) { flushImgs(); blocks.push({ k: 'text', lines: text, docs: [] }); }
    if (files.length) pendingImgs.push(...files);
    if (docs.length) { flushImgs(); blocks.push({ k: 'docs', docs }); }
  });
  flushImgs();
  // merge consecutive docs blocks
  const merged = [];
  for (const b of blocks) { const l = merged[merged.length - 1]; if (l && l.k === 'docs' && b.k === 'docs') l.docs.push(...b.docs); else merged.push(b); }
  const totalDocs = merged.filter(b => b.k === 'docs').reduce((a, b) => a + b.docs.length, 0);
  const html = [];
  for (const b of merged) {
    if (b.k === 'text') {
      const inner = textBlocks(b.lines);
      if (inner.trim()) html.push(`<div class="prose rv">${inner}</div>`);
    } else if (b.k === 'img') {
      html.push(gallery(b.files, pg.imgMode || 'auto', pg.title));
    } else if (b.k === 'docs') {
      if (pg.finance) html.push(financeDocs(b.docs));
      else if (totalDocs === 1) html.push(docFeature(b.docs[0]));
      else html.push(`<div class="docs rv">${b.docs.map(docCard).join('')}</div>`);
    }
  }
  return html.join('\n');
}
function financeDocs(docs) {
  const groups = new Map();
  for (const d of docs) { const k = d.period ? `Звітність станом на ${d.period}` : 'Форми фінансової звітності'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(d); }
  return [...groups].map(([k, ds]) => `<section class="period rv"><div class="period__h"><h3>${esc(k)}</h3><span class="chip">${ds.length} ${plural(ds.length, 'документ', 'документи', 'документів')}</span></div><div class="docs">${ds.map(docCard).join('')}</div></section>`).join('');
}
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; };

/* per-page image file lists, by section index (after removing footer) */
for (const [pi, s] of site.entries()) {
  const pg = PAGES.find(p => p.p === s.path);
  pg.idx = pi;
  pg.secImgs = {};
  s.sections.filter(x => !isFooterSec(x)).forEach((sec, si) => {
    // original section index (incl. footer, which is always last) equals si
    const files = []; sec.imgs.forEach((u, ii) => { if (u && !u.includes('gstatic')) { const f = `p${String(pi).padStart(2, '0')}-s${String(si).padStart(2, '0')}-${ii}.webp`; if (imgs[f]) files.push(f); } });
    pg.secImgs[si] = files;
  });
}
const allImgs = (pg) => Object.values(pg.secImgs).flat();

/* ------------------------------------------------------------------ */
/* layout pieces                                                        */
/* ------------------------------------------------------------------ */
function header(cur) {
  const curGroup = sectionOf(cur);
  const nav = MENU.map((g, gi) => `<li class="nav-item has-mega"><button class="nav-link" type="button" aria-expanded="false" aria-controls="mega-${gi}"${curGroup === g.label ? ' aria-current="true"' : ''}>${g.label}${ICON.chev}</button>
    <div class="mega${g.wide ? ' mega--wide' : ''}" id="mega-${gi}"><div class="mega__intro"><h3>${g.label}</h3><p>${g.intro}</p><a class="link-arrow" href="${g.more[1]}">${g.more[0]} ${ICON.arrow}</a></div>
    <ul class="mega__list">${g.items.map(it => { const [n, h, s] = menuItem(it); return `<li><a href="${h}"${s === cur ? ' aria-current="page"' : ''}>${esc(n)}</a></li>`; }).join('')}</ul></div></li>`).join('');
  const drawer = MENU.map(g => `<details${curGroup === g.label ? ' open' : ''}><summary>${g.label}</summary><ul>${g.items.map(it => { const [n, h, s] = menuItem(it); return `<li><a href="${h}"${s === cur ? ' aria-current="page"' : ''}>${esc(n)}</a></li>`; }).join('')}</ul></details>`).join('');
  return `<a class="skip" href="#main">Перейти до основного вмісту</a>
<header class="site-header"><div class="wrap hdr">
  <a class="brand" href="index.html" aria-label="Початкова школа «Арніка» — на головну"><img src="assets/img/logo.webp" width="844" height="510" alt="Початкова школа «Арніка»"></a>
  <nav class="nav" aria-label="Головне меню"><ul>${nav}<li class="nav-item"><a class="nav-link" href="index.html#contacts">Контакти</a></li></ul></nav>
  <button class="icon-btn" type="button" data-search-open aria-label="Відкрити пошук по сайту">${ICON.search}</button>
  <a class="btn btn--sm hdr-cta" href="first-grade.html">Вступ до 1 класу ${ICON.arrow}</a>
  <button class="burger" type="button" aria-label="Меню" aria-expanded="false" aria-controls="drawer"><span></span></button>
</div></header>
<div class="drawer" id="drawer"><a class="drawer-plain" href="index.html">Головна</a>${drawer}<a class="drawer-plain" href="index.html#contacts">Контакти</a>
  <div class="drawer__foot"><a class="btn" href="first-grade.html">Вступ до 1 класу ${ICON.arrow}</a><a class="btn btn--ghost" href="tel:${CONTACT.phone1[1]}">Зателефонувати</a></div>
  <div class="drawer__contacts"><span>${CONTACT.addr}</span><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></div></div>`;
}
function footer() {
  const col = (t, slugs) => `<div class="ft-col"><h4>${t}</h4><ul>${slugs.map(s => { const [n, h] = menuItem(s); return `<li><a href="${h}">${esc(n)}</a></li>`; }).join('')}</ul></div>`;
  return `<footer class="site-footer" id="footer"><div class="wrap">
  <div class="ft-top">
    <div class="ft-brand"><span class="logo-box"><img src="assets/img/logo.webp" width="844" height="510" alt="Початкова школа «Арніка»" loading="lazy"></span>
      <p>Початкова школа «Арніка» Львівської міської ради.<br>${CONTACT.addr}</p>
      <p><a href="tel:${CONTACT.phone1[1]}">${CONTACT.phone1[0]}</a> · <a href="tel:${CONTACT.phone2[1]}">${CONTACT.phone2[0]}</a><br><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p></div>
    ${col('Про школу', [['Про нас', 'index.html#about'], 'partners', 'school-life', 'structure', 'brandbook', ['Карта сайту', 'sitemap.html']])}
    ${col('Документи', ['license', 'statute', 'collective-agreement', 'education-program', 'air-alert'])}
    ${col('Навчання', ['schedule', 'clubs', 'extended-day', 'first-grade', 'openness'])}
    ${col('Дошкілля', ['preschool', 'preschool-announcement', 'preschool-team'])}
  </div>
  <div class="ft-stay"><h3>Залишайтеся з нами</h3><div class="btn-row">
    <a class="btn btn--ghost-light btn--sm" href="${CONTACT.maps}" target="_blank" rel="noopener">Місцезнаходження ${ICON.ne}</a>
    <a class="btn btn--ghost-light btn--sm" href="${CONTACT.fb}" target="_blank" rel="noopener">Facebook ${ICON.ne}</a>
    <a class="btn btn--ghost-light btn--sm" href="${CONTACT.old}" target="_blank" rel="noopener">Стара версія сайту ${ICON.ne}</a></div></div>
  <div class="ft-bottom"><span>© Початкова школа «Арніка» ЛМР · Офіційна сторінка закладу освіти</span><span><a href="sitemap.html">Карта сайту</a></span></div>
</div></footer>
<button class="to-top" type="button" aria-label="Нагору">${ICON.up}</button>
<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Перегляд зображення"><div class="lb__bg"></div><div class="lb__stage"><img alt=""></div>
  <button class="lb__close" type="button" aria-label="Закрити">${ICON.close}</button><button class="lb__nav lb__prev" type="button" aria-label="Попереднє">${ICON.left}</button><button class="lb__nav lb__next" type="button" aria-label="Наступне">${ICON.right}</button>
  <span class="lb__count"></span><a class="lb__open" href="#" target="_blank" rel="noopener">Оригінал ${ICON.ext}</a></div>
<div class="dm" id="dm" role="dialog" aria-modal="true" aria-label="Перегляд документа"><div class="dm__bg"></div><div class="dm__box"><div class="dm__bar"><b></b><a class="btn btn--sm btn--ghost dm__ext" href="#" target="_blank" rel="noopener">Відкрити ${ICON.ext}</a><button class="dm__close" type="button" aria-label="Закрити">${ICON.close}</button></div><div class="dm__frame"><iframe title="Документ" src="about:blank" allow="autoplay"></iframe></div></div></div>
<div class="sr" id="sr" role="dialog" aria-modal="true" aria-label="Пошук по сайту"><div class="sr__bg"></div><div class="sr__box"><div class="sr__bar">${ICON.search}<input type="search" placeholder="Пошук по сайту: розклад, харчування, статут…" aria-label="Пошуковий запит" autocomplete="off"><button class="dm__close" type="button" data-search-close aria-label="Закрити">${ICON.close}</button></div><ul class="sr__res" role="listbox"></ul></div></div>`;
}
function doc(pg, body, { desc } = {}) {
  const title = pg.slug === 'index' ? 'Початкова школа «Арніка» — офіційна сторінка закладу освіти' : `${pg.title} — Початкова школа «Арніка»`;
  return `<!DOCTYPE html>
<html lang="uk" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc || 'Офіційна сторінка Початкової школи «Арніка» Львівської міської ради: інформація для батьків, документи, розклад, зарахування, контакти.')}">
<meta name="theme-color" content="#1D213B">
<link rel="icon" type="image/png" href="assets/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Manrope:wght@400;500;600;700;800&display=swap&subset=cyrillic" rel="stylesheet">
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
${header(pg.slug)}
<main id="main">
${body}
</main>
${footer()}
<script src="assets/js/search-index.js" defer></script>
<script src="assets/js/main.js" defer></script>
</body>
</html>
`;
}

/* breadcrumbs */
function trail(pg) { const t = []; let p = pg; while (p) { t.unshift(p); p = p.parent ? bySlug[p.parent] : null; } return t; }
function crumbs(pg) {
  const t = trail(pg);
  return `<nav aria-label="Навігаційний ланцюжок"><ol class="crumbs">${t.map((p, i) => i === t.length - 1 ? `<li><span aria-current="page">${esc(navName(p))}</span></li>` : `<li><a href="${href(p.slug)}">${esc(navName(p))}</a></li>`).join('')}</ol></nav>`;
}
function pageHero(pg, { lead = '', meta = '' } = {}) {
  const parent = pg.parent && pg.parent !== 'index' ? navName(bySlug[pg.parent]) : (sectionOf(pg.slug) || 'Початкова школа «Арніка»');
  const long = pg.title.length > 48;
  const img = pg.hero ? `<div class="page-hero__img rv" style="--d:.1s"><img src="assets/img/${pg.hero.startsWith('school/') ? pg.hero.replace('school/', 'school/') : pg.hero}" alt="" width="1200" height="960" fetchpriority="high"></div>` : '';
  return `<section class="page-hero${pg.hero ? ' page-hero--img' : ' page-hero--paper'}">${pg.hero ? '' : '<img class="page-hero__deco" src="assets/img/flower.webp" alt="" aria-hidden="true">'}
  <div class="wrap">${crumbs(pg)}<div class="page-hero__grid"><div class="rv"><span class="eyebrow">${esc(parent)}</span><h1${long ? ' class="long"' : ''}>${esc(pg.title)}</h1>${lead ? `<p class="lead page-hero__lead">${lead}</p>` : ''}${meta}</div>${img}</div></div></section>`;
}
function sidebar(pg) {
  const par = pg.parent ? bySlug[pg.parent] : null;
  let list, title;
  if (pg.children.length && pg.slug !== 'index') { list = [pg, ...pg.children]; title = 'У цьому розділі'; }
  else if (par && par.slug !== 'index') { list = [par, ...par.children]; title = navName(par); }
  else { const g = MENU.find(m => m.items.includes(pg.slug)); list = g ? g.items.filter(i => typeof i === 'string').map(s => bySlug[s]) : []; title = g ? g.label : ''; }
  return `<aside class="side" aria-label="Навігація розділом"><p class="side__title">${esc(title)}</p><ul>${list.map(p => `<li><a href="${href(p.slug)}"${p.slug === pg.slug ? ' aria-current="page"' : ''}>${esc(navName(p))}</a></li>`).join('')}</ul>
  <div class="side__help"><b>Маєте запитання?</b>Телефонуйте <a href="tel:${CONTACT.phone1[1]}">${CONTACT.phone1[0]}</a> або пишіть на <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></div></aside>`;
}
function subgrid(list, accentFirst = false) {
  return `<div class="subgrid">${list.map((p, i) => `<a class="sub rv${accentFirst && i === 0 ? ' sub--accent' : ''}" style="--d:${Math.min(i, 8) * .04}s" href="${href(p.slug)}"><span><small>${String(i + 1).padStart(2, '0')}</small><b>${esc(navName(p))}</b></span>${ICON.ne}</a>`).join('')}</div>`;
}
function related(pg) {
  const par = pg.parent ? bySlug[pg.parent] : null;
  let list = par && par.slug !== 'index' ? par.children.filter(c => c.slug !== pg.slug) : [];
  if (!list.length) { const g = MENU.find(m => m.items.includes(pg.slug)); list = g ? g.items.filter(i => typeof i === 'string' && i !== pg.slug).map(s => bySlug[s]) : []; }
  if (!list.length) return '';
  return `<section class="related"><div class="wrap"><div class="section-title"><h2>Також у розділі${par && par.slug !== 'index' ? ` «${esc(navName(par))}»` : ''}</h2></div>${subgrid(list.slice(0, 8))}</div></section>`;
}
const band = () => `<section class="band"><img class="band__flower" src="assets/img/flower.webp" alt="" aria-hidden="true"><div class="wrap band__inner"><div><h2>Запрошуємо до «Арніки»</h2><p>Інформація про зарахування, територію обслуговування та документи для вступу до першого класу.</p></div><div class="btn-row"><a class="btn btn--dark" href="first-grade.html">Зарахування до 1 класу ${ICON.arrow}</a><a class="btn btn--light" href="enrollment.html">Процес зарахування</a></div></div></section>`;

function innerPage(pg, content, opts = {}) {
  const lay = opts.full ? 'layout layout--full' : 'layout';
  const childBlock = pg.hub && pg.children.length && !opts.noChildren ? `<section><div class="section-title"><h2>${opts.childTitle || 'Матеріали розділу'}</h2><span class="count">${pg.children.length}</span></div>${subgrid(pg.children, true)}</section>` : '';
  const body = `${pageHero(pg, { lead: opts.lead || pg.lead || '', meta: opts.meta || '' })}
<div class="page-body"><div class="wrap"><div class="${lay}">${opts.full ? '' : sidebar(pg)}<div class="content">${opts.childrenFirst ? childBlock : ''}${content || ''}${opts.childrenFirst ? '' : childBlock}${!content && !childBlock ? emptyNote() : ''}</div></div></div></div>
${opts.noRelated ? '' : related(pg)}${opts.band ? band() : ''}`;
  return doc(pg, body, opts);
}
const emptyNote = () => `<div class="notice">${ICON.info}<span>На старому сайті ця сторінка не містить додаткового вмісту — оберіть потрібний підрозділ нижче.</span></div>`;

/* ------------------------------------------------------------------ */
/* custom pages                                                         */
/* ------------------------------------------------------------------ */
function homePage(pg) {
  const s = pg.data.sections;
  const hist = s[1].text.slice(1).map(t => parseLine(t).line);
  const years = ['1966', '1995', '2003', '2019'];
  const ylabels = ['Дитячий садок «Незабудка»', 'ДНЗ № 85', 'НВК «Арніка»', 'Початкова школа «Арніка»'];
  const life = allImgs(bySlug['school-life']).slice(0, 8);
  const body = `
<section class="hero"><div class="hero__lines"></div><div class="wrap hero__grid">
  <div class="hero__copy rv"><span class="eyebrow">Офіційна сторінка закладу освіти</span>
    <h1 class="h-xl"><span class="row">Освіта,</span><span class="row">яка <span class="serif mark">надихає</span></span></h1>
    <p class="lead hero__sub">Початкова школа «Арніка» Львівської міської ради — школа, де взаємоповага є основою довіри між дітьми, батьками та громадою.</p>
    <div class="btn-row"><a class="btn" href="first-grade.html">Зарахування до 1 класу ${ICON.arrow}</a><a class="btn btn--ghost" href="#about">Про нас</a></div></div>
  <div class="hero__media rv" style="--d:.12s"><img class="hero__flower" src="assets/img/flower.webp" width="600" height="665" alt="" aria-hidden="true">
    <div class="hero__photo"><img src="assets/img/gen/hero-classroom.webp" width="1536" height="1024" alt="Учні на уроці в світлому класі" fetchpriority="high"></div>
    <div class="hero__badge"><b>1966</b><span>рік, з якого тут починається історія закладу</span></div>
    <span class="hero__note">вул. Братів Дужих, 12 · Львів</span></div>
</div></section>

<section class="stats" aria-label="Заклад у цифрах"><div class="wrap stats__grid">
  <div class="stat rv"><b><span data-count="332">332</span></b><span>здобувачі освіти 1–4-их класів</span></div>
  <div class="stat rv" style="--d:.06s"><b><span data-count="72">72</span></b><span>вихованці дошкільних груп</span></div>
  <div class="stat rv" style="--d:.12s"><b><span data-count="2019" data-from="1966">2019</span></b><span>рік, коли заклад став Початковою школою «Арніка»</span></div>
  <div class="stat rv" style="--d:.18s"><b>UA</b><span>мовою освітнього процесу є українська</span></div>
</div></section>

<section class="sec" id="about"><div class="wrap about">
  <div class="about__aside rv"><span class="eyebrow">Про нас</span><h2 class="display h-l">Місце, де кожна дитина знаходить <span class="it">своє</span></h2>
    <div class="about__img"><img src="assets/img/gen/crafts.webp" width="1280" height="960" alt="Діти разом виготовляють паперову квітку на уроці творчості" loading="lazy"></div></div>
  <div>
    <p class="about__intro rv">${esc(hist[0])}</p>
    <ol class="timeline">
      ${hist.slice(1, 4).map((t, i) => `<li class="tl rv"><div class="tl__year">${years[i + 1]}<small>${ylabels[i + 1]}</small></div><p>${esc(t)}</p></li>`).join('')}
    </ol>
    <blockquote class="quote rv">${esc(hist[4])}</blockquote>
  </div>
</div></section>

<section class="sec sec--paper"><div class="wrap">
  <div class="sec-head"><div class="rv"><span class="eyebrow">Для батьків</span><h2 class="display h-l">Найпотрібніше — <span class="it">поруч</span></h2><p>Швидкий доступ до розділів, які батьки відкривають найчастіше.</p></div><a class="link-arrow rv" href="sitemap.html">Усі розділи сайту ${ICON.arrow}</a></div>
  <div class="bento">
    <a class="tile tile--sun c-5 r-2 rv" href="first-grade.html"><div class="tile__top"><span class="tile__num">01 · ВСТУП</span><span class="tile__go">${ICON.ne}</span></div><div><div class="big">1 клас</div><h3>Зарахування до першого класу 2026–2027 н.р.</h3><p>Порядок, документи, територія обслуговування та списки зарахованих учнів.</p></div></a>
    <a class="tile tile--photo c-7 rv" style="--d:.05s" href="schedule.html"><img src="assets/img/school/t/p22-s05-1.webp" alt="" loading="lazy"><div class="tile__top"><span class="tile__num">02 · НАВЧАННЯ</span><span class="tile__go">${ICON.ne}</span></div><div><h3>Розклад уроків 2026–2027</h3><p>Актуальний розклад для всіх класів.</p></div></a>
    <a class="tile c-4 rv" style="--d:.1s" href="nutrition.html"><div class="tile__top"><span class="tile__num">03 · ХАРЧУВАННЯ</span><span class="tile__go">${ICON.ne}</span></div><div><h3>Харчування з турботою</h3><p>Збалансоване, корисне та смачне харчування і поради для батьків.</p></div></a>
    <a class="tile tile--green c-3 rv" style="--d:.15s" href="clubs.html"><div class="tile__top"><span class="tile__num">04</span><span class="tile__go">${ICON.ne}</span></div><div><h3>Школа успіху</h3><p>Гурткова діяльність</p></div></a>
    <a class="tile tile--navy c-4 rv" href="air-alert.html"><div class="tile__top"><span class="tile__num">05 · БЕЗПЕКА</span><span class="tile__go">${ICON.ne}</span></div><div><h3>Порядок дій при повітряній загрозі</h3><p>Та розділ «Безпека життєдіяльності та цивільний захист».</p></div></a>
    <a class="tile c-4 rv" style="--d:.05s" href="extended-day.html"><div class="tile__top"><span class="tile__num">06</span><span class="tile__go">${ICON.ne}</span></div><div><h3>Групи продовженого дня</h3><p>Положення та організація роботи ГПД.</p></div></a>
    <a class="tile tile--photo c-4 rv" style="--d:.1s" href="preschool.html"><img src="assets/img/school/t/p50-s07-1.webp" alt="" loading="lazy"><div class="tile__top"><span class="tile__num">07 · ДОШКІЛЛЯ</span><span class="tile__go">${ICON.ne}</span></div><div><h3>Дошкільні групи</h3><p>«Казкарики», «Сонечко», «Калинка».</p></div></a>
    <a class="tile tile--paper c-8 rv" href="openness.html" style="background:#fff;border-color:var(--line)"><div class="tile__top"><span class="tile__num">08 · ПРОЗОРІСТЬ</span><span class="tile__go">${ICON.ne}</span></div><div><h3>Інформаційна відкритість</h3><p>Річний звіт, фінансова звітність, паспорт закладу, ліцензований обсяг, протидія булінгу та інші матеріали.</p></div></a>
    <a class="tile tile--sun c-4 rv" style="--d:.05s;background:var(--sun-50);border-color:var(--sun-50)" href="partners.html"><div class="tile__top"><span class="tile__num">09</span><span class="tile__go">${ICON.ne}</span></div><div><h3>Партнерам і благодійникам</h3><p>Спонсорський рахунок закладу.</p></div></a>
  </div>
</div></section>

<section class="sec connect" id="contacts"><div class="wrap connect__grid">
  <div class="rv"><span class="eyebrow eyebrow--light">Разом на зв’язку</span><h2 class="display h-l" style="margin-top:18px">Ми завжди відкриті до розмови</h2>
    <ul class="contact-list">
      <li><span class="k">Адреса</span><span class="v">вул. Братів Дужих (колишня Комарова), 12<small>Львів, Львівська область, 79000</small></span></li>
      <li><span class="k">Телефони</span><span class="v"><a href="tel:${CONTACT.phone1[1]}">${CONTACT.phone1[0]}</a>, <a href="tel:${CONTACT.phone2[1]}">${CONTACT.phone2[0]}</a><small>Телефон для довідок</small></span></li>
      <li><span class="k">Ел. пошта</span><span class="v"><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></span></li>
      <li><span class="k">Прийом громадян</span><span class="v">Директор школи: пн 10:30–15:00, ср 13:00–17:00<small>Чергові адміністратори — щодня 8:30–18:30</small></span></li>
    </ul>
    <div class="btn-row"><a class="btn" href="${CONTACT.fb}" target="_blank" rel="noopener">Facebook ${ICON.ne}</a><a class="btn btn--ghost-light" href="${CONTACT.maps}" target="_blank" rel="noopener">Місцезнаходження ${ICON.ne}</a></div></div>
  <div class="connect__photo rv" style="--d:.1s"><img src="assets/img/gen/lviv-walk.webp" width="1024" height="1280" alt="Дитина з жовтим рюкзаком іде з дорослим вуличкою Львова" loading="lazy">
    <a class="connect__qr" href="assets/img/school/p00-s03-0.webp" target="_blank" rel="noopener" aria-label="QR-код «Разом на зв’язку» — відкрити"><img src="assets/img/school/t/p00-s03-0.webp" width="512" height="512" alt="QR-код «Разом на зв’язку»" loading="lazy"><span>Разом на зв’язку</span></a></div>
</div></section>

<section class="sec sec--tight"><div class="wrap">
  <div class="sec-head"><div class="rv"><span class="eyebrow">Шкільне життя в об’єктиві</span><h2 class="display h-m">Щодня — безліч яскравих моментів</h2></div><a class="link-arrow rv" href="school-life.html">Дивитися всі фото ${ICON.arrow}</a></div>
  <div class="strip rv">${life.map((f, i) => `<a class="g" href="assets/img/school/${f}" data-group="life">${imgTag(f, `Шкільне життя — фото ${i + 1}`)}</a>`).join('')}</div>
</div></section>

<section class="sec sec--tight" style="padding-top:0"><div class="wrap">
  <div class="map rv"><div class="map__info"><span class="eyebrow">Як нас знайти?</span><address>вулиця Братів Дужих (колишня Комарова), 12,<br>Львів, Львівська область, 79000</address>
    <div class="btn-row"><a class="btn btn--dark" href="${CONTACT.maps}" target="_blank" rel="noopener">Прокласти маршрут ${ICON.ne}</a></div>
    <p style="margin:auto 0 0;font-size:14px;color:var(--muted)">Ліцензія на освітню діяльність — у <a href="${CONTACT.edbo}" target="_blank" rel="noopener" style="color:var(--ink);font-weight:700">Реєстрі суб’єктів освітньої діяльності ЄДЕБО</a></p></div>
    <div class="map__frame"><iframe title="Карта: Початкова школа «Арніка»" src="${CONTACT.embed}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div></div>
</div></section>
${band()}`;
  return doc(pg, body);
}

function partnersPage(pg) {
  const txt = parseLine(pg.data.sections[1].text[0]).line;
  const reqs = [['Отримувач', 'Спонсорський рахунок ПШ «Арніка» ЛМР', null], ['р/р', 'UA438201720314271004301057279', 'UA438201720314271004301057279'], ['Банк', 'ДКСУ м. Київ', null], ['МФО', '820172', '820172'], ['ЄДРПОУ', '33753722', '33753722']];
  const content = `<div class="prose rv"><p class="lead-p">${esc(txt)}</p></div>
  <div class="card rv"><div class="section-title"><h2>Спонсорський рахунок</h2></div>
  <div class="req">${reqs.map(([k, v, c]) => `<div class="req__row"><span class="k">${k}</span><span class="v">${esc(v)}</span>${c ? `<button class="copy" type="button" data-copy="${c}">${ICON.copy} Копіювати</button>` : '<span></span>'}</div>`).join('')}</div>
  <p style="margin:20px 0 0;font-size:14px;color:var(--muted)">Оригінал реквізитів у тому вигляді, як їх опубліковано закладом:</p>
  <div style="margin-top:12px">${gallery(pg.secImgs[2] || [], 'single', 'Спонсорський рахунок ПШ «Арніка» ЛМР')}</div></div>`;
  return innerPage(pg, content, { lead: 'Дякуємо кожному, хто долучається до розвитку нашої школи.' });
}

function nutritionPage(pg) {
  const s = pg.data.sections;
  const provider = parseLine(s[2].text[0]).line;
  const t4 = s[4].text.map(t => parseLine(t).line);
  const tips = s[5].text.slice(1).map(t => parseLine(t).line.replace(/^-\s*/, ''));
  const content = `<div class="card card--sun rv"><div class="callout"><span class="callout__ico">${ICON.leaf}</span><div class="prose"><h2>${esc(t4[0])}</h2>${t4.slice(1).map(p => `<p>${esc(p)}</p>`).join('')}</div></div></div>
  <div class="notice rv">${ICON.info}<span>${esc(provider.charAt(0).toUpperCase() + provider.slice(1))}</span></div>
  <section id="tips" class="rv"><div class="section-title"><h2>Поради для батьків</h2><span class="count">${tips.length}</span></div>
    <ol class="timeline">${tips.map((t, i) => { const [a, ...b] = t.split(' – '); return `<li class="tl"><div class="tl__year" style="font-size:40px">${String(i + 1).padStart(2, '0')}</div><div><h3 class="h-s" style="margin-bottom:6px">${esc(a)}</h3><p>${esc(b.join(' – '))}</p></div></li>`; }).join('')}</ol></section>
  <div>${gallery(pg.secImgs[3] || [], 'single', 'Харчування з турботою')}</div>`;
  return innerPage(pg, content, { meta: `<div class="page-hero__meta"><a class="btn btn--sm" href="#tips">Поради для батьків ${ICON.arrow}</a></div>` });
}
function languagePage(pg) {
  const t = parseLine(pg.data.sections[1].text[0]).line;
  return innerPage(pg, `<div class="card card--navy rv" style="padding:clamp(32px,6vw,72px)"><span class="eyebrow eyebrow--light">Мова навчання</span><p class="display h-l" style="color:#fff;margin:18px 0 0">${esc(t.replace('українська', ''))}<span class="mark" style="color:var(--ink)">українська</span></p></div>`);
}
function vacanciesPage(pg) {
  const s = pg.data.sections[1];
  const L = s.text.map(t => parseLine(t).line.replace(/^#+\s*/, ''));
  return innerPage(pg, `<div class="card card--green rv"><div class="callout callout--green"><span class="callout__ico">${ICON.people}</span><div class="prose"><span class="chip"><i></i>${esc(L[0])}</span><h2 style="margin-top:18px">${esc(L[1])}</h2><p class="lead-p">${esc(L[2])}</p><p>${esc(L[3])}</p><div class="btn-row" style="margin-top:24px"><a class="btn btn--dark" href="tel:${CONTACT.phone1[1]}">Зателефонувати ${ICON.arrow}</a><a class="btn btn--ghost" href="mailto:${CONTACT.email}">Написати листа</a></div></div></div></div>`);
}

/* structure: groups of teachers with group photos */
function structurePage(pg) {
  const secs = pg.data.sections.filter(s => !isFooterSec(s));
  const groups = [];
  let cur = { label: 'Адміністрація', title: 'Педагогічний колектив ПШ «Арніка» ЛМР', people: [], photos: [] };
  groups.push(cur);
  secs.forEach((s, si) => {
    if (si === 0) return;
    const L = s.text.map(t => parseLine(t).line.trim()).filter(Boolean);
    if (L.length === 1 && /^[А-ЯІЇЄҐ0-9\s"'’-]+$/.test(L[0].replace(/[«»]/g, '')) && L[0] === L[0].toUpperCase()) {
      cur = { label: 'Педагогічна команда', title: L[0].replace(/^ПЕДАГОГІЧНА КОМАНДА /, '').replace(/^КОМАНДА /, ''), raw: L[0], people: [], photos: [] }; groups.push(cur); return;
    }
    cur.people.push(...peopleFrom(L));
    cur.photos.push(...(pg.secImgs[si] || []));
  });
  const nice = (t) => (t.charAt(0) + t.slice(1).toLowerCase()).replace(/(\d)-([а-яі])/g, (m, a, b) => `${a}-${b.toUpperCase()}`);
  const html = groups.map((g, gi) => `<article class="team-group rv"><div><span class="team-group__label">${g.raw ? esc(g.raw.includes('КЛАСУ') ? 'Педагогічна команда' : g.raw.startsWith('КОМАНДА') ? 'Команда' : g.raw.startsWith('ВИХОВАТЕЛІ') || g.raw.startsWith('АСИСТЕНТИ') ? 'Групи продовженого дня' : 'Педагогічна команда') : 'Адміністрація'}</span><h3>${esc(g.raw ? nice(g.raw) : 'Адміністрація закладу')}</h3></div>
    <div class="team-group__media"><ul class="people">${g.people.map(p => `<li class="person"><b>${esc(p.name)}</b>${p.roles.map(r => `<span>${esc(r)}</span>`).join('')}</li>`).join('')}</ul>
    ${g.photos.length ? `<div class="team-photos">${g.photos.map((f, i) => gItem(f, `${g.raw ? nice(g.title) : 'Адміністрація'} — фото ${i + 1}`, 'team' + gi)).join('')}</div>` : ''}</div></article>`).join('');
  const intro = `<div class="prose rv"><p class="lead-p">Педагогічний колектив ПШ «Арніка» ЛМР</p></div>`;
  return innerPage(pg, `${intro}<div class="team">${html}</div>`, { childTitle: 'Підрозділ', meta: `<div class="page-hero__meta"><a class="btn btn--sm btn--ghost" href="admin-team.html">Господарсько-адміністративна команда ${ICON.arrow}</a></div>` });
}
function peopleFrom(L) {
  // split lines into people: a name line contains an uppercase surname (2+ caps letters)
  const out = []; let p = null;
  const isName = (t) => /[А-ЯІЇЄҐ][а-яіїєґ'’]+\s+[А-ЯІЇЄҐ'’]{3,}|^[А-ЯІЇЄҐ][а-яіїєґ'’]+\s+Тиханович/.test(t.replace(/^#+\s*/, ''));
  for (let raw of L) {
    let t = raw.replace(/^#+\s*/, '').trim();
    if (isName(t)) {
      // name may be glued with role, e.g. "Наталія ГРАБОВСЬКАучителька..."
      const m = t.match(/^([А-ЯІЇЄҐ][а-яіїєґ'’]+\s+(?:[А-ЯІЇЄҐ'’]{2,}|Тиханович))[,\s]*(.*)$/);
      p = { name: m ? m[1] : t, roles: [] }; out.push(p);
      const rest = m ? m[2].replace(/^,\s*/, '').trim() : '';
      if (rest) p.roles.push(rest.replace(/,$/, ''));
    } else if (p) p.roles.push(t.replace(/,$/, ''));
  }
  // merge role fragments into readable lines
  out.forEach(x => { x.roles = x.roles.filter(Boolean); });
  return out;
}

/* person cards: image section precedes the name section (old site layout) */
function cardsPage(pg) {
  const secs = pg.data.sections.filter(s => !isFooterSec(s));
  const items = []; let pending = [];
  secs.forEach((s, si) => {
    if (si === 0) return;
    const L = s.text.map(t => parseLine(t).line.trim()).filter(Boolean);
    const files = pg.secImgs[si] || [];
    if (!L.length) { pending.push(...files); return; }
    // group headings (preschool)
    const people = [];
    for (const t0 of L) {
      const t = t0.replace(/^#+\s*/, '');
      if (/^Група /.test(t)) { items.push({ group: t }); continue; }
      const m = t.match(/^(.+?),\s*(.+)$/);
      if (m && /[А-ЯІЇЄҐ]{3,}/.test(m[1])) people.push({ name: m[1], roles: [m[2]] });
      else if (/^[А-ЯІЇЄҐ][а-яіїєґ'’]+\s+[А-ЯІЇЄҐ'’]{3,}$/.test(t)) people.push({ name: t, roles: [] });
      else if (people.length) people[people.length - 1].roles.push(t);
    }
    const photos = files.length ? files : pending; pending = [];
    if (people.length === 1) items.push({ ...people[0], photos });
    else if (people.length > 1) { if (photos.length === people.length) people.forEach((p, i) => items.push({ ...p, photos: [photos[i]] })); else { people.forEach(p => items.push({ ...p, photos: [] })); if (photos.length) items.push({ photosOnly: photos }); } }
    else if (photos.length) pending.push(...photos);
  });
  let html = '', open = false, n = 0;
  const openGrid = () => { if (!open) { html += '<div class="person-cards">'; open = true; } };
  const closeGrid = () => { if (open) { html += '</div>'; open = false; } };
  for (const it of items) {
    if (it.group) { closeGrid(); const m = it.group.match(/^(.*?)\s*"(.+)"$/); html += `<div class="group-title rv"><h2>${esc(m ? m[1] : it.group)}</h2>${m ? `<span class="pill">«${esc(m[2])}»</span>` : ''}</div>`; continue; }
    openGrid(); n++;
    const ph = it.photos && it.photos.length ? it.photos.map(f => gItem(f, `${it.name}`, 'p' + n)).join('') : `<div class="noph"><img src="assets/img/flower.webp" alt="" aria-hidden="true"></div>`;
    html += `<article class="pcard rv">${ph}<div><b>${esc(it.name)}</b>${it.roles.map(r => `<span>${esc(r)}</span>`).join('')}</div></article>`;
  }
  closeGrid();
  return innerPage(pg, html);
}

/* annual report: generic body but slides for presentation */
function annualPage(pg) {
  return innerPage(pg, genericBody(pg));
}

/* sitemap mirrors original site structure */
function sitemapPage() {
  const pg = { slug: 'sitemap', title: 'Карта сайту', parent: 'index', children: [] };
  bySlug.sitemap = pg;
  const tree = (p) => `<li><a href="${href(p.slug)}">${esc(navName(p))}</a>${p.children.length ? `<ul>${p.children.map(tree).join('')}</ul>` : ''}</li>`;
  const tops = PAGES.filter(p => p.parent === 'index');
  const docsTop = tops.filter(p => !p.children.length && p.slug !== 'school-life' && p.slug !== 'partners');
  const content = `<div class="smap">
   <section><h2>Головна</h2><ul>${tree({ ...bySlug.index, children: [bySlug.partners] })}<li><a href="school-life.html">${esc(navName(bySlug['school-life']))}</a></li></ul></section>
   <section><h2>Документи</h2><ul>${docsTop.map(p => `<li><a href="${href(p.slug)}">${esc(navName(p))}</a></li>`).join('')}</ul></section>
   <section><h2>Початкова школа</h2><ul>${tree(bySlug['primary-school'])}</ul></section>
   <section><h2>Дошкільні групи</h2><ul>${tree(bySlug.preschool)}</ul></section></div>`;
  const body = `${pageHero(pg, { lead: 'Повна структура сайту — усі сторінки, як і на попередній версії, в одному місці.' })}<div class="page-body"><div class="wrap">${content}</div></div>`;
  return doc(pg, body);
}
function notFound() {
  const pg = { slug: '404', title: 'Сторінку не знайдено', parent: 'index', children: [] };
  bySlug['404'] = pg;
  const body = `${pageHero(pg, { lead: 'Можливо, сторінку перенесено. Скористайтеся меню, пошуком або картою сайту.', meta: `<div class="page-hero__meta"><a class="btn" href="index.html">На головну ${ICON.arrow}</a><a class="btn btn--ghost" href="sitemap.html">Карта сайту</a></div>` })}`;
  // 404 may be served from any nested URL (e.g. /a/b/c), so resolve relative assets from the site root
  return doc(pg, body).replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/">\n<meta name="robots" content="noindex">');
}

/* ------------------------------------------------------------------ */
/* build                                                                */
/* ------------------------------------------------------------------ */
const OUT = [];
for (const pg of PAGES) {
  let html;
  switch (pg.custom) {
    case 'home': html = homePage(pg); break;
    case 'partners': html = partnersPage(pg); break;
    case 'nutrition': html = nutritionPage(pg); break;
    case 'language': html = languagePage(pg); break;
    case 'vacancies': html = vacanciesPage(pg); break;
    case 'structure': html = structurePage(pg); break;
    case 'cards': html = cardsPage(pg); break;
    default: {
      const opts = {};
      if (pg.slug === 'openness' || pg.slug === 'primary-school' || pg.slug === 'anti-bullying') opts.childrenFirst = pg.slug === 'primary-school';
      if (pg.slug === 'first-grade' || pg.slug === 'enrollment' || pg.slug === 'territory-assigned') opts.band = false;
      if (pg.slug === 'primary-school' || pg.slug === 'preschool') opts.band = true;
      if (pg.slug === 'openness') opts.childTitle = 'Усі матеріали розділу';
      html = innerPage(pg, genericBody(pg), opts);
    }
  }
  OUT.push([href(pg.slug), html]);
}
OUT.push(['sitemap.html', sitemapPage()]);
OUT.push(['404.html', notFound()]);
for (const [f, h] of OUT) fs.writeFileSync(path.join(ROOT, f), h);

/* search index: title + plain text */
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
const idx = PAGES.map(p => ({ t: p.title, u: href(p.slug), s: (sectionOf(p.slug) || (p.parent ? navName(bySlug[p.parent]) : '')), x: strip(p.data.sections.filter(s => !isFooterSec(s)).map(s => s.text.map(t => parseLine(t).line).join(' ')).join(' ') + ' ' + docsList(p)).slice(0, 4000) }));
function docsList(p) { return p.data.sections.flatMap(docsOf).map(d => d.title).join(' '); }
fs.writeFileSync(path.join(ROOT, 'assets/js/search-index.js'), 'window.SEARCH_INDEX=' + JSON.stringify(idx) + ';');
console.log('Built', OUT.length, 'pages');
