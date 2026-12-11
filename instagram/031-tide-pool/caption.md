# Instagram — No. 031 · Tide Pool

**Post:** a carousel of ten slides, in order: the cover `031-tide-pool-00-cover.jpg`, the eight stills, then the end card `031-tide-pool-99-end.jpg`. Stills:

1. `031-tide-pool-01-shirahama-half-tide.jpg` — Shirahama, Japan: striped sandstone, the pool cut off from the sea at half tide
2. `031-tide-pool-02-neah-bay-high-water.jpg` — Neah Bay, Washington, under water: giant green anemones open
3. `031-tide-pool-03-neah-bay-low-water.jpg` — the same shore at low water: anemones shut into green blobs, the crab under its boulder
4. `031-tide-pool-04-eastport-big-tide.jpg` — Eastport, Bay of Fundy: one of the biggest tides there is, the knotted wrack floating up
5. `031-tide-pool-05-honolulu-low.jpg` — Honolulu: black lava, a tide of a few centimetres, rock crabs out in the air
6. `031-tide-pool-06-bergen-winter-light.jpg` — Bergen in January: beadlet anemones and a common starfish in the low sun
7. `031-tide-pool-07-monterey-crabs-out.jpg` — Monterey at low water: striped shore crabs come out when the water leaves
8. `031-tide-pool-08-monterey-tide-in.jpg` — Monterey with the tide in: urchins and anemones feeding

The stills were shot headless in Chrome, in `?clean&frame=4x5`, each at local noon on 4 January 2027 (`&t=`) with the tide set by `&z=` (see `variants.json`).

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 031-tide-pool "Tide Pool" 2027-01-04 031-tide-pool-01-shirahama-half-tide.jpg "Bring the tide in. Everyone answers." "center 60%"`

**Story:** `031-tide-pool-story.jpg`, with a link sticker to https://dailies-art.github.io/031-tide-pool/ in the empty space at the bottom.

**Reel:** on a phone, open `…/031-tide-pool/?shore=neah&frame=9x16&clean`, take the tide right out, then press R and swipe it slowly back in: the barnacles start kicking, the crab comes out, the anemones open. Sound on.

## Caption

No. 031 — Tide Pool

Twice a day the sea climbs the shore and goes back down. Everything living between the two lines has to cope with being under the sea, then out in the air, and each kind copes in its own way.

Barnacles shut their door plates and kick their feathery legs only when the water is back. Anemones close into wet blobs. Some limpets walk back to the exact spot on the rock their shell was ground to fit, before the water leaves. Shore crabs wait under a boulder, and some come out only when it is dry.

This is a rock pool cut open like a glass tank, on six real shores: Neah Bay, Eastport, Honolulu, Shirahama, Bergen and Monterey. The tide is worked out live from each gauge's published constants, so "Now" is the real sea there, this minute. Swipe it in and out and watch who answers. Link in bio.

Made with tide constants from NOAA, the Japan Meteorological Agency (出典：気象庁ホームページ) and Kartverket (CC BY 4.0), a WebGL water shader and soft sound made live with Web Audio.

#tidepool #rockpool #intertidal #tides #marinebiology #anemone #creativecoding #generativeart #webgl #dailies
