# Instagram — No. 007 · Heartwood

**Post:** a carousel of ten slides, in order: the cover `007-heartwood-00-cover.jpg`, the eight ages, then the end card `007-heartwood-99-end.jpg`. Stills:

1. `007-heartwood-01-seed.jpg` — a seedling in fireweed after a fire, its roots wrapped in fungus
2. `007-heartwood-02-sapling.jpg` — a deer and a Roosevelt elk browsing beside the sapling
3. `007-heartwood-03-young-tree.jpg` — a black bear peeling a strip of bark
4. `007-heartwood-04-giant.jpg` — a bald eagle on its nest above the canopy
5. `007-heartwood-05-ancient.jpg` — a spotted owl, and a marbled murrelet with its one egg on the moss
6. `007-heartwood-06-standing-dead.jpg` — a pileated woodpecker, shelf fungus, and an owl in the woodpecker's hole
7. `007-heartwood-07-fallen-log.jpg` — mushrooms and a banana slug on the log
8. `007-heartwood-08-nurse-log.jpg` — young hemlocks, their roots reaching over the log

To re-render the stills: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/007-heartwood/ instagram/007-heartwood/variants.json`, then copy each JPEG in as `007-heartwood-<name>.jpg`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 007-heartwood "Heartwood" 2026-12-11 007-heartwood-03-young-tree.jpg "950 years in the life of one tree" "center 70%"`

**Story:** `007-heartwood-story.jpg`, with a link sticker to https://dailies-art.github.io/007-heartwood/ in the empty space at the bottom.

**Reel:** on a phone, open `…/007-heartwood/?frame=9x16&clean&life` and the tree lives its whole life by itself, in about 70 seconds. Press R for a 15-second clip (H brings the dock back). To start near the fall, use `?frame=9x16&clean&s=5.9`, then press W. Sound on.

## Caption

No. 007 — Heartwood 🌲

One Douglas fir in the Hoh Rainforest, Washington, from the seed to the row of young trees growing on its back. 950 years.

Time is the cut end of the trunk. Turn the rings and the tree grows, or ungrows. Along the way forty guests come to live on it, and each one changes it. A bear strips the bark, and the scar stays in the wood. A seabird lays its one egg on a mossy limb.

Then it dies, and the second half begins. Beetles open the bark. Fungus softens the wood. Ants carve rooms in it, a woodpecker comes for the ants, and a small owl moves into the hole. The tree falls, slowly, and feeds everything after it.

There are three more places to go: a baobab in Madagascar, a saguaro in Arizona, and a mangrove in Florida that stands in the sea.

Slide the lens over the trunk to see who is inside. Headphones on: rain on moss, creaking wood, small jaws chewing, and one long soft fall.

Live in your browser → link in bio

Made with: one number that drives the whole tree, a WebGL shader for the bark and the wood inside it, boughs painted needle by needle, guests sculpted in code, and sound made live with the Web Audio API.

#hohrainforest #olympicnationalpark #douglasfir #oldgrowth #treerings #nurselog #creativecoding #generativeart #interactiveart #webgl #asmr #naturalhistory
