# Generates the Dailies logo family as outlined SVGs into assets/brand/logo/.
# usage: python logo.py   (needs fontTools and the fonts listed in typo.py; see brand/README.md)
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from typo import Face, star

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))
OUT = os.path.join(ROOT, 'assets/brand/logo')
os.makedirs(OUT, exist_ok=True)
SC = Face('IMFeENsc28P.ttf')
SER = Face('InstrumentSerif-Regular.ttf')

INK = {'red': '#a8382a', 'vermilion': '#d9583f', 'ink': '#1f1a15', 'bone': '#f2efe8'}

WORN = '''<filter id="worn" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="warp"/>
<feDisplacementMap in="SourceGraphic" in2="warp" scale="{disp}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
<feTurbulence type="fractalNoise" baseFrequency="{grain}" numOctaves="2" seed="2" result="grain"/>
<feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -8 0 0 0 5.4" result="gm"/>
<feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="2" seed="11" result="blot"/>
<feColorMatrix in="blot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -{bk} 0 0 0 {bb}" result="bm"/>
<feComposite in="gm" in2="bm" operator="arithmetic" k1="1" result="mask"/>
<feComposite in="rough" in2="mask" operator="in"/>
</filter>'''


def svg(w, h, body, title, worn=False, disp=5, grain=.7, bk=4, bb=3.1, vb=None):
    f = WORN.format(disp=disp, grain=grain, bk=bk, bb=bb) if worn else ''
    g = f'<g filter="url(#worn)">{body}</g>' if worn else body
    vb = vb or f'0 0 {w} {h}'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w}" height="{h}" role="img" aria-label="{title}">'
            f'<title>{title}</title>{"<defs>" + f + "</defs>" if f else ""}{g}</svg>\n')


def stamp(ink, worn=False, tilt=0):
    """Primary logo: the rubber dater stamp. Clean is cropped tight; worn is tilted with room to rotate."""
    tag, tw = SC.line('ONE PAGE · EVERY DAY', 800, 312, 64, track=8)
    word, _ = SER.line('Dailies', 800, 618, 372, track=-2)
    foot, _ = SC.line('ISSUED DAILY  ·  SINCE MMXXVI', 800, 760, 50, track=7)
    L, R = 168, 1432
    b = (f'<rect x="88" y="168" width="1424" height="664" rx="48" fill="none" stroke="{ink}" stroke-width="16"/>'
         f'<rect x="118" y="198" width="1364" height="604" rx="30" fill="none" stroke="{ink}" stroke-width="4"/>'
         f'<path fill="{ink}" d="{tag} {word} {foot} {star(L + 18, 728, 14)} {star(R - 18, 728, 14)}"/>'
         f'<path fill="none" stroke="{ink}" stroke-width="4" d="M{L},290 H{800 - tw / 2 - 34} M{800 + tw / 2 + 34},290 H{R}"/>'
         f'<path fill="none" stroke="{ink}" stroke-width="7" d="M{L},666 H{R}"/><path fill="none" stroke="{ink}" stroke-width="2.5" d="M{L},682 H{R}"/>')
    if tilt:
        b = f'<g transform="rotate({tilt} 800 500)">{b}</g>'
    if worn or tilt:
        return svg(1600, 1000, b, 'Dailies', worn=worn, vb='40 80 1520 840') .replace('width="1600" height="1000"', 'width="1520" height="840"')
    return svg(1440, 680, b, 'Dailies', vb='80 160 1440 680')


def mark(ink, worn=False):
    """Compact mark: the stamp frame around a D, for avatars and small spaces."""
    D, _ = SER.line('D', 500, 728, 640)
    t, tw = SC.line('DAILIES', 500, 214, 70, track=14)
    f, fw = SC.line('MMXXVI', 500, 848, 56, track=12)
    b = (f'<rect x="40" y="40" width="920" height="920" rx="110" fill="none" stroke="{ink}" stroke-width="30"/>'
         f'<rect x="88" y="88" width="824" height="824" rx="70" fill="none" stroke="{ink}" stroke-width="8"/>'
         f'<path fill="{ink}" d="{t} {f} {star(500 - fw / 2 - 52, 828, 13)} {star(500 + fw / 2 + 52, 828, 13)}"/>'
         f'<path fill="{ink}" stroke="{ink}" stroke-width="10" stroke-linejoin="round" d="{D}"/>'
         f'<path fill="none" stroke="{ink}" stroke-width="5" d="M150,240 H{500 - tw / 2 - 30} M{500 + tw / 2 + 30},240 H850"/>')
    return svg(1000, 1000, b, 'Dailies', worn=worn, disp=4, grain=.8, bk=3, bb=2.7)


def favicon():
    """Solid tile for tabs and home screens: reads at 16 px."""
    D, _ = SER.line('D', 50, 77, 84)
    return svg(100, 100, f'<rect width="100" height="100" rx="20" fill="{INK["red"]}"/>'
                         f'<rect x="7" y="7" width="86" height="86" rx="14" fill="none" stroke="#f2efe8" stroke-width="2.5"/>'
                         f'<path fill="#f2efe8" stroke="#f2efe8" stroke-width="1.6" stroke-linejoin="round" d="{D}"/>', 'Dailies')


def wordmark(ink):
    word, w = SER.line('Dailies', 0, 0, 100, anchor='start')
    return svg(round(w) + 2, 80, f'<path fill="{ink}" d="{word}"/>', 'Dailies', vb=f'-1 -74 {round(w) + 2} 96').replace(f'height="80"', 'height="96"')


if __name__ == '__main__':
    files = {}
    for name, ink in INK.items():
        files[f'dailies-stamp-{name}.svg'] = stamp(ink)
        files[f'dailies-stamp-{name}-worn.svg'] = stamp(ink, worn=True, tilt=-4)
        files[f'dailies-mark-{name}.svg'] = mark(ink)
        files[f'dailies-mark-{name}-worn.svg'] = mark(ink, worn=True)
        files[f'dailies-wordmark-{name}.svg'] = wordmark(ink)
    files['favicon.svg'] = favicon()
    for n, s in files.items():
        open(os.path.join(OUT, n), 'w').write(s)
    print(len(files), 'files ->', OUT)
