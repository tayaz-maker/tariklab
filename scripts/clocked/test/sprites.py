"""Check every pixel of the 24 animation frames against the d3dcebdd artwork."""

import asyncio
from pathlib import Path
from playwright.async_api import async_playwright

TEST = Path(__file__).resolve().parent
SEED = (TEST / 'denge.py').read_text().split('TOHUM = """')[1].split('"""')[0]
EXPECTED = '7d359d4d1110c240ad000c3ea5c216dfa98fa7c083af484bc7bbe8947d6e672e'

# Include all named characters, then exercise the generated clothing and hair combinations.
PIXELS = """async () => {
  __tohum(128);
  const specs = [...Object.values(SP), ...Object.values(SEMT_SPR), ...Object.values(ONERI_YUZLER),
    ...Array.from({length:40}, (_, i) => rastgeleKisi(i % 2 === 0))];
  const all = new Uint8ClampedArray(specs.length * CW * 8 * CH * 3 * 4);
  for (const [i, spec] of specs.entries()) {
    const sheet = karakter(spec);
    const pixels = sheet.getContext('2d').getImageData(0, 0, sheet.width, sheet.height).data;
    all.set(pixels, i * pixels.length);
  }
  const hash = await crypto.subtle.digest('SHA-256', all);
  return Array.from(new Uint8Array(hash), v => v.toString(16).padStart(2, '0')).join('');
}"""


async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        try:
            page = await browser.new_page()
            await page.add_init_script(SEED)
            await page.goto((TEST.parent / 'oyun/index.html').as_uri())
            result = await page.evaluate(PIXELS)
            assert result == EXPECTED, f'Character artwork changed: {result}'
            print('87 sprite sheets, 2,088 frames, identical RGBA pixels.')
        finally:
            await browser.close()


asyncio.run(main())
