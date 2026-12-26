const {test, expect, abrir, pestana, accion, leer} = require('./app');

test('Programar dos semanas de un plan crea sesiones en los días elegidos', async ({page}) => {
  await abrir(page);
  await pestana(page, 'tpl');
  await page.locator('[data-a="tplTab"][data-n="plans"]').click();
  const programar = accion(page, 'planSched').first();
  const id = await programar.getAttribute('data-id');
  await programar.click();
  await page.locator('#pp-weeks').fill('2');
  const lunes = await page.locator('#pp-date').inputValue();
  const dias = await page.locator('#sheet input[id^="pp-d"]:checked').evaluateAll(
    entradas => entradas.map(e => Number(e.id.slice(4)) - 1));
  expect(dias.length).toBeGreaterThan(0);
  await accion(page, 'planGo').click();
  await expect(accion(page, 'mNext')).toBeVisible();
  const sesiones = await leer(page, 'entreno.sesiones');
  const fechas = [0, 7].flatMap(semana => dias.map(dia => {
    const fecha = new Date(lunes);
    fecha.setUTCDate(fecha.getUTCDate() + semana + dia);
    return fecha.toISOString().slice(0, 10);
  }));
  expect(sesiones.map(s => s.date).sort()).toEqual(fechas);
  for (const sesion of sesiones) {
    expect(sesion.planRun).toBe(id);
    expect(sesion.items.length).toBeGreaterThan(0);
  }
});

test('El asistente genera y guarda un entreno de cuerpo completo', async ({page}) => {
  await abrir(page);
  await pestana(page, 'tpl');
  await accion(page, 'genOpen').click();
  // En material se mantiene la opción inicial sin material.
  for (const opcion of ['mode:one', 'kind:mus', null, 'obj:hip', 'tipo:fb', 'lvl:1', 'min:45']) {
    if (opcion) await page.locator('[data-a="genSet"][data-n="' + opcion + '"]').click();
    await accion(page, 'genNext').click();
  }
  await page.locator('#gen-name').fill('Mi sesión en casa');
  await page.locator('[data-a="genSave"]:not([data-n])').click();
  await expect(page.locator('#view')).toContainText('Mi sesión en casa');
  const plantillas = await leer(page, 'entreno.plantillas');
  expect(plantillas).toHaveLength(1);
  expect(plantillas[0].items.length).toBeGreaterThanOrEqual(3);
  for (const item of plantillas[0].items) {
    expect(item.ex).toBeTruthy();
    expect(item.v).toBeTruthy();
  }
});
