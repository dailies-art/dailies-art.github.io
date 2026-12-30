// Counts visits to the website, without knowing who anyone is. The whole thing is described in plain words on privacy/.
//
// SITE is the counter's address. While it's empty, nothing is ever sent.
// A page says what happened by putting a fixed word in a list, and never needs this file to be there:
//     (window.dailiesCount ||= []).push('step-1')
// touch: touched inside a page of its own that lies over this one (Hive) · ready: the first picture is drawn · step-1 to step-9: this far · end: finished · watch: "Just watch" was pressed · share: the share sheet was opened, or a link copied; never what was shared
// ['end', box]: finished, and "Did you enjoy this?" may stand in that box · away: the end screen is left, so the question goes
// Any other word is thrown away, so nothing a visitor types, draws, plays or picks can get in.
// By itself it adds: opened, second (came here from another app of ours), first touch, and broke (an error, lost graphics, or no first picture within 10 seconds).
(() => {
  'use strict';
  const SITE = 'https://dailies-art.goatcounter.com/count', HOSTS = ['dailies-art.github.io'];
  const N = navigator, L = location, D = document, KEY = 'dailies.count', ASKED = 'dailies.count.asked';
  const ADDRESS = (() => { try { return new URL(performance.getEntriesByType('navigation')[0].name); } catch (_) { return new URL(L.href); } })();          // as it was opened: a page may have tidied it since
  const keep = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : (localStorage.setItem(k, v), v); } catch (_) { return null; } };
  const app = (L.pathname.match(/\/(\d{3}-[a-z-]+)\/(?:index\.html)?$/) || [])[1] || (/^\/(index\.html)?$/.test(L.pathname) ? 'main' : '');
  const off = !SITE || !app || !HOSTS.includes(L.hostname)          // only the public website, so never a store app, a preview or a test
    || window.top !== window || /[?&](embed|clean|class|frame|hd|pot)\b/.test(ADDRESS.search + '&' + L.search.slice(1))                                                // pictures of an app, and the classroom
    || N.webdriver || N.globalPrivacyControl || N.doNotTrack === '1' || window.doNotTrack === '1' || keep(KEY) === 'off';               // robots, and whoever doesn't want to be counted

  const said = window.dailiesCount || [], sent = new Set();
  if (off) { window.dailiesCount = { push() {} }; return; }

  const send = name => {
    if (sent.has(name)) return; sent.add(name);
    const w = Math.min(screen.width, screen.height), q = new URLSearchParams({ s: w < 600 ? 400 : w < 1000 ? 800 : 1600 }), r = name === 'open' ? came : tag; if (r) q.set('r', r);        // a phone, a tablet or a computer; not the exact size
    if (name === 'open') q.set('p', app === 'main' ? '/' : '/' + app); else { q.set('p', app + '/' + name); q.set('e', 'true'); }
    try { fetch(SITE + '?' + q, { method: 'POST', mode: 'no-cors', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }).catch(() => {}); } catch (_) {}
  };

  // Where the visit comes from. A link of ours may carry one short word (?src=ig, ?src=ig-test2; Instagram adds utm_source=ig by itself). Nothing else in an address is read or sent.
  // Never make a word for one person: these are for a post, a place or a test.
  const tagIn = u => { const P = u.searchParams, t = P.get('src') || P.get('utm_source') || ''; return /^[a-z]{2,12}(-[a-z0-9]{1,8})?$/.test(t) ? t + (P.get('utm_content') === 'link_in_bio' ? '-bio' : '') : ''; };
  let came = '', tag = '', second = false;          // came: for the visit itself; tag: goes with every event, so "touched, from ig" can be added up
  try { tag = tagIn(ADDRESS); } catch (_) {}
  try {
    const u = new URL(D.referrer);
    if (u.hostname !== L.hostname) { if (/^https?:$/.test(u.protocol)) { came = u.origin; tag ||= came; } }
    else { const m = u.pathname.match(/^\/(\d{3}-[a-z-]+)\//); if (m && m[1] !== app || !m && u.pathname === '/' && app !== 'main') { came = 'from-' + (m ? m[1] : 'main'); second = !!m && app !== 'main'; tag ||= tagIn(u); } }
  } catch (_) {}
  if (!came.startsWith('from-') && tag) came = tag;

  let ready = false, box = null;
  const ask = where => {
    if (box && box.isConnected || !(where instanceof Element) || (keep(ASKED) || '').split(' ').includes(app)) return;
    box = D.createElement('div'); box.className = 'dailies-ask'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Did you enjoy this?');
    box.innerHTML = '<style>.dailies-ask{display:flex;align-items:center;gap:8px;font:500 14px/1.2 Inter,system-ui,sans-serif;color:#fff;order:9;pointer-events:auto;box-sizing:border-box;width:fit-content;max-width:100%;min-height:52px;padding:4px 4px 4px 17px;border-radius:26px;background:rgba(20,14,12,.86)}.dailies-ask button{all:unset;box-sizing:border-box;min-width:52px;height:44px;padding:0 14px;text-align:center;border-radius:22px;border:1px solid rgba(255,255,255,.42);color:#fff;cursor:pointer;touch-action:manipulation}.dailies-ask button:focus-visible{outline:2px solid #fff;outline-offset:2px}</style><span>Did you enjoy this?</span><button type="button">Yes</button><button type="button">No</button>';
    for (const e of ['pointerdown', 'pointerup', 'click']) box.addEventListener(e, x => x.stopPropagation());
    box.querySelectorAll('button').forEach((b, i) => { b.onclick = () => { send(i ? 'not-liked' : 'liked'); keep(ASKED, ((keep(ASKED) || '') + ' ' + app).trim()); box.innerHTML = '<span role="status" style="padding-right:13px">Thank you!</span>'; const g = box; setTimeout(() => { g.remove(); }, 1800); }; });
    where.append(box);
  };
  const hear = x => {
    const [w, where] = Array.isArray(x) ? x : [x];
    if (w === 'ready') ready = true;
    else if (w === 'touch') send(w);
    else if (w === 'away') { if (box) box.remove(); box = null; }
    else if (/^(step-[1-9]|end|watch|share)$/.test(w)) { send(w); if (w === 'end' && where) ask(where); }
  };

  const go = () => {
    send('open'); if (second) send('second');
    window.dailiesCount = { push: (...a) => { for (const x of a) try { hear(x); } catch (_) {} } }; window.dailiesCount.push(...said);
    const touch = e => { if (e && !e.isTrusted) return; send('touch'); for (const k of ['pointerdown', 'keydown', 'wheel']) removeEventListener(k, touch, true); };
    for (const k of ['pointerdown', 'keydown', 'wheel']) addEventListener(k, touch, { capture: true, passive: true }); if (N.userActivation && N.userActivation.hasBeenActive) touch();          // touched before this file came
    addEventListener('error', e => { if (e.message && e.filename && e.filename.startsWith(L.origin) && !/ResizeObserver/.test(e.message)) send('broke-error'); });
    D.addEventListener('webglcontextlost', e => { if (!D.hidden && e.target.isConnected) send('broke-graphics'); }, true);
    let t = 0; const clock = setInterval(() => { if (ready) return clearInterval(clock); if (!D.hidden && ++t >= 10) { clearInterval(clock); send('broke-start'); } }, 1000);          // ten seconds of looking, not of a hidden tab
  };
  // a page that's only prepared in the background isn't a visit yet
  if (D.visibilityState === 'visible') go(); else D.addEventListener('visibilitychange', function f() { if (D.visibilityState === 'visible') { D.removeEventListener('visibilitychange', f); go(); } });
})();
