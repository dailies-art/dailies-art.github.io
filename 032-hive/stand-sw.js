// stand-sw.js : only for an iPad on a stand (stand.html registers it, nobody else does). It hands out the copy of Hive that stand.html has put on the iPad, so everything works without internet.
// The list says which file has which content (path, size, checksum). The copy lies in the cache under its checksums: a new version takes over in one go, never half.
const C = 'hive-stand', S = self.registration.scope; let L = null;
const list = () => L ||= caches.open(C).then(c => c.match(S + '__list')).then(r => r ? r.json() : null).then(j => j ? new Map(j.files.map(f => [new URL(f[0], S).href, f[2]])) : null).catch(() => { L = null; return null; });
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'list') L = null; });
// only while the stand page is open: somebody who opens the ordinary Hive in the same browser gets the ordinary Hive, always the newest
let yes = 0; async function stands(u) { if (u.pathname.endsWith('/stand.html') || Date.now() - yes < 5000) return true; const c = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); if (!c.some(w => new URL(w.url).pathname.endsWith('/stand.html'))) return false; yes = Date.now(); return true; }
// a film asks for a piece of a file: it gets exactly that piece
async function piece(q, r) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.get('range') || ''); if (!m || !m[1] && !m[2]) return r;
  const b = await r.blob(), n = b.size, a = m[1] ? +m[1] : Math.max(0, n - m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1, t = r.headers.get('content-type') || 'application/octet-stream';
  return a > z ? new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } }) : new Response(b.slice(a, z + 1, t), { status: 206, headers: { 'content-type': t, 'content-length': z - a + 1, 'content-range': `bytes ${a}-${z}/${n}`, 'accept-ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (!/^(GET|HEAD)$/.test(q.method) || u.origin !== location.origin || u.searchParams.has('sh') || u.pathname.endsWith('/stand-files.json')) return;          // stand.html itself asks for these two, straight from the internet
  // a file that is gone means a new version has just come in: look at the list once more
  e.respondWith((async () => { if (!await stands(u)) return fetch(q); const h = u.origin + u.pathname + (u.pathname.endsWith('/') ? 'index.html' : ''); for (let n = 0; n < 2; n++) { const m = await list(), k = m && m.get(h); if (!k) break; const r = await (await caches.open(C)).match(S + '__s/' + k); if (r) return q.method === 'HEAD' ? new Response(null, { headers: r.headers }) : piece(q, r); L = null; } return fetch(q); })());
});
