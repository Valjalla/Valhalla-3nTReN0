const {test, expect, abrir, accion, pestana, leer} = require('./app');

const serie = (d = false) => ({r: '10', k: '50', d});
const hoy = () => new Date().toLocaleDateString('sv-SE');
const entrar = async page => {
  await abrir(page, {'entreno.sesiones': JSON.stringify([{id: 'hoy', date: hoy(), name: 'Pecho', acc: 0, items: [
    {ex: '0-0', m: 'Pecho', mat: 'bar', name: 'Press banca', v: 'Plano', sets: [serie(), serie(), serie()]},
    {ex: '0-1', m: 'Pecho', mat: 'man', name: 'Press con mancuernas', v: 'Plano', sets: [serie()]}]}])});
  await page.locator('.hero [data-a="hoyGo"]').click();
};
const aviso = page => page.locator('#toast');

test('Terminar con series pendientes pide confirmación; completo, no', async ({page}) => {
  await entrar(page);
  await accion(page, 'sesFinish').first().click();
  await expect(page.locator('#ask')).toContainText('Te quedan 4 series');
  await accion(page, 'askNo').click();
  expect((await leer(page, 'entreno.sesiones'))[0].fin).toBeFalsy();
  await accion(page, 'sesFinish').first().click();
  await accion(page, 'askYes').click();
  expect((await leer(page, 'entreno.sesiones'))[0].fin).toBe(true);
  await accion(page, 'sesReopen').click();
  for (let n = 0; n < 4; n++) await page.locator('.chk.nx').click();
  await accion(page, 'sesFinish').first().click();
  await expect(page.locator('#ask')).toBeHidden();
  await expect(page.locator('.seshead')).toContainText('¡Entreno completado!');
  await page.locator('.seshead [data-a="goTab"]').click();
  await expect(page.locator('.hero')).toContainText('Entreno de hoy hecho');
});

test('Quitar una serie se puede deshacer desde el aviso', async ({page}) => {
  await entrar(page);
  await page.locator('[data-a="setDel"][data-i="0"][data-j="1"]').click();
  await expect(page.locator('[data-a="setDone"][data-i="0"]')).toHaveCount(2);
  await aviso(page).getByRole('button', {name: 'Deshacer'}).click();
  await expect(page.locator('[data-a="setDone"][data-i="0"]')).toHaveCount(3);
  await expect(aviso(page)).toHaveText('Deshecho');
});

test('Al seguir entrenando ya no se ofrece deshacer lo anterior', async ({page}) => {
  await entrar(page);
  await page.locator('[data-a="itDel"][data-i="1"]').click();
  await expect(aviso(page).getByRole('button')).toBeVisible();
  await page.locator('[data-a="setDone"][data-i="0"][data-j="0"]').click();
  await expect(aviso(page).getByRole('button', {name: 'Deshacer'})).toBeHidden();
  await expect(accion(page, 'undo').locator('visible=true')).toHaveCount(0);
  expect((await leer(page, 'entreno.sesiones'))[0].items[0].sets[0].d).toBe(true);
});

test('El peso nuevo pasa a las series siguientes sin hacer, no a las hechas ni a las distintas', async ({page}) => {
  await entrar(page);
  await page.locator('[data-a="setDone"][data-i="0"][data-j="0"]').click();
  await page.locator('#k-0-1').fill('55');
  await expect(page.locator('#k-0-0')).toHaveValue('50');
  await expect(page.locator('#k-0-2')).toHaveValue('55');
  await page.locator('#k-0-2').fill('60');
  await page.locator('#k-0-1').pressSequentially('5');
  await expect(page.locator('#k-0-2')).toHaveValue('60');
  await page.reload();
  expect((await leer(page, 'entreno.sesiones'))[0].items[0].sets.map(x => x.k)).toEqual(['50', '555', '60']);
});

for (const ancho of [320, 390]) test('La barra del descanso cabe en una línea a ' + ancho + ' px', async ({page}) => {
  await page.setViewportSize({width: ancho, height: 800});
  await entrar(page);
  await page.locator('[data-a="setDone"][data-i="0"][data-j="0"]').click();
  await pestana(page, 'hoy');
  await expect(page.locator('#lv-rest')).toBeVisible();
  const a = await page.locator('#lv-ses').boundingBox(), b = await page.locator('#lv-rest').boundingBox();
  expect(Math.abs((a.y + a.height / 2) - (b.y + b.height / 2))).toBeLessThan(6);
  expect(b.x + b.width).toBeLessThanOrEqual(ancho);
});
