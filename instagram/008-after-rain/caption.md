# Instagram — No. 008 · After Rain

**Post:** a carousel of ten slides, in order: the cover `008-after-rain-00-cover.jpg`, the eight stills, then the end card `008-after-rain-99-end.jpg`. Stills:

1. `008-after-rain-01-birch.jpg` — chanterelles, ceps and fly agarics in a Scottish birch and pine wood, joined to the tree roots below
2. `008-after-rain-02-threads.jpg` — rain on a Welsh pasture, threads gathering under the turf
3. `008-after-rain-03-pasture.jpg` — fairy ring mushrooms, field mushrooms and scarlet waxcaps
4. `008-after-rain-04-beech.jpg` — shiitake, enoki and the moonlight mushroom on a fallen beech in Japan
5. `008-after-rain-05-moonlight.jpg` — the same log at night: the moonlight mushroom glows
6. `008-after-rain-06-after-fire.jpg` — burn morels, Pyronema and bonfire cups after a wildfire in Oregon
7. `008-after-rain-07-truffle.jpg` — black truffles under an oak in Périgord, with a red cage and a devil's bolete
8. `008-after-rain-08-termites.jpg` — the giant termite mushroom in Zambia, growing from the termites' own gardens

To re-render the stills: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/008-after-rain/ instagram/008-after-rain/variants.json`, then copy each JPEG in as `008-after-rain-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 008-after-rain "After Rain" 2026-12-12 008-after-rain-01-birch.jpg "What the mushrooms are doing underground" "center 30%"`

**Story:** `008-after-rain-story.jpg`, with a link sticker to https://dailies-art.github.io/008-after-rain/ in the empty space at the bottom.

**Reel:** on a phone, open `…/008-after-rain/?frame=9x16&clean&auto` and the threads, the rain and the mushrooms come by themselves. Press R for a 15-second clip (H brings the dock back). Add `&place=beech` (or `meadow`, `burn`, `truffle`, `termite`) for another place. Sound on.

## Caption

No. 008 — After Rain 🍄

A mushroom is only the fruit. The fungus is the threads underneath, and they can live in the ground for years before anything shows.

So here is the ground, cut open. Lead the threads through the soil until two of them meet, then on to what they live on: a birch root, a rotting log, charcoal, a termite's garden. Wait for the right month. Hold the cloud. After the rain, the threads tie themselves into knots, and the mushrooms come up.

Six real places and eighteen kinds, from chanterelles in Scotland to a mushroom in Zambia with a cap up to a metre wide. Each has a card with its pH, its warmth, its water and its season, and where the numbers come from. When nobody has measured it, the card says so.

Headphones on: close rain, soil ticking as the threads grow, a small pop when the first one breaks the surface.

Not a guide to eating wild mushrooms.

Live in your browser → link in bio

Made with: threads that grow tip by tip and look for food, mushrooms turned on a lathe in WebGL, a soil shader, scenes painted for four seasons, and sound made live with the Web Audio API.

#mushrooms #mycelium #fungi #mycology #flyagaric #chanterelle #truffle #creativecoding #generativeart #interactiveart #webgl #asmr
