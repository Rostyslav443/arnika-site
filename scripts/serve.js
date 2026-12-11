/* Локальний статичний сервер без залежностей: http://localhost:5178
   Поводиться як Vercel для статичних файлів: index.html для "/", 404.html для невідомих адрес. */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.PORT) || 5178;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};
const BLOCKED = /^\/(build|scripts|node_modules|\.git|\.claude)(\/|$)/;

const send = (res, status, file) => {
  res.writeHead(status, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
};

http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { urlPath = '/'; }
  if (urlPath.endsWith('/')) urlPath += 'index.html';
  const file = path.normalize(path.join(ROOT, urlPath));
  const inside = file.startsWith(ROOT + path.sep);
  if (inside && !BLOCKED.test(urlPath) && fs.existsSync(file) && fs.statSync(file).isFile()) return send(res, 200, file);
  send(res, 404, path.join(ROOT, '404.html'));
}).listen(PORT, () => console.log(`Арніка: http://localhost:${PORT}`));
