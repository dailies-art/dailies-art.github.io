# Instagram — No. 006 · Night Walk

**Post:** a carousel of seven slides, in order: the cover `006-night-walk-00-cover.jpg`, the five stills, then the end card `006-night-walk-99-end.jpg`. Stills:

1. `006-night-walk-01-ocelot.jpg` — an ocelot on a log by the water, caught in the torch, its reflection below
2. `006-night-walk-02-owl.jpg` — a spectacled owl on a mossy branch, eyes shining back
3. `006-night-walk-03-kinkajou.jpg` — a kinkajou climbing a trunk by a tree hole
4. `006-night-walk-04-tapir.jpg` — a lowland tapir among the ferns at the water's edge
5. `006-night-walk-05-journal.jpg` — the field journal: twenty of forty-two species found over six nights

To re-render the stills: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/006-night-walk/ instagram/006-night-walk/variants.json`, then copy each JPEG in as `006-night-walk-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 006-night-walk "Night Walk" 2026-12-10 006-night-walk-01-ocelot.jpg "The Amazon after dark, by torchlight" "center 40%"`

**Story:** `006-night-walk-story.jpg`, with a link sticker to https://dailies-art.github.io/006-night-walk/ in the empty space at the bottom.

**Reel:** on a phone, open `…/006-night-walk/?frame=9x16&clean`, turn sound on (S, or H to bring the dock back first), press R, then hold and slide to sweep the torch slowly through the trees until eyes shine back. Headphones help: every call is placed where it is in the forest. For a sure find, add `&spawn=ocelot` (or any animal's id) to the address.

## Caption

No. 006 — Night Walk 🔦

The Amazon after dark, lit only by your torch. Drag around the forest, up into the canopy, down to the water, side to side, and sweep the light through the trees. Look for eyes shining back.

Hold the light on an animal and it's yours: a field card opens with where it lives, what it eats and how it lives, and it goes into your journal. There are forty-two species, and each turns up about as often as it would on a real night walk: bats and tree frogs most nights, a kinkajou one night in four, an ocelot one in twenty, a jaguar almost never. Switch to ultraviolet and the scorpions glow.

Every reload is a new night: a forest stream, a riverbank, flooded forest or dry ground, in clear air, mist or rain, under tonight's real moon, with different trees, plants and animals. Turn the sound up for the night chorus: insects, tree frogs, owls, potoos and, if you're lucky, howler monkeys far off.

Live in your browser → link in bio

Made with: a forest grown from a seed in four parallax layers, one WebGL shader for the torch, shadows, eyeshine and water, forty-two animals drawn in canvas 2D, each with its own behaviour, real rarity for every species, and a night chorus synthesised with the Web Audio API.

#amazon #rainforest #nightwalk #wildlife #nocturnal #creativecoding #generativeart #interactiveart #webgl #javascript #naturalhistory #jungle
