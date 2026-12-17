import http from 'node:http';
import { stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 4173;
const DIST_ROOT = fileURLToPath(new URL('./dist/', import.meta.url));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.jfif': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.vtt': 'text/vtt; charset=utf-8',
};

function parseByteRange(rangeHeader, fileSize) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
  if (!match || (!match[1] && !match[2])) return null;

  let start = 0;
  let end = fileSize - 1;

  if (!match[1]) {
    start = Math.max(0, fileSize - Number(match[2]));
  } else {
    start = Number(match[1]);
    if (match[2]) end = Math.min(Number(match[2]), end);
  }

  const valid =
    Number.isSafeInteger(start) &&
    Number.isSafeInteger(end) &&
    start <= end &&
    start < fileSize;

  return valid ? { start, end } : null;
}

async function handleRequest(req, res) {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    const requestUrl = new URL(req.url, `http://${HOST}`);
    const pathname = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
    const filePath = path.resolve(DIST_ROOT, '.' + decodeURIComponent(pathname));

    if (!filePath.startsWith(DIST_ROOT)) {
      res.writeHead(403).end();
      return;
    }

    const fileStats = await stat(filePath);
    if (!fileStats.isFile()) {
      res.writeHead(404).end();
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const headers = {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'Accept-Ranges': 'bytes',
    };

    let start = 0;
    let end = fileStats.size - 1;
    let status = 200;

    if (req.headers.range) {
      const range = parseByteRange(req.headers.range, fileStats.size);
      if (!range) {
        res.writeHead(416, { 'Content-Range': `bytes */${fileStats.size}` }).end();
        return;
      }
      ({ start, end } = range);
      status = 206;
      headers['Content-Range'] = `bytes ${start}-${end}/${fileStats.size}`;
    }

    headers['Content-Length'] = fileStats.size ? end - start + 1 : 0;
    res.writeHead(status, headers);

    if (req.method === 'HEAD' || !fileStats.size) {
      res.end();
      return;
    }

    const stream = createReadStream(filePath, { start, end });
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  } catch {
    res.writeHead(404).end('Not found');
  }
}

http.createServer(handleRequest).listen(PORT, HOST, () => {
  console.log(`keij preview: http://${HOST}:${PORT}`);
});
