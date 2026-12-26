const {test, expect, abrir, cerrarInicio, pestana, accion, leer} = require('./app');

test('Guardar una rutina, entrenar hoy y consultar las series tras recargar', async ({page}) => {
  await abrir(page);
  await pestana(page, 'ej');
  await page.locator('#q').fill('Press banca');
  await page.locator('[data-qadd="0-0:0"]').click();
  await expect(page.locator('#count')).toContainText('1 ejercicio');
  await accion(page, 'openPlan').click();
  await page.locator('#pl-name').fill('Fuerza de pecho');
  await accion(page, 'tplSave').click();
  await expect(page.locator('#view')).toContainText('Fuerza de pecho');
  await accion(page, 'tplStart').click();
  await accion(page, 'sesStart').click();
  const hoy = await page.evaluate(() => new Date().toLocaleDateString('sv-SE'));
  const series = accion(page, 'setDone');
  await expect(series).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    const serie = page.locator('[data-a="setDone"][data-i="0"][data-j="' + i + '"]');
    await serie.click();
    await expect(serie).toHaveAttribute('aria-pressed', 'true');
  }
  await accion(page, 'sesFinish').filter({hasText: 'Finalizar entreno'}).click();
  await expect(accion(page, 'sesReopen')).toBeVisible();

  await page.reload({waitUntil: 'domcontentloaded'});
  await cerrarInicio(page);
  const sesiones = await leer(page, 'entreno.sesiones');
  expect(sesiones).toHaveLength(1);
  expect(sesiones[0]).toMatchObject({
    name: 'Fuerza de pecho', date: hoy, fin: true,
    items: [{ex: '0-0', v: 'Plano', sets: [{d: true}, {d: true}, {d: true}]}],
  });
  await pestana(page, 'prog');
  const marca = page.getByRole('row').filter({hasText: 'Press banca'});
  await expect(marca).toContainText('Plano');
  await expect(marca.getByRole('cell').last()).toHaveText('3');
});
