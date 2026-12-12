# next.js: the Dailies play kit

`next.js` gives a piece one goal line and three layers of play (plan 021, Work 1). The master copy is in the repo at
`.claude/skills/web-art-piece/next/`. A mirror is kept in `~/.claude/skills/web-art-piece/next/`: edit the master, then copy it.

## What the visitor gets
- **One goal line**, bottom left, just above the play controls. It starts with a verb, has 12 words or fewer, and changes
  the moment its goal is met. Tap it, or press `G`, to see the whole list.
- **Show me**: six steps or fewer, one action each. The thing to touch glows straight away. Explanations wait for Next.
- **Goals**: a list with a count ("7 of 24") that always names the next goal.
- **Free play** opens after the first find.
- **Doors**: after the first run, 2 or 3 paths, each a different order through the same goals.
- **Stuck help**: at 8 s the target pulses and a small hand shows the move. At 20 s a Show me button does that one step.
  Nothing moves on by a timer, except Just watch, which the visitor chooses.
- **Today**: a daily goal drawn from the real date. `window.dailiesToday()` returns it, so an app widget can show the same goal.
- **A finish screen**: what you did, what is still unfound, and the next door.
- **Saving** goes in localStorage, on this device only, under one key per piece. Every load starts at the beginning, with
  Continue offered. Feedback uses the piece's own tick (`feel`) and soft bell (`bell`).

## The house layout
Popups never cover the art, and information comes only when asked for.
- **Only the goal line is always on screen**: one line, bottom left, verb first, with "n of N", an ⓘ and Next beside it.
  Nothing goes across the top except the Dailies mark and the piece's own small readout (tide, date).
- **Explanations open on demand**, as a compact bottom sheet just above the line: from the ⓘ, or by tapping a creature.
  It shows the title, two lines and the numbers row, at most **34% of the screen high**, with More to open it to 62%.
  A tap outside closes it. Opening one sheet closes the others.
- **The subject stays clear.** The piece says what the sheet is about with `subject()`; the kit pans the stage up so that
  rectangle sits above the line, the sheet and the chips, then eases back when they close.
- **Predict**: the choices are small chips just above the line. After the reveal, one short sentence in a pill; the full
  numbers go behind the ⓘ.
- **Short notes** (`flash`) are a pill just above the line, never a toast across the top.
- **Only the doors and the finish** may be full panels, tidy and closable with ×.
- **Stuck help** is a pulse and a small hand, then a Show me chip. Never a box.

## Use
```js
const NX = DailiesNext({
  store: 'dailies.piece.v1', off: EMBED, titleEl: '#title', anchor: '#cL', feel, bell: () => SND.bell(),
  steps: [{ h: 'Drag the Moon to take the tide out', s: 'Bottom left.', el: '#bMoon', move: 'turn',
            done: () => low(), doIt: () => autoTide(-1), tell: () => 'What it means…' }, …],
  goals: [{ id: 'crab', h: 'Lift a stone to find the crab', name: 'Shore crab', pts: 3, group: 'Under stones',
            level: 'eastport', hint: () => ({ at: () => ({ x, y, r }), move: { dx: 70, dy: 0 }, doIt }), done: () => … }, …],
  doors: [{ id: 'shore', name: 'By shore', line: 'One sentence', order: G => G.map(g => g.id) }, …],
  level: () => SH.id, travel: lv => `Go to ${lv}: tap Shores`, travelHint: lv => ({ el: '#bTools', move: 'tap', doIt }),
  today: () => ({ date: '2026-12-12', h: 'Log five sightings at today’s 19:08 low', sub: '…', done: false }),
});
NX.meet('crab');   // call this whenever something is found; the kit saves it, rings the bell and moves the line on
```
- A step or goal shows the visitor where to act with `el` (a CSS selector, given the `.glow` class) or `at()` (screen
  `{x, y, r}`, drawn as a gold ring). `move` is `'tap'`, `'turn'` or `{dx, dy}` for the hand. `doIt(auto)` does the step for
  the visitor.
- `goals[i].h` may be a function, so the line can change with the state, for example "Drag the Moon…" becoming "Guess…".
- `NX.ask(question, options, then)` asks a "predict, then watch" question as chips. The number keys answer it.
- `NX.reveal(short, fullHtml)` gives the answer: one sentence in the pill, the full text behind the ⓘ.
- `NX.prompt(line, actions, info)` takes the line over for a moment of the piece's own (a dance to read), with its
  buttons as chips; `NX.prompt(null)` gives it back. `NX.status(html)` puts a small status strip just above the line
  (Hive's "Day 15 · Builder" pips). `NX.flash(html)` shows a short note. `NX.say(html, actions)` still works.
- `NX.sheet(cardEl, { isOpen, close, root, keep })` turns the piece's own card into a house sheet: folded to `keep`
  (a selector: title, the first `.why` paragraph, `.nums`), with More, tap-outside and one-sheet-at-a-time.
- House-layout options: `subject()` returns the screen rectangle `{l, t, r, b}` of what is being explained, or null;
  `stage` is the element the kit pans (default `#frame`), or `shift(x, y)` lets the piece pan itself (Hive moves its
  frame and redraws its overlay); `top()` is the space kept for the mark at the top (default 64); `above` lists the
  piece's own elements that sit above the line; `probe()` opens a card on the lowest thing on screen, for the check.
- Callbacks: `busy()` (pause stuck help while a card is open), `onLayer`, `onWatch`, `onList`, `onContinue`,
  `extraList()` (the piece's own section of the list).

## Building it into a piece
- **Pieces with sources** (`plans/<name>-src/build.mjs`): put `/*NEXT*/` in the shell's script and replace it with the file.
  Look for it in `NEXT_JS`, then the repo the page is written into, then `~/.claude/skills`. Tide Pool does this.
- **Pieces without sources** (edited as one page, like Hive): put `/*NEXT.JS*/` and `/*END NEXT.JS*/` around the inlined copy,
  then refresh it with `node .claude/skills/web-art-piece/next/inline.mjs 032-hive/index.html`.

## Check it
`bash .claude/skills/web-art-piece/scripts/walkplay.sh 390 844 031-tide-pool` (and again at 1280 800) plays the piece in
WebKit: Show me, a door, six goals, then the finish. At every moment something must glow or the goal line must be on screen
and uncovered, or the check fails. It also flags goal lines that run over 12 words or do not start with a verb.
- **Layout check**: at every moment, any panel other than the doors or the finish (`data-panel="moment"`) fails if it covers
  more than 34% of the screen, or covers the subject's rectangle (`window.__next.subject()`). A subject off screen fails.
  A panel in the top 12% is flagged. At two Show me explanations and one goal the walk uses `probe()` to open a card, then
  the ⓘ, and checks both. Run it at 390 844, 375 667 and 1280 800.
