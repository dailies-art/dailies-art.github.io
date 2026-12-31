// bee.js : a bee in a link. Everything about her stands in the link after the #, nothing is sent or kept by us:  #bee=1.<h honey bee | b bumblebee | n the new sister>.<what she did>.<name>
(() => {
  const FLOWER = { b: ['a borage flower', 'borage/'], c: ['white clover', 'clover/'], s: ['a sunflower', 'sunflower/'], e: ['a coneflower', ''] };
  const clean = s => { let t = String(s || '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, '').replace(/\s+/g, ' ').trim(); return [...t].slice(0, 14).join('').trim(); };
  const line = (kind, did) => kind === 'n' ? 'She just climbed out of her cocoon. Her fur is still silvery.' : kind === 'b' ? (did === '5' ? 'She visited all five kinds of flowers in her garden.' : +did > 1 ? `She visited ${['two', 'three', 'four'][did - 2]} kinds of flowers in her garden.` : 'She’s a bumblebee, on her way to the next flower.') : FLOWER[did] ? `She visited ${FLOWER[did][0]} and brought home nectar.` : did === 'r' ? 'She started as an egg, and now she’s a bee.' : 'She’s a honey bee, on her way to a coneflower.';
  const code = b => `1.${b.kind}.${b.did}.${encodeURIComponent(clean(b.name)).replace(/\./g, '%2E')}`;
  const read = h => { const m = /^#bee=1\.([hbn])\.([bcser0-5])\.([^&]*)$/.exec(h || ''); if (!m) return null; let n = ''; try { n = clean(decodeURIComponent(m[3])); } catch (e) {} const [, kind] = m, did = kind === 'n' ? '0' : kind === 'b' ? (/[0-5]/.test(m[2]) ? m[2] : '0') : /[bcser]/.test(m[2]) ? m[2] : '0'; return { kind, did, name: n }; };
  const dir = b => (FLOWER[b.did] || FLOWER.e)[1];
  window.Bee = { clean, line, code, read, dir, NAMES: ['Maple', 'Clover', 'Honey', 'Poppy', 'Sunny', 'Hazel'] };
})();
