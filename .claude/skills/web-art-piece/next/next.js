/* Dailies play kit, next.js (plan 021, Work 1). Master copy: .claude/skills/web-art-piece/next/next.js (mirrored in ~/.claude/skills).
   Each piece inlines this file at build time (see README.md). Nothing here is piece-specific: the piece hands in its steps, goals,
   doors and today, and calls meet(id) when something is found.
   The house layout (Matt, 12 December 2026: popups never cover the art; information only on demand):
   - The goal line is the only thing always on screen: one line, bottom left above the play controls, verb first, with "n of N"
     beside it, a small (i) when there is more to read, and Next when there is something to go on to. Nothing across the top.
   - Explanations open only on demand (the (i), or a tap on a creature), as a compact bottom sheet: at most 34% of the screen
     high, title, two lines and the numbers, with More to open the rest. A tap outside closes it. The piece names its subject
     (subject()), and the kit pans the stage so the subject sits in the clear part of the screen above the sheet.
   - Predict choices are compact chips just above the line; the answer is one short sentence, its numbers behind the (i).
   - The doors, the list and the finish are full panels, the moments between plays, and each closes with ×.
   - Stuck help is a pulse on the target and a small hand, then a small Show me chip; never a box.
   Layers: Show me (six steps or fewer), Goals (the next one always named), Free play (opens after the first find). Nothing
   moves the visitor on by a timer (Just watch aside, which the visitor chose). Progress is kept on the device only, under one
   localStorage key; every load starts at the beginning, with Continue offered. window.__next is the hook for the walk-through
   check (scripts/walkplay.sh), which fails any panel but the moments that covers more than 34% of the screen or the subject. */
