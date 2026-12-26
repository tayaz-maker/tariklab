/** The screens that live in the player's phone; the rest are in the menu. */
export const PHONE = ['harita', 'rehber', 'kasa', 'pazar', 'arac', 'emlak', 'kumar', 'vatandas'];

/**
 * Walks to a screen the way a player does: through the menu, or through the phone.
 * With { big: true } the map is opened on the table instead of in the phone.
 */
export function walker(page) {
  const phone = page.locator('#telefon');
  return async function go(id, { big = false } = {}) {
    if (PHONE.includes(id)) {
      if (!await phone.isVisible()) await page.locator('#nav [data-act="telefon"]').click();
      else if (!await phone.locator('.tel-uyg').count()) await phone.locator('[data-act="tel-ana"]').click();
      await phone.locator(`.tel-uyg[data-id="${id}"]`).click();
      // when the big map already lies on the table the phone goes away by itself
      if (big && await phone.isVisible()) await phone.locator('[data-act="tel-buyuk"]').click();
      return;
    }
    // on a small screen the phone covers the menu
    if (await phone.isVisible() && await page.evaluate(() => document.querySelector('#nav').inert)) await phone.locator('[data-act="telefon"]').click();
    const button = page.locator(`.navbtn[data-id="${id}"]`);
    if (!await button.isVisible()) await page.locator('[data-act="navdetay"]').click();
    await button.click();
  };
}
