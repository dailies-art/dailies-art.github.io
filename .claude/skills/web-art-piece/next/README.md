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
- `NX.ask(question, options, then)` asks a "predict, then watch" question. The number keys answer it.
- `NX.say(html, actions)` shows a result in the box above the line. `NX.flash(html)` shows a short note.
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