function DailiesNext(o) {
  'use strict';
  const $ = s => document.querySelector(s), now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length, readT = s => clamp(words(s) / 3.1 + 1.5, 3.4, 15);
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const plain = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
  const first = h => { const t = plain(h); const m = t.match(/^.{12,}?[.!?](\s|$)/); const s = m ? m[0].trim() : t; return s.length > 120 ? s.slice(0, 117).replace(/\s+\S*$/, '') + '…' : s; };
  const OFF = !!o.off, STEPS = o.steps || [], DOORS = o.doors || [], feel = o.feel || (() => {}), bell = o.bell || (() => {});
  if (STEPS.length > 6) console.warn('next.js: Show me has ' + STEPS.length + ' steps; keep it to six or fewer');
  const goals = () => (typeof o.goals === 'function' ? o.goals() : o.goals) || [];
  const level = () => (o.level ? o.level() : null);
  const hOf = g => (typeof g.h === 'function' ? g.h() : g.h), nameOf = g => g.name || hOf(g);
  const SHEET = .34, BIG = .62;   // the sheet: at most 34% of the screen high; More opens it to 62%
  // ── saving: one key per piece, on this device only
  const load = () => { if (OFF) return null; try { const d = JSON.parse(localStorage.getItem(o.store) || 'null'); return d && d.v === 1 ? d : null; } catch (e) { return null; } };
  const saved = load();
  const D = { v: 1, found: {}, door: null, shown: 0, today: null, x: {} };   // x: the piece's own extras (cards filed, guesses), saved with the rest
  const save = () => { if (OFF) return; try { localStorage.setItem(o.store, JSON.stringify(D)); } catch (e) {} };
  const S = { layer: 'title', i: 0, ph: 'do', last: now(), stuck: 0, handSeen: {}, handT0: 0, handKey: '', watch: false, paused: false, wt: 0, ask: null, flashT: 0, open: false, prm: null, pk: 0, sActs: null, chipKey: null, done: false, offer: null, rInfo: '', info: '', said: '',
    off: { x: 0, y: 0 }, offT: { x: 0, y: 0 }, ft: 0, cont: !!(saved && (Object.keys(saved.found || {}).length || saved.shown)) };

  // ── the look: injected once; colours follow the piece through CSS variables
  const css = `
.nx,#nxList,#nxRing,#nxHand,.nx-sheet{--nxa:var(--nx-accent,#ffd88a);--nxp:var(--nx-panel,rgba(10,12,14,.84))}
.nx{position:fixed;z-index:6;left:max(16px,env(safe-area-inset-left));bottom:84px;width:min(420px,calc(100vw - 32px));display:flex;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:none;font-family:var(--sans,Inter,system-ui,sans-serif);color:var(--ink,#f1efe9);transition:opacity .4s}
.nx>*{pointer-events:auto;max-width:100%}.nx [hidden],.nx-sheet [hidden]{display:none!important}body.clean .nx,body.clean #nxList,body.clean #nxRing,body.clean #nxHand,body.clean #nxSheet{display:none!important}
.nx-line{box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;min-height:46px;padding:3px 5px 3px 4px;border-radius:16px;background:var(--nxp);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 8px 26px rgba(0,0,0,.3)}
.nx-lb{all:unset;flex:1;min-width:0;box-sizing:border-box;display:flex;align-items:center;gap:10px;min-height:40px;padding:3px 4px 3px 8px;border-radius:12px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.nx-lb:focus-visible,.nx button:focus-visible,#nxList button:focus-visible,.nx-sheet button:focus-visible{outline:2px solid var(--nxa);outline-offset:2px}
.nx-dot{flex:none;width:9px;height:9px;border-radius:50%;background:var(--nxa);box-shadow:0 0 10px var(--nxa);animation:nxp 1.6s ease-in-out infinite}.nx.free .nx-dot{animation:none;opacity:.6;box-shadow:none}
.nx-h{flex:1;min-width:0;font:400 19px/1.15 var(--serif,'Instrument Serif',Georgia,serif);letter-spacing:.005em;text-wrap:balance}
.nx-n{flex:none;font:400 15px/1 var(--serif,'Instrument Serif',Georgia,serif);color:rgba(255,255,255,.7);font-variant-numeric:tabular-nums;white-space:nowrap;padding-right:4px}.nx-n b{font-weight:400;color:var(--nxa)}
.nx-tag{flex:none;font:400 10.5px/1 var(--fell,'IM Fell English SC',serif);letter-spacing:.14em;color:rgba(255,255,255,.6)}
.nx-i{all:unset;flex:none;box-sizing:border-box;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;cursor:pointer;font:italic 400 17px/1 var(--serif,'Instrument Serif',Georgia,serif);color:var(--nxa);border:1px solid rgba(255,216,138,.4);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.nx-i.on{background:var(--nxa);color:#1b1407}.nx-i.new{animation:nxg 1.6s 3}
.nx button.nx-go{all:unset;flex:none;box-sizing:border-box;cursor:pointer;min-height:36px;padding:8px 15px;border-radius:999px;background:var(--nxa);color:#1b1407;font:500 13px/1.2 var(--sans,Inter,system-ui,sans-serif);animation:nxg 1.6s infinite;touch-action:manipulation}
.nx-chips{display:flex;flex-wrap:wrap;gap:6px}
.nx-say,.nx-stat,.nx-offer{box-sizing:border-box;padding:6px 12px;border-radius:14px;background:var(--nxp);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-size:13px;line-height:1.35}
.nx-say{border-color:rgba(255,216,138,.4);cursor:pointer;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.nx-stat{font-size:12px;color:rgba(255,255,255,.82)}.nx-stat b{font:400 15px/1.1 var(--serif,'Instrument Serif',Georgia,serif);font-weight:400;color:var(--ink,#f1efe9)}
.nx-offer{display:flex;align-items:center;gap:8px;padding:3px 3px 3px 12px;border-radius:999px;font-size:12.5px}.nx-offer span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nx button.b,#nxList button.b{all:unset;box-sizing:border-box;cursor:pointer;min-height:36px;padding:8px 14px;border-radius:999px;font:500 13px/1.2 var(--sans,Inter,system-ui,sans-serif);background:var(--nxp);border:1px solid rgba(255,255,255,.2);color:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.nx .nx-offer button.b{min-height:32px;padding:6px 12px;background:var(--nxa);border-color:var(--nxa);color:#1b1407}
.nx button.go,#nxList button.go{background:var(--nxa);border-color:var(--nxa);color:#1b1407;animation:nxg 1.6s infinite}
#nxList button.door{display:grid;gap:2px;width:100%;border-radius:14px;padding:10px 14px;text-align:left;margin-top:7px;background:rgba(255,255,255,.06)}#nxList button.door b{font:400 18px/1.1 var(--serif,'Instrument Serif',Georgia,serif);font-weight:400}#nxList button.door small{font-size:12px;color:rgba(255,255,255,.72)}
#nxList button.door:first-of-type{border-color:var(--nxa)}
.nx button.ch{border-color:var(--nxa);animation:nxg 1.6s infinite}
.nx button.help{background:var(--nxa);border-color:var(--nxa);color:#1b1407;animation:nxg 1.6s infinite}
.nx-flash{padding:6px 12px;border-radius:999px;background:var(--nxp);border:1px solid rgba(255,216,138,.45);font-size:13px;line-height:1.3;opacity:0;transform:translateY(6px);transition:opacity .3s,transform .3s;pointer-events:none!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.nx-flash.on{opacity:1;transform:none}.nx-flash:not(.on){position:absolute;bottom:100%}.nx-flash b{font:400 15px/1 var(--serif,'Instrument Serif',Georgia,serif);color:var(--nxa)}
@keyframes nxp{50%{opacity:.35}}@keyframes nxg{0%,100%{box-shadow:0 0 0 0 rgba(255,216,138,.55)}50%{box-shadow:0 0 0 8px rgba(255,216,138,0)}}
#nxRing{position:fixed;z-index:5;left:0;top:0;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .3s;border:2px solid var(--nx-accent,#ffd88a);box-shadow:0 0 12px rgba(255,216,138,.7),inset 0 0 8px rgba(255,216,138,.35)}
#nxRing.on{opacity:1;animation:nxr 1.5s ease-in-out infinite}#nxRing.hard{animation:nxr2 .9s ease-in-out infinite}
@keyframes nxr{50%{transform:scale(1.14)}}@keyframes nxr2{0%{transform:scale(1);box-shadow:0 0 12px rgba(255,216,138,.7),0 0 0 0 rgba(255,216,138,.6)}70%{transform:scale(1.22);box-shadow:0 0 18px rgba(255,216,138,.9),0 0 0 16px rgba(255,216,138,0)}100%{transform:scale(1)}}
#nxHand{position:fixed;z-index:8;left:0;top:0;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .45s;background:radial-gradient(circle,rgba(255,248,232,.95) 0 28%,rgba(255,216,138,.55) 52%,rgba(255,216,138,0) 72%);box-shadow:0 0 16px rgba(255,216,138,.45)}#nxHand.on{opacity:.9}
.nx-sheet{position:fixed!important;z-index:7!important;left:var(--nxSL,12px)!important;right:auto!important;top:auto!important;bottom:var(--nxSB,140px)!important;width:var(--nxSW,calc(100vw - 24px))!important;max-width:none!important;max-height:var(--nxSMax,34vh)!important;box-sizing:border-box!important;overflow-y:auto!important;overscroll-behavior:contain;touch-action:pan-y;transition:opacity .3s,transform .3s,max-height .35s}
.nx-sheet.nx-big{max-height:var(--nxSBig,62vh)!important}
.nx-sheet .nx-x{display:none!important}.nx-sheet .nx-2{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.nx-sheet h2{margin-top:2px!important}
.nx-sheet button.nx-more{all:unset;box-sizing:border-box;display:table;position:sticky;bottom:0;margin:8px 0 0 auto;padding:6px 14px;border-radius:999px;background:var(--nx-panel-solid,rgb(16,18,20));border:1px solid rgba(255,255,255,.22);box-shadow:0 -6px 14px rgba(0,0,0,.35);font:500 12.5px/1.2 var(--sans,Inter,system-ui,sans-serif);color:var(--ink,#f1efe9);touch-action:manipulation}
#nxSheet{padding:14px 16px 14px;border-radius:18px;background:var(--nx-panel-solid,rgba(10,12,14,.94));border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 14px 40px rgba(0,0,0,.45);color:var(--ink,#f1efe9);font-family:var(--sans,Inter,system-ui,sans-serif);opacity:0;transform:translateY(10px);pointer-events:none}
#nxSheet.open{opacity:1;transform:none;pointer-events:auto}
#nxSheet .x{all:unset;cursor:pointer;position:absolute;top:8px;right:8px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:21px}
#nxSheet p{margin:0;font-size:13.5px;line-height:1.45;color:rgba(255,255,255,.88);padding-right:6px}#nxSheet p+p{margin-top:6px}#nxSheet h4{margin:0 34px 6px 0;font:400 11px/1.2 var(--fell,'IM Fell English SC',serif);letter-spacing:.18em;color:rgba(255,255,255,.65)}#nxSheet h3{margin:0 34px 6px 0;font:400 22px/1.1 var(--serif,'Instrument Serif',Georgia,serif);font-weight:400}
#nxList{position:fixed;z-index:9;top:calc(max(16px,env(safe-area-inset-top)) + 56px);left:max(16px,env(safe-area-inset-left));width:min(400px,calc(100vw - 24px));max-height:calc(100% - 190px);box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:18px 18px 16px;border-radius:18px;background:var(--nx-panel-solid,rgba(10,12,14,.94));border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 14px 40px rgba(0,0,0,.45);color:var(--ink,#f1efe9);font-family:var(--sans,Inter,system-ui,sans-serif);opacity:0;transform:translateY(-8px);pointer-events:none;transition:opacity .3s,transform .3s}
#nxList.open{opacity:1;transform:none;pointer-events:auto}
#nxList .x{all:unset;cursor:pointer;position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:22px}
#nxList .k{font:400 11px/1.2 var(--fell,'IM Fell English SC',serif);letter-spacing:.18em;color:rgba(255,255,255,.65);padding-right:34px}
#nxList h2{font:400 32px/1 var(--serif,'Instrument Serif',Georgia,serif);margin:4px 0 4px;padding-right:30px}
#nxList .cnt{font:400 17px/1.3 var(--serif,'Instrument Serif',Georgia,serif);color:rgba(255,255,255,.8)}#nxList .cnt b{font-weight:400;color:var(--nx-accent,#ffd88a);font-size:22px}
#nxList .nxt{margin:10px 0 4px;padding:9px 12px;border-radius:12px;background:rgba(255,216,138,.1);font-size:13.5px;line-height:1.4}#nxList .nxt b{font-weight:500}
#nxList p.lead{margin:8px 0 2px;font-size:13.5px;line-height:1.45;color:rgba(255,255,255,.85)}
#nxList h3{margin:16px 0 6px;font:400 11px/1.2 var(--fell,'IM Fell English SC',serif);letter-spacing:.18em;color:rgba(255,255,255,.65)}
#nxList ul{list-style:none;margin:0;padding:0}#nxList li{display:flex;gap:9px;align-items:baseline;padding:6px 0;border-top:1px solid rgba(255,255,255,.07);font-size:13.5px;line-height:1.35;color:rgba(255,255,255,.62)}
#nxList li i{flex:none;width:14px;text-align:center;font-style:normal;color:rgba(255,255,255,.35)}#nxList li.ok{color:var(--ink,#f1efe9)}#nxList li.ok i{color:var(--nx-accent,#ffd88a)}#nxList li.nx-next{color:var(--ink,#f1efe9)}#nxList li.nx-next i{color:var(--nx-accent,#ffd88a)}
#nxList li em{margin-left:auto;flex:none;font:400 14px/1 var(--serif,'Instrument Serif',Georgia,serif);font-style:normal;color:rgba(255,255,255,.55)}
#nxList .row{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}#nxList .today{margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.12);font-size:13.5px;line-height:1.4}#nxList .today b{font:400 17px/1.2 var(--serif,'Instrument Serif',Georgia,serif);font-weight:400;display:block}
#nxList .today.ok{border-color:rgba(255,216,138,.5)}#nxList .lock{font-size:12px;color:rgba(255,255,255,.55);align-self:center}
@media (max-width:600px){.nx-h{font-size:17.5px}.nx{width:calc(100vw - 24px);left:12px}#nxList{left:12px;top:calc(max(12px,env(safe-area-inset-top)) + 50px);max-height:calc(100% - 170px)}}
@media (max-height:700px){.nx-sheet h2{font-size:24px!important}.nx-sheet .nums b{font-size:20px!important}}
@media (max-height:500px){.nx{width:min(380px,calc(100vw - 200px))}.nx-h{font-size:16.5px}.nx-line{min-height:40px}#nxList{top:max(10px,env(safe-area-inset-top));max-height:calc(100% - 20px);width:min(440px,calc(100vw - 24px))}}
body:not(.started) .nx-chips,body:not(.started) .nx-say{display:none!important}
@media (prefers-reduced-motion:reduce){.nx-dot,.nx button.go,.nx button.nx-go,.nx button.ch,.nx button.help,#nxRing.on,#nxRing.hard{animation:none}}
@media (hover:hover) and (pointer:fine){.nx button.b:hover,#nxList button.b:hover{filter:brightness(1.15)}.nx-lb:hover{background:rgba(255,255,255,.05)}}`;
  const HAND = '';   // a soft gold fingertip (CSS), shown once per step: Matt found the drawn hand ugly when it kept coming back

  // ── the parts on the page
  let box, lineEl, lineB, lineH, lineN, infoB, goB, chipsEl, sayEl, statEl, flashEl, ring, hand, list, sheetEl;
  const SH = [];   // the sheets: the kit's own (i) sheet, and each piece card handed in with sheet()
  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    box = document.createElement('div'); box.className = 'nx ui'; box.id = 'nx'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'What to do next'); box.dataset.panel = 'line';
    box.innerHTML = '<div class="nx-flash" role="status" aria-live="polite"></div><div class="nx-say" hidden title="Tap to hide"></div><div class="nx-chips" hidden></div><div class="nx-stat" aria-live="polite" hidden></div>'
      + '<div class="nx-line"><button class="nx-lb" aria-live="polite"><i class="nx-dot"></i><span class="nx-h"></span><span class="nx-tag" hidden>Free play</span></button><button class="nx-i" hidden aria-label="Read more about this" aria-expanded="false">i</button><span class="nx-n"></span><button class="nx-go nx-glow" hidden>Next</button></div>';
    document.body.appendChild(box);
    [flashEl, sayEl, chipsEl, statEl, lineEl] = box.children; lineB = lineEl.querySelector('.nx-lb'); lineH = lineEl.querySelector('.nx-h'); lineN = lineEl.querySelector('.nx-n'); infoB = lineEl.querySelector('.nx-i'); goB = lineEl.querySelector('.nx-go');
    ring = document.createElement('div'); ring.id = 'nxRing'; document.body.appendChild(ring);
    hand = document.createElement('div'); hand.id = 'nxHand'; hand.innerHTML = HAND; document.body.appendChild(hand);
    list = document.createElement('aside'); list.id = 'nxList'; list.setAttribute('role', 'dialog'); list.setAttribute('aria-label', o.title || 'Goals'); list.inert = true; list.dataset.panel = 'moment'; document.body.appendChild(list);
    sheetEl = document.createElement('aside'); sheetEl.id = 'nxSheet'; sheetEl.setAttribute('role', 'dialog'); sheetEl.setAttribute('aria-label', 'More about this'); sheetEl.inert = true; document.body.appendChild(sheetEl);
    sheet(sheetEl, { isOpen: () => sheetEl.classList.contains('open'), close: () => infoOpen(false), keep: '*', kit: true });
    lineB.addEventListener('click', e => { e.stopPropagation(); feel('tap'); if (S.layer === 'title') return showMe(); toggleList(); });
    infoB.addEventListener('click', e => { e.stopPropagation(); feel('tap'); infoOpen(!sheetEl.classList.contains('open')); });
    goB.addEventListener('click', e => { e.stopPropagation(); feel('tap'); const f = S.goF; if (f) f(); });
    sayEl.addEventListener('click', e => { e.stopPropagation(); if (S.info) infoOpen(true); else sayLine(''); });
    for (const el of [box, list, sheetEl]) for (const ev of ['pointerdown', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (e.key.toLowerCase() === (o.listKey || 'g') && S.layer !== 'title') { toggleList(); e.preventDefault(); e.stopImmediatePropagation(); }
      else if (e.key === 'Escape' && (S.open || anySheet())) { if (anySheet()) closeSheets(); else toggleList(false); }
      else if (e.key === 'Enter' && S.goF && !(t && t.tagName === 'BUTTON')) { e.preventDefault(); S.goF(); }
      else if (S.ask && /^[1-4]$/.test(e.key)) { const k = +e.key - 1; if (k < S.ask.o.length) { e.preventDefault(); e.stopImmediatePropagation(); answer(k); } }
    }, true);
    // a tap outside an open sheet closes it (a drag does not: it may be turning or moving the subject)
    let down = null;
    addEventListener('pointerdown', e => { down = null; if (!anySheet()) return; const t = e.target; if (t && t.closest && t.closest('.nx-sheet,#nx,#nxList,.cor,[data-keep-sheet]')) return; down = { x: e.clientX, y: e.clientY, t: now() }; }, true);
    addEventListener('pointerup', e => { const d = down; down = null; if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12 && now() - d.t < 600) closeSheets(); }, true);
    const cL = $(o.anchor || '#cL'); if (window.ResizeObserver) { const ro = new ResizeObserver(place); if (cL) ro.observe(cL); ro.observe(box); } addEventListener('resize', place); LARGE.addEventListener && LARGE.addEventListener('change', place); place();
    if (S.cont && o.titleEl) { const t = $(o.titleEl); if (t) { const b = document.createElement('button'); b.className = 'nx-cont'; b.style.cssText = 'all:unset;display:inline-block;pointer-events:auto;cursor:pointer;margin-top:12px;padding:9px 16px;border-radius:999px;background:var(--nx-accent,#ffd88a);color:#1b1407;font:500 13px var(--sans,Inter,sans-serif)'; b.textContent = 'Continue · ' + countOf(saved.found) + ' of ' + goals().length + ' found'; b.onclick = e => { e.stopPropagation(); feel('tap'); cont(); }; t.appendChild(b); S.contB = b; } }
  }
  const LARGE = matchMedia('(min-width:821px) and (min-height:561px)');
  const vis = el => { if (!el || !el.getClientRects().length) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && el.getBoundingClientRect().height > 0; };   // (offsetParent is null for every fixed element)
  function place() {   // the line: just above what the visitor plays with, bottom left; on a large screen, beside them (and beside an open tools panel). The sheets: just above the line.
    if (!box) return; const cL = $(o.anchor || '#cL'); let b = 84, l = null, w = null;
    if (cL) { const r = cL.getBoundingClientRect(); if (r.height > 0) b = Math.max(10, innerHeight - r.top + 8);
      const row = cL.querySelector('.row'); if (LARGE.matches && row) { const bs = [...row.children].map(e => e.getBoundingClientRect()).filter(q => q.width > 0); if (bs.length) { const pan = [...cL.children].filter(c => c !== row && vis(c) && +getComputedStyle(c).opacity > .1).map(c => c.getBoundingClientRect().right), right = Math.max(...bs.map(q => q.right), ...pan), bot = Math.max(...bs.map(q => q.bottom)); l = right + 14; b = innerHeight - bot; const cR = $('#cR'), rr = cR ? cR.getBoundingClientRect() : null; w = Math.min(440, (rr && rr.width ? rr.left : innerWidth) - l - 16); } } }
    box.style.bottom = b + 'px'; box.style.left = l == null ? '' : l + 'px'; box.style.width = w == null ? '' : Math.max(280, w) + 'px';
    const br = box.getBoundingClientRect(), lh = lineEl.getBoundingClientRect().height, R = document.documentElement.style;
    R.setProperty('--nxB', b + 'px'); R.setProperty('--nxL', (l == null ? (innerWidth <= 600 ? 12 : 16) : l) + 'px'); R.setProperty('--nxW', (w == null ? Math.min(420, innerWidth - 24) : Math.max(280, w)) + 'px');   // where the line sits, for a piece that docks its own words there when the kit is away
    R.setProperty('--nxH', Math.max(0, l == null ? Math.ceil(br.height + b - 64) : Math.ceil(br.height - lh)) + 'px');
    let top = vis(box) && br.height ? br.top : innerHeight - b; if (o.above) document.querySelectorAll(o.above).forEach(e => { if (vis(e)) top = Math.min(top, e.getBoundingClientRect().top); });
    R.setProperty('--nxSB', Math.round(innerHeight - top + 8) + 'px');
    if (l != null) { R.setProperty('--nxSL', l + 'px'); R.setProperty('--nxSW', Math.max(320, w) + 'px'); }
    else { const sw = Math.min(560, innerWidth - 24); R.setProperty('--nxSL', (innerWidth > 600 ? Math.max(12, br.left || 12) : Math.round((innerWidth - sw) / 2)) + 'px'); R.setProperty('--nxSW', (innerWidth > 600 ? Math.min(sw, 440) : sw) + 'px'); }
    R.setProperty('--nxSMax', Math.max(120, Math.floor(Math.min(innerHeight * SHEET, top - 70))) + 'px'); R.setProperty('--nxSBig', Math.max(160, Math.floor(Math.min(innerHeight * BIG, top - 60))) + 'px');
  }
  const countOf = f => Object.keys(f || {}).filter(id => goals().some(g => g.id === id)).length;

  // ── the goal line: one verb and one thing, twelve words at most; (i) and Next beside it
  function setLine(h, n, opts = {}) {
    if (!box) return; const key = h + '|' + n + '|' + S.layer; if (key === S.lineKey) return; S.lineKey = key; if (words(h) > 12) console.warn('next.js: goal line over 12 words: ' + h);
    if (lineH.textContent !== h) { lineH.textContent = h; box.dataset.h = h; }
    lineN.innerHTML = n || ''; box.classList.toggle('free', S.layer === 'free'); lineEl.querySelector('.nx-tag').hidden = S.layer !== 'free';
    lineB.setAttribute('aria-label', h + (opts.label ? '. ' + opts.label : '') + (S.layer === 'title' ? '' : '. Tap for the list.'));
    requestAnimationFrame(place);
  }
  function setGo(t, f) { S.goF = f || null; goB.hidden = !f; if (f) goB.textContent = t || 'Next'; requestAnimationFrame(place); }
  function setInfo(html) {   // what the (i) opens; a new text makes it pulse three times
    html = html || ''; if (html === S.info) return; S.info = html; infoB.hidden = !html;
    if (html) { infoB.classList.remove('new'); void infoB.offsetWidth; infoB.classList.add('new'); }
    if (sheetEl.classList.contains('open')) { if (html) fillInfo(); else infoOpen(false); }
  }
  function chips(acts) {   // compact choices just above the line
    chipsEl.innerHTML = ''; const L = acts || [];
    if (S.offer && !L.length) { const c = document.createElement('div'); c.className = 'nx-offer'; c.innerHTML = `<span>${S.offer.html}</span>`; const b = document.createElement('button'); b.className = 'b'; b.textContent = S.offer.btn; b.onclick = e => { e.stopPropagation(); feel('tap'); const f = S.offer.f; offer(null); f && f(); }; c.appendChild(b); chipsEl.appendChild(c); }
    for (const a of L) { const b = document.createElement('button'); b.className = 'b ' + (a.cls || '') + (/\b(go|ch|help)\b/.test(a.cls || '') ? ' nx-glow' : ''); b.innerHTML = a.html || esc(a.t); if (a.label) b.setAttribute('aria-label', a.label); b.onclick = e => { e.stopPropagation(); feel('tap'); a.f(); }; chipsEl.appendChild(b); }
    chipsEl.hidden = !chipsEl.children.length; S.chipsAt = L; requestAnimationFrame(place);
  }
  function sayLine(t) { t = t || ''; S.said = t; sayEl.hidden = !t; sayEl.textContent = t; requestAnimationFrame(place); }
  function flash(html, ms = 2600) { if (!flashEl) return; flashEl.innerHTML = html; flashEl.classList.add('on'); clearTimeout(S.flashT); S.flashT = setTimeout(() => flashEl.classList.remove('on'), ms); }
  function status(html) { if (!statEl) return; html = html || ''; if (statEl.innerHTML !== html) statEl.innerHTML = html; statEl.hidden = !html; requestAnimationFrame(place); }
  function offer(html, btn, f) { S.offer = html ? { html, btn, f } : null; if (!S.ask && !S.prm && !(S.chipsAt && S.chipsAt.length)) chips([]); }

  // ── the sheet: information on demand, never over the subject
  const anySheet = () => SH.some(A => A.was);
  function sheet(el, opt = {}) {   // hand in a piece's card: the kit places it, folds it to title, two lines and numbers, adds More, closes it on a tap outside
    const A = Object.assign({ el, isOpen: () => el.classList.contains('open') || el.classList.contains('on'), close: () => {}, keep: '.x,.k,.loc,h2,.why,.now,.nums,.spot', more: false, was: false }, opt);
    el.classList.add('nx-sheet'); el.dataset.panel = 'sheet'; SH.push(A);
    let busy = false; const mo = new MutationObserver(() => { if (!busy) sync(A); }); A.mo = () => mo.observe(el, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true }); A.mo();
    A.fold = () => { busy = true; try { fold(A); } finally { mo.takeRecords(); busy = false; } };
    return A;
  }
  function sync(A) {
    const on = !!A.isOpen();
    if (on && !A.was) { A.was = true; A.more = false; A.el.classList.remove('nx-big'); for (const B of SH) if (B !== A && B.was) { B.was = false; B.close(); } S.ft = 0; }
    else if (!on && A.was) { A.was = false; A.more = false; A.el.classList.remove('nx-big'); if (A.kit) infoB.classList.remove('on'); S.ft = 0; }
    if (on) A.fold();
  }
  function fold(A) {   // collapsed: the kept parts only, the first paragraph to two lines; More shows the rest
    const el = A.el, root = (A.root && el.querySelector(A.root)) || el; let mb = el.querySelector(':scope > .nx-more');
    const kids = [...root.children].filter(k => k !== mb), keep = A.keep === '*' ? null : A.keep;
    const clampEl = keep ? (root.querySelector(':scope > .why') || kids.find(k => k.tagName === 'P')) : null; let hid = 0;
    for (const k of kids) { const x = !A.more && keep && !k.matches(keep) && k !== clampEl; k.classList.toggle('nx-x', !!x); if (x) hid++; }
    if (clampEl) clampEl.classList.toggle('nx-2', !A.more);
    el.classList.toggle('nx-big', A.more);
    const over = !A.more && el.scrollHeight > el.clientHeight + 4;
    if (hid || A.more || over || (clampEl && clampEl.scrollHeight > clampEl.clientHeight + 2)) {
      if (!mb) { mb = document.createElement('button'); mb.className = 'nx-more'; mb.onclick = e => { e.stopPropagation(); feel('tap'); A.more = !A.more; A.fold(); S.ft = 0; if (!A.more) el.scrollTop = 0; }; }
      mb.textContent = A.more ? 'Less' : 'More'; mb.setAttribute('aria-expanded', A.more); el.appendChild(mb);
    } else if (mb) mb.remove();
  }
  function fillInfo() { sheetEl.innerHTML = `<button class="x" aria-label="Close">×</button><div class="nx-sc">${S.info}</div>`; sheetEl.querySelector('.x').onclick = e => { e.stopPropagation(); feel('tap'); infoOpen(false); }; }
  function infoOpen(on) {
    if (!sheetEl) return; if (on && !S.info) return;
    if (on) { fillInfo(); sheetEl.classList.add('open'); sheetEl.inert = false; infoB.classList.add('on'); infoB.classList.remove('new'); infoB.setAttribute('aria-expanded', 'true'); }
    else { sheetEl.classList.remove('open'); sheetEl.inert = true; infoB.classList.remove('on'); infoB.setAttribute('aria-expanded', 'false'); }
  }
  function closeSheets() { for (const A of SH) if (A.was || A.isOpen()) { A.was = false; A.close(); } }

  // ── keeping the subject clear: the stage pans so what is being looked at sits above the sheet and the line
  const rectOf = el => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  function blocks() { const L = []; if (vis(box)) { for (const c of box.children) if (vis(c) && !c.classList.contains('nx-flash')) L.push(rectOf(c)); } for (const A of SH) if (A.was && vis(A.el)) L.push(rectOf(A.el)); return L; }
  function subject() { if (!o.subject) return null; try { const r = o.subject(); return r && r.b > r.t ? r : null; } catch (e) { return null; } }
  function frameTick(t) {
    if (t - S.ft > 90) { S.ft = t; const sub = subject(), top = o.top ? o.top() : 64; let ty = 0;
      if (sub && !document.body.classList.contains('clean')) {
        let lim = innerHeight - 8; for (const b of blocks()) if (b.l < sub.r + 8 && b.r > sub.l - 8) lim = Math.min(lim, b.t - 16);   // a margin, so a creature on the move stays clear between looks
        let dy = sub.b > lim ? lim - sub.b : Math.min(-S.off.y, lim - sub.b); if (sub.t + dy < top) dy = top - sub.t;   // too tall for the clear part: its top stays in view
        ty = clamp(S.off.y + dy, -innerHeight * .62, 0);
      }
      if (Math.abs(ty - S.offT.y) > 4 || (ty === 0 && S.offT.y !== 0)) S.offT.y = ty;
    }
    const dt = Math.min(.05, (t - (S.fl || t)) / 1000); S.fl = t; const k = 1 - Math.exp(-dt * (S.offT.y < S.off.y ? 12 : 6)), ny = Math.abs(S.offT.y - S.off.y) < .5 ? S.offT.y : S.off.y + (S.offT.y - S.off.y) * k;
    if (ny !== S.off.y) { S.off.y = ny; const y = Math.round(ny * 10) / 10; if (o.shift) o.shift(0, y); else document.querySelectorAll(o.stage || '#frame').forEach(e => { e.style.translate = y ? `0 ${y}px` : ''; }); }
  }

  // ── layer 1: Show me
  function showMe(watch = false) {
    if (OFF) return; closeList(); S.layer = 'show'; S.i = 0; S.ask = null; S.prm = null; o.onLayer && o.onLayer('show');
    if (S.contB) S.contB.remove(); go(0); if (watch) setWatch(true);
  }
  function go(i) {
    S.i = i; S.ph = 'do'; S.ask = null; S.sActs = null; S.rInfo = ''; progress(); const st = STEPS[i]; unglow(); sayLine('');
    if (st.enter) st.enter(); if (st.el) { const e = $(st.el); if (e) e.classList.add('glow'); }
    S.wt = readT(st.h + ' ' + (st.s || '')); render();
  }
  function stepDone() {   // the step is done: one sentence of what it means, the rest behind (i), and Next
    if (S.layer !== 'show' || S.ph !== 'do') return; const st = STEPS[S.i]; unglow(); feel('good'); bell();
    const t = st.tell && st.tell(); if (t) { S.ph = 'tell'; S.tellT = t; S.wt = readT(t); render(); return; } next();
  }
  function next() {
    if (S.layer !== 'show') return; const st = STEPS[S.i]; if (st.leave) st.leave();
    if (S.i + 1 < STEPS.length) return go(S.i + 1);
    D.shown = 1; save(); setWatch(false); doors(true);
  }
  function render() {
    if (S.layer !== 'show') return; const st = STEPS[S.i], n = `${S.i + 1} of ${STEPS.length}`;
    const w = S.watch ? [{ t: S.paused ? 'Play' : 'Pause', f: () => { S.paused = !S.paused; render(); } }, { t: 'Play it myself', f: () => setWatch(false) }] : [];
    if (S.ph === 'tell') { const t = S.tellT || st.tell(); setLine(st.next || 'Tap Next to go on', n); sayLine(st.short || first(t)); setInfo(`<p>${t}</p>`); setGo(S.i + 1 < STEPS.length ? 'Next' : 'Choose a path', next); chips(w); return; }
    setGo(null); if (S.ask) return;   // a guess is on screen
    const P = S.prm; setLine(st.h, n); setInfo((P && P.info) || (st.s ? `<p>${st.s}</p>` : '')); if (P && P.h && P.h !== st.h) sayLine(P.h);
    const extra = [];
    if (!S.watch && S.i === 0) { if (S.cont) extra.push({ t: 'Continue · ' + countOf(saved.found) + ' found', cls: 'go', f: cont }); if (o.watch !== false) extra.push({ t: 'Or just watch', f: () => setWatch(true) }); extra.push({ t: 'Skip', label: 'Skip the guided start', f: skip }); }   // on the first step only: after that the line stands alone
    chips([...(P ? P.acts : []), ...(S.sActs ? S.sActs.L : []), ...extra, ...w, ...helpChip()]);
  }
  function skip() { D.shown = 1; save(); setWatch(false); unglow(); doors(true); }
  function setWatch(on) {
    S.watch = on; S.paused = false; document.body.classList.toggle('watching', on); o.onWatch && o.onWatch(on);
    if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { S.lock = l; }).catch(() => {}); else if (!on && S.lock) { S.lock.release().catch(() => {}); S.lock = null; }
    if (on && S.layer !== 'show') showMe(); else if (S.layer === 'show') render();
  }

  // ── a guess before the answer (Predict): the choices are chips above the line; nothing is marked wrong
  function ask(q, opts, then, line = 'Guess: choose one below') {
    closeSheets(); sayLine(''); S.ask = { q, o: opts, then }; setGo(null); setLine(line, S.layer === 'show' ? `${S.i + 1} of ${STEPS.length}` : count());
    setInfo(`<h4>Predict</h4><p>${esc(q)}</p>`); chips(opts.map((t, k) => ({ t, cls: 'ch', label: (k + 1) + ': ' + t, f: () => answer(k) }))); progress();
  }
  function answer(k) { const A = S.ask; if (!A) return; S.ask = null; chips([]); feel('tap'); progress(); A.then(k, A.o[k]); if (S.layer === 'show') render(); else line(); }
  function reveal(short, full) {   // what happened, in one sentence; the numbers wait behind (i)
    S.rInfo = full || ''; sayLine(short || ''); setInfo(full || ''); if (S.layer === 'goals' || S.layer === 'free') line();
  }
  function prompt(h, acts, info) {   // the piece takes the line for a moment (a dance to read, a guess on the map); prompt(null) gives it back
    const was = S.prm; S.prm = h || (acts && acts.length) ? { h: h || '', acts: acts || [], info: info || '', k: ++S.pk } : null; S.chipKey = null;
    if (was && was.h && S.said === was.h && (!S.prm || S.prm.h !== was.h)) sayLine('');
    if (S.layer === 'show') render(); else if (S.layer === 'goals' || S.layer === 'free') line();
  }

  // ── after the first run: two or three doors, each a different order through the same goals (a full panel: a moment between plays)
  function doors(first) {
    S.layer = 'door'; S.ask = null; S.prm = null; unglow(); closeSheets(); o.onLayer && o.onLayer('door'); setGo(null); sayLine(''); setInfo(''); chips([]);
    setLine('Choose a path: tap one below', count()); S.doorsFirst = !!first; renderList(); openList();
  }
  function pick(id) { D.door = id; save(); if (S.layer !== 'free') S.layer = 'goals'; o.onLayer && o.onLayer(S.layer); progress(); line(); const d = DOORS.find(x => x.id === id); if (d && d.start) d.start(); }
  const door = () => DOORS.find(d => d.id === D.door) || DOORS[0];
  function order() { const G = goals(), d = door(); if (!d || !d.order) return G; const ids = d.order(G); const seen = new Set(ids); return [...ids.map(id => G.find(g => g.id === id)).filter(Boolean), ...G.filter(g => !seen.has(g.id))]; }
  const isFound = id => !!D.found[id], anyFound = () => countOf(D.found) > 0;
  function nextGoal() { const L = order(); const lv = level(); const here = L.find(g => !isFound(g.id) && (!door() || !door().levelFirst || g.level == null || g.level === lv)); return here || L.find(g => !isFound(g.id)) || null; }
  function count() { const G = goals(), n = countOf(D.found), lv = level(); if (lv != null && G.some(g => g.level != null)) { const L = G.filter(g => g.level === lv); const m = L.filter(g => isFound(g.id)).length; return `<b>${m}</b> of ${L.length}`; } return `<b>${n}</b> of ${G.length}`; }
  function line() {   // the goal line in the Goals and Free play layers: the next goal, named
    if (S.layer !== 'goals' && S.layer !== 'free') return; if (S.ask) return;
    const g = nextGoal(); if (!g) { if (!S.done && countOf(D.found)) return finish(); setLine(o.freeLine || 'Play freely: everything is found', count()); return; }
    const P = S.prm, lv = level(); let h = P && P.h ? P.h : hOf(g); if (!P && g.level != null && lv != null && g.level !== lv && o.travel) h = o.travel(g.level, g);
    setLine(h, count()); S.goal = g.id; setInfo((P && P.info) || S.rInfo || (g.s ? `<p>${esc(g.s)}</p>` : ''));
    const key = (P ? P.k : '') + '|' + (S.sActs ? S.sActs.k : '') + '|' + (S.stuck >= 2); if (key !== S.chipKey) { S.chipKey = key; chips([...(P ? P.acts : []), ...(S.sActs ? S.sActs.L : []), ...helpChip()]); }
  }

  // ── finds
  function meet(id, note) {
    const g = goals().find(x => x.id === id); if (!g || isFound(id) || OFF) return false;
    D.found[id] = { t: Date.now(), p: g.pts || 1 }; if (note) D.found[id].n = note; save(); bell(); feel('good'); progress();
    const fst = countOf(D.found) === 1; S.rInfo = ''; S.sActs = null; S.chipKey = null; sayLine('');
    flash(`${esc(o.foundWord || 'Found')}: ${esc(nameOf(g))}${g.pts > 1 ? ` <b>+${g.pts}</b>` : ''}${fst && S.layer !== 'show' ? ' · Free play is open' : ''}`);
    o.onMeet && o.onMeet(g); if (S.open) renderList();
    if ((S.layer === 'goals' || S.layer === 'free') && !nextGoal()) { S.ask = null; chips([]); finish(); } else if (S.layer === 'goals' || S.layer === 'free') line();
    return true;
  }
  function checkToday() {
    if (!o.today || OFF) return; const T = o.today(); if (!T) return; const d = T.date || new Date().toISOString().slice(0, 10);
    if (T.done && !(D.today && D.today.d === d && D.today.done)) { D.today = { d, done: 1 }; save(); bell(); feel('good'); flash(`Today's goal done: ${esc(T.h)}`, 3600); if (S.open) renderList(); }
  }

  // ── the finish: what you did, what is still unfound, and the next door
  function finish() {
    if (S.layer === 'finish') return; S.layer = 'finish'; S.done = true; unglow(); closeSheets(); setGo(null); sayLine(''); chips([]); o.onLayer && o.onLayer('finish'); bell(); feel('good');
    setLine('Choose another path in the list', count()); renderList(true); openList();
  }

  // ── the list, the doors and the finish screen: full panels, each with ×
  function renderList(fin = S.layer === 'finish') {
    const G = goals(), n = countOf(D.found), g = nextGoal(), pts = G.filter(x => isFound(x.id)).reduce((a, x) => a + (x.pts || 1), 0), any = G.some(x => (x.pts || 1) > 1);
    let h = `<button class="x" aria-label="Close">×</button><div class="k">${esc(o.kicker || o.title || 'Goals')}</div>`;
    if (S.layer === 'door') {
      h += `<h2>${S.doorsFirst ? 'Where next?' : 'Another path'}</h2><p class="lead">${esc(o.doorsLine || 'Each path goes through the same finds in a different order.')}</p>`;
      h += DOORS.map(d => `<button class="b door nx-glow" data-door="${d.id}" aria-label="${esc(d.name + ': ' + d.line)}"><b>${esc(d.name)}</b><small>${esc(d.line)}</small></button>`).join('');
      list.innerHTML = h; list.querySelector('.x').onclick = e => { e.stopPropagation(); feel('tap'); toggleList(false); };
      list.querySelectorAll('[data-door]').forEach(b => b.onclick = e => { e.stopPropagation(); feel('tap'); S.layer = 'goals'; toggleList(false); pick(b.dataset.door); }); return;
    }
    const T = o.today && o.today(), td = T && D.today && D.today.d === (T.date || '') && D.today.done;
    const groups = []; for (const x of order()) { const k = x.group || ''; let gr = groups.find(q => q.k === k); if (!gr) groups.push(gr = { k, L: [] }); gr.L.push(x); }
    const li = x => `<li class="${isFound(x.id) ? 'ok' : g && g.id === x.id ? 'nx-next' : ''}"><i>${isFound(x.id) ? '✓' : g && g.id === x.id ? '→' : '○'}</i><span>${esc(nameOf(x))}</span>${(x.pts || 1) > 1 ? `<em>${x.pts}</em>` : ''}</li>`;
    const doneL = G.filter(x => isFound(x.id)), left = G.filter(x => !isFound(x.id));
    h += `<h2>${fin ? esc(o.finishTitle || 'Well found') : esc(o.title || 'Goals')}</h2>`;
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
  function openList() { if (!list) return; closeSheets(); o.onList && o.onList(true); renderList(); S.open = true; list.classList.add('open'); list.inert = false; const x = list.querySelector('.x'); if (x) x.focus({ preventScroll: true }); }
  function closeList() { if (!list || !S.open) return; S.open = false; list.classList.remove('open'); list.inert = true; o.onList && o.onList(false);
    if (S.layer === 'finish') { S.layer = nextGoal() ? 'goals' : 'free'; o.onLayer && o.onLayer(S.layer); S.chipKey = null; line(); } else if (S.layer === 'door' && DOORS.length) pick(DOORS[0].id); }   // closing the doors takes the first path
  function toggleList(on = !S.open) { on ? openList() : closeList(); }

  // ── stuck help and the glow: the ring on the thing to touch, the hand that shows the movement, then a small Show me chip
  const helpChip = () => S.stuck >= 2 ? [{ t: 'Show me', cls: 'help', label: 'Show me how', f: doNow }] : [];
  function progress() { S.last = now(); const was = S.stuck; S.stuck = 0; if (hand) hand.classList.remove('on'); if (ring) ring.classList.remove('hard'); if (was >= 2) refreshChips(); }
  function refreshChips() { if (S.layer === 'show' && S.ph === 'do' && !S.ask) render(); else if ((S.layer === 'goals' || S.layer === 'free') && !S.ask) { S.chipKey = null; line(); } }
  function unglow() { document.querySelectorAll('.glow').forEach(e => { if (!e.closest('.nx')) e.classList.remove('glow'); }); if (ring) ring.classList.remove('on', 'hard'); if (hand) hand.classList.remove('on'); }
  function cur() {   // what the visitor should touch now: { at(), move, doIt } from the step or the goal
    if (S.layer === 'show' && S.ph === 'do' && !S.ask) return STEPS[S.i];
    if (S.layer === 'goals') { const g = goals().find(x => x.id === S.goal); if (!g) return null; const lv = level(); if (g.level != null && lv != null && g.level !== lv && o.travelHint) return o.travelHint(g.level, g); return g.hint ? g.hint() : null; }
    return null;
  }
  const atOf = c => { if (!c) return null; let p = c.at ? c.at() : null; if (!p && c.el) { const e = $(c.el); if (e) { const r = e.getBoundingClientRect(); if (r.width) p = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.max(r.width, r.height) / 2 + 4, el: 1 }; } } return p; };
  function tick() {
    if (OFF || !box) return; const t = now(), c = cur(), busy = (o.busy && o.busy()) || anySheet();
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
      if (idle > 20 && S.stuck < 2 && c.doIt) { S.stuck = 2; refreshChips(); o.onStuck && o.onStuck(2); }
    }
    const hk = S.layer + ':' + (S.layer === 'show' ? S.i : S.goal);
    if (S.stuck >= 1 && p && onScr && !S.handSeen[hk]) { S.handSeen[hk] = 1; S.handKey = hk; S.handT0 = t; }
    const handOn = S.handKey === hk && t - S.handT0 < HANDT && S.stuck >= 1 && p && onScr;
    if (S.stuck >= 1 && p && onScr && p.el) { const e = $(c.el); if (e) e.classList.add('glow'); }
    if (handOn) { handAt(p, c.move, t); hand.classList.add('on'); } else hand.classList.remove('on');
    // Show me: is the step done? (polled, so a piece needs only a test)
    if (S.layer === 'show' && S.ph === 'do' && !S.ask) { const st = STEPS[S.i]; if (st.done && st.done()) stepDone(); }
    if (S.layer === 'goals' || S.layer === 'free') { for (const g of goals()) if (!isFound(g.id) && g.done && g.done()) meet(g.id); }
    if ((S.layer === 'goals' || S.layer === 'free') && !S.ask) line();
    checkToday();
    // Just watch: the page does each step itself after its reading time
    if (S.watch && S.layer === 'show' && !S.paused) { S.wt -= .25; if (S.wt <= 0) { S.wt = 4; if (S.ask) { const A = S.ask; S.ask = null; chips([]); A.then(-1, null); render(); } else if (S.ph === 'tell') next(); else if (STEPS[S.i].doIt) STEPS[S.i].doIt(true); } }
  }
  const HANDT = 2600;   // one pass of the movement, in ms
  function handAt(p, move, t) {   // the fingertip shows the movement once: a tap, a drag, or a turn of a dial
    const k = clamp((t - S.handT0) / HANDT, 0, 1); let x = p.x, y = p.y, s = 1;
    if (!move || move === 'tap') { s = k < .3 ? 1 : k < .5 ? .72 : k < .7 ? 1.1 : 1; }
    else if (move === 'turn') { const a = -Math.PI / 2 + k * Math.PI * 1.2, r = (p.r || 24) * .9; x += Math.cos(a) * r; y += Math.sin(a) * r; s = .92; }
    else { const e = Math.min(1, k / .75), ee = e * e * (3 - 2 * e); x += (move.dx || 0) * ee; y += (move.dy || 0) * ee; s = k > .8 ? 1 : .9; }
    hand.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  }
  function doNow() { const c = cur(); if (c && c.doIt) { c.doIt(false); progress(); } }

  // ── continue: the saved finds, the chosen door, straight to the goals
  function cont() { if (!saved) return; Object.assign(D, saved, { x: saved.x || {} }); S.cont = false; if (S.contB) S.contB.remove(); setWatch(false); unglow(); closeList(); o.onContinue && o.onContinue(D.x);
    if (D.door) { S.layer = 'goals'; chips([]); o.onLayer && o.onLayer('goals'); line(); progress(); } else doors(true); }

  // ── what the walk-through check reads: every panel on screen, and the subject
  function panels() {
    const L = [], add = (el, kind, name) => { if (!vis(el)) return; let op = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) op *= +getComputedStyle(e).opacity; if (op < .15) return; const r = rectOf(el); if (r.r - r.l < 2 || r.b - r.t < 2) return; L.push({ kind, name, l: Math.round(r.l), t: Math.round(r.t), r: Math.round(r.r), b: Math.round(r.b) }); };
    if (box) for (const c of box.children) if (!c.classList.contains('nx-flash')) add(c, 'line', 'nx ' + c.className.split(' ')[0]);   // the flash is a passing note, never in the way of a touch
    document.querySelectorAll('[data-panel]').forEach(el => { if (el === box) return; const k = el.dataset.panel; if (el === list && !S.open) return; add(el, k === 'moment' ? 'moment' : 'panel', el.id || el.className.split(' ')[0]); });
    return L;
  }

  // ── start
  if (!OFF) { build(); setLine(o.firstLine || (STEPS[0] && STEPS[0].h) || 'Tap to begin', ''); setInterval(tick, 250);
    const loop = t => { requestAnimationFrame(loop); frameTick(t); if (hand && hand.classList.contains('on')) { const c = cur(), p = atOf(c); if (p) handAt(p, c.move, now()); } }; requestAnimationFrame(loop); }
  const api = {
    get layer() { return S.layer; }, get step() { return S.i; }, get phase() { return S.ph; }, get asking() { return !!S.ask; }, get watching() { return S.watch; },
    get data() { return D.x; }, get found() { return D.found; }, get door() { return D.door; }, get free() { return S.layer === 'free'; },
    showMe, next, skip, doors, pick, meet, ask, reveal, prompt, flash, status, offer, sheet, progress, save, setWatch, openList, closeList, toggleList, isFound, count: () => countOf(D.found), total: () => goals().length,
    stepDone, line, say(html, acts) { if (S.ask) return; S.rInfo = html || ''; setInfo(html || ''); S.sActs = acts && acts.length ? { L: acts, k: ++S.pk } : null; S.chipKey = null; sayLine(html ? first(html) : ''); if (S.layer === 'show') render(); else if (S.layer === 'goals' || S.layer === 'free') line(); else chips(acts || []); },
    refresh() { if (S.layer === 'show') render(); else line(); if (S.open) renderList(); }, nextGoal,
    today: () => (o.today ? o.today() : null), doNow, ids: () => goals().map(g => g.id), levelIds: () => { const lv = level(); return goals().filter(g => lv == null || g.level == null || g.level === lv).map(g => g.id); },
    info: infoOpen, closeSheets, get sheetOpen() { return anySheet(); }, subject, panels, probe: () => (o.probe ? o.probe() : false), place,
    state() { const g = S.layer === 'goals' || S.layer === 'free' ? nextGoal() : null; const r = box && box.getBoundingClientRect();
      return { layer: S.layer, i: S.i, n: STEPS.length, ph: S.ph, asking: !!S.ask, line: lineH ? lineH.textContent : '', lineBox: r ? { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) } : null, glow: S.glowAt || null, stuck: S.stuck, goal: g && g.id, door: D.door, found: countOf(D.found), total: goals().length, finish: S.layer === 'finish', list: S.open, info: !!S.info, sheet: anySheet(), shift: Math.round(S.off.y) }; },
  };
  window.__next = api; window.dailiesToday = api.today;
  return api;
}
