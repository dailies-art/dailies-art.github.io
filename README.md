# Dailies

A new web artwork every day. Each piece is a single page built around one technique, and made to be played with.

| No. | Piece | Techniques |
| --- | --- | --- |
| 003 | [Aries](003-aries/) — a ram's shadow to fit to the stars, by three coloured lights | A cut-out ram puppet on a rod built from Catmull–Rom tubes and a scalloped wool outline, which trots in, blinks, chews and bleats; soft shadows from geometry in a WebGL2 shader (projection from each flame, penumbra = flame × d / (L − d), Poisson taps at the matching mipmap level); three lights for fire, earth and water summed additively so the shadows come out cyan, magenta and yellow and black where they overlap; an engraved ghost ram drawn round the four stars of Aries as the target, placed each night by a golden-angle walk so it is always reachable; fit it and the shadow fills with a starry sky; a zodiac wheel drawn as vector glyphs with elements, modes, rulers and today's sun; device tilt and microphone breath move and gutter the flames; Web Audio Karplus–Strong lute in each sign's key, formant bleat, bells |
| 002 | [Shards](002-shards/) — a stained-glass window you break with a tap | Convex polygon fracture by half-plane clipping (radial cracks and rings that stop at the lead), rotational symmetry for rose windows, an endless window built panel by panel from seeded random streams as you slide it, a kaleidoscope fold in the final pass (taps unfolded back onto the glass), per-pane edge data in a float texture so one shader draws lead came, solder and cement, six glass types from height fields (cathedral, antique, hammered, seedy, opal, frosted) refracting a procedural sky, Beer–Lambert colour, HDR god rays and bloom with ACES tone mapping, light-catching dust, Web Audio glass bells, device tilt |
| 001 | [Reef](001-reef/) — a living reef, stocked from your nearest reef | Procedural fish on flexing 3D spines, boids, steering and reef behaviours (dens, cleaning stations, territories), WebGL caustics and sun shafts, a seeded generative reef per region, night dive with diver's lamp lit in the shader and coral fluorescence, depth and heat-stress (bleaching) sliders with deep-reef species below 25 m, five food types with per-species preferences, field-guide cards with food webs, logbook, Web Audio soundscape |

## Running locally

```bash
python3 -m http.server 8731
```

Then open <http://localhost:8731/>.

## Capturing for Instagram

Open a piece with `?frame=4x5&clean` (feed post) or `?frame=9x16&clean` (Reel/Story). Press **P** for a still or **R** for a 15-second clip.

To render a whole carousel headless, list the shots in `instagram/NNN-slug/variants.json` and run `node .claude/skills/web-art-piece/scripts/kit.mjs <outdir> http://localhost:8731/NNN-slug/ instagram/NNN-slug/variants.json` (see the `web-art-piece` skill).
