# Instagram — No. 003 · Aries

**Post:** a carousel of eight slides, in order: the cover `003-aries-00-cover.jpg`, the six stills, then the end card `003-aries-99-end.jpg`. Stills:

1. `003-aries-07-candle-shadow.jpg` — one candle, the ram's shadow alone, the four stars of Aries caught and joined
2. `003-aries-01-three-lights.jpg` — three lanterns, the engraved hands and the ram in cyan, magenta, yellow and black
3. `003-aries-05-shadow-only.jpg` — the same, hands hidden: only the coloured shadows
4. `003-aries-04-far-lamps.jpg` — the lanterns carried away, the three rams pulled apart
5. `003-aries-03-candle.jpg` — by candlelight, hands and shadow
6. `003-aries-06-leo.jpg` — the wheel turned to Leo, the other fire sign

To re-render them: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/003-aries/ instagram/003-aries/variants.json`, then copy each JPEG in as `003-aries-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 003-aries Aries 2026-12-07 003-aries-07-candle-shadow.jpg "Hand shadows for the ram, by three coloured lights"`.

**Story:** `003-aries-story.jpg`, with a link sticker to https://dailies-art.github.io/003-aries/ in the empty space at the bottom.

**Reel:** on a phone, open `…/003-aries/?frame=9x16&clean`, turn on sound (S), press R, wait for the hands to fold into the ram, then tilt the phone slowly so the three shadows slide apart and back together until the stars ring. Finish with a bleat (Space or tap the hands).

## Caption

No. 003 — Aries ♈︎

Hand shadows for the ram, first sign of the zodiac. Two engraved hands fold into a ram that blinks, chews and bleats, and three lanterns throw its shadow onto a zodiac wheel: red for fire, green for earth, blue for water. Where one light is blocked the shadow is cyan, magenta or yellow; where all three are, it's black. Air is the fourth element, and it's your breath: blow on the flames and they shiver and go out.

Tilt your phone or drag the lanterns until the ram's shadow catches the four stars of Aries: Hamal, Sheratan, Mesarthim and 41 Arietis. Turn the wheel to any sign to hear its key and read its element, ruler and brightest star. The sun marker shows where the sun is today.

Live in your browser → link in bio

Made with: a WebGL2 shader for soft shadows from three coloured lights, engraved hands drawn in Canvas 2D, device tilt, the microphone and the Web Audio API.

#zodiac #aries #shadowpuppets #handshadows #creativecoding #generativeart #webgl #interactiveart #astrology #dailyart
