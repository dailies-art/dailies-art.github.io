# Instagram — No. 001 · Reef

**Post:** a carousel of eleven slides, in order: the cover `001-reef-00-cover.jpg`, the nine stills, then the end card `001-reef-99-end.jpg`. Stills:

1. `001-reef-01-indopacific-day.jpg` — feeding time on an Indo-Pacific reef
2. `001-reef-02-redsea-day.jpg` — Red Sea wall
3. `001-reef-03-hawaii-day.jpg` — Hawaiian lava boulders and arch
4. `001-reef-04-caribbean-day.jpg` — Caribbean patch reef and sea rods
5. `001-reef-05-eastpacific-hammerheads.jpg` — a school of hammerheads in the Eastern Pacific
6. `001-reef-06-night-torch.jpg` — night dive by torchlight
7. `001-reef-07-night-bluelight.jpg` — corals fluorescing under a blue light
8. `001-reef-08-bleaching.jpg` — the same kind of reef after a marine heatwave
9. `001-reef-09-hawaii-deep.jpg` — the deep reef at 40 m, with masked angelfish

To re-render them: `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/001-reef/ instagram/001-reef/variants.json`.

To re-render the cover, end card and story: `node .claude/skills/web-art-piece/scripts/cards.mjs http://localhost:8731 001-reef Reef 2026-12-05 001-reef-01-indopacific-day.jpg "A living aquarium, grown from code"`.

**Story:** `001-reef-story.jpg`, with a link sticker to https://dailies-art.github.io/001-reef/ in the empty space at the bottom.

**Reel:** open `…/001-reef/?frame=9x16&clean`, turn on sound (S), press R, then feed the fish, switch to night (N) and sweep the torch around while it records.

## Caption

No. 001 — Reef 🐠

A coral reef that lives in your browser. Every fish is drawn from nothing, sixty times a second: no images, no 3D models, just a flexing spine, a handful of curves and a lot of small decisions. It stocks itself from the reef nearest you, from the Red Sea to Hawaiʻi.

Tap anything to meet it and add it to your logbook, then pick a food (flakes, pellets, mysis, nori or krill) and see who comes. Dive below 25 m to find the twilight-zone fish. Turn the lights off for a night dive with a torch, and switch on the blue light to see the corals glow. Then drag the heat-stress slider and watch what a marine heatwave does to a reef.

Live in your browser → link in bio

Made with: canvas, a WebGL caustics shader, boids, steering behaviours, a diver's lamp lit in the shader and the Web Audio API.

#generativeart #creativecoding #webgl #javascript #coralreef #coralbleaching #proceduralart #dailyart #interactiveart #oceanconservation

## Account setup (do this yourself)

- **Handle ideas:** `dailies.web` · `web.dailies` · `dailies.art` · `onepage.everyday`
- **Profile picture:** `instagram/brand/avatar.png` (or `avatar-dark.png`)
- **Name:** Dailies
- **Bio:** A new web artwork every day. Tap the link and play. ↓
- **Link:** https://dailies-art.github.io/
