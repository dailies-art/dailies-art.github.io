---
name: web-art-piece
description: How to build, render and publish a self-contained interactive web artwork (canvas 2D + WebGL, one HTML file) — the page skeleton, the rendering patterns that keep it at 60 fps, photo/clip capture, headless screenshots for checking work and for thumbnails and Instagram stills, and publishing to GitHub Pages. Use when making a new Dailies piece or any similar generative/interactive art page, or when you need to screenshot a canvas/WebGL page without a visible browser.
---

# Web art piece: build, render, publish

Distilled from Dailies No. 001 "Reef" (https://dailies-art.github.io/001-reef/), a procedural aquarium in one 3,000-line HTML file. Read that file for a full worked example of everything below.

The loop that worked: **build a section → screenshot it headless at desktop and phone sizes → look at the PNGs → fix → repeat**, then capture the thumbnail and Instagram stills with the same script, then publish and check the live URL with it too.

**Making a 3D body part, organ or creature?** Load the `3d-body-modeling` skill as well. It covers real anatomical meshes, rigging, skin, nails, movement, grips, two-finger control and close-up testing. This skill covers the page around the model, capture and publishing.

## 1. One self-contained file

`NNN-slug/index.html`: inline CSS and JS, no build step, no images unless essential. Google Fonts (Instrument Serif, IM Fell English SC and Inter) is the only external request. Everything runs inside one IIFE with `'use strict'`.

### Page skeleton

```html
<div id="frame"><canvas id="scene" role="img" aria-label="…what it is and how to play…"></canvas></div>
<div id="loader" class="on">…</div>                        <!-- optional: shown while heavy setup runs -->
<a id="brand" class="ui auto" href="../"><b>Dailies</b><span>No. 001 — Reef</span></a>
<section id="title" class="ui">                             <!-- title card: dater stamp, big serif title, one line, one hint -->
  <div class="dater thump" aria-label="No. 001, 5 December 2026"><small>No.</small><b>001</b><small>5 Dec 2026</small></div>
  <h1>Reef</h1><p>One-line description.</p>
  <div class="hint"><i></i>Tap the glass to feed them</div>
</section>
<div id="cL" class="cor ui auto">…</div><div id="cR" class="cor ui auto">…</div>   <!-- the corner menu: copy it from corner-menu.md -->
<div id="toast"></div>
<aside id="info">…About: what you're seeing, how to play, keys, techniques used…</aside>
```

UI state lives in three `body` classes, so CSS does all the showing and hiding:

| class | set when | effect |
|---|---|---|
| `started` | first interaction, or after 7 s | title card fades and drops 12 px |
| `idle` | 3.2 s with no pointer movement (not while About is open or a corner menu is open or hovered) | `.ui.auto` fades out, **only with a mouse** (see below) |
| `clean` | `H` key, `?clean`, or while recording | every `.ui` hidden |

Brand (full kit at `/brand/`, tokens and components in `assets/brand/brand.css`): `#brand b` is "Dailies" in a small double-ruled box (`border:1.5px solid; border-radius:6px; outline:1px solid; outline-offset:-5px`). The title card's `.dater` is copied inline from `brand.css` (pieces stay self-contained): bone over the art, it thumps in on load and again when the loader hides (`stampDater()`). Numbers are always Instrument Serif; IM Fell's figures are old-style.

```css
.ui{transition:opacity .7s ease}
@media (hover:hover) and (pointer:fine){body.idle .ui.auto{opacity:0;pointer-events:none}}   /* never on touch: see Pitfalls */
body.clean .ui{opacity:0!important;pointer-events:none}
body.started #title{opacity:0;transform:translateY(12px)}
```

Phones: `viewport-fit=cover`, `env(safe-area-inset-*)` on the brand and the corner menu, `touch-action:none` on body.

### URL parameters (read once with `new URLSearchParams(location.search)`)

- `?clean`: start with the UI hidden and `started` set; skip the loader and any prompts.
- `?embed`: everything `?clean` does, plus no `history.replaceState`, and `DPR` capped at 1.25. The gallery hangs the newest piece live in an iframe with it (pointer events off, removed when scrolled away), so it must look good with no interaction and no sound.
- `?frame=4x5` / `?frame=9x16`: letterbox the canvas to that ratio inside the window (Instagram feed / Reel).
- `?hd`: force device pixel ratio 2.
- Piece-specific switches make captures reproducible. Reef has `?region=redsea`, `?night=1` and `?visitor=…`. Add the same kind of switch for any random or stateful choice you'll want to screenshot.

### Keys

`H` hide UI · `P` photo · `R` 15 s clip · `I` About · `F` fullscreen · `S` sound · `Esc` close panels, plus the piece's own keys. Ignore keys pressed with ⌘/Ctrl/Alt. Any handled key also counts as the first interaction.

### Debug hook

End the script with `window.__reef = { … }` (name it after the piece). Expose the state and actions a screenshot needs: `perf`, the main entity arrays, and `select()` / `feed()` / `applyRegion()` / `loaderOn()`. The headless script drives the page through it.

## 2. Rendering patterns that kept it fast and good-looking

**Sizing.** Put a `layout()` on resize that:
- sets `W, H` in CSS pixels. With `?frame=a x b`, fit the largest a:b box inside the window and size `#frame` to it.
- sets `DPR = min(devicePixelRatio, 2)`, or `max(…, 2)` with `?hd`. Make the canvas `W*DPR × H*DPR` and draw with `ctx.setTransform(DPR,0,0,DPR,0,0)`.
- derives a unit scale `U = clamp(sqrt(W*H)/960, .58, 1.5)`, so sizes and speeds look the same on a phone and a 4K screen.
- checks `portrait = H > W*1.1` and rearranges the composition for it. Don't just let it squash.

**Main loop.**

```js
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000; last = now;
  if (dt > .25) dt = .016;          // returning from a background tab
  dt = Math.min(dt, .05);           // never take a huge step
  update(dt); render(dt);
  perf.u = lerp(perf.u, t1 - t0, .05); perf.r = lerp(perf.r, t2 - t1, .05);  // smoothed ms, read headless
}
document.addEventListener('visibilitychange', () => { last = performance.now(); });
```

**Bake what doesn't move.** Draw static scenery once into an offscreen canvas (Reef's rock and coral canvas `RC`), then `drawImage` it every frame. Re-bake only when the layout or region changes.

**Expensive filters once, not per item.** Foreground depth-of-field: draw every near object sharp onto one scratch canvas, then apply a single `ctx.filter = 'blur(…)'` pass into the target. This took a region switch from 10.5 s to 0.15 s. Per-object `filter` blur is the slowest thing in canvas 2D.

**WebGL for light, 2D for shapes.**
- An **offscreen** WebGL canvas (`document.createElement('canvas')`, never added to the page) holds one fragment shader for water, caustics, sun shafts and fog.
- Each frame, `renderGL(); ctx.drawImage(glc, 0, 0, W, H)` draws it into the visible 2D canvas, then the 2D shapes go on top. There is only one visible canvas, so photos and recordings capture everything.
- Render it at a `glQuality` fraction of full resolution. That fraction drops by 20% whenever frames run slow for 2 s.
- Always handle context loss:

