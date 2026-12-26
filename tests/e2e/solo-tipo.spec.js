// «Solo cardio» y «solo fuerza»: nada en la app debe ofrecer lo que contradice lo elegido
const {test, expect, abrir, pestana, accion, leer} = require('./app');

const crear = async (page, kind) => {
  await abrir(page);
  await pestana(page, 'tpl');
  await accion(page, 'custTog').click();
  await page.locator(`[data-a="custSet"][data-n="kind:${kind}"]`).click();
  if (kind !== 'car') await accion(page, 'tplNew').click();
};
const primero = async page => { await page.locator('[data-mat]').first().click(); await page.locator('#view [data-ex]').first().click(); await page.locator('[data-add]').first().click(); };

test('Solo cardio: ningún camino ofrece músculos', async ({page}) => {
  await crear(page, 'car');
  const sinMusculos = async () => { await expect(page.locator('[data-mat]').first()).toBeVisible(); await expect(page.locator('[data-m]')).toHaveCount(0); await expect(page.locator('[data-step="0"]')).toHaveCount(0); };
  await sinMusculos();
  await primero(page);
  await accion(page, 'exConfirm').first().click();
  await sinMusculos();
  await page.locator('#tabs [data-tab="ej"]').click();
  await sinMusculos();
  // buscador
  await page.fill('#q', 'press banca');
  await expect(page.locator('[data-hit]')).toHaveCount(0);
  await page.fill('#q', 'remo');
  await expect(page.locator('[data-hit]').first()).toBeVisible();
  for (const t of await page.locator('[data-hit] .t span').allTextContents()) expect(t).toContain('Cardio');
  await page.fill('#q', '');
  // la rutina: cambiar y añadir
  await accion(page, 'exFinish').click();
  await accion(page, 'planSwap').click();
  await expect(page.locator('#sw-m')).toHaveCount(0);
  await accion(page, 'swapBack').click();
  await accion(page, 'planMore').click();
  await sinMusculos();
  // tras recargar sigue siendo solo de cardio
  await page.reload();
  await page.locator('#splash').click({timeout: 2000}).catch(() => {});
  await pestana(page, 'ej');
  await sinMusculos();
  // y siempre se puede pasar a mixta
  await accion(page, 'kindMix').click();
  await expect(page.locator('[data-m="Pecho"]')).toBeVisible();
});

test('Solo cardio: el entreno guardado y su sesión siguen siendo solo de cardio', async ({page}) => {
  await crear(page, 'car');
  await primero(page);
  await accion(page, 'exConfirm').first().click();
  await accion(page, 'exFinish').click();
  await accion(page, 'tplSave').click();
  expect((await leer(page, 'entreno.plantillas'))[0].kind).toBe('car');
  // sin borrador, la pestaña Ejercicios vuelve a enseñarlo todo
  await pestana(page, 'ej');
  await expect(page.locator('[data-m="Pecho"]')).toBeVisible();
  await pestana(page, 'tpl');
  await accion(page, 'tplStart').click();
  await expect(page.locator('#ss-sum')).not.toContainText('kg de volumen');
  await accion(page, 'swapOpen').click();
  await expect(page.locator('#sw-m')).toHaveCount(0);
  await page.locator('#sh-f [data-a="closeSheet"]').click();
  await accion(page, 'addToSes').click();
  await expect(page.locator('[data-m]')).toHaveCount(0);
  await expect(page.locator('[data-mat]').first()).toBeVisible();
});

test('Solo fuerza no ofrece cardio y mixto ofrece los dos', async ({page}) => {
  await crear(page, 'mus');
  await expect(page.locator('[data-m="Pecho"]')).toBeVisible();
  await expect(page.locator('[data-m="Cardio"]')).toHaveCount(0);
  await page.fill('#q', 'elíptica');
  await expect(page.locator('[data-hit]')).toHaveCount(0);
  await page.fill('#q', '');
  await page.locator('[data-m="Pecho"]').click();
  await primero(page);
  await accion(page, 'openPlan').first().click();
  await accion(page, 'planSwap').click();
  await expect(page.locator('#sw-m option[value="Cardio"]')).toHaveCount(0);
  await expect(page.locator('#sw-m option[value="Pecho"]')).toHaveCount(1);
  await crear(page, 'mix');
  await expect(page.locator('[data-m="Cardio"]')).toBeVisible();
  await expect(page.locator('[data-m="Pecho"]')).toBeVisible();
});

test('Al volver atrás y cambiar de fuerza a cardio solo se queda lo que encaja', async ({page}) => {
  await crear(page, 'mus');
  await page.locator('[data-m="Pecho"]').click();
  await primero(page);
  await accion(page, 'exConfirm').first().click();
  await page.locator('#back').click();
  await accion(page, 'custBack').click();
  await page.locator('[data-a="custSet"][data-n="kind:car"]').click();
  await expect(page.locator('[data-m]')).toHaveCount(0);
  expect(await leer(page, 'entreno.v1')).toEqual([]);
});

test('El asistente no deja elegir lo que no se puede hacer con el material', async ({page}) => {
  await abrir(page);
  await page.evaluate(() => { cfg.gen = {mode: 'one', kind: 'mus', mats: ['trx'], obj: 'hip'}; A.genOpen(); st.gen.step = 4; sheetGen(); });
  await expect(page.locator('[data-n="tipo:tir"]')).toBeDisabled();
  await expect(page.locator('[data-n="tipo:fb"]')).toBeEnabled();
});
