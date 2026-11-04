import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../dist/', import.meta.url)));
const host = '127.0.0.1';
const port = Number(process.env.PORT || 8080);
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }

  const path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!path.startsWith(root + sep)) {
    response.writeHead(404).end();
    return;
  }

  const file = await stat(path).catch(() => null);
  if (!file?.isFile()) {
    response.writeHead(404).end('File not found');
    return;
  }

  const headers = {
    'Content-Type': mimeTypes[extname(path)] ?? 'application/octet-stream',
    'Accept-Ranges': 'bytes',
  };
  let start = 0;
  let end = file.size - 1;
  if (request.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
    if (range && range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    } else if (range && range[2]) {
      start = Math.max(0, file.size - Number(range[2]));
    } else {
      start = file.size;
    }
    if (start > end) {
      response.writeHead(416, { 'Content-Range': 'bytes */' + file.size }).end();
      return;
    }
    headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + file.size;
  }

  headers['Content-Length'] = end - start + 1;
  response.writeHead(request.headers.range ? 206 : 200, headers);
  if (request.method === 'HEAD' || file.size === 0) {
    response.end();
    return;
  }
  const stream = createReadStream(path, { start, end });
  stream.on('error', () => response.destroy());
  response.on('close', () => stream.destroy());
  stream.pipe(response);
});

server.listen(port, host, () => {
  console.log('TRACE preview: http://' + host + ':' + port);
});