```js
glc.addEventListener('webglcontextlost', e => { e.preventDefault(); glOK = false; });
glc.addEventListener('webglcontextrestored', () => { glOK = initGL(); if (glOK) { sizeGL(); uploadTextures(); } });
```

  Everything must still draw, plainer, when `glOK` is false.

**Deterministic variety.**
- Use a seeded RNG (`mulberry32(seed)`) for layouts, so a region always looks the same and screenshots are comparable.
- Use `Math.random()` only for live behaviour.
- Drive variants from data tables. Reef has `REGIONS` (species), `HAB` (water colour, clarity, sand, rock style, land form) and `LANDS` (layout shapes). A new variant is then mostly a new table row.

**One colour grade everywhere.** A global saturation/contrast (`GRADE_S = GRADE_C = 1.1`) is applied in three places:
- the colour helper used by 2D drawing
- the baked canvases
- the shader, just before `gl_FragColor`

Declare those constants before anything that runs at load uses them. Otherwise `const` throws a TDZ error.

**Loader for heavy setup.**
- Show the loader, then start the work with `requestAnimationFrame(() => setTimeout(boot, 30))` so the loader actually paints first.
- Keep it up for a minimum time so it doesn't flash.
- Skip it under `?clean` / `?frame`.
- Make it worth looking at. Reef's loader shows the creatures that live in the chosen region.

**Realism came from layering.** Each element got several cheap layers rather than one clever one:
- creatures: body silhouette, a gradient for volume, an elliptical shading falloff, a rim light, a caustic ripple
- scenery: depth fog, near objects blurred, far objects desaturated
- motion: everything sways a little

## 3. Photo and clip capture (in the page)

```js
function photo() { canvas.toBlob(b => b && download(b, `dailies-001-reef-${stamp()}.png`), 'image/png'); }
function startRec() {
  const stream = canvas.captureStream(30);
  if (audio.on) audio.dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));   // WebAudio → MediaStreamDestination
  const mime = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E', 'video/mp4',
                'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
  const mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 14e6 });
  // collect chunks; onstop → download .mp4/.webm; add body.clean while recording; stop after 15 s; show a countdown toast
}
```

Photos only come out right if everything visible is drawn into `canvas`, which is why the WebGL layer is composited in rather than stacked on top. DOM overlays never appear in photos or clips.

- **Postcards.** When the UI is showing, `P` copies the frame into a new canvas and adds a band along the bottom: the series mark, the title, the date and what's in shot. In clean mode (`H`, `?clean`) it saves the bare frame.
- **Share links.** For something the visitor made, see 3r. Grow anything random from a seeded generator (`mulberry32`) and put the seed in the URL (`?seed=`, base 36). A Share button uses `navigator.share` on touch devices and the clipboard elsewhere. If the clipboard is refused, it shows the link in a selected read-only field. Avoid `prompt()`, which blocks the page.

## 3b. Sound: quiet, close, no music

The house sound is ASMR: small soft noises beside the ear over an almost silent, steady background that belongs to the place. `002-shards` and `003-aries` carry a small reusable engine, the `asmr` object: `init`, `at` (HRTF place), `s` (round tone), `n` (grain, brush or breath of noise), `bed` (loop).

- **No static.** Anything made of filtered noise above about 450 Hz is heard as hiss or static, even when quiet: rain, brushes, crackle, insects, breath. Make a short sound a soft round tone (`230 * (f / 600) ** .58` Hz with a 4 ms attack), a long one a low, faint hush under 420 Hz, and rain a loop of separate round drops (`patter()` in `007-heartwood`). Measure it: the median level across 1–8 kHz should stay under about -80 dB, at rest and while playing.
- **No swelling noise.** Looped noise whose level or filter slowly rises and falls sounds like surf, whatever it was meant to be (air, breath, wind). Only the sea gets that (Reef). Keep the bed steady and very low, and make the place out of small separate events: glass ticks, embers, bubbles, a brook, soil crumbs, a heartbeat. Make wind from many short leaf grains, never one long whoosh.
- Check for it: record 37 s with no touching and compare the 300–3000 Hz floor and how far it swells. Indoor and body pieces sit near -72 dB, and outdoor ones between -48 and -60 dB, with the swell under about 3 dB.
- No background melody, drone or voiced animal calls unless the piece is about them. Give each touch a material instead: paper, embers, dry earth, drops, glass, a hand sliding.
- Small mechanical sounds that follow the hand (the tick and bell of the Aries wheel) are liked. Leave them alone when reworking the rest.
- Shape every sound: 2–10 ms attack, most energy under 2 kHz, about 10% or less in 2–5 kHz, a lowpass over glass and metal. Square and sawtooth waves sound harsh here.
- Safari is silent on the first HRTF panner until its data has loaded. Start one panner at about zero volume in `init` and keep it running.
- Pink noise is far quieter than white at the same gain (about 2.6×), so brushes vanish under the bed unless you raise them.
- Don't make a panner for every grain: share one per gesture, or keep five fixed places for sounds that repeat while dragging.
- Measure it. Patch `AudioNode.prototype.connect` before the first tap so whatever goes to the destination goes to a recorder instead, play a scripted scene in WebKit, then compare loudness, peak, the biggest 10 ms jump and the energy per band with the old version. Beds sit around -35 to -25 dBFS RMS, and touches peak around -18 to -10.
- **Nothing on a timer, no stream of blips** (Seed and Hive, 2026-12-11). Random blips from a scheduler, periodic ticks and sine LFOs on a bed all read as "a loop". A piece has one quiet bed (the subject's own sound, such as a colony's hum), sounds that last only while the visitor does something (holding, fanning), one soft bell for each thing done (debounced, so two reports of one success ring once), and a few one-off moments played once (the swarm leaving, piping). Let a bed's partials wander by a random walk (new target level and detune every 1–5 s, slow glide) rather than with an LFO. Many actors doing the same thing make one sound, not one each: a whole send of foragers whirrs once leaving and once landing. Log every call (`sound.log`, time and name) and read the log over a full Just watch.
- **Phone speakers.** Anything under about 300 Hz is nearly lost on a phone. Give a low hum soft partials at 400–1,000 Hz (two close pitches per partial beat gently) and set `navigator.audioSession.type = 'playback'` before the AudioContext, or the silent switch mutes it.

## 3c. Just watch: a hands-free run of a guided piece

Pieces with steps can play themselves (`009-hand`, `010-brain`). The code is the same in both: look for `WATCH` in the page.

