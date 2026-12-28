import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const port = 4378;
const host = '127.0.0.1:' + port;
const file = '.cache/list.json';
const ids = new Set(existsSync(file) ? JSON.parse(readFileSync(file)).ids : []);
const expected = Number(process.argv[2]) || undefined;
mkdirSync('.cache', { recursive: true });
const server = createServer(async (req, res) => {
  const error = () => { res.writeHead(400); res.end(); };
  if (req.headers.host !== host) return error();
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'" });
    return res.end(readFileSync(new URL('./collect.html', import.meta.url)));
  }
  if (req.url !== '/ids') return error();
  if (req.method === 'POST') {
    if (req.headers.origin !== 'http://' + host || req.headers['content-type'] !== 'application/json') return error();
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 16000) return error();
    }
    let input;
    try { input = JSON.parse(body); } catch { return error(); }
    if (!Array.isArray(input) || input.some(id => typeof id !== 'string' || !/^\d{5,22}$/.test(id))) return error();
    input.forEach(id => ids.add(id));
    writeFileSync(file, JSON.stringify({ids:[...ids], expected}, null, 2));
    console.log('已收集候选链接', ids.size);
  }
  res.setHeader('Content-Type','application/json');
  res.end(JSON.stringify({count:ids.size, expected}));
});
server.listen(port, '127.0.0.1', () => console.log('http://' + host));
