# Instagram — No. 004 · Koi

**Post:** a carousel of fourteen slides, in order: the cover `004-koi-00-cover.jpg`, the twelve stills, then the end card `004-koi-99-end.jpg`. Stills:

1. `004-koi-01-pond.jpg` — the pond: koi over the stones, lily pads, maple leaves on the water
2. `004-koi-02-feeding.jpg` — a handful of food, and the koi rising to it
3. `004-koi-03-hand-in-the-water.jpg` — a finger held still in the water, and the curious ones come to look
4. `004-koi-04-rain.jpg` — rain on the pond
5. `004-koi-05-studio.jpg` — the studio: painting a Showa, and what a judge would call it
6. `004-koi-06-snow.jpg` — snow falling, settling on the lily pads, the first ice at the edges
7. `004-koi-07-night.jpg` — night, and the light of a stone lantern on the water
8. `004-koi-08-frost.jpg` — a hard frost: the pond freezing in from the edges, the koi deep and slow in the open water
9. `004-koi-09-spring.jpg` — spring: cherry petals on the water
10. `004-koi-10-summer.jpg` — summer: lilies in flower and dragonflies over the pond
11. `004-koi-11-golden-hour.jpg` — golden hour: the sun low, the light gold and the shadows long
12. `004-koi-12-heron.jpg` — a heron's shadow passing over, and the koi scattering from it

To re-render the stills: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/004-koi/ instagram/004-koi/variants.json`, then copy each JPEG in as `004-koi-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 004-koi Koi 2026-12-08 004-koi-02-feeding.jpg "Paint your own koi, and let it go"`.

**Story:** `004-koi-story.jpg`, with a link sticker to https://dailies-art.github.io/004-koi/ in the empty space at the bottom.

**Reel:** on a phone, open `…/004-koi/?frame=9x16&clean`, turn on sound (S), press R. Hold a finger still in the water for a few seconds while the koi come up to nibble, then lift it and drag it fast through the water so they scatter. Feed them once (Space, or H to bring the dock back) and end on the koi gulping the pellets. For a second Reel, add `&weather=snow` or `&weather=storm` (or press W to go through the weathers).

## Caption

No. 004 — Koi 🎏

Look down into a garden pond at the start of winter. Koi drift over the stones, under lily pads and the last maple leaves. Touch the water and the rings spread and cross; the light on the bottom bends with them. Hold a finger still and the curious ones come up to look, and nibble.

It opens in the weather outside your window, right now: sun and drifting cloud shadows, rain, thunder, snow settling on the lily pads, fog, a lantern at night. Below freezing the ice creeps in from the edges, and the koi go deep and slow and stop eating, as real koi do in winter. The sky is real as well: the sun stands where it is for you, so the shadows swing round through the day and stretch gold at dusk, the night has tonight's moon, and the season follows the date — cherry petals, dragonflies, maple leaves, bare branches. Now and then a heron's shadow crosses the water, and the koi dive.

Then paint your own. Start from a real variety or a blank fish, paint it in the colours breeders use (hi, red; sumi, black; shiro, white; ki, yellow), choose its scales, its shine and its fins, and a small judge tells you what it would be called: Kohaku, Showa, Tancho, or Kawarimono, the class for koi that fit no other. Name it and let it go. It stays in your pond.

Live in your browser → link in bio

Made with: a water surface moved by the wave equation, refraction and caustics in a WebGL2 shader, koi built as bending meshes with their patterns wrapped round them, a few simple urges for swimming, live weather from Open-Meteo, a solar-position formula for the sun and moon, and the Web Audio API.

#koi #koipond #nishikigoi #japanesegarden #pond #creativecoding #generativeart #webgl #interactiveart #shader #weather #heron
