# The corner menu

Every piece uses it (from 8 December 2026). What people play with is on the left, everything else is under **Menu** on the right, and nothing crosses the middle.

- **Small screens** (up to 820 px wide or 560 px high): each corner is one or two 56 px buttons with names. A panel opens upwards, with an icon and a name on each row. One is open at a time, and touching anything else shuts it. The buttons go faint while a finger is on the art or the page is idle, but never disappear.
- **Large screens**: the left panel is always out, with names and keys. The right one is a column of icons with a name on hover.

## Deciding what goes where

- `.row` on the left: the one or two things people do all the time (Feed, Undo, Journal). One tap.
- `#tools` panel on the left, with a one-word opener named after the thing (Reef, Pond, Design): settings for the piece. It stays open, so people can see what each choice does.
- `#dock` panel on the right, in this order: piece-wide changes (New game, Day), Sound, Save a photo, Record a clip, About and help, Fullscreen.
- `data-x` on a button shuts the menu when it is pressed. Use it for anything that opens a panel, takes a photo or changes the whole scene.
- If big controls already fill both corners (Prism's flippers), put Menu between them on a phone. Pause a game while it is open: `document.querySelector('.cor.open')`.
- Set `--dockH` (the space other panels leave at the bottom) to 56px on small screens and 0px on large ones.
- If a card opens on the same side on a large screen, hide that corner while it is open.
- In `wake()`, do not go idle while `document.querySelector('.cor:hover,.cor.open')` is true.

## HTML

```html
<div id="cL" class="cor ui auto">
  <nav id="tools" class="pan" aria-label="Pond">
    <button data-x id="bPond" aria-label="Design the pond"><svg viewBox="0 0 24 24">…</svg><span class="t">Design the pond</span><kbd>G</kbd></button>
  </nav>
  <div class="row">
    <button id="bTools" aria-expanded="false" aria-label="Open the pond tools"><svg viewBox="0 0 24 24">…</svg><span class="t">Pond</span></button>
    <button id="bFeed" aria-label="Scatter some food"><svg viewBox="0 0 24 24">…</svg><span class="t">Feed</span></button>
  </div>
</div>
<div id="cR" class="cor ui auto">
  <nav id="dock" class="pan" aria-label="Menu">
    <button id="bSound" aria-pressed="false" aria-label="Toggle sound"><svg viewBox="0 0 24 24">…</svg><span class="t">Sound<kbd>S</kbd></span></button>
  </nav>
  <div class="row"><button id="bMenu" aria-expanded="false" aria-label="Open the menu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span class="t">Menu</span></button></div>
</div>
```

## CSS

Change `14,10,12` (panel colour) and `#ffd88a` (accent) to suit the piece.

```css
/* the corner menus: what you play with on the left, everything else under Menu on the right, and nothing across the middle */
.cor{position:fixed;bottom:max(16px,env(safe-area-inset-bottom));z-index:3;display:flex;flex-direction:column;gap:8px;pointer-events:none}.cor>*{pointer-events:auto}
#cL{left:max(16px,env(safe-area-inset-left));align-items:flex-start}#cR{right:max(16px,env(safe-area-inset-right));align-items:flex-end}.cor .row{display:flex;gap:8px;pointer-events:none}.cor .row>*{pointer-events:auto}
.cor button{all:unset;box-sizing:border-box;position:relative;cursor:pointer;color:var(--ink);touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}.cor [hidden]{display:none!important}
.cor button:focus-visible{outline:2px solid #ffd88a;outline-offset:2px}.cor svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex:none}
.cor .row button{display:grid;justify-items:center;align-content:center;gap:3px;min-width:56px;height:56px;padding:0 5px;border-radius:18px;background:rgba(14,10,12,.74);border:1px solid rgba(255,255,255,.2);font-size:10.5px;line-height:1;white-space:nowrap;transition:background .2s,transform .15s}
.cor .row button:active{transform:scale(.94)}.cor .row button[aria-pressed=true]{border-color:#ffd88a}.cor .row button[aria-pressed=true] svg{color:#ffd88a}.cor .row button[aria-expanded=true]{background:var(--ink);color:rgb(14,10,12)}
.cor .pan{display:flex;flex-direction:column;padding:4px;border-radius:18px;background:rgba(14,10,12,.88);border:1px solid rgba(255,255,255,.18);box-shadow:0 10px 34px rgba(0,0,0,.4);max-height:calc(100vh - 150px);max-height:calc(100dvh - 150px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}.cor .pan::-webkit-scrollbar{display:none}
.cor .pan button{display:flex;align-items:center;gap:12px;flex:none;height:44px;padding:0 16px 0 12px;border-radius:14px;font-size:14px;white-space:nowrap}.cor .pan button[aria-pressed=true]{background:rgba(255,255,255,.1)}.cor .pan button[aria-pressed=true] svg{color:#ffd88a}
.cor kbd{display:none;font:500 11px/1 var(--sans);opacity:.55;margin-left:auto;padding-left:14px}#bRec.on{color:#ff7a6a}
.cor .badge{font:400 14px/1 var(--serif);border-radius:9px;padding:3px 6px 2px;background:#ffd88a;color:rgb(14,10,12);margin-left:auto;pointer-events:none}.cor .badge:empty{display:none}.cor .row .badge{position:absolute;right:-5px;top:-6px;min-width:20px;box-sizing:border-box;text-align:center;background:#d9583f;color:#fff}
@media (hover:hover){.cor .row button:hover{background:rgba(14,10,12,.95);border-color:rgba(255,255,255,.4)}.cor .row button[aria-expanded=true]:hover{background:var(--ink)}.cor .pan button:hover{background:rgba(255,255,255,.12)}}
.cor.open{z-index:7}body.touch .cor{opacity:.25;pointer-events:none;transition:opacity .35s .18s}body.touch .cor *{pointer-events:none}body.clean .cor *{pointer-events:none}
@keyframes cor{from{opacity:0;transform:translateY(8px)}}
/* small screens: each corner is a button, and opens upwards */
@media (max-width:820px),(max-height:560px){body.idle .cor.ui.auto{opacity:.42}.cor .pan{display:none}.cor.open .pan{display:flex;animation:cor .22s ease both}}
/* large screens: everything is out, the tools by name and the menu as icons */
@media (min-width:821px) and (min-height:561px){body.idle .cor *{pointer-events:none}:root{--dockH:0px}.cor .row button[aria-expanded]{display:none}#cL .pan button{height:38px;font-size:13px}#cL .pan kbd{display:block}#cL .pan .badge:not(:empty)+kbd{margin-left:0;padding-left:4px}
 #cR .pan button{width:44px;padding:0;justify-content:center}#cR .pan{overflow:visible}#cR .pan button .t{position:absolute;right:54px;font-size:12px;padding:8px 10px;border-radius:8px;background:rgba(14,10,12,.94);opacity:0;pointer-events:none;transition:opacity .2s}#cR .pan button .t kbd{display:inline;margin:0;padding-left:8px}#cR .pan button:hover .t,#cR .pan button:focus-visible .t{opacity:1}}
@media (max-width:560px){.cor{bottom:max(12px,env(safe-area-inset-bottom))}#cL{left:12px}#cR{right:12px}}
@media (max-width:820px) and (max-height:700px){.cor .pan button{height:40px}}
@media (max-height:500px){.cor{gap:6px;bottom:max(10px,env(safe-area-inset-bottom))}.cor.open .pan{display:grid;grid-template-columns:1fr 1fr;max-height:calc(100vh - 84px);max-height:calc(100dvh - 84px)}}
@media (prefers-reduced-motion:reduce){.cor.open .pan{animation:none}}
```

## JavaScript (inside the piece's script, after `start` and `wake` exist)

```js
{ // the corner menus: one open at a time, shut by touching anything else, faint while a finger is on the art
  const cs = [...document.querySelectorAll('.cor')], down = new Set(), opener = c => c.querySelector('[aria-expanded]'), pop = (c, on) => { c.classList.toggle('open', on); const b = opener(c); if (b) b.setAttribute('aria-expanded', on); }, shut = () => cs.forEach(c => pop(c, false));
  for (const c of cs) { const b = opener(c); if (b) b.addEventListener('click', () => { const on = !c.classList.contains('open'); shut(); pop(c, on); start(); wake(); }); for (const x of c.querySelectorAll('[data-x]')) x.addEventListener('click', shut); }
  addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('.cor')) shut(); if (e.target.tagName === 'CANVAS' && e.pointerType !== 'mouse') { down.add(e.pointerId); document.body.classList.add('touch'); } }, true);
  const up = e => { down.delete(e.pointerId); if (!down.size) document.body.classList.remove('touch'); }; addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true); document.addEventListener('visibilitychange', () => { down.clear(); document.body.classList.remove('touch'); });
  addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
}
```

## Check

Phone 428x780, small phone 375x600, sideways 844x390, small window 900x680 and desktop 1280x760. In each: nothing overlaps the piece's own controls, every row is on screen, each button is the topmost thing at its centre, and every panel it opens still clears the corners.
