const {test, expect, abrir, pestana} = require('./app');

test('Las cinco pestañas muestran su contenido sin desborde horizontal', async ({page}) => {
  await abrir(page);
  for (const [tab, control] of [
    ['hoy', '[data-a="hoyDay"]'],
    ['tpl', '[data-a="genOpen"]'],
    ['ej', '[data-m="Pecho"]'],
    ['cal', '[data-a="mNext"]'],
    ['prog', '[data-a="pv"][data-n="train"]'],
  ]) {
    await pestana(page, tab);
    await expect(page.locator('#view ' + control).first()).toBeVisible();
    const exceso = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    expect(exceso, 'Desborde en ' + tab).toBeLessThanOrEqual(0);
  }
});
