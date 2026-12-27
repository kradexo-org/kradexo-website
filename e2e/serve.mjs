// out/ ko Cloudflare Pages jaise clean URL ke saath serve karta hai (/about -> about.html).
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const root = resolve(import.meta.dirname, '..', 'out');
const types = { '.webmanifest': 'application/manifest+json', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };

// public/_redirects ko Cloudflare Pages ki tarah padhta hai (:name aur :splat, query saath jaati hai)
const rules = readFileSync(resolve(import.meta.dirname, '..', 'public', '_redirects'), 'utf8').split(/\r?\n/)
  .filter((line) => line.startsWith('/'))
  .map((line) => {
    const [from, to, code] = line.split(/\s+/);
    return { to, code: Number(code), match: new RegExp('^' + from.replace(/:(\w+)/g, '(?<$1>[^/]+)').replace('*', '(?<splat>.*)') + '$') };
  });

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  for (const rule of rules) {
    const found = rule.match.exec(url.pathname);
    if (found) { res.writeHead(rule.code, { location: rule.to.replace(/:(\w+)/g, (_, name) => found.groups[name]) + url.search }); return res.end(); }
  }
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const base = join(root, path);
  const flat = join(root, path.replace(/(__next\.[^/]*)\.__PAGE__\.txt$/, '$1/__PAGE__.txt')); // Windows build nested likhta hai
  const file = base.startsWith(root) && [path === '/' ? join(root, 'index.html') : base, base + '.html', flat].find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) { res.writeHead(404, { 'content-type': types['.html'] }); return res.end(readFileSync(join(root, '404.html'))); }
  const type = types[extname(file)] ?? 'application/octet-stream';
  const body = readFileSync(file);
  // Cloudflare text ko compress karta hai; local par bhi wahi, taaki speed ka naap sahi ho
  if (/text|javascript|json|xml|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '')) {
    res.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip', vary: 'accept-encoding' });
    return res.end(gzipSync(body));
  }
  res.writeHead(200, { 'content-type': type });
  res.end(body);
}).listen(Number(process.env.PORT ?? 3100), '127.0.0.1');
