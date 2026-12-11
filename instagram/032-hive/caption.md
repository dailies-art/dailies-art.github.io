# Instagram — No. 032 · Hive

**Post:** a carousel of eight slides, in order: the cover `032-hive-00-cover.jpg`, the six stills, then the end card `032-hive-99-end.jpg`. Stills:

1. `032-hive-01-summer.jpg` — July in the UK: the whole comb, honey arching over the brood, foragers out over the map
2. `032-hive-02-close.jpg` — close on the brood nest: workers, nurses with their heads in the cells, capped brood
3. `032-hive-03-dance.jpg` — the dance floor near the entrance, where a scout waggles the way to her flowers
4. `032-hive-04-spring.jpg` — April in central Europe: the brood nest growing in rings, the first flowers on the map
5. `032-hive-05-winter.jpg` — a January night: the winter cluster seen as a thermal camera would see it, the core at 34–35 °C
6. `032-hive-06-autumn.jpg` — September: brood shrinking, honey stored for the winter

The stills were shot headless in Chrome with `scripts/kit.mjs` (`?clean&frame=4x5`, 1080×1350) from `variants.json` in this folder.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 032-hive Hive 2027-01-05 032-hive-01-summer.jpg "A bee colony behind glass, through one year" "center 70%"`

**Story:** `032-hive-story.jpg`, with a link sticker to https://dailies-art.github.io/032-hive/ in the empty space at the bottom.

**Reel:** on a phone, open `…/032-hive/?frame=9x16&clean&dance` in summer daylight: the scout dances near the entrance and the foragers fly out over the map. Press R for a 15-second clip (H brings the controls back). Sound on: the hive's hum and the dancer's buzz.

## Caption

No. 032 — Hive

One comb of a honey bee colony, behind glass, through a whole year. Around it, the land the bees fly over, with the plants that really flower there this month, and the sun where it really is right now.

Tap a flower patch and a few foragers fly out and come home with nectar, or with pollen in the true colour of that plant. Press Dance and a scout comes home to dance. Straight up the comb stands for the sun: her angle from straight up is the flowers' angle from the sun, and the longer she waggles, the further away they are. Read her, then tap the map where she means.

Turn the year round the rim of the map: brood in spring, queen cells and a swarm, honey in summer, the drones turned out in autumn. In winter the colony packs into a ball and shivers to keep its brood at 34 to 35 °C. Hold the cluster through a cold night, and see how much honey it costs. Link in bio.

Made with one sculpted bee drawn by a ray marcher and then a thousand times over as instances, a comb shaded cell by cell in WebGL, a real bloom calendar for five regions, the real sun, and soft sound made live with Web Audio.

#honeybee #bees #beekeeping #waggledance #beehive #pollinators #generativeart #creativecoding #webgl #interactiveart
