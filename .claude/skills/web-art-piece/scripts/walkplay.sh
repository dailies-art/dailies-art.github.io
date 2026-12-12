#!/bin/bash
# Walk-through check for pieces on the play kit (next.js), in real WebKit (macOS), the sibling of walkall.sh.
# Usage: bash walkplay.sh <width> <height> <piece folder>...     e.g.  bash walkplay.sh 390 844 031-tide-pool 032-hive
# Needs the repo served on :$PORT (default 8731). Results and screenshots go to $OUT (default ./shots/wp). GOALS=n tries n goals (default 6).
# At every Show me step, its explanation, the doors, each goal tried and the finish, something must glow or the goal line must be on
# screen and uncovered. A moment with neither FAILS, and the script exits 1. Goal lines over 12 words or not verb-first are flagged.
# The house layout: any panel but the moments between plays (doors, list, finish, About) FAILS if it covers more than 34% of the
# screen or the subject (window.__next.subject()); cards and the (i) sheet are opened at a few moments to check them too.
set -e
T="$(cd "$(dirname "$0")" && pwd)"; W=$1; H=$2; shift 2; OUT="${OUT:-$PWD/shots/wp}"; PORT="${PORT:-8731}"; mkdir -p "$OUT"
WK="${WK:-${TMPDIR:-/tmp}/wk-runner}"; [ -x "$WK" ] && [ "$WK" -nt "$T/wk.swift" ] || swiftc -O "$T/wk.swift" -o "$WK"
one() { local n; n=$(basename "$1"); "$WK" $W $H "http://localhost:$PORT/$1/?tag=$n-$W&out=$OUT/&goals=${GOALS:-6}&v=$RANDOM$Q" "$OUT/last-$n-$W.png" 600 "$T/walkplay.js" 900 2>&1 | grep -E "^LOG RES|^LOG H|ERR|TIMEOUT|LOG error|CRASH" > "$OUT/play-$n-$W.txt" || true; echo "done $1 at $W×$H"; }
for d in "$@"; do one $d & done; wait
python3 - "$OUT" "$W" "$@" <<'PY'
import json, re, sys
out, w, pieces = sys.argv[1], sys.argv[2], sys.argv[3:]; bad = 0
for p in pieces:
    n = p.rstrip('/').split('/')[-1]; t = open(f'{out}/play-{n}-{w}.txt').read(); m = re.search(r'LOG RES (.*)', t)
    if not m: print(f'===== {n} {w}: NO RESULT', t[:300]); bad += 1; continue
    R = json.loads(m.group(1)); O = R['out']; fails = [r for r in O if not r.get('ok')]
    print(f"===== {n} at {w}: {len(O)} moments, {len(fails)} failing (no glow and no goal line, or a panel too big or over the subject); {R.get('forced', 0)} goals marked by the check" + (f"; errors: {R['errs'][:3]}" if R['errs'] else ''))
    for r in O:
        fl = []
        if not r.get('ok') and not r.get('lay'): fl.append('FAIL: nothing glows and no goal line on screen' if 'finish' not in r['label'] else 'FAIL: finish screen missing')
        if r.get('words', 0) > 12: fl.append(f"{r['words']} words")
        if r.get('line') and r.get('verb') is False: fl.append('not verb-first')
        if r['label'].endswith('at 2 s') and not r.get('glow') and r.get('layer') == 'show': fl.append('no glow at 2 s (goal line only)')
        for f in r.get('lay') or []: fl.append('FAIL: ' + f)
        for f in r.get('flags') or []: fl.append(f)
        print(f"  {'!!' if not r.get('ok') else 'ok'} {r['label']:<18} line {'on ' if r.get('lineOn') else 'OFF'} glow {r.get('glow') or '-':<14} {(r.get('line') or '')[:60]}" + (('   <- ' + '; '.join(fl)) if fl else ''))
    if R.get('today'): print('  today:', R['today'].get('h'), '|', R['today'].get('sub', ''))
    bad += len(fails) + (1 if R['errs'] else 0)
print('FAILED' if bad else 'PASSED', bad)
sys.exit(1 if bad else 0)
PY
