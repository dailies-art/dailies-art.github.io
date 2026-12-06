# Dailies

A new web artwork every day. Each piece is a single page built around one technique, and made to be played with.

| No. | Piece | Techniques |
| --- | --- | --- |
| 003 | [Aries](003-aries/) — a zodiac wheel turning under the Sun: your sign's shadow puppet in its light, its gifts over the Sun and its faults round the night, and the shadow as the night | The Sun's ecliptic longitude for every day of the year from its mean longitude and equation of centre, inverted so turning the wheel by hand sets the date; each sign's light and shadow traits lettered glyph by glyph round arcs on a 2D overlay (upright over the top and round the bottom), written in as the sign changes, tap a word for its reason; a gilt rim from a conic gradient and an engraved Sun; the Milky Way in the night at its real ecliptic crossings; the Moon from the largest terms of its motion with its phase as a terminator ellipse, named full moons, and the four eclipses of 2026 (the wheel goes dark at the total solar eclipse of 12 August, the Moon turns copper on 3 March); a find-your-own-stars goal after the birthday; birthday picker; twelve jointed puppets from Catmull–Rom tubes and closed outlines, walking on and off as the Sun crosses each sign; the puppet set at the distance that throws its shadow onto the far side of the wheel, so the shadow is the night; 120 stars of the thirteen constellations from real RA/Dec converted to ecliptic longitude and latitude and laid round the wheel, traced back through the light and tested with isPointInPath to come out in the shadow; an inner band of the IAU constellations as they lie now, showing precession and Ophiuchus; soft shadows from geometry in a WebGL2 shader (penumbra = size × d / (L − d), Poisson taps at the matching mipmap level); Web Audio lute in the sign's key, bells at each sign, ticks at each month, formant calls |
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