- Every line of words goes through one function, which starts a reading timer (words ÷ 3.1 per second plus 1 to 2 s, between 3.4 and 15 s) and swaps the instruction for a sentence of the story.
- When the time is up, the page does the step through the same state a visitor's touch changes, with a ring as the fingertip. Then it presses the button itself.
- Offer it on the title card and under the first words ("Or just watch"), and in the Menu. Pause and Next sit bottom left. A tap on the art pauses, and turning the subject waits. "Play it myself" hands over at the same step.
- Keep the screen awake (`navigator.wakeLock`). `?watch` starts it, `W` switches it, `N` is next, and Space pauses.
- Test the whole run untouched in WebKit and log each heading with its time, then test starting from Explore: the old scene is still current while the scene changes.
- **A real-time piece gets a guided path too** (Hive, "A year in the hive"). Each step is an object: `enter()` sets the season and hour it needs, `words()` gives the action line by sub-state, `glow()` draws the ring, `check()` says it is done, `explain()` gives the title, line and button, and `auto(dt, go)` returns where the fingertip goes and does the step when `go`. Steps that need holding for a while also give `busy()`, so Just watch keeps holding while the words change. While the guide is on, `say()` lets only the guide's own words through. A step that is not about the year puts the month back if the visitor turns the rim. Free-play controls (a season, Today, another place) end the guide, with a toast saying how to start it again.

## 3d. Reset view, and a card for every part

- **The same fingers do the same thing in every piece.** On a touch screen one finger never turns the subject: it does the step and taps parts. When one finger also turned the view, the parts kept moving while people tried to finish a step. Two fingers hold it: drag turns, pinch comes closer, twist rolls. A double tap beside it puts it back. A long one-finger drag that no step takes shows "Use two fingers to turn it" (`twoTip()`, at most every 8 s). A mouse has no second finger, so there a drag beside the glowing part still turns it. The `3d-body-modeling` skill's holding.md has the code.
- Anything that can be dragged, turned or zoomed gets a **Reset view** button. It appears beside Menu once the view has moved about 70 px or turned, and is always in the Menu and on key `0`. Check at every screen size that the view really can move away before calling a missing button a fault, and that the button covers no other control.
- In a lesson every part can be tapped, in the guided scenes too. The card sits in the top corner, the subject makes room, and the part lights up in a colour nothing else uses. The card says what the part does, then "Works with …" with links to those parts, then "In use when …" with an everyday example. It stays until it is closed, and a gold button goes back to the current step. See `NAMES` and `card()` in `009-hand` and `010-brain`.
- **A few numbers on each card.** Two or three chips under the words: the number in Instrument Serif, a small unit, and a short label ("7,000 litres / pumped a day"). Typical adult values, rounded, from the part's Wikipedia article, named in About. Never repeat a figure the words already give; list the card texts that contain numbers and swap those chips. Every body lesson has them (`const NUM` in its n.js, keyed like `NAMES`); leave a part out rather than give it a weak figure, and make figures that appear in two lessons agree. On a wide, short screen (`max-height:500px` and `min-width:700px`) the card widens to 540 px and the chips stand in a 140 px column beside the words (a two-column grid); the close × moves to the top of the words column, and a "Go back" button is pinned under the chips (`position:absolute`, with `min-height` on the card), or it pushes the card past the screen. Test every card, not only the ones you changed: open each with the page's `name(id)` and compare `scrollHeight` with `clientHeight` at 375×600 and 844×390.
- If a tap lands between two parts, look again within 24 px. Test that every card fits without scrolling at 375×600 and 844×390.

## 3e. Touch you can feel, and other ways to take part

- **Android:** `navigator.vibrate(10–35)`. **iPhone:** Safari has no vibrate, but a hidden `<input type="checkbox" switch>` ticks when a `<label>` tied to it gets a real tap, as the finger lifts. Holds and drags give nothing there, so let sound and movement carry those.
- The full module is `HP` / `feel()` in `011-heart` (also in `009-hand` and `010-brain`). The last script in `002-shards` and `005-prism` is a small version for the iPhone only.
- Don't call `preventDefault()` on a single-finger `touchstart` on the canvas: it cancels the click, and so the tick. Keep it for two fingers and for the outer 22 px.
- Put "Touch feedback" in the Menu, hidden where the phone can do nothing. The choice is kept in `localStorage['dailies-feel']` for every piece. Never vibrate during "Just watch", and never need it to play.
- Desktop tests only show that the switch changes. How it feels has to be checked on a real phone.
- **A real breath, as an extra** (`BLOW` in `012-lungs`): ask for the microphone only on a tap of a button that says what it is for, beside a way to do the step by finger. Measure loudness only, against the first 0.6 s of the room. Stop the track as soon as the step is done, the scene is left or the page is hidden. A refusal gets a kind line, never an error. Say in About that nothing is recorded or sent.
- Test it without a real microphone: replace `getUserMedia` in the page with noise from a `MediaStreamDestination`, quiet first and then loud, and check that `readyState` is `ended` afterwards.
- The visitor's own breath also sets a pace: hold while the air comes in, lift while it goes out, five times, and take the middle value.
- **Threads, nets and strings you feel** (a spring network, waves timed by distance, the direction shown, sounded and sent to the haptics), and walking a guided piece in WebKit with a shot per step, Next/Back with a true rewind, a real Sun and Moon per place, insects with their own signatures, and a designer that only builds real animals: `spring-webs.md` (from `034-silk`).
- Other ways in that worked in `011-heart`: the finger **is** the thing (press is the squeeze), the visitor's own pulse sets the pace, hold and let go is a breath, two big buttons in turn for running, and a still finger listens closer.

- **Wait 70 ms before a step takes a finger.** A second finger landing in that time means a pinch or a turn, not the step. Run the step's `down()` then, on the first move of 7 px or more, or on lift, whichever comes first. On touch every finger may do the step (`GLOW1` is true); with a mouse only one starting within `max(reach1 × 1.4, 80 px)` of the glowing part does.
- **Where the words say "anywhere", the step takes any touch.** Examples are a flat close-up, a screen-wide scrubber, or dimming the room. Elsewhere it takes only the glow.

## 3f. A course: ticks, the course map and a find-the-parts quiz

