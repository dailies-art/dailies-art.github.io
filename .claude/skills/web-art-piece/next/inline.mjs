// Refresh the inlined play kit in pieces without a build step: replaces everything between /*NEXT.JS*/ and /*END NEXT.JS*/.
// Usage: node .claude/skills/web-art-piece/next/inline.mjs 032-hive/index.html [more pages]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const kit = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'next.js'), 'utf8');
const A = '/*NEXT.JS*/', B = '/*END NEXT.JS*/';
for (const f of process.argv.slice(2)) {
  const s = fs.readFileSync(f, 'utf8'), i = s.indexOf(A), j = s.indexOf(B);
  if (i < 0 || j < i) { console.error(`${f}: no ${A} … ${B} markers`); process.exitCode = 1; continue; }
  const out = s.slice(0, i + A.length) + '\n' + kit.trim() + '\n' + s.slice(j);
  if (out === s) { console.log(`${f}: already current`); continue; }
  fs.writeFileSync(f, out); console.log(`${f}: play kit refreshed (${kit.length} bytes)`);
}
