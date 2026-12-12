# Spring-network webs, waves you can feel, and walking a guided piece in WebKit

Learned building `034-silk` (sources in `plans/silk-src/src/`, mostly `c-web.js`, `d-listen.js`, `h-ui.js`). Use it for any thread, net, string or membrane the visitor touches and feels.

## The network

- **Knots and threads in flat typed arrays** (`X Y Z VX VY VZ M IM`, springs `SA SB L0 K KD ON`). About 2,200 springs for a 28-spoke, 32-turn orb. Each thread kind has its own stiffness: spokes and frame stiff (`K` high), sticky spiral soft and stretchy, so a wave runs fast along a spoke and dies out sideways.
- **Tension only:** `if (L <= L0) continue`. Silk pulls, never pushes; a slack thread just hangs. Damping only on the stretching speed along the thread (`KD = 2·ζ·√(K·m)`), plus a little air.
- **600 substeps a second**, symplectic Euler, a fixed `h = 1/600`. On a phone this costs about 1 ms a frame for 2,200 springs; frame p95 measured 2 ms in WebKit at 390×844 and 1280×800.
- **Every web must be tied so it cannot move as a whole.** A tension-only net with no anchor pulling one way has a free mode: any blow shifts it for good, and it slowly crumples (Darwin's bark spider's web tied only from above sank into a bowl, then folded when a dragonfly hit it). Tie the bottom corners down and out to something fixed. Check: `bad()` max drift from rest stays under ~3 units after a minute of plucks.
- **Settle once, then call that rest:** 900 substeps with extra damping, then copy `X → X0`. Plucks, prey and the shiver all measure from rest.
- **A half-built web:** threads not yet laid are `ON[s] = 0`. A tether (`TETH = 400`, a spring from each knot to its rest place, plus damping) holds the part that is built still while she lays the rest; release it when the web is done. Lay a thread by ramping `ON` 0 → 1 over a few frames, or it snaps.
- **Mass where things land:** `addMass(node, m)` splits the prey's weight between the two knots of the thread it hit (and `addMass(-m)` when it is cut free). A dragonfly at 2.4 against a fly at 0.5 sags the web visibly without breaking it.

## Listening, and feeling it in the finger

