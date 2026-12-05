# Tiny type-to-SVG-outline helper: glyph outlines, kerning, text on arcs.
import math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FD = __import__('os').environ.get('DAILIES_FONTS', '/private/tmp/claude-501/s/293745678766/scratchpad/logo/fonts/')


class Face:
    def __init__(self, file):
        self.t = TTFont(FD + file)
        self.upm = self.t['head'].unitsPerEm
        self.cmap = self.t.getBestCmap()
        self.gs = self.t.getGlyphSet()
        self.hmtx = self.t['hmtx']
        self.cap = getattr(self.t['OS/2'], 'sCapHeight', 0) or self.upm * .7
        self.cls = []
        self.kern = self._kern()

    def _kern(self):
        k = {}
        if 'kern' in self.t:
            for st in self.t['kern'].kernTables:
                if hasattr(st, 'kernTable'):
                    k.update(st.kernTable)
        if 'GPOS' in self.t:
            gpos = self.t['GPOS'].table
            for li in range(len(gpos.LookupList.Lookup)):
                lk = gpos.LookupList.Lookup[li]
                for sub in lk.SubTable:
                    if lk.LookupType == 9:
                        sub = sub.ExtSubTable
                    if getattr(sub, 'LookupType', lk.LookupType) != 2:
                        continue
                    cov = sub.Coverage.glyphs
                    if sub.Format == 1:
                        for i, g1 in enumerate(cov):
                            for pvr in sub.PairSet[i].PairValueRecord:
                                v = getattr(pvr.Value1, 'XAdvance', 0) if pvr.Value1 else 0
                                if v: k.setdefault((g1, pvr.SecondGlyph), v)
                    elif sub.Format == 2:
                        c1 = sub.ClassDef1.classDefs; c2 = sub.ClassDef2.classDefs
                        self.cls.append((set(cov), c1, c2, sub.Class1Record))
        return k

    def gname(self, ch):
        return self.cmap.get(ord(ch))

    def pair(self, a, b):
        v = self.kern.get((a, b))
        if v is not None:
            return v
        for cov, c1, c2, recs in self.cls:
            if a in cov:
                r = recs[c1.get(a, 0)].Class2Record[c2.get(b, 0)]
                x = getattr(r.Value1, 'XAdvance', 0) if r.Value1 else 0
                if x:
                    return x
        return 0

    def path(self, g, x, y, size, rot=0):
        """SVG path d for glyph g with origin at (x,y), size px, rotated rot degrees (clockwise)."""
        s = size / self.upm
        c, si = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        # font (fx, fy) -> scaled (s*fx, -s*fy) -> rotated -> translated
        m = (s * c, s * si, s * si, -s * c, x, y)
        sp = SVGPathPen(self.gs, lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
        self.gs[g].draw(TransformPen(sp, m))
        return sp.getCommands()

    def glyphs(self, text, size, track=0):
        """[(glyph, x_offset)], total width, for a line of text."""
        out, x, prev = [], 0.0, None
        s = size / self.upm
        for ch in text:
            g = self.gname(ch)
            if g is None:
                g = self.gname(' ')
            if prev:
                x += self.pair(prev, g) * s
            out.append((g, x))
            x += self.hmtx[g][0] * s + track
            prev = g
        return out, x - track

    def line(self, text, x, y, size, track=0, anchor='middle'):
        gl, w = self.glyphs(text, size, track)
        x0 = x - (w / 2 if anchor == 'middle' else w if anchor == 'end' else 0)
        return ' '.join(self.path(g, x0 + dx, y, size) for g, dx in gl), w

    def arc(self, text, cx, cy, r, size, track=0, center=0, bottom=False):
        """Text along a circle. Top: baseline radius r, glyphs point outward, centred at angle `center`
        (degrees clockwise from up). Bottom: baseline radius r, glyphs point inward, read left to right."""
        gl, w = self.glyphs(text, size, track)
        ds = []
        for g, dx in gl:
            if self.gs[g].width == 0 and g == self.gname(' '):
                continue
            if not bottom:
                th = center + math.degrees((dx - w / 2) / r)
                rot = th
            else:
                th = center + 180 - math.degrees((dx - w / 2) / r)
                rot = th - 180
            t = math.radians(th)
            px, py = cx + r * math.sin(t), cy - r * math.cos(t)
            ds.append(self.path(g, px, py, size, rot))
        return ' '.join(ds), w


def star(cx, cy, r, points=4, inner=.32, rot=0):
    pts = []
    for i in range(points * 2):
        a = math.radians(rot + i * 180 / points)
        rr = r if i % 2 == 0 else r * inner
        pts.append(f'{cx + rr * math.sin(a):.1f},{cy - rr * math.cos(a):.1f}')
    return 'M' + ' L'.join(pts) + 'Z'
