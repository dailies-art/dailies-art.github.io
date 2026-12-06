// Branded Instagram cards for a piece, from instagram/templates/card.html.
// usage: node cards.mjs <site-root-url> <NNN-slug> <Title> <YYYY-MM-DD> <cover-still.jpg> [subtitle] [crop-position]
//   crop-position: CSS background-position for the still inside the print, e.g. "center 20%" (default centre)
//   e.g. node cards.mjs http://localhost:8731 001-reef Reef 2026-12-05 001-reef-01-indopacific-day.jpg "A living aquarium, grown from code"
// Writes into instagram/<NNN-slug>/: <slug>-00-cover, <slug>-99-end (1080×1350) and <slug>-story (1080×1920), PNG + JPEG.
// The still must already be in instagram/<NNN-slug>/. Run from the repo root with the local server up.
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rmSync } from 'node:fs';

const [root, slug, title, date, still, sub = '', pos = ''] = process.argv.slice(2);
if (!still) { console.error('usage: node cards.mjs <site-root-url> <NNN-slug> <Title> <YYYY-MM-DD> <cover-still.jpg> [subtitle]'); process.exit(2); }
const no = slug.slice(0, 3), out = join('instagram', slug);
const shoot = join(dirname(fileURLToPath(import.meta.url)), 'shoot.mjs');
const q = new URLSearchParams({ no, title, date, sub, img: `../${slug}/${still}`, ...(pos ? { pos } : {}) });
for (const [card, name, h] of [['cover', `${slug}-00-cover`, 1350], ['end', `${slug}-99-end`, 1350], ['story', `${slug}-story`, 1920]]) {
  execFileSync('node', [shoot, out, '1080', String(h), '1', `${root}/instagram/templates/card.html?card=${card}&${q}`, name, '', '2500'], { stdio: 'inherit' });
  const png = join(out, name + '.png');
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '92', png, '--out', png.replace(/\.png$/, '.jpg')], { stdio: 'ignore' });
  rmSync(png);
}
