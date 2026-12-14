// Deterministic 60fps 1920x1080 Capture -> FFmpeg (libx264, bt709, yuv420p, CFR)
const path = require('path'), fs = require('fs'), http = require('http'), { spawn } = require('child_process');
const { chromium } = require('C:/Users/Shon/AppData/Local/npm-cache/_npx/420ff84f11983ee5/node_modules/playwright');
const FFMPEG = 'C:\\Users\\Shon\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg.Essentials_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.0.1-essentials_build\\bin\\ffmpeg.exe';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const FPS = 60, WORKERS = +arg('workers', 6);
const WIDTH = 1920, HEIGHT = 1080;

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json' };
function startStaticServer(rootDir) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const filePath = path.join(rootDir, cleanPath === '/' ? 'index.html' : cleanPath);
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath)) { res.writeHead(404); res.end('Not found'); return; }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

(async () => {
  const { srv, port } = await startStaticServer(__dirname);
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(CHROME) ? CHROME : undefined,
    args: ['--force-color-profile=srgb', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--hide-scrollbars']
  });
  const url = `http://127.0.0.1:${port}/index.html?capture=1`;

  async function newPage() {
    const p = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    p.on('pageerror', e => { console.error('PAGE ERROR:', e.message); process.exitCode = 1; });
    await p.goto(url);
    await p.evaluate(() => SQStory.ready);
    return p;
  }

  const first = await newPage();
  const duration = await first.evaluate(() => SQStory.duration);

  const stills = arg('stills');
  if (stills) {
    const dir = path.join(__dirname, 'stills');
    fs.mkdirSync(dir, { recursive: true });
    for (const s of stills.split(',')) {
      const sec = parseFloat(s);
      const f = Math.round(sec * FPS);
      const d = await first.evaluate(i => SQStory.renderFrame(i, 'image/png'), f);
      const file = path.join(dir, `sq_${sec.toFixed(2).padStart(5, '0')}s.png`);
      fs.writeFileSync(file, Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
      console.log('STILL:', file);
    }
    await browser.close();
    srv.close();
    return;
  }

  const f0 = Math.round(parseFloat(arg('from', 0)) * FPS);
  const f1 = Math.round(parseFloat(arg('to', duration)) * FPS);
  const N = f1 - f0;
  const out = path.join(__dirname, arg('out', 'video_only.mp4'));

  const ff = spawn(FFMPEG, [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-frames:v', String(N),
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-r', String(FPS), '-fps_mode', 'cfr', '-an', '-movflags', '+faststart',
    out
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  const ffDone = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));

  const pages = [first];
  for (let i = 1; i < WORKERS; i++) pages.push(await newPage());

  const buf = new Map();
  let next = 0, written = 0, writing = false;
  const t0 = Date.now();

  async function flush() {
    if (writing) return;
    writing = true;
    while (buf.has(written)) {
      const b = buf.get(written);
      buf.delete(written);
      written++;
      if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
      if (written % 600 === 0 || written === N) {
        const elapsed = (Date.now() - t0) / 1000;
        console.log(`frame ${written}/${N} (${((written / N) * 100).toFixed(1)}%) | ${elapsed.toFixed(1)}s | ${(written / Math.max(0.1, elapsed)).toFixed(1)} fps`);
      }
    }
    writing = false;
  }

  await Promise.all(pages.map(async p => {
    for (;;) {
      const i = next++;
      if (i >= N) return;
      while (i - written > 90) await new Promise(r => setTimeout(r, 12));
      const d = await p.evaluate(f => SQStory.renderFrame(f, 'image/png'), f0 + i);
      buf.set(i, Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
      flush();
    }
  }));

  while (written < N) { await flush(); await new Promise(r => setTimeout(r, 15)); }
  ff.stdin.end();
  await ffDone;
  await browser.close();
  srv.close();
  console.log(`DONE ${out}  ${N} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
})().catch(e => { console.error(e); process.exit(1); });
