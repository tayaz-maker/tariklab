import {PHONE_APPS,WATCH_APPS} from '../public/games/tc-sim/js/navigation.js';
// Exercise the actual responsive drawer and category disclosure, never DOM-click
// hidden controls. Shared by TC's existing gameplay and visual acceptance suites.
// What lives in the telephone or opens from the watch is reached the way a player does it: device first, then the app.
export async function revealTcNavigation(page, view) {
  for (const [device, apps, body] of [['telefon', PHONE_APPS, '.tel'], ['saat', WATCH_APPS, '.saat-ekrani']]) if (apps.includes(view)) {
    if (await page.locator('.workspace').getAttribute('data-screen') !== device) {
      await (await revealTcNavigation(page, device)).click();
      await page.locator(`.workspace[data-screen="${device}"]`).waitFor();
    }
    return page.locator(`${body} [data-view="${view}"]`).last();
  }
  const target = page.locator(`.side-nav [data-view="${view}"]`);
  const toggle = page.locator('.side-nav .nav-more');
  if (await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
  return target;
}
/** Saves by hand through the visible menu, on phones after opening the drawer. */
export async function saveTc(page) {
  const toggle = page.locator('.side-nav .nav-more');
  if (await toggle.getAttribute('aria-expanded') === 'false' && !(await page.locator('#save-game').isVisible())) await toggle.click();
  await page.locator('#save-game').click();
}
/** Opens the rules of the game from the visible menu. */
export async function openTcHelp(page) {
  const toggle = page.locator('.side-nav .nav-more');
  if (await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
  await page.locator('#help-open').click();
}
/** Changes the language with the buttons in the visible menu. */
export async function chooseTcLanguage(page, language) {
  const toggle = page.locator('.side-nav .nav-more');
  if (await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
  await page.locator(`.life-languages [data-language="${language}"]`).click();
}
/** Opens the folded parts of the current screen the way a reader does, by their summaries. */
export async function openTcFolds(page) {
  const folds = page.locator('.workspace details:is(.kat, .raf)');
  for (let index = 0; index < await folds.count(); index += 1) {
    const fold = folds.nth(index), summary = fold.locator(':scope > summary');
    if (await fold.getAttribute('open') === null && await summary.isVisible()) await summary.click();
  }
}
export async function navigateTc(page, view) {
  await (await revealTcNavigation(page, view)).click();
}
