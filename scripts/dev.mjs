import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch, createReadStream } from 'node:fs';
import path from 'node:path';
import { build, root } from './build.mjs';

const preview = process.argv.includes('--preview');
if (!preview) await build();
const dist = path.join(root, 'dist');
const types = { '.wasm':'application/wasm', '.mjs':'text/javascript; charset=utf-8', '.task':'application/octet-stream', '.mp3':'audio/mpeg', '.m4a':'audio/mp4', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const clients = new Set();
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (!preview && pathname === '/__reload') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' }); res.write(': connected\n\n'); clients.add(res); req.on('close', () => clients.delete(res)); return;
    }
    let file = path.resolve(dist, '.' + pathname);
    if (!file.startsWith(dist + path.sep) && file !== dist) { res.writeHead(403); res.end('Forbidden'); return; }
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    // Match static hosting's byte ranges so the audio timeline can seek locally.
    if (['.mp3','.m4a'].includes(path.extname(file))) {
      const size=(await stat(file)).size,range=req.headers.range;
      let start=0,end=size-1;
      if(range){
        const match=/^bytes=(\d*)-(\d*)$/.exec(range);
        if(!match||(!match[1]&&!match[2])){res.writeHead(416,{'Content-Range':`bytes */${size}`});res.end();return;}
        if(match[1]){start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]));}
        else start=Math.max(0,size-Number(match[2]));
        if(start> end||start>=size){res.writeHead(416,{'Content-Range':`bytes */${size}`});res.end();return;}
      }
      res.writeHead(range?206:200,{'Content-Type':types[path.extname(file)],'Accept-Ranges':'bytes','Content-Length':end-start+1,'Cache-Control':'no-cache',...(range?{'Content-Range':`bytes ${start}-${end}/${size}`}:{})});
      if(req.method==='HEAD')res.end();else createReadStream(file,{start,end}).pipe(res);
      return;
    }
    let data = await readFile(file);
    if (!preview && file.endsWith('index.html')) data = Buffer.from(data.toString().replace('</body>', '<script>new EventSource("/__reload").onmessage=()=>location.reload()</script></body>'));
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(data);
  } catch { res.writeHead(404); res.end('Not found'); }
});
let rebuilding = false, pending = false;
async function rebuild() {
  if (rebuilding) { pending = true; return; }
  rebuilding = true;
  try { await build(); for (const client of clients) client.write('data: reload\n\n'); }
  catch (error) { console.error(error.message); }
  finally { rebuilding = false; if (pending) { pending = false; await rebuild(); } }
}
if (!preview) {
  let timer;
  const changed = () => { clearTimeout(timer); timer = setTimeout(rebuild, 150); };
  for (const dir of ['src', 'public']) watch(path.join(root, dir), { recursive: true }, changed);
  watch(path.join(root, 'index.html'), changed);
}
const port = Number(process.env.PORT || 5173);
server.listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}/`));
function shutdown() { for (const client of clients) client.end(); server.close(); process.exit(0); }
process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
