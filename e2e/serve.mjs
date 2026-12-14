// out/ ko Cloudflare Pages jaise clean URL ke saath serve karta hai (/about -> about.html).
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..', 'out');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const base = join(root, path);
  const flat = join(root, path.replace(/(__next\.[^/]*)\.__PAGE__\.txt$/, '$1/__PAGE__.txt')); // Windows build nested likhta hai
  const file = base.startsWith(root) && [path === '/' ? join(root, 'index.html') : base, base + '.html', flat].find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) { res.writeHead(404, { 'content-type': types['.html'] }); return res.end(readFileSync(join(root, '404.html'))); }
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(Number(process.env.PORT ?? 3100), '127.0.0.1');
