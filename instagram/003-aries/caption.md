# Instagram — No. 003 · Aries

**Post:** a carousel of seven slides, in order: the cover `003-aries-00-cover.jpg`, the five stills, then the end card `003-aries-99-end.jpg`. Stills:

1. `003-aries-05-candle-sky.jpg` — by one candle, the ram's shadow fits the stars and fills with night sky
2. `003-aries-04-candle.jpg` — the same candle, the shadow not there yet, the engraved ram waiting round the four stars
3. `003-aries-01-three-lights.jpg` — three lights for fire, earth and water: the ram in cyan, magenta, yellow and black
4. `003-aries-02-in-the-sky.jpg` — three lights, fitted: the ram goes up among the stars
5. `003-aries-06-leo.jpg` — the wheel turned to Leo, the other fire sign

To re-render them: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/003-aries/ instagram/003-aries/variants.json`, then copy each JPEG in as `003-aries-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 003-aries Aries 2026-12-07 003-aries-05-candle-sky.jpg "Fit the ram’s shadow to the stars"`.

**Story:** `003-aries-story.jpg`, with a link sticker to https://dailies-art.github.io/003-aries/ in the empty space at the bottom.

**Reel:** on a phone, open `…/003-aries/?frame=9x16&clean`, turn on sound (S), press R, wait for the ram to trot in, then tilt the phone slowly until its shadow slides over the engraved ram and the stars ring. Switch to the candle (L) for a second night if there is time.

## Caption

No. 003 — Aries ♈︎

A shadow puppet for the ram, first sign of the zodiac. A cut-out ram on a rod trots onto a zodiac wheel; you only ever see its shadow. The four stars of Aries (Hamal, Sheratan, Mesarthim and 41 Arietis) wait in the sky, drawn round with the outline of a ram. Move the light until the shadow fits the outline, and the ram fills with night sky and goes up among the stars. Each night it waits somewhere new.

There are three lights, red for fire, green for earth, blue for water. Where one is blocked the shadow is cyan, magenta or yellow; where all three are, it's black. Air is the fourth element, and it's your breath: blow on the flames and they shiver.

Live in your browser → link in bio

Made with: a WebGL2 shader for soft shadows from three coloured lights, a ram puppet built from spline tubes, device tilt, the microphone and the Web Audio API.

#zodiac #aries #shadowpuppet #shadowplay #creativecoding #generativeart #webgl #interactiveart #astrology #dailyart
