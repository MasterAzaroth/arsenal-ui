/** Serves built apps for screenshots: files as they are, everything else is index.html. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm', '.json': 'application/json', '.woff2': 'font/woff2' };
export function serve(dir, port) {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[\\/]+/, '');
    const send = (file, body) => { res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body); };
    try { if (!path || !extname(path)) throw 0; send(path, await readFile(join(dir, path))); }
    catch {
      if (extname(path)) { res.writeHead(404); return res.end(); }
      send('index.html', await readFile(join(dir, 'index.html')));
    }
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok(server)));
}
