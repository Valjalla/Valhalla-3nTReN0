const {AxeBuilder} = require('@axe-core/playwright');
const {test, expect, abrir, pestana, accion, leer} = require('./app');

const ejercicios = [
  {ex: '0-0', m: 'Pecho', mat: 'bar', name: 'Press banca', v: 'Plano', s: '4', r: '8', k: '60'},
  {ex: '0-1', m: 'Pecho', mat: 'man', name: 'Press con mancuernas', v: 'Plano', s: '3', r: '10', k: ''},
];
const revisar = async page => {
  expect(await page.evaluate(() => { const b = document.getElementById('sh-b'); return b.scrollWidth - b.clientWidth; })).toBeLessThanOrEqual(0);
  const {violations} = await new AxeBuilder({page}).include('#sheet').withRules(['color-contrast', 'button-name', 'label']).analyze();
  expect(violations.flatMap(v => v.nodes.map(x => v.id + ' ' + x.target.join(' ')))).toEqual([]);
};

test('En la rutina se cambian cifras, orden y formato, y se guarda todo', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.setViewportSize({width: 320, height: 760});
  await abrir(page, {'entreno.plantillas': JSON.stringify([{id: 't1', name: 'Pecho', type: 'norm', items: ejercicios}])});
  await pestana(page, 'tpl');
  await accion(page, 'tplEdit').click();
  await revisar(page);
  await page.locator('#pk-1').fill('22');
  await page.locator('[data-a="planDown"][data-i="0"]').click();
  await page.locator('[data-a="pType"][data-n="circ"]').click();
  await page.locator('#pl-rounds').selectOption('5');
  await page.locator('#pl-wu').check();
  await revisar(page);
  await accion(page, 'tplSave').click();
  const [t] = await leer(page, 'entreno.plantillas');
  expect(t).toMatchObject({type: 'circ', wu: true, items: [{name: 'Press con mancuernas', k: '22'}, {name: 'Press banca', k: '60'}]});
  expect(Number(t.rounds)).toBe(5);
});

test('Una actividad deportiva hecha hoy se guarda con su duración', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.setViewportSize({width: 320, height: 760});
  await abrir(page);
  await pestana(page, 'tpl');
  await accion(page, 'sportOpen').click();
  await expect(page.locator('[data-a="sportGo"][data-n="done"]')).toBeDisabled();
  await page.locator('.spg button').filter({hasText: 'Pádel'}).click();
  await page.locator('[data-a="sportSet"][data-n="min:90"]').click();
  await revisar(page);
  await page.locator('[data-a="sportGo"][data-n="done"]').click();
  const [s] = await leer(page, 'entreno.sesiones');
  expect(s).toMatchObject({sport: true, acc: 5400, items: [{name: 'Pádel'}]});
});

test('El entreno a medida lleva a elegir ejercicios', async ({page}) => {
  await abrir(page);
  await pestana(page, 'tpl');
  await accion(page, 'custTog').click();
  await page.locator('[data-a="custSet"][data-n="kind:mus"]').click();
  await accion(page, 'tplNewC').click();
  await expect(page.locator('#q')).toBeVisible();
  expect((await leer(page, 'entreno.ajustes')).pm.type).toBe('circ');
});
