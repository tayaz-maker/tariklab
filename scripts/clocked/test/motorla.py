"""Bir testi başka motorda koşar. python3 test/motorla.py firefox ilham.py
Testler chromium'u adıyla açar; burada o ad istenen motora bağlanır. Testin kendisi değişmez."""
import runpy, sys
from pathlib import Path
from playwright.async_api import Playwright

motor, test = sys.argv[1], sys.argv[2]
assert motor in ('firefox', 'webkit')
Playwright.chromium = property(lambda self: getattr(self, motor))
sys.argv = [test, *sys.argv[3:]]
runpy.run_path(str(Path(__file__).resolve().parent / test), run_name='__main__')
