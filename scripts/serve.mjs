import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

// Ephemeral loopback-only server for the exact static output.
export async function serve() {
  const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript',
    '.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png',
    '.pdf':'application/pdf','.xml':'application/xml','.txt':'text/plain','.avif':'image/avif'};
  const root = resolve('dist');
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const path = resolve(root, '.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
    if (!path.startsWith(root+sep)) { res.writeHead(403).end(); return }
    try {
      const file = await readFile(path);
      res.writeHead(200, {'Content-Type':types[extname(path)] || 'application/octet-stream'}).end(file);
    } catch {
      res.writeHead(404, {'Content-Type':types['.html']}).end(await readFile(resolve(root,'404.html')));
    }
  });
  await new Promise(ok => server.listen(0,'127.0.0.1',ok));
  return {url:'http://127.0.0.1:'+server.address().port, stop:()=>server.close()};
}
