# Instagram — No. 005 · Prism

**Post:** a carousel of nine slides, in order: the cover `005-prism-00-cover.jpg`, the seven stills, then the end card `005-prism-99-end.jpg`. Stills:

1. `005-prism-01-table.jpg` — the table in play, lit green, the ball trailing every colour at once
2. `005-prism-02-rainbow-road.jpg` — the ball riding the rainbow road over the top
3. `005-prism-03-white-light.jpg` — red, green and blue knocked down: white light
4. `005-prism-04-prism.jpg` — all seven lit: Prism, two balls and the table in every colour
5. `005-prism-05-tunnel.jpg` — the ball riding the rainbow tunnel under the glass
6. `005-prism-06-starlight.jpg` — all three stars lit: Starlight, and the bumpers score double
7. `005-prism-07-shift.jpg` — a shift: a black hole and a drifting bumper arrive, the light turned by a tilt

To re-render the stills: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/005-prism/ instagram/005-prism/variants.json`, then copy each JPEG in as `005-prism-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 005-prism Prism 2026-12-09 005-prism-02-rainbow-road.jpg "Pinball on a rainbow road" "center 8%"` (the last argument keeps the top of the arch in the cover's crop).

**Story:** `005-prism-story.jpg`, with a link sticker to https://dailies-art.github.io/005-prism/ in the empty space at the bottom.

**Reel:** on a phone, open `…/005-prism/?frame=9x16&clean`, turn on sound (S, or H to bring the dock back first), press R, then play: hold the right side to launch, catch it, and shoot up the right so it rides the rainbow round. For a guaranteed finale, record a second clip from `…/005-prism/?frame=9x16&clean&lit=6` and ride one more lap to set off Prism.

## Caption

No. 005 — Prism 🌈

A pinball table adrift in space, with a road of light in seven colours arching over the top. Shoot the ball up the right and it rides the rainbow round and drops back to your flipper. Every lap lights the next colour, and the whole table glows with it, red through to violet.

Knock down the red, green and blue targets and they mix to white light, the way light really does, which lights a colour too. Shoot the turning rainbow ring and the ball drops into a glass tunnel under the table, rides it over the top and comes out at your flipper. There's a spinner, and three stars to roll over for Starlight.

And it won't stay still. Every thirty seconds the table shifts: a black hole that bends your shots, a drifting bumper, a centre post, the tunnel closing up, and each shift runs the game 1% faster. Tilt your phone and the light turns round the spectrum. Light all seven and the table breaks into the whole spectrum: a second ball, double score, and a jackpot for every lap, for thirty seconds.

Two big round buttons, one either side: left flipper, right flipper. Hold the right one to pull back the plunger. Until you press, the table plays itself.

Live in your browser → link in bio

Made with: a small pinball engine written from scratch (seven hundred physics steps a second, flippers as spinning capsules), a rainbow road drawn as one curve offset seven times, a tunnel along a spline, a table that rearranges itself, light that follows the tilt of your phone, a camera that follows the ball, neon in canvas 2D, and sound synthesised with the Web Audio API.

#pinball #rainbow #arcade #neon #creativecoding #generativeart #gamedev #interactiveart #javascript #physics #synthwave #webgame
