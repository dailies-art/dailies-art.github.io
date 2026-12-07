# Instagram — No. 006 · Night Walk

**Post:** a carousel of nine slides, in order: the cover `006-night-walk-00-cover.jpg`, the seven stills, then the end card `006-night-walk-99-end.jpg`. Stills:

1. `006-night-walk-01-ocelot.jpg` — an ocelot on a log by the water, caught in the torch, its reflection below
2. `006-night-walk-02-owl.jpg` — a spectacled owl on a mossy branch, eyes shining back
3. `006-night-walk-03-kinkajou.jpg` — a kinkajou climbing a trunk by a tree hole
4. `006-night-walk-04-tapir.jpg` — a lowland tapir among the ferns at the water's edge
5. `006-night-walk-05-macaws.jpg` — by day: a pair of scarlet macaws on a branch
6. `006-night-walk-06-day.jpg` — by day: squirrel monkeys crossing under a palm
7. `006-night-walk-07-journal.jpg` — the field journal: twenty of fifty-two species found over six walks

To re-render the stills: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/006-night-walk/ instagram/006-night-walk/variants.json`, then copy each JPEG in as `006-night-walk-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 006-night-walk "Night Walk" 2026-12-10 006-night-walk-01-ocelot.jpg "The Amazon by torchlight, or by day" "center 40%"`

**Story:** `006-night-walk-story.jpg`, with a link sticker to https://dailies-art.github.io/006-night-walk/ in the empty space at the bottom.

**Reel:** on a phone, open `…/006-night-walk/?frame=9x16&clean`, turn sound on (S, or H to bring the dock back first), press R, then hold and slide to sweep the torch slowly through the trees until eyes shine back. Headphones help: every call is placed where it is in the forest. For a sure find, add `&spawn=ocelot` (or any animal's id) to the address; add `&day` to start in daylight.

## Caption

No. 006 — Night Walk 🔦

The Amazon after dark, lit only by your torch. Drag around the forest, up into the canopy, down to the water, side to side, and sweep the light through the trees. Look for eyes shining back.

Hold the light on an animal and it's yours: a field card opens with where it lives, what it eats and how it lives, and it goes into your journal. There are fifty-two species, and each turns up about as often as it would on a real night walk: bats and tree frogs most nights, a kinkajou one night in four, an ocelot one in twenty, a jaguar almost never. Switch to ultraviolet and the scorpions glow.

Then press the sun, and day breaks over the same forest: shafts of light through the canopy, and a different cast, with macaws, toucans, squirrel monkeys, giant otters, hummingbirds and blue morphos.

Find everyone in one place and a star rises, lights up the whole forest and is yours to keep. Then you walk on.

Every forest is new: a forest stream, a riverbank, flooded forest or dry ground, in clear air, mist or rain, under tonight's real moon, with different trees, plants and animals. Turn the sound up for the night chorus: insects, tree frogs, owls, potoos and, if you're lucky, howler monkeys far off. By day it's cicadas, doves and the screaming piha.

Live in your browser → link in bio

Made with: a forest grown from a seed in four parallax layers, one WebGL shader for the torch, the daylight, shadows, eyeshine and water, fifty-two animals sculpted in code and furred hair by hair, each with its own behaviour, real rarity for every species, and a night chorus synthesised with the Web Audio API.

#amazon #rainforest #nightwalk #wildlife #nocturnal #creativecoding #generativeart #interactiveart #webgl #javascript #naturalhistory #jungle
