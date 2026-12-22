import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[2]; os.chdir(KOK)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':int(sys.argv[3]) if len(sys.argv)>3 else 1400,'height':int(sys.argv[4]) if len(sys.argv)>4 else 900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto((KOK/'test'/'onizle'/sys.argv[1]).as_uri()); pg.wait_for_timeout(500)
    pg.screenshot(path=sys.argv[2]); print('ERR', errs or 'none'); b.close()
