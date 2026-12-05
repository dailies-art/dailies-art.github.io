// Headless Chrome screenshot over the DevTools protocol, for pages that use canvas + WebGL.
// usage: node shoot.mjs <outdir> <width> <height> <dpr> <url> <name> [js-to-run-before-shot] [wait-ms]
//   - width < 600 emulates a touch phone.
//   - the optional JS runs after <wait-ms>; it may return a value or a Promise, which is printed.
//   - writes <outdir>/<name>.png at width*dpr × height*dpr pixels; prints page errors/warnings.
// Needs Node 22+ (built-in WebSocket). Set CHROME=/path/to/chrome to override the browser.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [outdir, w, h, dpr, url, name, pre = '', waitms = '4000'] = process.argv.slice(2);
if (!name) { console.error('usage: node shoot.mjs <outdir> <w> <h> <dpr> <url> <name> [js] [waitms]'); process.exit(2); }
const CHROME = process.env.CHROME || {
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  linux: 'google-chrome',
  win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
}[process.platform];
mkdirSync(outdir, { recursive: true });
const prof = mkdtempSync(join(process.env.SHOOT_TMP || tmpdir(), 'shoot-chrome-'));
const port = 9300 + Math.floor(Math.random() * 500);
const ch = spawn(CHROME, [
  '--headless=new', `--user-data-dir=${prof}`, `--remote-debugging-port=${port}`,
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', // software WebGL: works with no GPU, never loses context
  '--disable-accelerated-2d-canvas',                        // GPU 2D canvases read back blank/garbled headless
  '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', 'about:blank',
], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const exited = new Promise(r => ch.once('exit', r));
const done = async code => {
  try { ch.kill(); } catch (e) {}
  await Promise.race([exited, sleep(3000)]);          // let Chrome let go of its profile before deleting it
  try { rmSync(prof, { recursive: true, force: true, maxRetries: 3 }); } catch (e) {}
  process.exit(code);
};

let tabs;
for (let i = 0; i < 75; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.length) break; } catch (e) {} await sleep(200); }
if (!tabs?.length) { console.error('Chrome did not start: ' + CHROME); await done(1); }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; const logs = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; }
  if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(m.params.exceptionDetails).slice(0, 400));
  if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) logs.push(m.params.type + ' ' + m.params.args.map(a => a.value).join(' '));
};
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: +dpr, mobile: +w < 600 });
if (+w < 600) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
if (process.env.SHOOT_CLEAR) await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }); // SHOOT_CLEAR=1: transparent PNG
await send('Page.navigate', { url });
await sleep(+waitms);
if (pre) {
  const r = (await send('Runtime.evaluate', { expression: pre, awaitPromise: true, returnByValue: true })).result;
  logs.push('pre: ' + String(JSON.stringify(r.result?.value ?? r.exceptionDetails?.exception?.description)).slice(0, 600));
  await sleep(1500);
}
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(join(outdir, `${name}.png`), Buffer.from(shot.result.data, 'base64'));
console.log(name, logs.join('\n'));
ws.close(); await done(0);