- The finger rests on a knot (`listenAt`). Each frame `listenSample` reads that knot's speed; an **onset** is a jump well above the running floor. Each onset becomes one pulse: strength from the jump, sharpness from how fast it rose.
- A fly sends quick sharp pulses down its spoke (struggle at ~22 Hz in bursts); a leaf one soft sag. People tell them apart by feel at once, which is the lesson.
- **Direction:** which spoke is shaking most (sum of speed along each spoke's first knots) is the direction to the prey. Show it as a gold shiver on that spoke, magnified ×3 on screen (`VIS`); pan the sound by the spoke's angle; on the app, send it to Core Haptics.
- **Timing by distance:** the wave reaches the hub later from farther out; send each pulse when it arrives at the finger, never when it starts.
- **Outputs, in order of what exists:** native app → `webkit.messageHandlers.dailies.postMessage({t:'hx', k:'p'|'c', e:[[t, intensity, sharpness]…]})`, played with `CHHapticPatternPlayer`; Android → `navigator.vibrate(ms)`; iPhone Safari → the hidden switch tick (section 3e). All behind the "Touch feedback" switch; never during Just watch.

## Building it with her

- Each step is one action (hold her in the breeze, drag down the Y, tap the frame points, drag spokes out, circle out, circle in). Lay the first few spokes by hand (`HAND`), then she finishes them; the spiral takes `TURNS` circles of the finger.
- **A circle guide in SVG must be two arcs.** One arc whose start and end are the same point draws nothing, and one from a point to itself plus a hair is ambiguous and lands off centre. `M cx+r cy A r r 0 1 1 cx-r cy A r r 0 1 1 cx+r cy`.
- Guides show unless a finger is down, a change is playing, or Just watch has queued moves. A change that waits for the visitor (cast in the dark, swing at the late moth) sets `CHG.ask` so its guide still glows.
- Steps that only watch ("Watch her lay the rest of the spokes") need no glow; the moving spider is the thing to look at.

## Backgrounds baked small

- Bake the place at 1/7 size, then scale up. A plain bilinear upscale of 7× shows a grid on any thin dark detail (palm fronds turned into a mosaic). Upscale in two steps, each drawn four times offset by ±0.5 source pixel with `globalCompositeOperation = 'lighter'` and alpha 0.25 on a cleared canvas: a tent blur that reads as real depth of field. (Plain source-over at 0.25 four times darkens to 68 %.)

## Walking a guided piece in WebKit, with shots

- `wk.swift` (scratch) opens a `WKWebView` at a size, runs a JS file as an async function body, and treats `webkit.messageHandlers.q.postMessage('!snap path.png')` as "save a snapshot" (2× at 390 wide); any other message prints as a `LOG` line.
- `walk.js` drives Just watch place by place: logs each step change with its time, snaps it, snaps the fourth find, records how long each step took to glow, and prints `DONE place … bad=[nan, maxDrift] frame={med,p95,max,fps}` and a `NOGLOW` list. `STUCK` after 45 s on one step.
- A URL flag the page itself reads (here `?dot`) changes every place in the run, not only the last shot: keep page flags out of the walker's own query.
- Run phone and desktop sizes in parallel; each takes 8–10 minutes for six places.

## Time you can run: Next, Back, fast forward and a true rewind

- **Physics never takes a bigger step.** Fast forward multiplies the time to simulate, then runs more of the same small steps (`physics(d, cap)`: h = 1/600 s, at most 24 a frame at 1×, 48 when faster). A bigger dt blows a tension-only spring web apart.
- **Rewind plays back a record, not the physics backwards.** Every 0.2 s store a snapshot: the step, the build position as one number (`buildB()`: 0 line … 6 built, with the fraction of the current stage), the spider's place and mode, the clock. Rewinding walks the record back and rebuilds the threads from scratch for that number (`applyB`), so they come up again in the order she laid them. Letting go cuts the record there and resumes from that snapshot. Fractional history indices: `Math.floor` before setting `length`, or a RangeError.
- **Next = do the step as she would, quickly**: set 4× and perform the step's own action (`act(id)`), so it looks like her work, not a jump cut. Back rewinds at 8× to the first record of the previous step. Keep the clock calm during Next (a minute a second), or the sky flashes through a day.
- Transport bar sits above the play row in the corner menu: ‹ Back, ◀◀ (hold), a thin timeline you can drag back along, ▶▶ (hold 4×, 8× after a second, tap to latch), Next, and a Moon button. Keys `,` `.` step and `[` `]` hold to rewind or run.
- Headless Chrome on a busy machine may give 2 frames a second: tests that wait in real time then see nothing move. Drive the page's own `tick(1/30)` from the test with 30 ms waits, and render once before a shot.

## A real sky for a place

- Low-precision Sun and Moon (the SunCalc formulas, after Meeus) from latitude, longitude and the visitor's own `Date.now()`: altitude, azimuth, the Moon's lit fraction and which side is lit. 60 lines, no library.
- Night strength from the Sun's altitude (`clamp((2 − sunDeg)/10)`); moonlight multiplies by the lit fraction, so a new Moon night is starlight only. Threads blend to silver by moonlight; dew grows through the night and glints at sunrise.
- Recompute the sky only when the clock has moved more than 15 s; set the key to −1e15 to force it.
- A night-only hunter keeps to the night: if the clock is in daylight, jump to 75 minutes after civil dusk and say so in a toast. Its "Dawn" button becomes "Before dawn" (the Sun 13° down, rising).

## Insects with their own signatures

- One table per insect: drawn length in cm, real wingbeat Hz (for the sound under a resting finger), a slower shake frequency the web can carry, strength, mass, and how she answers (`bite`, `long` bite at once, `wrap` first from a distance, `bleed` then wrap). Habitat lists per place pick what lands.
- Big insects spread over several knots and can tear threads; the tear calls the same repair the visitor's two-finger tear does: walk to the gap, spokes first, then the spiral.

## A designer that only builds real animals

- Rows of choices, each with a one-line meaning. A rule list returns the first mismatch with a gentle reason, the nearest real choice and a one-tap fix button; only a clean design builds. The closest real species (with a sourced line, good at / hard for) is chosen by rules, not by distance in a feature space, so the card always names a real animal. The design then drives the same engine: the place her silk belongs to, the place scaled by (her length / the place spider's)^0.8, her drawing spec.

## Controls that must stay usable on a phone (Silk, 2026-12-12: "the controls are not available sometimes")

- **Never dim the dock while a finger is on the art.** Silk added `body.touch` on a canvas `pointerdown` and removed it in a *capture-phase* `pointerup` only when the pointer map was empty, but capture runs before the canvas's own handler deletes the pointer, so after the first touch the dock stayed at 25 % with `pointer-events:none` for good. A mouse never sets it, so desktop tests never saw it. Don't build such a state; if one is needed, clear it on `pointerup`, `pointercancel` and `touchend` without conditions.
- Every idle rule (opacity, pointer-events) goes inside `@media (hover:hover) and (pointer:fine)`, including the ones nested in size queries.
- One way on at a time: when the words at the top carry their own button, the bar's Next hides (checked when the words or a card change, not only on a frame timer).
- **The control audit** (`audit.js`, WebKit, `?coarse` to take the phone paths on a Mac): for every step of every place, after a synthetic touch tap (`new PointerEvent('pointerdown', {pointerType:'touch', …})` on the canvas), mid-Next, at 8×, rewinding, at night, with each panel, a card, a toast and Just watch: each visible control's centre must hit-test to it (`document.elementFromPoint`), with opacity ≥ 0.97 up its ancestors, pointer-events not none, not disabled, Menu present, exactly one Next. Run at 390×844, 375×667 and 1280×800.

## Touch and sound on an iPhone, the house way

- Wrap the canvas and the main buttons in `<label for=hpSw>` (the switch trick, `hpFeel` from 011-heart): a real tap ticks as the finger lifts, on every iOS. A scripted `label.click()` ticks only before iOS 26.5; keep using it for arrivals, but skip it within 150 ms of a real tap on a wrapped element (or it ticks twice), and keep ticks ≥ 75 ms apart.
- A pattern a single tick can carry: a near arrival is one tick, a far one two ticks 85 ms apart (the side is in the sound); while a finger rests near a struggling insect, ticks come 700 ms apart far off and 90 ms on top of it.
- `label.textContent = …` wipes a label laid inside a button: lay it again after changing the words.
- Sound: one-shot voices go through a pool (at most 24; the oldest fades out) and disconnect every node on `onended`, since WebKit keeps connected nodes alive. Resume the context on `touchend`/`click`, on `pageshow`, on `visibilitychange`, and from `onstatechange` whenever it is not `running` (iOS uses `interrupted`). A wingbeat under 300 Hz is inaudible on a phone speaker: add a softer partial two octaves up at the same beat. Touches measured at -21 to -14 dBFS peak.

## The goal line, Hold and a designer that never blocks (Silk, 2026-12-12)

- **Goal line instead of a banner** (plan 021's play kit): one line, bottom left, just above the controls and inside the corner column (so it moves with it): a glow dot, the goal (verb first, 12 words at most), an in-step count ("3 of 7"), a 2 px strip for the steps, **Why?**, and the one Next. The step's longer words live in a sheet that opens on Why? and by itself when a step has finished (the explanation steps), sits above the corner, and closes on any pointerdown anywhere (a capture listener that does not stop the tap). On a desktop with the step list always open, the sheet takes the list's place while open. A tip or nudge takes the goal line's place for a moment.
- Keep what must clear the corner (toast, popups, the why) on one CSS variable, the corner's height from the bottom (`--cLB`, from a ResizeObserver). On a phone held upright the scene sits between the brand and the corner, a little smaller on a short phone, so the why never covers it.
- **Hold, not a long press on the subject.** A finger held on the spider covers her. A **Hold** button (bottom left) rests a virtual finger where the step needs it (on her for a line, on the middle to feel) while pressed, and lets go on pointerup, pointercancel or lostpointercapture. Steps that need a hold accept only a virtual finger (`FING.virt`: Hold or Just watch); a real finger resting on the web still plays the hum and the ticks, and the goal line says "Keep a finger on Hold, bottom left." Its release must not count as a tap (no pluck). No rings on the subject invite a finger there; the Hold button glows instead.
- **A designer never blocks.** Every mix builds; the checks stay, but as a kind, true line on her card after she is built ("No known spider has these together: … The closest real one is …"), with an optional "Make her like a real spider" that applies every fix in turn (each of the 1,680 mixes reaches a real one within 12 fixes). Scale the place to her (`plcK`, clamped) for every kind, not only the orb, and give a tiny spider tiny prey.
- Her card: a name built from her choices, the closest real species, good at and hard for her, her finds (counted where each catch ends, saved with her design), "Change her"; it opens by itself once when her silk is ready, from the Menu, and from a quick tap on her. A card is capped to the space above the corner and scrolls.
- **Real-time timers and fast tests:** a `setTimeout` that sets her mode (`SP.mode = 'hub'` 900 ms after the web is done) fired in the middle of a later catch when the page was run forward with `tick()`. Guard such timers on the state they expect. A forward-run test must also yield (`await wait(40)` per two simulated seconds) so the page's own timers fire.
- **The design test** (`design.js`, WebKit): 200 random mixes plus 2 mm and 5 cm with every silk and body; each is built with the real Build button, run hands-free with Just watch and `tick()` until she catches something, then her card is checked (name, closest, good/hard, finds, the odd line iff no real spider has her mix), closed, reopened from the Menu and by a tap on her, the record checked for the widget, and every control hit-tested.
