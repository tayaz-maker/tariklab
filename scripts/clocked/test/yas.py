"""Kapaktan geçen testler için: sayfa açılınca yaş kapısını oyuncunun yaptığı gibi düğmesine basarak geçer.
`import yas` yeter. Ekranı tanıtan turu da görülmüş sayar. Kapıyı atlayan bir ayar değildir, oyunda karşılığı yoktur; kapının kendisi test/kapi.py içinde sınanır."""
import playwright.async_api as A
import playwright.sync_api as S

GEC = "(() => { try { localStorage.setItem('clocked-tanit', '1'); } catch { } const d = document.getElementById('yasEvet'); if (d && d.offsetParent) { d.click(); document.activeElement?.blur(); } })()"


def sar(sinif, ad, zamansiz):
    asil = getattr(sinif, ad)
    if zamansiz:
        async def yeni(self, *a, **k):
            r = await asil(self, *a, **k)
            try:
                await self.evaluate(GEC)
            except Exception:
                pass  # Sayfa hâlâ değişiyor ya da test onu bilerek bozdu.
            return r
    else:
        def yeni(self, *a, **k):
            r = asil(self, *a, **k)
            try:
                self.evaluate(GEC)
            except Exception:
                pass
            return r
    setattr(sinif, ad, yeni)


for _ad in ('goto', 'reload', 'go_back'):
    sar(A.Page, _ad, True)
    sar(S.Page, _ad, False)
