/* Dailies play kit, next.js (plan 021, Work 1). Master copy: .claude/skills/web-art-piece/next/next.js (mirrored in ~/.claude/skills).
   Each piece inlines this file at build time (see README.md). Nothing here is piece-specific: the piece hands in its steps, goals,
   doors and today, and calls meet(id) when something is found. One goal line is always on screen, bottom left above the play controls.
   Layers: Show me (the guided first run, six steps or fewer), then Goals (a list with a count, the next one always named), then
   Free play (opens after the first goal, never before). Stuck help: 8 s without progress, the thing to touch pulses and a small hand
   shows the movement; 20 s, a "Show me" button does that one step. Nothing moves the visitor on by a timer (Just watch aside, which
   the visitor chose). Progress is kept on the device only, under one localStorage key; every load starts at the beginning, with
   Continue offered. window.__next is the hook for the walk-through check (scripts/walkplay.sh). */
function DailiesNext(o) {
  'use strict';
  const $ = s => document.querySelector(s), now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length, readT = s => clamp(words(s) / 3.1 + 1.5, 3.4, 15);
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const OFF = !!o.off, STEPS = o.steps || [], DOORS = o.doors || [], feel = o.feel || (() => {}), bell = o.bell || (() => {});
  if (STEPS.length > 6) console.warn('next.js: Show me has ' + STEPS.length + ' steps; keep it to six or fewer');
  const goals = () => (typeof o.goals === 'function' ? o.goals() : o.goals) || [];
  const level = () => (o.level ? o.level() : null);
  const hOf = g => (typeof g.h === 'function' ? g.h() : g.h), nameOf = g => g.name || hOf(g);
  // ── saving: one key per piece, on this device only
  const load = () => { if (OFF) return null; try { const d = JSON.parse(localStorage.getItem(o.store) || 'null'); return d && d.v === 1 ? d : null; } catch (e) { return null; } };
  const saved = load();
  const D = { v: 1, found: {}, door: null, shown: 0, today: null, x: {} };   // x: the piece's own extras (cards filed, guesses), saved with the rest
  const save = () => { if (OFF) return; try { localStorage.setItem(o.store, JSON.stringify(D)); } catch (e) {} };
  const S = { layer: 'title', i: 0, ph: 'do', last: now(), stuck: 0, watch: false, paused: false, wt: 0, ask: null, flashT: 0, open: false, cont: !!(saved && (Object.keys(saved.found || {}).length || saved.shown)) };

  // ── the look: injected once; colours follow the piece through CSS variables
  const css = `
.nx,#nxList,#nxRing,#nxHand{--nxa:var(--nx-accent,#ffd88a);--nxp:var(--nx-panel,rgba(10,12,14,.84))}
.nx{position:fixed;z-index:6;left:max(16px,env(safe-area-inset-left));bottom:84px;width:min(400px,calc(100vw - 32px));display:flex;flex-direction:column;gap:6px;pointer-events:none;font-family:var(--sans,Inter,system-ui,sans-serif);color:var(--ink,#f1efe9);transition:opacity .4s}
.nx>*{pointer-events:auto}.nx [hidden]{display:none!important}body.clean .nx,body.clean #nxList,body.clean #nxRing,body.clean #nxHand{display:none!important}
.nx-line{all:unset;pointer-events:auto;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 12px 8px 12px;border-radius:16px;background:var(--nxp);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 8px 26px rgba(0,0,0,.3);touch-action:manipulation;-webkit-tap-highlight-color:transparent;max-width:100%}
.nx-line:focus-visible,.nx button:focus-visible,#nxList button:focus-visible{outline:2px solid var(--nxa);outline-offset:2px}
.nx-dot{flex:none;width:9px;height:9px;border-radius:50%;background:var(--nxa);box-shadow:0 0 10px var(--nxa);animation:nxp 1.6s ease-in-out infinite}.nx.free .nx-dot{animation:none;opacity:.6;box-shadow:none}
.nx-h{flex:1;font:400 19px/1.15 var(--serif,'Instrument Serif',Georgia,serif);letter-spacing:.005em;text-wrap:balance}
.nx-n{flex:none;font:400 15px/1 var(--serif,'Instrument Serif',Georgia,serif);color:rgba(255,255,255,.7);font-variant-numeric:tabular-nums;white-space:nowrap}.nx-n b{font-weight:400;color:var(--nxa)}
.nx-tag{flex:none;font:400 10.5px/1 var(--fell,'IM Fell English SC',serif);letter-spacing:.14em;color:rgba(255,255,255,.6)}
.nx-tell{padding:12px 14px 12px;border-radius:16px;background:var(--nxp);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 8px 26px rgba(0,0,0,.3);max-height:min(46vh,340px);overflow-y:auto;overscroll-behavior:contain}
.nx-tell p{margin:0;font-size:13.5px;line-height:1.45;color:rgba(255,255,255,.88)}.nx-tell p+p{margin-top:6px}.nx-tell h4{margin:0 0 6px;font:400 11px/1.2 var(--fell,'IM Fell English SC',serif);letter-spacing:.18em;color:rgba(255,255,255,.65)}
.nx-acts{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}.nx-acts:empty{display:none}
.nx button.b,#nxList button.b{all:unset;box-sizing:border-box;cursor:pointer;min-height:40px;padding:9px 15px;border-radius:999px;font:500 13px/1.2 var(--sans,Inter,system-ui,sans-serif);background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.nx button.go,#nxList button.go{background:var(--nxa);border-color:var(--nxa);color:#1b1407;animation:nxg 1.6s infinite}
.nx button.door{display:grid;gap:2px;width:100%;border-radius:14px;padding:10px 14px;text-align:left}.nx button.door b{font:400 18px/1.1 var(--serif,'Instrument Serif',Georgia,serif)}.nx button.door small{font-size:12px;color:rgba(255,255,255,.72)}
.nx button.door:first-child{border-color:var(--nxa)}
.nx button.ch{min-width:44px;text-align:center;border-color:var(--nxa);animation:nxg 1.6s infinite}
.nx-help{all:unset;pointer-events:auto;align-self:flex-start;cursor:pointer;min-height:40px;box-sizing:border-box;padding:9px 16px;border-radius:999px;background:var(--nxa);color:#1b1407;font:500 13px/1.2 var(--sans,Inter,system-ui,sans-serif);animation:nxg 1.6s infinite;touch-action:manipulation}
.nx-flash{align-self:flex-start;padding:7px 13px;border-radius:999px;background:rgba(255,216,138,.16);border:1px solid rgba(255,216,138,.45);font-size:13px;opacity:0;transform:translateY(6px);transition:opacity .3s,transform .3s}.nx-flash.on{opacity:1;transform:none}.nx-flash b{font:400 15px/1 var(--serif,'Instrument Serif',Georgia,serif);color:var(--nxa)}
@keyframes nxp{50%{opacity:.35}}@keyframes nxg{0%,100%{box-shadow:0 0 0 0 rgba(255,216,138,.55)}50%{box-shadow:0 0 0 8px rgba(255,216,138,0)}}
#nxRing{position:fixed;z-index:5;left:0;top:0;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .3s;border:2px solid var(--nx-accent,#ffd88a);box-shadow:0 0 12px rgba(255,216,138,.7),inset 0 0 8px rgba(255,216,138,.35)}
#nxRing.on{opacity:1;animation:nxr 1.5s ease-in-out infinite}#nxRing.hard{animation:nxr2 .9s ease-in-out infinite}
@keyframes nxr{50%{transform:scale(1.14)}}@keyframes nxr2{0%{transform:scale(1);box-shadow:0 0 12px rgba(255,216,138,.7),0 0 0 0 rgba(255,216,138,.6)}70%{transform:scale(1.22);box-shadow:0 0 18px rgba(255,216,138,.9),0 0 0 16px rgba(255,216,138,0)}100%{transform:scale(1)}}
#nxHand{position:fixed;z-index:8;left:0;top:0;width:46px;height:46px;margin:-4px 0 0 -15px;pointer-events:none;opacity:0;transition:opacity .35s;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}#nxHand.on{opacity:.96}
#nxList{position:fixed;z-index:9;top:calc(max(16px,env(safe-area-inset-top)) + 56px);left:max(16px,env(safe-area-inset-left));width:min(400px,calc(100vw - 24px));max-height:calc(100% - 190px);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:18px 18px 16px;border-radius:18px;background:var(--nx-panel-solid,rgba(10,12,14,.94));border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 14px 40px rgba(0,0,0,.45);color:var(--ink,#f1efe9);font-family:var(--sans,Inter,system-ui,sans-serif);opacity:0;transform:translateY(-8px);pointer-events:none;transition:opacity .3s,transform .3s}
#nxList.open{opacity:1;transform:none;pointer-events:auto}
#nxList .x{all:unset;cursor:pointer;position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:22px}
#nxList .k{font:400 11px/1.2 var(--fell,'IM Fell English SC',serif);letter-spacing:.18em;color:rgba(255,255,255,.65);padding-right:34px}
#nxList h2{font:400 32px/1 var(--serif,'Instrument Serif',Georgia,serif);margin:4px 0 4px;padding-right:30px}
#nxList .cnt{font:400 17px/1.3 var(--serif,'Instrument Serif',Georgia,serif);color:rgba(255,255,255,.8)}#nxList .cnt b{font-weight:400;color:var(--nx-accent,#ffd88a);font-size:22px}
#nxList .nxt{margin:10px 0 4px;padding:9px 12px;border-radius:12px;background:rgba(255,216,138,.1);font-size:13.5px;line-height:1.4}#nxList .nxt b{font-weight:500}
#nxList h3{margin:16px 0 6px;font:400 11px/1.2 var(--fell,'IM Fell English SC',serif);letter-spacing:.18em;color:rgba(255,255,255,.65)}
#nxList ul{list-style:none;margin:0;padding:0}#nxList li{display:flex;gap:9px;align-items:baseline;padding:6px 0;border-top:1px solid rgba(255,255,255,.07);font-size:13.5px;line-height:1.35;color:rgba(255,255,255,.62)}
#nxList li i{flex:none;width:14px;text-align:center;font-style:normal;color:rgba(255,255,255,.35)}#nxList li.ok{color:var(--ink,#f1efe9)}#nxList li.ok i{color:var(--nx-accent,#ffd88a)}#nxList li.nx-next{color:var(--ink,#f1efe9)}#nxList li.nx-next i{color:var(--nx-accent,#ffd88a)}
#nxList li em{margin-left:auto;flex:none;font:400 14px/1 var(--serif,'Instrument Serif',Georgia,serif);font-style:normal;color:rgba(255,255,255,.55)}
#nxList .row{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}#nxList .today{margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.12);font-size:13.5px;line-height:1.4}#nxList .today b{font:400 17px/1.2 var(--serif,'Instrument Serif',Georgia,serif);font-weight:400;display:block}
#nxList .today.ok{border-color:rgba(255,216,138,.5)}#nxList .lock{font-size:12px;color:rgba(255,255,255,.55);align-self:center}
@media (max-width:600px){.nx-h{font-size:17.5px}.nx{width:calc(100vw - 24px);left:12px}#nxList{left:12px;top:calc(max(12px,env(safe-area-inset-top)) + 50px);max-height:calc(100% - 170px)}}
@media (max-height:500px){.nx{width:min(380px,calc(100vw - 200px))}.nx-tell{max-height:42vh}.nx-h{font-size:16.5px}.nx-line{min-height:40px;padding:6px 11px}#nxList{top:max(10px,env(safe-area-inset-top));max-height:calc(100% - 20px);width:min(440px,calc(100vw - 24px))}}
body:not(.started) .nx-tell{display:none!important}
@media (prefers-reduced-motion:reduce){.nx-dot,.nx button.go,.nx-help,#nxRing.on,#nxRing.hard{animation:none}}
@media (hover:hover) and (pointer:fine){.nx button.b:hover,#nxList button.b:hover{background:rgba(255,255,255,.14)}.nx button.go:hover{filter:brightness(1.06)}.nx-line:hover{border-color:rgba(255,255,255,.3)}}`;
  const HAND = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 26V9.5a3.2 3.2 0 0 1 6.4 0V22l.1-3.6a3.1 3.1 0 0 1 6.2.2V23l.1-2.4a3 3 0 0 1 6 .3V25l.1-1.2a2.9 2.9 0 0 1 5.8.4V33c0 7-4.5 12-11.7 12h-2.4c-4.6 0-7.3-2-9.9-5.6L8.6 31.6a3.1 3.1 0 0 1 4.6-4.1L17 31z" fill="#fff8ec" stroke="#2a2118" stroke-width="2" stroke-linejoin="round"/><path d="M23.4 22v6M29.7 23v5M35.8 25v4" stroke="#2a2118" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".55"/></svg>';

  // ── the parts on the page
  let box, lineB, lineH, lineN, tellEl, helpB, flashEl, ring, hand, list;
  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    box = document.createElement('div'); box.className = 'nx ui'; box.id = 'nx'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'What to do next');
    box.innerHTML = '<div class="nx-flash" role="status" aria-live="polite"></div><div class="nx-tell" hidden></div><button class="nx-help nx-glow" hidden>Show me</button><button class="nx-line" aria-live="polite"><i class="nx-dot"></i><span class="nx-h"></span><span class="nx-tag" hidden>Free play</span><span class="nx-n"></span></button>';
    document.body.appendChild(box);
    [flashEl, tellEl, helpB, lineB] = box.children; lineH = lineB.querySelector('.nx-h'); lineN = lineB.querySelector('.nx-n');
    ring = document.createElement('div'); ring.id = 'nxRing'; document.body.appendChild(ring);
    hand = document.createElement('div'); hand.id = 'nxHand'; hand.innerHTML = HAND; document.body.appendChild(hand);
    list = document.createElement('aside'); list.id = 'nxList'; list.setAttribute('role', 'dialog'); list.setAttribute('aria-label', o.title || 'Goals'); list.inert = true; document.body.appendChild(list);
    lineB.addEventListener('click', e => { e.stopPropagation(); feel('tap'); if (S.layer === 'title') return showMe(); toggleList(); });
    helpB.addEventListener('click', e => { e.stopPropagation(); feel('tap'); doNow(); });
    for (const el of [box, list]) for (const ev of ['pointerdown', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (e.key.toLowerCase() === (o.listKey || 'g') && S.layer !== 'title') { toggleList(); e.preventDefault(); e.stopImmediatePropagation(); }
      else if (e.key === 'Escape' && S.open) { toggleList(false); }
      else if (e.key === 'Enter' && S.layer === 'show' && S.ph === 'tell' && !(t && t.tagName === 'BUTTON')) { e.preventDefault(); next(); }
      else if (S.ask && /^[1-4]$/.test(e.key)) { const k = +e.key - 1; if (k < S.ask.o.length) { e.preventDefault(); e.stopImmediatePropagation(); answer(k); } }
    }, true);
    const cL = $(o.anchor || '#cL'); if (window.ResizeObserver) { const ro = new ResizeObserver(place); if (cL) ro.observe(cL); ro.observe(box); } addEventListener('resize', place); LARGE.addEventListener && LARGE.addEventListener('change', place); place();
    if (S.cont && o.titleEl) { const t = $(o.titleEl); if (t) { const b = document.createElement('button'); b.className = 'nx-cont'; b.style.cssText = 'all:unset;display:inline-block;pointer-events:auto;cursor:pointer;margin-top:12px;padding:9px 16px;border-radius:999px;background:var(--nx-accent,#ffd88a);color:#1b1407;font:500 13px var(--sans,Inter,sans-serif)'; b.textContent = 'Continue · ' + countOf(saved.found) + ' of ' + goals().length + ' found'; b.onclick = e => { e.stopPropagation(); feel('tap'); cont(); }; t.appendChild(b); S.contB = b; } }
  }
  const LARGE = matchMedia('(min-width:821px) and (min-height:561px)');
  function place() {   // just above what the visitor plays with, bottom left; on a large screen, where the tools panel stands open above them, beside them
    if (!box) return; const cL = $(o.anchor || '#cL'); let b = 84, l = null, w = null;
    if (cL) { const r = cL.getBoundingClientRect(); if (r.height > 0) b = Math.max(10, innerHeight - r.top + 8);
      const row = cL.querySelector('.row'); if (LARGE.matches && row) { const bs = [...row.children].map(e => e.getBoundingClientRect()).filter(q => q.width > 0); if (bs.length) { const right = Math.max(...bs.map(q => q.right)), bot = Math.max(...bs.map(q => q.bottom)); l = right + 14; b = innerHeight - bot; const cR = $('#cR'), rr = cR ? cR.getBoundingClientRect() : null; w = Math.min(420, (rr && rr.width ? rr.left : innerWidth) - l - 16); } } }
    box.style.bottom = b + 'px'; box.style.left = l == null ? '' : l + 'px'; box.style.width = w == null ? '' : Math.max(260, w) + 'px';
    const lh = box.querySelector('.nx-line').getBoundingClientRect().height; document.documentElement.style.setProperty('--nxH', Math.max(0, l == null ? Math.ceil(box.getBoundingClientRect().height + b - 64) : Math.ceil(box.getBoundingClientRect().height - lh)) + 'px');
  }
  const countOf = f => Object.keys(f || {}).filter(id => goals().some(g => g.id === id)).length;

  // ── the goal line: one verb and one thing, twelve words at most
  function setLine(h, n, opts = {}) {
    if (!box) return; const key = h + '|' + n + '|' + S.layer; if (key === S.lineKey) return; S.lineKey = key; if (words(h) > 12) console.warn('next.js: goal line over 12 words: ' + h);
    if (lineH.textContent !== h) { lineH.textContent = h; box.dataset.h = h; }
    lineN.innerHTML = n || ''; box.classList.toggle('free', S.layer === 'free'); lineB.querySelector('.nx-tag').hidden = S.layer !== 'free';
    lineB.setAttribute('aria-label', h + (opts.label ? '. ' + opts.label : '') + (S.layer === 'title' ? '' : '. Tap for the list.'));
    requestAnimationFrame(place);
  }
  function tell(html, acts = []) {   // the words above the line, and their buttons
    if (!html && !acts.length) { tellEl.hidden = true; tellEl.innerHTML = ''; requestAnimationFrame(place); return; }
    tellEl.hidden = false; tellEl.innerHTML = (html || '') + '<div class="nx-acts"></div>'; const A = tellEl.querySelector('.nx-acts');
    for (const a of acts) { const b = document.createElement('button'); b.className = 'b ' + (a.cls || '') + (/\b(go|ch|door)\b/.test(a.cls || '') ? ' nx-glow' : ''); b.innerHTML = a.html || esc(a.t); if (a.label) b.setAttribute('aria-label', a.label); b.onclick = e => { e.stopPropagation(); feel('tap'); a.f(); }; A.appendChild(b); }
    requestAnimationFrame(place);
  }
  function flash(html, ms = 2600) { if (!flashEl) return; flashEl.innerHTML = html; flashEl.classList.add('on'); clearTimeout(S.flashT); S.flashT = setTimeout(() => flashEl.classList.remove('on'), ms); }

  // ── layer 1: Show me
  function showMe(watch = false) {
    if (OFF) return; closeList(); S.layer = 'show'; S.i = 0; S.ask = null; o.onLayer && o.onLayer('show');
    if (S.contB) S.contB.remove(); go(0); if (watch) setWatch(true);
  }
  function go(i) {
    S.i = i; S.ph = 'do'; S.ask = null; progress(); const st = STEPS[i]; unglow();
    if (st.enter) st.enter(); if (st.el) { const e = $(st.el); if (e) e.classList.add('glow'); }
    S.wt = readT(st.h + ' ' + (st.s || '')); render();
  }
  function stepDone() {   // the step is done: say what it means and wait for Next, or go straight on
    if (S.layer !== 'show' || S.ph !== 'do') return; const st = STEPS[S.i]; unglow(); feel('good'); bell();
    const t = st.tell && st.tell(); if (t) { S.ph = 'tell'; S.wt = readT(t); render(); return; } next();
  }
  function next() {
    if (S.layer !== 'show') return; const st = STEPS[S.i]; if (st.leave) st.leave();
    if (S.i + 1 < STEPS.length) return go(S.i + 1);
    D.shown = 1; save(); setWatch(false); doors(true);
  }
  function render() {
    if (S.layer !== 'show') return; const st = STEPS[S.i], n = `${S.i + 1} of ${STEPS.length}`;
    const w = S.watch ? [{ t: S.paused ? 'Play' : 'Pause', f: () => { S.paused = !S.paused; render(); } }, { t: 'Play it myself', f: () => setWatch(false) }] : [];
    if (S.ph === 'tell') { setLine('Tap Next to go on', n); tell(`<p>${st.tell()}</p>`, [{ t: S.i + 1 < STEPS.length ? 'Next' : 'Choose a path', cls: 'go', f: next }, ...w]); return; }
    if (S.ask) return;   // a guess is on screen
    setLine(st.h, n); const extra = [];
    if (!S.watch && S.i === 0) { if (o.watch !== false) extra.push({ t: 'Or just watch', f: () => setWatch(true) }); if (S.i === 0 && S.cont) extra.unshift({ t: 'Continue · ' + countOf(saved.found) + ' found', cls: 'go', f: cont }); extra.push({ t: 'Skip', label: 'Skip the guided start', f: skip }); }   // on the first step only: after that the box keeps to the one line, so the subject stays clear
    tell(st.s ? `<p>${st.s}</p>` : '', [...extra, ...w]);
  }
  function skip() { D.shown = 1; save(); setWatch(false); unglow(); doors(true); }
  function setWatch(on) {
    S.watch = on; S.paused = false; document.body.classList.toggle('watching', on); o.onWatch && o.onWatch(on);
    if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { S.lock = l; }).catch(() => {}); else if (!on && S.lock) { S.lock.release().catch(() => {}); S.lock = null; }
    if (on && S.layer !== 'show') showMe(); else if (S.layer === 'show') render();
  }

  // ── a guess before the answer (Predict): nothing is marked wrong
  function ask(q, opts, then, line = 'Choose your guess below') {
    S.ask = { q, o: opts, then }; setLine(line, S.layer === 'show' ? `${S.i + 1} of ${STEPS.length}` : count());
    tell(`<h4>Predict</h4><p>${q}</p>`, opts.map((t, k) => ({ html: `${k + 1} · ${esc(t)}`, cls: 'ch', label: t, f: () => answer(k) })));
    progress();
  }
  function answer(k) { const A = S.ask; if (!A) return; S.ask = null; tell(''); feel('tap'); progress(); A.then(k, A.o[k]); if (S.layer === 'show') render(); else line(); }

  // ── after the first run: two or three doors, each a different order through the same goals
  function doors(first) {
    S.layer = 'door'; S.ask = null; unglow(); o.onLayer && o.onLayer('door'); closeList();
    setLine('Choose a path: tap one below', count());
    tell(`<h4>${first ? 'Where next?' : 'Another path'}</h4><p>${esc(o.doorsLine || 'Each path goes through the same finds in a different order.')}</p>`,
      DOORS.map(d => ({ html: `<b>${esc(d.name)}</b><small>${esc(d.line)}</small>`, cls: 'door', label: d.name + ': ' + d.line, f: () => pick(d.id) })));
  }
  function pick(id) { D.door = id; save(); S.layer = S.layer === 'free' ? 'free' : 'goals'; tell(''); o.onLayer && o.onLayer(S.layer); progress(); line(); const d = DOORS.find(x => x.id === id); if (d && d.start) d.start(); }
  const door = () => DOORS.find(d => d.id === D.door) || DOORS[0];
  function order() { const G = goals(), d = door(); if (!d || !d.order) return G; const ids = d.order(G); const seen = new Set(ids); return [...ids.map(id => G.find(g => g.id === id)).filter(Boolean), ...G.filter(g => !seen.has(g.id))]; }
  const isFound = id => !!D.found[id], anyFound = () => countOf(D.found) > 0;
  function nextGoal() { const L = order(); const lv = level(); const here = L.find(g => !isFound(g.id) && (!door() || !door().levelFirst || g.level == null || g.level === lv)); return here || L.find(g => !isFound(g.id)) || null; }
  function count() { const G = goals(), n = countOf(D.found), lv = level(); if (lv != null && G.some(g => g.level != null)) { const L = G.filter(g => g.level === lv); const m = L.filter(g => isFound(g.id)).length; return `<b>${m}</b> of ${L.length}`; } return `<b>${n}</b> of ${G.length}`; }
  function line() {   // the goal line in the Goals and Free play layers: the next goal, named
    if (S.layer !== 'goals' && S.layer !== 'free') return; if (S.ask) return;
    const g = nextGoal(); if (!g) return finish();
    const lv = level(); let h = hOf(g); if (g.level != null && lv != null && g.level !== lv && o.travel) h = o.travel(g.level, g);
    setLine(h, count()); S.goal = g.id;
  }

  // ── finds
  function meet(id, note) {
    const g = goals().find(x => x.id === id); if (!g || isFound(id) || OFF) return false;
    D.found[id] = { t: Date.now(), p: g.pts || 1 }; if (note) D.found[id].n = note; save(); bell(); feel('good'); progress();
    const first = countOf(D.found) === 1;
    flash(`${esc(o.foundWord || "Found")}: ${esc(nameOf(g))}${g.pts > 1 ? ` <b>+${g.pts}</b>` : ''}${first && S.layer !== 'show' ? ' · Free play is open' : ''}`);
    o.onMeet && o.onMeet(g); if (S.open) renderList();
    if ((S.layer === 'goals' || S.layer === 'free') && !nextGoal()) { S.ask = null; tell(''); finish(); } else if (S.layer === 'goals' || S.layer === 'free') line();
    return true;
  }
  function checkToday() {
    if (!o.today || OFF) return; const T = o.today(); if (!T) return; const d = T.date || new Date().toISOString().slice(0, 10);
    if (T.done && !(D.today && D.today.d === d && D.today.done)) { D.today = { d, done: 1 }; save(); bell(); feel('good'); flash(`Today's goal done: ${esc(T.h)}`, 3600); if (S.open) renderList(); }
  }

  // ── the finish: what you did, what is still unfound, and the next door
  function finish() {
    if (S.layer === 'finish') return; S.layer = 'finish'; unglow(); o.onLayer && o.onLayer('finish'); bell(); feel('good');
    setLine('Choose another path in the list', count()); renderList(true); openList();
  }

  // ── the list (and the finish screen): the count, the next goal named, today, the doors, every goal ticked or not
  function renderList(fin = S.layer === 'finish') {
    const G = goals(), n = countOf(D.found), g = nextGoal(), pts = G.filter(x => isFound(x.id)).reduce((a, x) => a + (x.pts || 1), 0), any = G.some(x => (x.pts || 1) > 1);
    const T = o.today && o.today(), td = T && D.today && D.today.d === (T.date || '') && D.today.done;
    const groups = []; for (const x of order()) { const k = x.group || ''; let gr = groups.find(q => q.k === k); if (!gr) groups.push(gr = { k, L: [] }); gr.L.push(x); }
    const li = x => `<li class="${isFound(x.id) ? 'ok' : g && g.id === x.id ? 'nx-next' : ''}"><i>${isFound(x.id) ? '✓' : g && g.id === x.id ? '→' : '○'}</i><span>${esc(nameOf(x))}</span>${(x.pts || 1) > 1 ? `<em>${x.pts}</em>` : ''}</li>`;
    const doneL = G.filter(x => isFound(x.id)), left = G.filter(x => !isFound(x.id));
    let h = `<button class="x" aria-label="Close">×</button><div class="k">${esc(o.kicker || o.title || 'Goals')}</div><h2>${fin ? esc(o.finishTitle || 'Well found') : esc(o.title || 'Goals')}</h2>`;
    h += `<div class="cnt"><b>${n}</b> of ${G.length} ${esc(o.unit || 'found')}${any ? ` · ${pts} points` : ''}</div>`;
    if (fin) {
      h += `<div class="nxt">${doneL.length ? `You found ${esc(doneL.slice(-4).map(nameOf).join(', '))}${doneL.length > 4 ? ` and ${doneL.length - 4} more` : ''}.` : ''} ${left.length ? `Still unfound: ${left.length}.` : 'Everything is found.'}</div>`;
      h += `<h3>Next path</h3><div class="row">${DOORS.filter(d => d.id !== D.door).map(d => `<button class="b go" data-door="${d.id}">${esc(d.name)}</button>`).join('')}</div>`;
    } else if (g) h += `<div class="nxt">Next: <b>${esc(hOf(g))}</b>${g.s ? `<br>${esc(g.s)}` : ''}</div>`;
    if (o.extraList) h += o.extraList();
    if (T) h += `<div class="today${td ? ' ok' : ''}"><span class="k" style="padding:0">Today${T.date ? ', ' + esc(T.dateText || T.date) : ''}</span><b>${td ? '✓ ' : ''}${esc(T.h)}</b>${T.sub ? esc(T.sub) : ''}</div>`;
    if (!fin) { h += `<h3>Path</h3><div class="row">${DOORS.map(d => `<button class="b${d.id === (door() && door().id) ? ' go' : ''}" data-door="${d.id}" aria-pressed="${d.id === (door() && door().id)}">${esc(d.name)}</button>`).join('')}</div>`;
      h += `<div class="row">${anyFound() ? `<button class="b" data-free>${S.layer === 'free' ? 'Back to the goals' : 'Free play'}</button>` : `<span class="lock">Free play opens after your first find.</span>`}<button class="b" data-show>Show me again</button></div>`; }
    if (fin) for (const gr of [{ k: 'Still unfound', L: left }]) if (gr.L.length) h += `<h3>${esc(gr.k)}</h3><ul>${gr.L.map(li).join('')}</ul>`;
    for (const gr of groups) h += `<h3>${esc(gr.k || 'Goals')} <span style="letter-spacing:0">· ${gr.L.filter(x => isFound(x.id)).length} of ${gr.L.length}</span></h3><ul>${gr.L.map(li).join('')}</ul>`;
    list.innerHTML = h;
    list.querySelector('.x').onclick = e => { e.stopPropagation(); toggleList(false); };
    list.querySelectorAll('[data-door]').forEach(b => b.onclick = e => { e.stopPropagation(); feel('tap'); toggleList(false); S.layer = S.layer === 'finish' ? 'goals' : S.layer; pick(b.dataset.door); });
    const fb = list.querySelector('[data-free]'); if (fb) fb.onclick = e => { e.stopPropagation(); feel('tap'); S.layer = S.layer === 'free' ? 'goals' : 'free'; o.onLayer && o.onLayer(S.layer); unglow(); toggleList(false); line(); };
    const sb = list.querySelector('[data-show]'); if (sb) sb.onclick = e => { e.stopPropagation(); toggleList(false); showMe(); };
  }
  function openList() { if (!list) return; o.onList && o.onList(true); renderList(); S.open = true; list.classList.add('open'); list.inert = false; const x = list.querySelector('.x'); if (x) x.focus({ preventScroll: true }); }
  function closeList() { if (!list || !S.open) return; S.open = false; list.classList.remove('open'); list.inert = true; o.onList && o.onList(false); if (S.layer === 'finish') { S.layer = 'goals'; line(); } }
  function toggleList(on = !S.open) { on ? openList() : closeList(); }

  // ── stuck help and the glow: the ring on the thing to touch, the hand that shows the movement, the Show me button
  function progress() { S.last = now(); S.stuck = 0; if (helpB) helpB.hidden = true; if (hand) hand.classList.remove('on'); if (ring) ring.classList.remove('hard'); }
  function unglow() { document.querySelectorAll('.glow').forEach(e => { if (!e.closest('.nx')) e.classList.remove('glow'); }); if (ring) ring.classList.remove('on', 'hard'); if (hand) hand.classList.remove('on'); if (helpB) helpB.hidden = true; }
  function cur() {   // what the visitor should touch now: { at(), move, doIt } from the step or the goal
    if (S.layer === 'show' && S.ph === 'do' && !S.ask) return STEPS[S.i];
    if (S.layer === 'goals') { const g = goals().find(x => x.id === S.goal); if (!g) return null; const lv = level(); if (g.level != null && lv != null && g.level !== lv && o.travelHint) return o.travelHint(g.level, g); return g.hint ? g.hint() : null; }
    return null;
  }
  const atOf = c => { if (!c) return null; let p = c.at ? c.at() : null; if (!p && c.el) { const e = $(c.el); if (e) { const r = e.getBoundingClientRect(); if (r.width) p = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.max(r.width, r.height) / 2 + 4, el: 1 }; } } return p; };
  function tick() {
    if (OFF || !box) return; const t = now(), c = cur(), busy = o.busy && o.busy();
    // the glow: a ring on the canvas target (DOM targets carry the piece's own .glow)
    const p = c && !busy ? atOf(c) : null, onScr = p && p.x > -4 && p.y > -4 && p.x < innerWidth + 4 && p.y < innerHeight + 4;
    if (p && onScr && !p.el) { const r = Math.max(18, p.r || 22); ring.style.width = ring.style.height = 2 * r + 'px'; ring.style.margin = `${-r}px 0 0 ${-r}px`; ring.style.transform = ''; ring.style.left = p.x + 'px'; ring.style.top = p.y + 'px'; ring.classList.add('on'); }
    else ring.classList.remove('on');
    S.glowAt = p && onScr ? { x: Math.round(p.x), y: Math.round(p.y), el: !!p.el } : null;
    // stuck: never in free play, never while the piece is busy (a card open, the tide moving by itself)
    if (busy || S.layer === 'free' || S.watch || !c) { if (S.stuck) progress(); else S.last = Math.max(S.last, t - 2000); }
    const idle = (t - S.last) / 1000;
    if (c && !busy && !S.watch && S.layer !== 'free') {
      if (idle > 8 && S.stuck < 1) { S.stuck = 1; ring.classList.add('hard'); o.onStuck && o.onStuck(1); }
      if (idle > 20 && S.stuck < 2 && c.doIt) { S.stuck = 2; helpB.hidden = false; helpB.textContent = 'Show me'; place(); o.onStuck && o.onStuck(2); }
    }
    if (S.stuck >= 1 && p && onScr) { handAt(p, c.move, t); hand.classList.add('on'); if (p.el) { const e = $(c.el); if (e) e.classList.add('glow'); } } else hand.classList.remove('on');
    // Show me: is the step done? (polled, so a piece needs only a test)
    if (S.layer === 'show' && S.ph === 'do' && !S.ask) { const st = STEPS[S.i]; if (st.done && st.done()) stepDone(); }
    if (S.layer === 'goals' || S.layer === 'free') { for (const g of goals()) if (!isFound(g.id) && g.done && g.done()) meet(g.id); }
    if ((S.layer === 'goals' || S.layer === 'free') && !S.ask) line();
    checkToday();
    // Just watch: the page does each step itself after its reading time
    if (S.watch && S.layer === 'show' && !S.paused) { S.wt -= .25; if (S.wt <= 0) { S.wt = 4; if (S.ask) { const A = S.ask; S.ask = null; tell(''); A.then(-1, null); render(); } else if (S.ph === 'tell') next(); else if (STEPS[S.i].doIt) STEPS[S.i].doIt(true); } }
  }
  function handAt(p, move, t) {   // the hand shows the movement: a tap, a drag, or a turn of a dial
    const k = (t / 1000) % 1.8 / 1.8; let x = p.x, y = p.y, s = 1;
    if (!move || move === 'tap') { s = k < .35 ? 1 : k < .5 ? .86 : 1; y += k < .35 ? (1 - k / .35) * 14 : 0; }
    else if (move === 'turn') { const a = -Math.PI / 2 + k * Math.PI * 1.2, r = (p.r || 24) * .9; x += Math.cos(a) * r; y += Math.sin(a) * r; s = .92; }
    else { const e = Math.min(1, k / .75), ee = e * e * (3 - 2 * e); x += (move.dx || 0) * ee; y += (move.dy || 0) * ee; s = k > .8 ? 1 : .9; }
    hand.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  }
  function doNow() { const c = cur(); if (c && c.doIt) { c.doIt(false); progress(); } }

  // ── continue: the saved finds, the chosen door, straight to the goals
  function cont() { if (!saved) return; Object.assign(D, saved, { x: saved.x || {} }); S.cont = false; if (S.contB) S.contB.remove(); setWatch(false); unglow(); closeList(); o.onContinue && o.onContinue(D.x);
    if (D.door) { S.layer = 'goals'; tell(''); o.onLayer && o.onLayer('goals'); line(); progress(); } else doors(true); }

  // ── start
  if (!OFF) { build(); setLine(o.firstLine || (STEPS[0] && STEPS[0].h) || 'Tap to begin', ''); setInterval(tick, 250);
    let raf = 0; const loop = () => { raf = requestAnimationFrame(loop); if (hand && hand.classList.contains('on')) { const c = cur(), p = atOf(c); if (p) handAt(p, c.move, now()); } }; loop(); void raf; }
  const api = {
    get layer() { return S.layer; }, get step() { return S.i; }, get phase() { return S.ph; }, get asking() { return !!S.ask; }, get watching() { return S.watch; },
    get data() { return D.x; }, get found() { return D.found; }, get door() { return D.door; }, get free() { return S.layer === 'free'; },
    showMe, next, skip, doors, pick, meet, ask, flash, progress, save, setWatch, openList, closeList, toggleList, isFound, count: () => countOf(D.found), total: () => goals().length,
    stepDone, line, say(html, acts) { if (!S.ask) tell(html, acts || []); }, refresh() { if (S.layer === 'show') render(); else line(); if (S.open) renderList(); }, nextGoal,
    today: () => (o.today ? o.today() : null), doNow, ids: () => goals().map(g => g.id), levelIds: () => { const lv = level(); return goals().filter(g => lv == null || g.level == null || g.level === lv).map(g => g.id); },
    state() { const g = S.layer === 'goals' || S.layer === 'free' ? nextGoal() : null; const r = box && box.getBoundingClientRect();
      return { layer: S.layer, i: S.i, n: STEPS.length, ph: S.ph, asking: !!S.ask, line: lineH ? lineH.textContent : '', lineBox: r ? { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) } : null, glow: S.glowAt || null, stuck: S.stuck, goal: g && g.id, door: D.door, found: countOf(D.found), total: goals().length, finish: S.layer === 'finish', list: S.open }; },
  };
  window.__next = api; window.dailiesToday = api.today;
  return api;
}
