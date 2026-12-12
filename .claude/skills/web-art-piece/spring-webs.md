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