The body lessons form one course, outside in. One shared file, `cr.js` (in each lesson's sources, after `n.js`), adds:

- **Ticks, kept on the device only.** `win()` records the scene in `localStorage` under `dailies.course.v1`. Nothing is recorded under `?embed`. A visit still starts at the beginning. The title card offers "Continue: <scene>" when a lesson is half done, and "Find the parts" when it is finished.
- **The course map.** It sits under the scenes in the Scenes list: every lesson with ✓ when all its scenes are done, the current one outlined, and "Find the parts" and "Next lesson" beside it. Use links, not buttons, because the list's click handler treats a button as a scene.
- **Next lesson.** The last scene's end card says "Next lesson: X", and Explore becomes the second button. Just watch keeps to the lesson, because it presses the gold button by itself.
- **Find the parts** (`?review`, or the buttons above). It asks for six parts by name ("Find the liver") and checks the tap with `pick()`. A right answer opens the part's own card, with the verdict on top and "Next part" at the bottom. A wrong tap first gets "That is X. Try again"; a second miss lights the part. Missed parts drop to box 0 and come back first next time, and known parts come back less often.
  - Before asking, switch to the part's own view (`VIEWOF`). Check that it is really visible: at least three hits on a grid, kept away from the screen edges, where iPhone taps are lost.
  - Wait for the view to settle before checking.
  - In the quiz, a touch only taps or turns. Grabbing cords or dragging cells there makes taps vanish.
  - Words: "Find the X", but "Find its own artery" or "Find a little fat". Names written as questions become "the part for "what is it worth?"", and names that are verbs become "the part that takes the thumb out sideways".
- **A lesson built differently** passes a `QHOOK` with its own `ids`, `at(x, y)`, `label`, `show` and `todo`, like Hand, whose parts are named keys.

Accounts come later: device first, then sign-in by email code, merging the device's ticks into the account.

## 3g. Zoom through levels: the body, an organ, its cells

The lessons nest like a map: the whole body, then an organ's lesson, then that organ's close-up views (cells, filters, air sacs). One shared file, `dz.js` (after `cr.js`), joins them with the pinch people already use.

- **Pinch past the closest view to go in.** It wraps `nearer()`. Once the zoom is at its limit and the fingers keep spreading over a part that has a level below, a gold ring fills around the pinch with the words "Keep pinching: Go inside the kidney". When the ring is full (a further 1.65× spread), it goes in. Pinching out past the widest view fills it the other way, to come back out.
  - Leaving the page needs a longer pinch than changing the view (1.65× in, 2× out within a page, 2.6× out to another page), so an ordinary pinch to see the whole organ never throws you out.
  - Count a gesture as stuck at the limit when the zoom did not move the way the fingers asked, not when it did not move at all. Some views nudge their own zoom each frame.
  - The part that leads in is the one under the middle of the pinch when the limit is reached, or else the open card.
  - Once a page change has started, stop listening, or a second pinch can fire a second jump.
- **The same move without a pinch.** The card of any part with a level below gets a "Go inside …" button. A mouse wheel and the `+` key reach the same limit.
- **Where you are, and the way back.** A "Back out to the kidney" button sits bottom left, above Views, with a small path above it: "Body › Filter › One kidney filter". Back out goes to the part you came in from (a stack), or the level's own parent part when you arrived by the Views menu.
- **Between pages.** The whole body's parts open the organ's lesson with `?part=ID&from=020.ID`. The lesson starts in Explore with that part's card open in its own view, and pinching out past its widest view (or Back out) returns to the body with the part shown. Arriving skips the title card.
- **Inside a page.** A table per lesson maps a part to the first part of the level below (`in: { 8: 50 }`: kidney → knot of vessels), each close-up view to its parent part (`up: { knot: 8 }`), and names each level for the path (`nm`). Go there by switching to that part's own view (`VIEWOF`), even when the view you are in also shows it, or nothing visibly changes.
- **Levels must look like going in.** A close-up that is just a closer view of the same scene feels like nothing happened. Go to a different scale: the cells, not the same organ larger.
- Off in the quiz, during Just watch, in guided scenes and under `?embed`.

## 3h. What if: one body underneath, and how its parts answer each other

To show systems working together, run one small state model under the whole piece and let the visitor change one input. Body (No. 020) has it in `bs.js` and `wi.js` in its sources.

- **The model.** A handful of numbers (heart, breaths, carbon dioxide, sugar, insulin, adrenaline, warmth, water, where the blood goes). Each moves towards what its causes ask for, at its own speed: `v += (target - v) * (1 - exp(-dt * rate))`, often faster up than down. Inputs are a few switches (work, fright, sleep, a meal in the stomach). Tune it offline in Node against real resting and peak values before it goes in the page.
- **It drives the model you see.** When no scene is playing, the state sets the heartbeat, the breathing, the flush and the churning, so the picture and the numbers never disagree.
- **A chain of links.** Each link has a heading that says what to watch ("Watch the breaths speed up"), one sentence on why, the numbers it concerns, what travels now (a signal along a nerve, adrenaline or sugar round the blood), and a condition for when it has happened. **Then** appears only once it has happened.
- **Stop the clock while people read.** While a link's words and its Then are up, the model runs at about 3% speed. Otherwise the body races ahead and the next effect has already happened before its cause is explained.
- **Numbers at the side, on demand.** Only the rows the chain uses, highlighted while their link is up, with a small rising or falling arrow. Short labels (Heart, Breaths, CO₂, Sugar) so the column stays about 84 px wide on a phone; nudge the subject sideways while it shows, and keep it clear of any always-open menu on wide screens. Hide it when a card is open, and with no chain at all.
- **End with the visitor's choice.** A chain that has an input ends with a button that takes it away ("Stop running", "It was nothing"), so they watch the body settle; a loop ends by naming it ("A loop that keeps it steady").
- **Let the visitor be the input when they can.** A held breath is the visitor's own: a "Hold here" button they press for as long as they hold their breath, in real time (the only link that is not sped up). Give it `user-select:none`, `-webkit-touch-callout:none` and `touch-action:none`, capture the pointer, and end the hold on `pointerup`, `pointercancel` and `lostpointercapture`. Space does the same with a keyboard. Ask for a minimum (5 s) and say "Hold it a little longer" if it is shorter; after a long hold say "Breathe whenever you need to". Never ask for more, and say in the ending why not (hyperventilating first can cause a blackout).
- **A still link reads what happened.** After the visitor's part, a link can stop the clock and say what their own numbers did ("You held it for 9 seconds. Carbon dioxide rose from 40 to 43, but oxygen stayed at 98%"). Word it from the values: "stayed at" when unchanged, "only fell to" when it moved a little.
- **A set point you can move.** Some answers are not "back to normal" but "back to a new normal". A fever (Body's A germ) moves the thermostat itself (`set`, 37 to 38.5 °C): everything that used to aim at 37 (shivering, the skin's vessels, sweat) aims at `set` instead, so the body heats itself up with the same tools it uses in the cold, and when `set` falls back, the same sweat that cools a run breaks the fever. Show the set point as its own row ("Thermostat") beside the warmth, so the gap between them is what the visitor watches.
- **After changing the model, replay every chain and loop.** A shared model change (the fever moved the warmth rule) can quietly stall another chain's `ok`. Each one must still reach its end in WebKit.
- **Nothing on a timer may hide the words of a chain.** Free views often fade their words after a while; a running chain must count as a reason to keep them. Test a chain after waiting 20 s in the free view, not only straight after loading.

## 3i. Carry the state down a level and back

When a What if is running and the visitor goes into an organ (a card's "See it close up" link, or a pinch past the closest view), the organ lesson should show the same body, not a fresh one at rest. The lessons share `ca.js` for this.

- **Hand it over in `sessionStorage`**, one key (`dailies.carry.v1`): the model's numbers, the chain, its link and whether it has ended or been stopped, the lesson it is for, and a time stamp. The receiving page takes it once and removes it, and ignores it if it is for another lesson or older than ten minutes. Save on every way out: the level-change function, **and** any plain link to a lower level (a capture-phase click listener), because a plain `<a>` skips your own navigation code.
- **Each lesson says how the state shows in it**: a small table of the rows it cares about and a `go()` that sets its own levers each frame (Heart: the beat; Lungs: breaths and depth; Eye: pupil size; Skin: sweat or goosebumps; Step: walking). An `off()` puts them back.
- **A small panel at the side**: "From the whole body", the chain's name, its rows, and the same stop button as in the body ("Stop running"). Nudge the subject sideways on phones while it shows.
- **It gives way.** A guided scene, the quiz or Just watch turns it off; so does choosing the lesson's own pace. After a few seconds back at rest it removes itself but keeps the chain for the way back.
- **Back up, the chain resumes where it was**, or at its ending if the visitor stopped it below. Skip the arrival's usual "open the card of the part you came from" once, or it covers the chain's words.
- **Name clashes.** Shared files are concatenated into pages that already have short globals (`CA`, `CAP`). Give everything a long prefix (`CARRY`, `CARL`, …) and build every lesson after a shared change.

## 3k. Live links: what a part works with, drawn on the model

When a card is open, every part its "Works with" line names lights up gold, joined to the open part by a thread with a pulse running along it, and a small tag with the part's name that opens its card. The lessons share `lk.js`; it needs `places(id)` (points on a part), `inView(id)`, `glow()`, `dotAt()` and `scr()`.

- **Draw the thread over the model, not inside it.** Points or threads drawn in 3D got lost among vessels and bones in a whole-body view. An SVG line on top (gold, 1.6 px, with a brighter dash running along it) and a pill tag are always readable. The 3D side only adds a soft gold glow and a few sparkles on the linked part.
- **A tag is a link.** Tapping it does what tapping the underlined word does, so the visitor can walk round the body from part to part.
- **Where a thread ends matters.** The middle of a whole part can be far away (the middle of all the arteries is the pelvis). Use the middle of the part's points that are 70 to 200 px from the open part on screen, the front half of them only, so it lands on what shows. If the whole part is nearer than that, use its point nearest to 70 px, or a link from a follicle finds the other ovary.
- **Only parts that are in view.** A link to a hidden layer is skipped, not drawn to an invisible place.
- **Keep the glow on a linked part weak** (about a quarter of the open part's), and cap the sparkles at about 40 per part. Many large additive points stacked on a big part turn into a blaze.
- **Words like "left" and "right"** make poor tags: use the part's own name instead.
- **It gives way**: hidden while two fingers hold the model, in the quiz, during a level change, and in `?clean`.

## 3j. Swipes that send things somewhere

Steps like "Swipe the purple into the cells" fail if a bit only moves after the finger has stayed near it for several frames: a quick swipe passes over it, and a bit that does start can lose its push and drift back. Two rules:

- **Test the whole path.** On every move, find the bits within reach of the segment from the last finger point to this one (`clamp` the projection to 0..1), not just of the current point.
- **Once sent, it arrives.** Mark the bit (`b.go = 1`) and keep its push from fading until it is inside.
- Tune the reach to the goal: a step that needs 10 of 12 bits can take 3 to 5 per swipe; one that needs 38 of 46 can take about ten. Test a fast swipe (three moves, 16 ms apart) and a slow one with real pointer events, and compare with the old code.

## 3l. Loops that keep a number steady

A feedback loop is easiest to see when the visitor pushes one number off and the loop draws itself while it brings it back. Body's **Keep it steady** (in its What if menu) has five: Warmth, Sugar, Water, Breathing and Blood pressure. Its sources have it in `lp.js`, on top of the `bs.js` model.

- **Hold the answer back until the loop is drawn.** A gain in the model (`BS.g`, 0 to 1) multiplies every answering term (shivering, insulin, ADH, breathing for CO₂, the pressure reflex). It starts at 0, so the push shows plainly; the step that names the answer sets it to 1. Otherwise the body has corrected itself before the visitor has seen what went wrong.
- **Three roles, three colours:** Senses (blue), Decides (gold), Answers (coral). One part may do two ("Senses and decides": the pancreas). Each step adds one part and one arc; the last arc closes the ring and a pulse starts going round it.
- **Draw the ring over the model, in SVG.** Arcs between parts on screen bulge to one consistent side by `max(26 px, length × .3)` (a curve that flips side per arc reads as a scribble), with a dark underlay (`rgba(18,10,6,.62)`, 7 px) under a 3 px gold line and an arrowhead at the middle. A pale line on a pale body vanished. Tags sit on the side the data names and are nudged apart; the overlay dims while a card is open.
- **A steady band under the number.** In the numbers panel, a small bar shows the steady range and a marker for now, with "steady: 36.5 to 37.5". The visitor sees the push leave the band and come back into it.
- **Frame each loop.** Warmth and sugar span the whole body; water, breathing and pressure sit in the head, neck and chest, so they get their own `look()` (and a `wide` one for landscape, or the free view's wide framing overrides it).
- **Time speed per loop.** Slow systems (warmth, sugar, water) run at 3× so the return is seen in a few seconds; fast reflexes (breathing, pressure) at 1×.
- **The end names the loop, then offers What breaks it.** The same push with one link missing, stated as plain fact, no advice: cold water outruns it (below 35° is hypothermia); in type 1 diabetes there is no insulin answer; in diabetes insipidus no ADH; a long snorkel adds stale air the loop cannot fix; a slow pressure reflex leaves you grey and dizzy on standing (a short grey-out over the frame). The broken arc is drawn dashed with a small ×, and the pulse stops at it.
- **Do not carry a loop down a level.** A loop is its own lesson about the whole body; `caSave` skips it.
- **Comments in joined lines.** Code here is often several statements on one line. A `//` comment in the middle of one silently turns the rest of the line into a comment: the carbon dioxide update vanished and CO₂ stayed at 40 with no error. Use `/* */` inside lines, and grep for code after a `//` before building.

## 3m. The play kit: one goal line, Show me, goals, paths (next.js)
New pieces, and pieces reworked to play, use `next/next.js` (README beside it). It puts one goal line bottom left, just above the play controls: verb first, 12 words or fewer, changing the moment the goal is met. Under it are three layers: **Show me** (six steps or fewer), **Goals** (a list with "n of N", the next goal always named) and **Free play** (opens after the first find). After the first run it offers 2 or 3 **doors**, each a different order through the same goals. Stuck help comes at 8 s (the target pulses, a small hand shows the move) and at 20 s (a Show me button does that one step); never a timer. There is a **today** goal from the real date (`window.dailiesToday()`, which the app widget mirrors) and a finish screen (done, still unfound, next door). Progress is saved on the device only, under one localStorage key; every load starts at the beginning, with Continue offered.
- Points are finds, shown as "n of N". The piece calls `NX.meet(id)` whenever something is found; the kit rings the soft bell and gives the haptic tick.
- Pieces with sources replace `/*NEXT*/` with the file at build time. Single-page pieces keep it between `/*NEXT.JS*/ … /*END NEXT.JS*/`, refreshed with `node next/inline.mjs PAGE`.
- Check: `bash scripts/walkplay.sh 390 844 PIECE`, then again at 1280 800, in WebKit. Every Show me step, its explanation, the doors, each goal and the finish must have something glowing or the goal line on screen and uncovered.
- **The house layout** (Matt, 12 December: "Banner at top is annoying"). Popups never cover the art; information comes only on demand. The goal line is the only thing always on screen; nothing goes across the top but the mark and the piece's small readout. Explanations open from the line's ⓘ, or a tap on a creature, as a bottom sheet at most 34% of the screen high (More opens it), closed by a tap outside. Each piece exposes `subject()`, the screen rectangle of what is being explained, and the kit pans the stage (`stage`, or the piece's own `shift`) so it sits above the sheet: Follow one bee keeps her in view. Predict choices are chips above the line; the reveal is one sentence, the numbers behind ⓘ. Only the doors and the finish may be full panels, with ×. Stuck help is a pulse and a hand, never a box. Adopt the piece's own card with `NX.sheet(card, { keep })`; route its toasts to `NX.flash`.
- Layout check: `walkplay.sh` fails any panel but the doors or finish that covers over 34% of the screen or the subject's rectangle, and flags any in the top 12%. Run it at 390 844, 375 667 and 1280 800. A pan that only looks every 120 ms can let a moving creature slip under the sheet: keep a margin and ease up faster than back down.
- Lessons from Tide Pool: the goal box needs `pointer-events:auto` on its buttons (the box itself lets touches through). On a large screen it sits beside the controls, not above an open tools panel. Tips move up by `var(--nxH)`. Controls never fade while one of them glows. A guess is answered only once the fastest creature has actually answered the water.

## 3r. Sharing: the creation lives in the link (Koi, 2026-12-12)

What a visitor made (a koi, a web, a garden) travels as a short code after the `#` of the address. Nothing is uploaded, there is no server, and the fragment never reaches GitHub Pages. Opening the link puts the creation into the friend's own world (their weather, their time), never yours.

- **The link holds only the creation.** Pattern, colours, fins, size; the name only if it was typed (≤20 characters); no place, no time, no device id. Optional extras are opt-in toggles (Koi: "Add my pond" as a 4-letter code, "Hide her among twelve" as `f=1`). Two creations ride in one link joined by `.` (`#k=CODE1.CODE2&n=Name&m=Name`): that is the reply, "a pond for two".
- **Quantise, then code.** Read the painted canvas as a small grid of palette indices (Koi: 64×16 cells, 12 colours, centre-weighted vote per cell). More cells buy little: 128×32 lifted agreement from 95.6% to 97.2% and nearly doubled the length. Code the grid with a context-modelled binary arithmetic coder (each cell guessed from its left, upper and upper-left neighbours; bits spent only where the guess is wrong), add a mirror-symmetry flag, the options as small mixed-radix fields with cheap defaults, and a 6-bit checksum, then base64url. Koi over 200 random koi: mean 61 letters, p90 118, max 162; a plain variety 39 on average. Encode and decode take about 7 ms.
- **Draw it back smooth, and in plain JS.** Rebuild from the grid with each colour's signed distance to its edge, softened with a Gaussian (σ = 1.1 cells), a small lift (+0.22) for the colour of the cell itself, Catmull-Rom between cells, argmax, and one pixel of antialiasing. Plain JS on numbers gives the same pixels in Chrome and WebKit; canvas filters and `drawImage` scaling do not. Check it: decode the same codes in both engines and hash the pixels.
- **What you send is what you keep.** On Send, snap the creation to its link version and keep the grid with it (saved as the code `c` beside the PNG), so the friend sees exactly what the sender saw, re-encoding gives the same code (test: 200/200), and a koi that comes back in a reply is recognised as yours, not swum twice. Painting again drops the grid.
- **The sheet.** One bottom sheet (≤34% of the height): a thumbnail of the picture, the name, the link written out, the toggles, then **Send her** (`navigator.share`), **Copy the link**, **Save the picture**. Hide Send where `navigator.share` is missing. Build the `File` ahead of time and call `navigator.share` synchronously in the click, or Safari refuses it. Until the picture is ready, Send shares the link alone. With a picture, put the link in `text` too, because some apps drop the separate `url`. `AbortError` (the visitor closed the sheet) stays quiet; any other refusal falls back to copying. A soft bell (three sine partials, no hiss) and a tick when it is sent.
- **The picture.** 1080×1350 JPEG: the creation in its world, the Dailies mark top left (vermilion on dark), the kicker in small caps ("A koi for you", "A pond for two", "Can you find her among twelve?"), the name big in Instrument Serif, one line on what opening it does, the link as text, the round stamp. Wait for fonts with `document.fonts.load`, but cap the wait (1.5 s): headless and cold phones can take seconds.
- **The friend's side.** Read the hash after the visitor's own things are loaded, and again on `hashchange`. A welcome panel beside the corner tools (never across the middle): "A koi from a friend", one line with her name and variety, and **Make yours and send it back**, which opens the maker and, once released, opens the sheet with "pond for two" already on. A soft ring follows her for a few seconds. A broken code says "This koi link is cut short. Ask for it again".
- **A light challenge.** "Find my koi among twelve": eleven of the world's own and hers, the visitor's own creations held back until she is found, the welcome shows her picture, a wrong tap says "Not her. Look again", "Show me her" after 25 s, and the time it took at the end.
- **Off where it should be.** `?class` hides every send button and ignores links; `?embed` ignores links; `?clean` hides the welcome with the rest of the UI.
- **In the app.** The native bridge overrides `navigator.share` and hands picture, words and link to `UIActivityViewController` (do not add a default URL when the page gave none). The app's own scheme (`koi://pond#k=…`) opens it on the friend's koi via `.onOpenURL`, passing only the fragment, checked against base64url characters. The https link opens the app only with Associated Domains plus an `apple-app-site-association` file at the site root.
- **Tests.** Round trip of 200 random creations (random variety, strokes, mirror, options): fields equal, re-encode idempotent, still renders pixel-identical; code length mean/max; a fresh page opened on the link; `navigator.share` mocked (files, text, url), refused (falls back to copy) and aborted (sheet stays); WebKit at 390×844 and 1280×800 for fps and layout.

## 4. Rendering headless: the screenshot script

The built-in browser pane can lose WebGL for the whole session after a few GPU context losses. Use real headless Chrome over the DevTools protocol instead. The script is bundled: [scripts/shoot.mjs](scripts/shoot.mjs). It needs Node 22+ and Google Chrome.

```bash
node scripts/shoot.mjs <outdir> <w> <h> <dpr> "<url>" <name> ["<js before shot>"] [wait-ms]
```

- It uses software WebGL (`--use-angle=swiftshader`). That is slower than a GPU, but it always works and never loses context.
- It turns off GPU 2D canvas (`--disable-accelerated-2d-canvas`). Without that, `drawImage` from offscreen canvases comes back blank or garbled headless.
- A width under 600 emulates a touch phone.
- The page's errors and warnings are printed, so it doubles as a smoke test.

Serve the repo first (`python3 -m http.server 8731` from the root, in the background), then:

```bash
# desktop + phone of every variant, in parallel
for r in redsea hawaii caribbean; do node shoot.mjs shots 1280 800 1 "http://localhost:8731/001-reef/?region=$r&clean" d-$r "" 5000 & done; wait
node shoot.mjs shots 390 844 2 "http://localhost:8731/001-reef/?region=hawaii&clean" m-hawaii "" 5000

# drive the page, then read state back: the JS's return value is printed
node shoot.mjs shots 1280 800 1 "http://localhost:8731/001-reef/?region=hawaii" switch \
  "(async()=>{await new Promise(r=>setTimeout(r,3500)); __reef.applyRegion('eastpacific'); return __reef.loaderOn()})()" 1000

# frame-time budget (swiftshader is slower than a real GPU; compare runs, don't read the absolute numbers)
node shoot.mjs shots 1280 800 1 "http://localhost:8731/001-reef/?clean" perf \
  "(async()=>{await new Promise(r=>setTimeout(r,4000)); return JSON.stringify(__reef.perf)})()" 3000
```

Then **look at the PNGs** with the Read tool. Shrink them first so they're cheap to view, and crop to inspect detail:

```bash
sips -Z 760 shots/d-hawaii.png --out shots/s-d-hawaii.png
sips -c 700 1100 shots/big.png --cropOffset 200 500 --out shots/crop.png
# several variants on one contact sheet, laid out by headless Chrome (no Python needed)
node scripts/sheet.mjs shots/sheet.png 2 shots/d-*.png --w 1400 --label
```

[scripts/sheet.mjs](scripts/sheet.mjs) writes a small HTML grid of the images and shoots it with `shoot.mjs`. Cells keep the first image's aspect ratio.

To check a before/after, copy the old file to `_before.html` next to the new one, shoot both with the same URL parameters, and compare.

Keep screenshots in a scratch folder, never in the repo.

## 5. Thumbnail and Instagram stills

Shoot at half size with dpr 2. You get exactly the target pixels and the layout of a real-size screen.

```bash
P="http://localhost:8731/001-reef/?region=indopacific&clean"
node shoot.mjs shots 1200 750 2 "$P" cap-thumb "" 7000 &
node shoot.mjs shots 540 675 2 "$P&frame=4x5" cap-ig-day \
  "(async()=>{const r=__reef; r.feed(r.W*.45,r.H*.3); await new Promise(f=>setTimeout(f,4000)); return 'fed'})()" 5000 &
node shoot.mjs shots 540 675 2 "$P&frame=4x5" cap-ig-night \
  "(async()=>{document.getElementById('bNight').click(); await new Promise(f=>setTimeout(f,7000)); document.getElementById('toast').classList.remove('on'); return 'night'})()" 5000 &
wait
sips -s format jpeg -s formatOptions 88 -z 750 1200 shots/cap-thumb.png --out assets/thumbs/001-reef.jpg           # 1200×750 gallery + og:image
sips -s format jpeg -s formatOptions 92 shots/cap-ig-day.png   --out instagram/001-reef/001-reef-instagram-day.jpg   # 1080×1350
sips -s format jpeg -s formatOptions 92 shots/cap-ig-night.png --out instagram/001-reef/001-reef-instagram-night.jpg
```

- Set up the moment before the shot: feed the fish, switch to night, select a creature. Then clear any toast.
- Use `?clean` so no UI is in frame.
- Check every image's size with `sips -g pixelWidth -g pixelHeight`.

For a whole carousel, list the variants in `instagram/NNN-slug/variants.json` and render them all with [scripts/kit.mjs](scripts/kit.mjs). It adds `&clean&frame=4x5` to each URL, shoots at 540×675 dpr 2 (so exactly 1080×1350), runs three at a time and saves a JPEG next to each PNG. `--story` makes 1080×1920 instead.

```bash
# variants.json: [{ "name": "01-day", "q": "region=redsea&night=0", "js": "<optional, runs before the shot>", "wait": 6000 }, ...]
node scripts/kit.mjs shots/kit "http://localhost:8731/NNN-slug/" instagram/NNN-slug/variants.json
node scripts/sheet.mjs shots/kit/sheet.png 4 shots/kit/*.png --w 1600 --label   # check them all at once
```

Pin anything random with URL parameters (`night=0`, a `seed=`) so a re-shoot gives the same picture.

Then the branded cards, from `instagram/templates/card.html` via [scripts/cards.mjs](scripts/cards.mjs): a cover (the best still mounted on paper, stamped with the number), an end card and a story. The post is cover → stills → end card.

```bash
node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 001-reef Reef 2026-12-05 001-reef-01-indopacific-day.jpg "A living aquarium, grown from code"
# → instagram/001-reef/001-reef-00-cover.jpg, 001-reef-99-end.jpg, 001-reef-story.jpg
```

The logo family is generated by `brand/logo.py` (fontTools; set `DAILIES_FONTS` to a folder with IMFeENsc28P.ttf and InstrumentSerif-Regular.ttf from github.com/google/fonts). `SHOOT_CLEAR=1 node shoot.mjs …` makes a transparent PNG.

`instagram/NNN-slug/caption.md` holds:
- which images go in the post, and in what order
- how to record a Reel: `?frame=9x16&clean`, sound on, press R, then interact
- the caption: two or three short paragraphs, how to play, "link in bio", "made with" techniques, and about 10 hashtags

## 6. Editing a big single file safely

Make many exact replacements in one pass with a Python script that insists each anchor is unique. A wrong anchor then fails loudly instead of editing the wrong place:

```bash
python3 -I - <<'EOF'
p='001-reef/index.html'; s=open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
rep("old exact text", "new text")
open(p, 'w').write(s); print('ok')
EOF
```

## 7. Before publishing

- [ ] Every variant screenshotted at 1280×800 and at 390×844@2, with no errors printed.
- [ ] Portrait composition looks deliberate, and nothing overlaps the corner menu or the brand mark.
- [ ] `perf` stays comfortably inside the 16 ms frame budget.
- [ ] `?clean`, `?embed`, `?frame=4x5`, `?frame=9x16` and `?hd` work. The `PIECES` entry has `room`, `line`, `medium` and `how`. `H`, `P` and `R` work.
- [ ] The About panel names the techniques.
- [ ] The WebGL-off path still draws.
- [ ] Title card fades on first interaction, and the controls step back when idle.
- [ ] No control sits on the subject or where a finger has to drag. Use the corner menu in [corner-menu.md](corner-menu.md).
- [ ] At every step, someone who reads only the heading knows what to do, and the thing to touch is glowing within 2 seconds. A wrong touch gets a short tip, not silence.
- [ ] Try to get lost: turn the subject away, pick the wrong view, tap instead of drag, let go too soon. Each one recovers by itself.
- [ ] Reload half-way through: it starts at the title with nothing done.
- [ ] Every panel opened and read: Menu, Scenes, Views, About, one card in each view. A scene function named like its description once put code in the Scenes list.
- [ ] Every card read as shown, not in the source: no `[word|12]` left as text. When a fault is in a part that pieces share, fix it in the earlier pieces too.
- [ ] Someone who goes on swiping or tapping after a step is done does no harm. One-finger turning stays off for about 1.6 s after each step.
- [ ] Played through in **WebKit** at iPhone size, not only Chrome. The `3d-body-modeling` skill has a runner (`scripts/test/run.sh`) that works for any piece with a debug hook.
- [ ] A 3D subject can be held: two fingers turn and roll it, a pinch comes closer, a double-tap beside it sets it straight. It looks right from every side, cut ends included.
- [ ] `og:image` is an **absolute** URL to the thumbnail.
- [ ] Replacing a thumbnail that is already live? GitHub Pages serves it with `max-age=600` and phones keep it longer, so bump the piece's `v:` in `PIECES` (the gallery adds `?v=N`) and add the same `?v=N` to its `og:image`. Point the gallery's own `og:image` at the newest piece.
- [ ] Accessibility: panels are `role="dialog"`, `inert` while closed, take focus on open, give it back on close, and trap Tab. Shortcuts ignore keys typed into sliders and Space/Enter on focused buttons. `prefers-reduced-motion` slows time (dt × .65) and thins particles. Focus rings are visible (`:focus-visible`), even on buttons styled with `all:unset`.

## 8. Publish (GitHub Pages)

1. Add the piece to the **top** of `PIECES` in the gallery `index.html` (no, slug, title, date, room, line, blurb, tags), and a dated line to `LATELY`. Add a row to `README.md`.
2. Commit and push to `main`. Pages serves from the branch root. A `.nojekyll` file stops Jekyll from processing the site.
3. Wait for the build, then check the live site:

   ```bash
   h=$(git rev-parse HEAD); for i in $(seq 30); do s=$(gh api repos/OWNER/REPO/pages/builds/latest --jq '.status+" "+.commit'); [ "$s" = "built $h" ] && break; sleep 10; done
   for u in "" NNN-slug/ assets/thumbs/NNN-slug.jpg; do curl -s -o /dev/null -w "%{http_code} $u\n" "https://SITE/$u"; done
   node shoot.mjs shots 1280 800 1 "https://SITE/NNN-slug/?clean" live "JSON.stringify(__reef.perf)" 6000
   ```

For Dailies specifically:
- Repo: `dailies-art/dailies-art.github.io`. Site: https://dailies-art.github.io/.
- `werth-code` pushes as a collaborator.
- Repo settings and the Pages API need `GH_TOKEN=$(gh auth token --user dailies-art) gh api …`.
- The repo's `CLAUDE.md` has the house conventions.

## Pitfalls we hit

- **The first tap after a pause did nothing on iPhone**, on every piece, for weeks. After a few seconds idle, `.ui.auto` faded out; the next tap woke it, and Safari treats a tap whose hover makes hidden content appear as a hover only, so the click is dropped. Fade idle controls only with `@media (hover:hover) and (pointer:fine)`. Waking on `pointerdown` instead does not help. Test it in the iOS Simulator: load, wait 10 s, tap a corner button once.

- A helper that scaled positions by depth (`DEPTH * z`) also scaled negative "in front of the glass" values, which drew giant blades. Guard sentinel values: `z < 0 ? z : DEPTH * z`.
- Shapes meant to be natural looked man-made (an arch read as Stonehenge). Use lumpy outlines, irregular spacing and a rough texture style for natural rock. Keep the smooth style with a sheen for boulders only.
- Small or thin, dark features vanish under fog and blur (Red Sea sea fans). Make them bigger, nearer and brighter than seems right, and give branching fans a translucent fill between the branches.
- A variant needs a different **layout**, not just a different palette. Users notice the composition first.
- To rename a GitHub repo you need admin rights on it. Pushing as a collaborator is not enough.
- The heading's gesture glyph exists only for `pull` (an arrow aimed by the step's `hint()`), `stroke` (the swipe ⇄), `tap` and `hold`. Any other value, such as `g: 'swipe'`, shows an empty gold disc. Use `pull` for a swipe in one direction.
- A step that waits for a choice (which side, which path) must guard its `hint()`, `goal()`, `down()` and `step()` until the choice exists. Otherwise the first frame, or the space key, reads an undefined path and throws.
- A short timed bridge between actions still gets an action heading: "Watch breakfast go in", not "Breakfast".
- For the polish pass, shoot every lesson's title card, each scene and Explore at 390×844 and 844×390, put them on contact sheets, then check the tallest phone in the simulator. Most faults show only side by side.
- **Older iPads lag on pixels, not script.** An iPad Pro 12.9 at 2× is 5.6 million pixels a frame; with 4× antialias and see-through layers the graphics chip, not the script (under 1 ms), sets the pace. Start inside a pixel budget (3.2 million: about 1.5× on a 12.9-inch iPad, still 2× on phones), turn antialias off when the canvas is big and dense (`antialias: devicePixelRatio < 1.5 || innerWidth*innerHeight*4 <= 1.7e6`), and leave `preserveDrawingBuffer` off (a photo calls `render()` and copies the canvas in the same task).
- **Judge speed once a second, both ways.** Step the pixel scale down 15% after two slow seconds (down to .75×), keep the step only if the frame time drops by 7% or more, otherwise undo it and stop: pixels were not the limit (Low Power Mode caps at 30 and looks exactly like a slow chip). Step up 12% after three fast seconds, never above a level that was slow. Never run the simulation twice per frame unless below 30 fps. `?perf` shows fps, scale and antialias; `?q=1` forces a scale for tests.
- Test a speed controller with a fake slow chip: wrap `render` with a busy-wait proportional to `canvas.width*canvas.height` (pixel-bound) and with a fixed one (not pixel-bound), and watch it settle in both.
- Walk every lesson step by step before publishing (`scripts/walkthrough.js`). For each step heading it checks four things: the heading starts with the action (Tap, Swipe, Hold, Pull, Watch…, or an explanation with a button), the next thing glows within 2 seconds, the glow is on screen and not under the words or controls, and no errors. The first run found 24 breaks in 278 steps, mostly headings like "And out" or "Once more" between two actions. When you rename a heading, rename its key in `TOLD` too, or Just watch loses its story words.
- In a test, a press you fake (`KSP = true`) carries into the next step for a frame and finishes it before anything can glow. Clear it inside `say()`, not after.
- A "tap one of the moving things" hint must point at one on screen, nearest the middle, not the first in the list.
- In zsh, `$names` with spaces is one word: build lists for scripts as arrays.
