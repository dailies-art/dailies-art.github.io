# Instagram — No. 003 · Aries

**Post:** a carousel of nine slides, in order: the cover `003-aries-00-cover.jpg`, the seven stills, then the end card `003-aries-99-end.jpg`. Stills:

1. `003-aries-01-leo-night.jpg` — 1 August: the Sun in Leo (by the stars, Cancer); the lion's shadow lights up Capricornus
2. `003-aries-02-aries-night.jpg` — 5 April: the Sun at the top of the wheel in Aries, really in Pisces; the ram's shadow full of Virgo
3. `003-aries-03-sagittarius-ophiuchus.jpg` — 7 December, the day of the piece: the Sun in Sagittarius, really in Ophiuchus, the thirteenth
4. `003-aries-04-total-solar-eclipse.jpg` — 12 August, the total eclipse of the Sun seen from Spain and Iceland: the Moon over the Sun, the whole wheel gone dark and full of stars
5. `003-aries-05-taurus-night.jpg` — 5 May: the bull, with Libra and Scorpius in its shadow
6. `003-aries-06-copper-moon.jpg` — 3 March, the total eclipse of the Moon: the full Moon copper in the night, between the two fishes
7. `003-aries-07-cancer-solstice.jpg` — 21 June, the solstice: the crab, tender · protective · nurturing, with the Milky Way's heart in its shadow

The stills are in daylight (`variants.json` adds `day`). To re-render them: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/003-aries/ instagram/003-aries/variants.json`, then copy each JPEG in as `003-aries-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 003-aries Aries 2026-12-07 003-aries-01-leo-night.jpg "Your sign, in light and shadow"`.

**Story:** `003-aries-story.jpg`, with a link sticker to https://dailies-art.github.io/003-aries/ in the empty space at the bottom.

**Reel:** on a phone, open `…/003-aries/?frame=9x16&clean&day` (the piece opens at night; `&day` starts it in daylight), turn on sound (S), press R, and turn the wheel slowly under the Sun from spring to winter: the creatures walk off and on as each sign comes round, the words over the Sun and round the night write themselves in, and the shadow fills with that night's stars. Then turn on to 12 August and let go: the Moon slides over the Sun and the wheel goes dark. End by tapping the Sun: the middle of the wheel turns to night and all thirteen constellations glow.

## Caption

No. 003 — Aries ♈︎, in light and shadow

Your star sign is where the Sun stood on the day you were born. Here the Sun is a light at the top of a gilt zodiac wheel, and you turn the year beneath it: the ram walks off, the bull walks on. Over the Sun, in red, are the sign's gifts as the old almanacs had them (bold · pioneering · courageous); round the night, in blue, its faults (rash · impatient · quarrelsome). Tap a word to see where it comes from. The creature's shadow falls across the wheel just as the night does, and lights up the stars that are up all night.

The inner band shows the constellations as they really lie today. The signs were fixed two thousand years ago, and the Earth's slow wobble has shifted the sky by almost a sign since, so on most birthdays the Sun is really in the constellation before yours. And there's a thirteenth: Ophiuchus, the serpent-bearer, which the Sun crosses from 30 November to 17 December. Today it's there.

The Moon races round as you turn, and the four eclipses of 2026 are marked on the rim. On 12 August the Moon covers the Sun and the whole wheel goes dark; on 3 March the full Moon turns copper.

Put in your birthday and see where the Sun really was, then go and find your own stars: on your birthday they're behind the Sun, about half a year later they're up all night.

Live in your browser → link in bio

Made with: a WebGL2 shader for soft shadows, the Sun's and Moon's positions from short formulas, 120 stars from their real coordinates, twelve puppets built from spline tubes, and the Web Audio API.

#zodiac #astrology #constellations #eclipse #fullmoon #ophiuchus #shadowpuppets #creativecoding #generativeart #webgl #interactiveart
