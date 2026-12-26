const {AxeBuilder} = require('@axe-core/playwright');
const {test, expect, abrir, pestana} = require('./app');

for (const tema of ['light', 'dark']) {
  test('Los textos se leen bien en modo ' + (tema === 'dark' ? 'oscuro' : 'claro'), async ({page}) => {
    await page.emulateMedia({colorScheme: tema, reducedMotion: 'reduce'});
    await abrir(page);
    for (const t of ['hoy', 'tpl', 'planes', 'ej', 'cal', 'prog']) {
      if (t === 'planes') await page.locator('[data-a="tplTab"][data-n="plans"]').click();
      else await pestana(page, t);
      const {violations} = await new AxeBuilder({page}).withRules(['color-contrast']).analyze();
      expect(violations.flatMap(v => v.nodes.map(n => t + ': ' + n.target.join(' ')))).toEqual([]);
    }
  });
}
