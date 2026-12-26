const {test, expect, abrir, accion} = require('./app');

const serie = d => ({r: '10', k: '50', d});
const sesion = (extra = {}) => ({
  id: 'hoy', date: new Date().toLocaleDateString('sv-SE'), name: 'Fuerza de pecho', t0: Date.now() - 754000, acc: 0,
  items: [
    {ex: '0-0', m: 'Pecho', mat: 'bar', name: 'Press banca', v: 'Plano', sets: [serie(true), serie(false)]},
    {ex: '0-1', m: 'Pecho', mat: 'man', name: 'Press con mancuernas', v: 'Plano', sets: [serie(false), serie(false)]},
  ], ...extra,
});
const abrirSesion = async (page, extra) => {
  await abrir(page, {'entreno.sesiones': JSON.stringify([sesion(extra)])});
  await page.locator('[data-a="hoyGo"][data-id="hoy"]').first().click();
};

for (const ancho of [320, 390]) {
  test('Con el entreno en marcha, el crono no se monta con los botones a ' + ancho + ' px', async ({page}) => {
    await page.setViewportSize({width: ancho, height: 800});
    await abrirSesion(page);
    const crono = await page.locator('#ses-clock').boundingBox();
    for (const boton of await page.locator('.seshead button').all()) {
      const b = await boton.boundingBox();
      expect(b.y >= crono.y + crono.height || b.x >= crono.x + crono.width).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('Al completar un ejercicio se pliega y pasa a destacarse el siguiente', async ({page}) => {
  await abrirSesion(page);
  await expect(page.locator('.ex.now')).toContainText('Press banca');
  await page.locator('[data-a="setDone"][data-i="0"][data-j="1"]').click();
  await expect(page.locator('.ex.now')).toContainText('Press con mancuernas');
  await expect(page.locator('#ses-rest')).toHaveClass(/on/);
  await expect(page.locator('#r-0-0')).toBeHidden();
  await page.locator('.ex.full summary').click();
  await expect(page.locator('#r-0-0')).toBeVisible();
});

test('En un circuito se destaca la primera vuelta sin acabar', async ({page}) => {
  await abrirSesion(page, {circ: {rounds: 2, restEx: 15, restRound: 90}});
  await expect(page.locator('.round.now h4')).toContainText('Vuelta 1 de 2');
  await page.locator('[data-a="setDone"][data-i="1"][data-j="0"]').click();
  await expect(page.locator('.round.now h4')).toContainText('Vuelta 2 de 2');
});
