const {test, expect, abrir, pestana, accion, leer} = require('./app');

const guardado = {id: 't1', name: 'Fuerza de pecho', type: 'sets', items: [
  {ex: '0-0', m: 'Pecho', mat: 'bar', name: 'Press banca', v: 'Plano', s: '4', r: '8', k: '60'},
  {ex: '0-1', m: 'Pecho', mat: 'man', name: 'Press con mancuernas', v: 'Plano', s: '3', r: '10', k: '20'},
]};
const sinDesborde = async page =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test('Un entreno guardado muestra sus cifras y se puede empezar, duplicar y borrar', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await abrir(page, {'entreno.plantillas': JSON.stringify([guardado])});
  await pestana(page, 'tpl');
  await expect(page.locator('.facts')).toContainText('2 ejercicios');
  await expect(page.locator('.facts')).toContainText('7 series');
  await expect(accion(page, 'tplDel')).toBeHidden();
  await sinDesborde(page);
  await accion(page, 'mkGo').click();
  await expect(accion(page, 'genOpen')).toBeInViewport();
  await page.getByText('Más opciones').click();
  await accion(page, 'tplDup').click();
  await expect(page.locator('.tpl')).toHaveCount(2);
  await page.getByText('Más opciones').first().click();
  await accion(page, 'tplDel').first().click();
  await page.getByRole('button', {name: 'Borrar entreno', exact: true}).click();
  await expect(page.locator('.tpl')).toHaveCount(1);
  await accion(page, 'undo').first().click();
  await expect(page.locator('.tpl')).toHaveCount(2);
  await accion(page, 'tplStart').first().click();
  await expect(page.locator('.seshead')).toBeVisible();
  expect(await leer(page, 'entreno.sesiones')).toHaveLength(1);
});

test('Sin entrenos guardados se ofrecen las formas de crear uno', async ({page}) => {
  await abrir(page);
  await pestana(page, 'tpl');
  await expect(page.locator('#crear')).toHaveText('Crea tu primer entreno');
  for (const nombre of ['genOpen', 'custTog', 'sportOpen', 'impOpen']) await expect(accion(page, nombre)).toBeVisible();
});

test('Los filtros de planes muestran solo lo elegido y las sesiones se abren', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await abrir(page);
  await pestana(page, 'tpl');
  await page.locator('[data-a="tplTab"][data-n="plans"]').click();
  await page.locator('[data-a="pDisc"][data-n="Pilates"]').click();
  await page.locator('[data-a="pLvl"][data-n="2"]').click();
  await expect(page.locator('[data-a="pLvl"][data-n="2"]')).toHaveAttribute('aria-pressed', 'true');
  const total = await page.evaluate(() => PLANES.filter(p => p.disc === 'Pilates' && p.lvl === 2).length);
  await expect(page.locator('.plh')).toContainText(total + (total === 1 ? ' plan' : ' planes'));
  for (const nivel of await page.locator('.tpl .tags span:first-child').allTextContents()) expect(nivel).toBe('Intermedio');
  await page.locator('[data-lazy] summary').first().click();
  await expect(page.locator('[data-lazy] .exl').first()).toBeVisible();
  await sinDesborde(page);
});
