// Walk-through check for pieces on the play kit (next.js): plays Show me, chooses a path, works through goals, then forces the finish.
// At every moment it records whether something is glowing (a visible .glow element, or the kit's ring, on screen) and whether the goal
// line is on screen and not covered. A moment with neither FAILS. It also flags goal lines that are over 12 words or do not start with
// a verb. Run by walkplay.sh in WebKit (wk.swift): ?tag=NAME&out=DIR/ and optionally &goals=N (how many goals to try, default 6).
const wait = ms => new Promise(r => setTimeout(r, ms)), log = m => webkit.messageHandlers.q.postMessage(String(m)), Q = new URLSearchParams(location.search), TAG = Q.get('tag') || 'x', D = (Q.get('out') || 'shots/wp/') + TAG + '-';
const errs = []; window.addEventListener('error', e => { errs.push(e.message + ' @' + e.lineno); });
const $ = s => document.querySelector(s), out = []; let shot = 0;
const V = new Set('Tap Swipe Hold Drag Pull Press Lead Watch Find Shake Run Push Slide Turn Breathe Put Let Follow Move Squeeze Open Look Listen Feel Help Send Take Give Drop Lift Spin Close Fill Make Keep Touch Tilt Draw Choose Cover Point Rest Wait Catch Count Pinch Test Try Guess Log Go Read Spot See Bring Fly Start Play Read'.split(' '));
const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(), cs = getComputedStyle(el); if (!(r.width > 2 && r.height > 2) || cs.visibility === 'hidden' || cs.display === 'none') return false; let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o > .15; };
const onScr = r => r.left > -2 && r.top > -2 && r.right < innerWidth + 2 && r.bottom < innerHeight + 2;
function check(label) {
  const N = window.__next, st = N.state(), line = $('#nx .nx-line'), lr = line && line.getBoundingClientRect();
  let lineOn = !!(line && vis(line) && onScr(lr) && st.line.trim());
  if (lineOn) { const top = document.elementFromPoint(lr.left + lr.width / 2, lr.top + lr.height / 2); lineOn = !!(top && top.closest && top.closest('#nx')); }
  const gl = [...document.querySelectorAll('.glow,.nx-glow')].filter(e => vis(e) && onScr(e.getBoundingClientRect()));
  const ring = $('#nxRing'), ringOn = !!(ring && ring.classList.contains('on') && vis(ring) && onScr(ring.getBoundingClientRect()));
  const w = st.line.trim().split(/\s+/), verb = V.has(w[0].replace(/[^A-Za-z]/g, '')) || (/^(Now|Then|And)$/.test(w[0]) && V.has(w[1]));
  const rec = { label, layer: st.layer, i: st.i, ph: st.ph, line: st.line, lineOn, glow: gl.length ? gl.map(e => e.id || e.className).slice(0, 3).join(',') : ringOn ? 'ring' : '', words: w.length, verb, found: st.found + '/' + st.total };
  rec.ok = !!(rec.lineOn || rec.glow); out.push(rec); log('H ' + JSON.stringify(rec)); return rec;
}
const snap = async n => { if (shot < 40) { log('!snap ' + D + String(shot++).padStart(2, '0') + '-' + n + '.png'); await wait(300); } };
await wait(3500);
const N = window.__next; if (!N) { log('RES ' + JSON.stringify({ err: 'no window.__next', errs })); return 'no kit'; }
document.body.classList.add('started'); if (N.layer === 'title') N.showMe(); await wait(800);
// layer 1: Show me
let guard = 0;
while (N.layer === 'show' && guard++ < 40) {
  const i = N.step; await wait(300); const r0 = check('show ' + (i + 1) + ' start'); await wait(1700); const r = check('show ' + (i + 1) + ' at 2 s'); r.glow2 = !!r.glow; await snap('show' + (i + 1));
  const t0 = performance.now();
  while (N.layer === 'show' && N.step === i && N.phase === 'do' && performance.now() - t0 < 90000) {
    if (N.asking) { check('show ' + (i + 1) + ' guess'); window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); await wait(600); continue; }
    if (performance.now() - t0 > 900) N.doNow(); await wait(1500);
  }
  if (N.layer === 'show' && N.step === i && N.phase === 'tell') { await wait(400); check('show ' + (i + 1) + ' tell'); await snap('tell' + (i + 1)); N.next(); await wait(600); }
  else if (N.layer === 'show' && N.step === i) { out.push({ label: 'show ' + (i + 1) + ' never done', ok: false, line: N.state().line }); N.stepDone(); await wait(400); if (N.phase === 'tell') N.next(); }
}
// the doors
await wait(600); check('doors'); await snap('doors'); const db = $('#nx button.door'); if (db) db.click(); await wait(1200);
// layer 2: goals, done by the page's own Show me where it can, else marked found by the check
const G = +(Q.get('goals') || 6); let forced = 0;
for (let k = 0; k < G && (N.layer === 'goals' || N.layer === 'free'); k++) {
  await wait(400); const st0 = N.state(), r = check('goal ' + (k + 1)); await snap('goal' + (k + 1));
  const t0 = performance.now(); let tries = 0;
  while (N.state().found === st0.found && performance.now() - t0 < 25000) { if (N.asking) window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); else if (tries++ % 3 === 0) N.doNow(); await wait(1200); if (k === 0 && performance.now() - t0 > 9000 && !r.stuckSeen) { r.stuckSeen = N.state().stuck; } }
  if (N.state().found === st0.found && st0.goal) { N.meet(st0.goal); forced++; r.forced = 1; }
}
// the finish: everything on this level found
check('before finish'); for (const id of N.ids()) N.meet(id); await wait(1500); const fin = N.state(); const lst = $('#nxList'), lr = lst && lst.getBoundingClientRect();
const finRec = check('finish'); finRec.finish = fin.finish || fin.layer === 'finish'; finRec.list = !!(lst && lst.classList.contains('open') && onScr(lr)); finRec.ok = finRec.ok && finRec.finish && finRec.list; await snap('finish');
log('RES ' + JSON.stringify({ out, errs, forced, today: N.today() })); return 'ok';
