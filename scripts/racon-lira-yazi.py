# Racon Manager: the lira sign for the two display faces, which do not carry it.
# Drawn here from scratch, one glyph per file; no outline is taken from another font.
#   pip install fonttools brotli && python3 scripts/racon-lira-yazi.py
import math
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
D = str(Path(__file__).resolve().parent.parent / 'public/games/racon') + '/'
def yap(ref, out, ad, stem, en, bar, sol):
    r=TTFont(D+ref); upm=r['head'].unitsPerEm; cap=getattr(r['OS/2'],'sCapHeight',0) or 700
    g=TTGlyphPen(None)
    H=cap; x0=sol; x1=x0+stem; R=en
    def pol(p):
        g.moveTo(tuple(map(round,p[0]))); [g.lineTo(tuple(map(round,q))) for q in p[1:]]; g.closePath()
    # stem and bowl in one outline: down the stem, along the foot, up the right end of the arc and back inside
    n=14; dis=[]; ic=[]
    cx=x0; cy=H*0.40; rx=R; ry=H*0.40
    for i in range(n+1):
        a=-math.pi/2+(math.pi/2)*i/n
        dis.append((cx+rx*math.cos(a), cy+ry*math.sin(a)))
        ic.append((cx+(rx-stem)*math.cos(a), cy+(ry-bar)*math.sin(a)))
    ic=[p for p in ic if p[0]>x1]
    p=[(x0,0),(x0,H),(x1,H)]+[(x1,ic[0][1])]+ic+[(dis[-1][0],dis[-1][1])]+dis[::-1][1:]
    pol(p)
    e=x0-sol*0.55; f=x0+R*0.80
    for y in (0.50,0.70):
        yy=H*y; eg=(f-e)*0.24
        pol([(e,yy-bar*0.42),(e,yy+bar*0.42),(f,yy+eg+bar*0.42),(f,yy+eg-bar*0.42)])
    gl=g.glyph(); adv=round(x0+R+sol)
    nd=TTGlyphPen(None); nd.moveTo((0,0)); nd.lineTo((0,10)); nd.lineTo((10,10)); nd.closePath()
    fb=FontBuilder(upm,isTTF=True); fb.setupGlyphOrder(['.notdef','lira']); fb.setupCharacterMap({0x20BA:'lira'})
    fb.setupGlyf({'.notdef':nd.glyph(),'lira':gl}); fb.setupHorizontalMetrics({'.notdef':(adv,0),'lira':(adv,round(e))})
    fb.setupHorizontalHeader(ascent=r['hhea'].ascent,descent=r['hhea'].descent); fb.setupNameTable({'familyName':ad,'styleName':'Regular','copyright':'2026 TarikLab. One glyph, drawn for Racon Manager.'}); fb.setupOS2(sTypoAscender=r['OS/2'].sTypoAscender,sTypoDescender=r['OS/2'].sTypoDescender,sTypoLineGap=r['OS/2'].sTypoLineGap,usWinAscent=r['OS/2'].usWinAscent,usWinDescent=r['OS/2'].usWinDescent,sCapHeight=cap); fb.setupPost()
    fb.font['head'].created=fb.font['head'].modified=3849984000
    fb.font.flavor='woff2'; fb.font.recalcTimestamp=False; fb.save(D+out); print(out,upm,cap,adv)
r=TTFont(D+'racon-afis-latin.woff2'); u=r['head'].unitsPerEm; print(u, r['hmtx']['zero'], r['OS/2'].sCapHeight)
r2=TTFont(D+'racon-daktilo-700-latin.woff2'); print(r2['head'].unitsPerEm, r2['hmtx']['zero'], r2['OS/2'].sCapHeight)
yap('racon-afis-latin.woff2','racon-afis-lira.woff2','Racon Lira Afis',stem=u*0.102,en=u*0.275,bar=u*0.084,sol=u*0.045)
u2=r2['head'].unitsPerEm
yap('racon-daktilo-700-latin.woff2','racon-daktilo-lira.woff2','Racon Lira Daktilo',stem=u2*0.075,en=u2*0.38,bar=u2*0.07,sol=u2*0.10)
