const {AxeBuilder} = require('@axe-core/playwright');
const {test, expect, abrir, pestana, accion, leer} = require('./app');

// recorre el asistente eligiendo las opciones dadas; en cada paso comprueba que no se sale de la pantalla y que se lee
async function recorrer(page, pasos) {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.setViewportSize({width: 320, height: 760});
  await abrir(page);
  await pestana(page, 'tpl');
  await accion(page, 'genOpen').click();
  for (const opciones of pasos) {
    for (const [a, n] of opciones) await page.locator('[data-a="' + a + '"][data-n="' + n + '"]').click();
    expect(await page.evaluate(() => { const b = document.getElementById('sh-b'); return b.scrollWidth - b.clientWidth; })).toBeLessThanOrEqual(0);
    const {violations} = await new AxeBuilder({page}).include('#sheet').withRules(['color-contrast']).analyze();
    expect(violations.flatMap(v => v.nodes.map(x => x.target.join(' ')))).toEqual([]);
    await accion(page, 'genNext').click();
  }
}
const fijar = (page, sel, si) => page.locator(sel).evaluate((e, v) => { if (e.classList.contains('on') !== v) e.click(); }, si);

test('El asistente crea un programa de cuatro semanas y lo pone en el calendario', async ({page}) => {
  test.setTimeout(45000);
  await recorrer(page, [
    [['genSet', 'mode:prog']], [['genSet', 'kind:mus']], [], [['genSet', 'obj:hip']], [['genSet', 'met:tp']], [['genSet', 'lvl:2']],
    [['genSet', 'weeks:4']], [['genSet', 'seq:norm']], [['genSet', 'min:45']],
  ]);
  await expect(page.locator('.gfacts')).toContainText('4 semanas');
  await accion(page, 'genProgGo').click();
  await expect.poll(async () => (await leer(page, 'entreno.sesiones') || []).length).toBeGreaterThan(3);
});

test('El asistente crea un cardio al aire libre', async ({page}) => {
  test.setTimeout(45000);
  await recorrer(page, [
    [['genSet', 'mode:one']], [['genSet', 'kind:car']], [['genSet', 'cw:ext'], ['genSet', 'ca:Running']], [['genSet', 'ctype:aer']],
    [['genSet', 'lvl:3']], [['genSet', 'min:30']],
  ]);
  await expect(page.locator('.gfacts')).toContainText('min');
  await expect(page.locator('#gen-name')).toHaveValue(/Running/);
});

test('En el material se pueden marcar varias opciones y se ve cuáles están elegidas', async ({page}) => {
  await abrir(page);
  await pestana(page, 'tpl');
  await accion(page, 'genOpen').click();
  await page.locator('[data-n="mode:one"]').click();
  await accion(page, 'genNext').click();
  await page.locator('[data-n="kind:mus"]').click();
  await accion(page, 'genNext').click();
  for (const n of ['man', 'bar']) await fijar(page, '[data-a="genMat"][data-n="' + n + '"]', true);
  for (const n of ['man', 'bar']) await expect(page.locator('[data-a="genMat"][data-n="' + n + '"]')).toHaveAttribute('aria-pressed', 'true');
});
