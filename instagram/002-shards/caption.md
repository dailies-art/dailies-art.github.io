# Instagram — No. 002 · Shards

**Post:** a carousel of eleven slides, in order: the cover `002-shards-00-cover.jpg`, the nine stills, then the end card `002-shards-99-end.jpg`. Stills:

1. `002-shards-05-rose-twelve.jpg` — a twelve-fold rose window at midday
2. `002-shards-01-cathedral-noon.jpg` — cathedral glass, shattered, sun behind
3. `002-shards-02-rose-dawn.jpg` — an eight-fold rose at dawn
4. `002-shards-03-sea-noon.jpg` — sea glass, pale and cold
5. `002-shards-04-opal-dusk.jpg` — opal glass glowing at dusk
6. `002-shards-06-paper-dawn.jpg` — cut-paper colours at dawn
7. `002-shards-07-struck-six.jpg` — a blank pane broken five times with six-fold symmetry
8. `002-shards-08-midnight-moon.jpg` — midnight blues by moonlight
9. `002-shards-09-cathedral-dusk.jpg` — cathedral glass at dusk

To re-render them: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/002-shards/ instagram/002-shards/variants.json`, then copy each JPEG in as `002-shards-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 002-shards Shards 2026-12-06 002-shards-05-rose-twelve.jpg "A stained-glass window you break with a tap"`.

**Story:** `002-shards-story.jpg`, with a link sticker to https://dailies-art.github.io/002-shards/ in the empty space at the bottom.

**Reel:** open `…/002-shards/?frame=9x16&clean&layout=blank&sym=8`, turn on sound (S), press R, then tap the pane five or six times to break it into a rose, and drag to turn the pattern while it records.

## Caption

No. 002 — Shards 🪟

A stained-glass window that lives in your browser. Every pane is real light passing through glass: a sky, a sun and drifting clouds bent by hammered, seedy and antique glass, then caught in the dust of the room. No images, just geometry and one shader.

Tap to crack it. The cracks run until they hit the lead, and the new shards take new colours. Turn on symmetry and every strike repeats round the centre, so a few taps build a rose window. Drag to turn the pattern, tilt your phone to move the light, hold a pane to recolour it, and turn the light from dawn to moonlight. The light outside starts at the hour where you are.

Live in your browser → link in bio

Made with: WebGL2, polygon fracture by half-plane clipping, refraction through procedural glass, god rays, bloom and the Web Audio API.

#generativeart #creativecoding #webgl #stainedglass #glassart #shaders #proceduralart #dailyart #interactiveart #mosaic
