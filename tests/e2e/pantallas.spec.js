const {AxeBuilder} = require('@axe-core/playwright');
const {test, expect, abrir, pestana, accion, leer} = require('./app');

const sesion = (id, date, hecha) => ({id, date, name: 'Empuje ' + id, acc: hecha ? 1800 : 0, ...(hecha ? {fin: true} : {}), items: [
  {ex: '0-0', m: 'Pecho', mat: 'bar', name: 'Press banca', v: 'Plano', sets: [{r: '10', k: '60', d: hecha}, {r: '8', k: '65', d: hecha}]}]});
const datos = {
  'entreno.sesiones': JSON.stringify([sesion('a', '2026-12-14', true), sesion('b', '2026-12-21', true), sesion('c', '2026-12-28', false)]),
  'entreno.cuerpo': JSON.stringify([{id: '1', date: '2026-12-01', peso: '78', cint: '86'}, {id: '2', date: '2026-12-20', peso: '76,5', cint: '85'}]),
};
const entrar = async (page, tab, tema = 'light') => {
  await page.emulateMedia({reducedMotion: 'reduce', colorScheme: tema});
  await page.setViewportSize({width: 320, height: 760});
  await page.clock.setFixedTime(new Date('2026-12-26T10:00:00'));
  await abrir(page, datos);
  await pestana(page, tab);
};
const revisar = async page => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const {violations} = await new AxeBuilder({page}).withRules(['color-contrast', 'button-name', 'label']).analyze();
  expect(violations.flatMap(v => v.nodes.map(x => v.id + ' ' + x.target.join(' ')))).toEqual([]);
};

for (const tema of ['light', 'dark']) {
  test('Calendario, progreso y cuerpo con datos se leen bien y caben · ' + tema, async ({page}) => {
    await entrar(page, 'cal', tema);
    await expect(page.locator('.cal .done')).toHaveCount(2);
    await expect(page.locator('.cal .plan')).toHaveCount(1);
    await expect(page.locator('.calr')).toContainText('2 de 3 sesiones hechas');
    await revisar(page);
    await page.locator('[data-day="2026-12-21"]').click();
    await expect(page.locator('#view')).toContainText('Hecho');
    await revisar(page);
    await pestana(page, 'prog');
    await expect(page.locator('.phero')).toContainText('2sesiones');
    await expect(page.locator('.cols > div')).toHaveCount(8);
    await expect(page.locator('.rec')).toContainText('65 kg');
    await revisar(page);
    await page.locator('[data-a="pv"][data-n="body"]').click();
    await expect(page.locator('.phero')).toContainText('76,5 kg');
    await expect(page.locator('.phero')).toContainText('−1,5 kg');
    await revisar(page);
  });
}

test('Se guarda, se borra y se recupera una medición', async ({page}) => {
  await entrar(page, 'prog');
  await page.locator('[data-a="pv"][data-n="body"]').click();
  await page.locator('.nmed > summary').click();
  await page.locator('#b-peso').fill('76');
  await accion(page, 'bodySave').click();
  await expect(page.locator('.phero')).toContainText('76 kg');
  await page.getByText('Historial (3 mediciones)').click();
  await accion(page, 'bodyDel').first().click();
  await page.locator('#ask-y').click();
  expect(await leer(page, 'entreno.cuerpo')).toHaveLength(2);
  await accion(page, 'undo').click();
  expect(await leer(page, 'entreno.cuerpo')).toHaveLength(3);
});

test('Se llega a una variante, se añade y se vuelve atrás', async ({page}) => {
  await entrar(page, 'ej');
  await expect(page.locator('.mus')).toHaveCount(16);
  await revisar(page);
  await page.locator('[data-m="Pecho"]').click();
  await revisar(page);
  await page.locator('[data-mat="bar"]').click();
  await page.locator('[data-ex="0-0"]').click();
  await page.locator('[data-add="0"]').click();
  await expect(page.locator('.var.sel')).toContainText('Plano');
  await revisar(page);
  await page.locator('#back').click();
  await expect(page.locator('[data-ex="0-0"]')).toBeVisible();
});

test('Crear un ejercicio propio lo deja listo para usar', async ({page}) => {
  await entrar(page, 'ej');
  await accion(page, 'ownNew').click();
  await revisar(page);
  await page.locator('#of-name').fill('Remo con mochila');
  await page.locator('#of-m').selectOption('Espalda');
  await page.locator('[data-ofv="0"]').fill('Clásico');
  await page.locator('[data-ofd="0"]').selectOption('-1');
  await accion(page, 'ownSave').click();
  const [propio] = await leer(page, 'entreno.propios');
  expect(propio).toMatchObject({name: 'Remo con mochila', m: 'Espalda', vars: [{n: 'Clásico', d: -1}]});
  await page.locator('#q').fill('mochila');
  await expect(page.locator('[data-hit]').first()).toContainText('Remo con mochila');
});
