# Instagram — No. 003 · Aries

**Post:** a carousel of nine slides, in order: the cover `003-aries-00-cover.jpg`, the seven stills, then the end card `003-aries-99-end.jpg`. Stills:

1. `003-aries-01-leo-sky.jpg` — the lion by candlelight, over its stars and full of night sky
2. `003-aries-02-taurus-three-lights.jpg` — the bull under three lights, cyan, magenta, yellow and black, nearly over its stars
3. `003-aries-03-scorpio-sky.jpg` — the scorpion in the sky, Antares at its heart
4. `003-aries-04-aries-sky.jpg` — the ram, first sign, by candlelight
5. `003-aries-05-sagittarius-three-lights.jpg` — the archer drawing his bow, three shadows
6. `003-aries-06-pisces-sky.jpg` — the two fishes tied by their cord
7. `003-aries-07-cancer-sky.jpg` — the crab with its great claw raised

To re-render them: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/003-aries/ instagram/003-aries/variants.json`, then copy each JPEG in as `003-aries-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 003-aries Aries 2026-12-07 003-aries-01-leo-sky.jpg "Twelve shadow puppets for the zodiac"`.

**Story:** `003-aries-story.jpg`, with a link sticker to https://dailies-art.github.io/003-aries/ in the empty space at the bottom.

**Reel:** on a phone, open `…/003-aries/?frame=9x16&clean`, turn on sound (S), press R, fling the ring of signs so it spins and clicks into place, watch the next creature walk on, then tilt until its shadow covers the stars and they ring. Spin again for a second sign if there's time.

## Caption

No. 003 — Aries ♈︎ and the eleven that follow

A shadow puppet for every sign of the zodiac. Spin the wheel and the ram walks off; the bull walks on, then the twins, the crab, the lion, the maiden, the scales, the scorpion, the archer, the sea-goat, the water-bearer and the fishes. Each sign's real constellation waits inside the wheel, with its dates around the ring. Move the light until the shadow covers every star (Aldebaran becomes the bull's eye, Regulus the lion's heart, Spica the maiden's ear of wheat), and the creature fills with night sky and tells you about its sign.

There are three lights, red for fire, green for earth, blue for water. Where one is blocked the shadow is cyan, magenta or yellow; where all three are, it's black. Tap a shadow and the creature calls: a bleat, a low, a roar.

Live in your browser → link in bio

Made with: a WebGL2 shader for soft shadows from three coloured lights, twelve puppets built from spline tubes, star positions from their real coordinates, device tilt, the microphone and the Web Audio API.

#zodiac #astrology #constellations #shadowpuppets #shadowplay #creativecoding #generativeart #webgl #interactiveart #dailyart
