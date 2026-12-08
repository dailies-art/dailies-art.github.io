# Instagram — No. 009 · Hand

**Post:** a carousel of ten slides, in order: the cover `009-hand-00-cover.jpg`, the eight stills, then the end card `009-hand-99-end.jpg`. Stills:

1. `009-hand-01-inside.jpg` — half skin, half clear: the cords that bend the fingers and the muscle they come from
2. `009-hand-02-apple.jpg` — an apple, held with all five
3. `009-hand-03-apple-inside.jpg` — the same grip with the skin clear
4. `009-hand-04-pointing.jpg` — pointing: a cord on the back straightens one finger
5. `009-hand-05-pencil.jpg` — a pencil, held with three
6. `009-hand-06-muscle.jpg` — the small muscles of the palm
7. `009-hand-07-blood.jpg` — one heartbeat on its way to the fingertips
8. `009-hand-08-rope.jpg` — a hook of four fingers on a rope handle

The stills come from the states in `variants.json`. They were shot in WebKit on a real GPU: headless Chrome draws this piece too slowly to finish the fades.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 009-hand Hand 2026-12-13 009-hand-01-inside.jpg "Pull a cord, and a finger bends" "center top"`

**Story:** `009-hand-story.jpg`, with a link sticker to https://dailies-art.github.io/009-hand/ in the empty space at the bottom.

**Reel:** on a phone, open `…/009-hand/?frame=9x16&clean` and swipe across the skin, then pull the cords one by one. Or add `&auto&layer=cords` and the hand plays by itself. Press R for a 15-second clip (H brings the dock back). Sound on.

## Caption

No. 009 — Hand ✋

Hold your forearm and wiggle your fingers. Something is moving in there. It is the muscle that moves them, and it reaches each finger by a long cord.

So here is a hand you can see into. Swipe across the skin and it turns clear. Pull a cord and its finger bends. Open a fist from the back, hold an apple, a pencil and a bag, and mend the one fingertip that will not bend. Then find the pulse at the wrist, tap along with your own, and watch each beat run to the fingertips.

The bones, muscles and arteries are a real anatomical model, traced from MRI scans of a volunteer in Japan.

Headphones on: a palm over skin, a cord sliding like silk, a slow heart, and a harp string for every finger.

Live in your browser → link in bio

Made with: an open anatomical model set moving in WebGL, light that passes through skin, nails shaped to each fingertip, and sound made live with the Web Audio API.

Model: BodyParts3D, © The Database Center for Life Science, CC BY 4.0.

#anatomy #hand #humanbody #tendons #learnanatomy #scienceart #medicalillustration #creativecoding #interactiveart #webgl #generativeart #asmr
