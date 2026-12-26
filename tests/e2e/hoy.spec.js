const {test, expect, abrir, accion} = require('./app');

const sesion = (id, date, name, hechas, extra = {}) => ({
  id, date, name, acc: 0,
  items: [{ex: '0-0', m: 'Pecho', mat: 'bar', name: 'Press banca', v: 'Plano', sets: [0, 1, 2, 3].map(j => ({r: '10', k: '50', d: j < hechas}))}],
  ...extra,
});
const semana = [
  sesion('lun', '2026-12-21', 'Empuje', 4, {fin: true}),
  sesion('vie', '2026-12-25', 'Pierna', 1),
  sesion('sab', '2026-12-26', 'Fuerza de pecho', 2),
];
const abrirHoy = async (page, sesiones) => {
  await page.clock.setFixedTime(new Date('2026-12-26T10:00:00'));
  await abrir(page, {'entreno.sesiones': JSON.stringify(sesiones)});
};

for (const ancho of [320, 390]) {
  test('Hoy muestra el avance de la sesión y de la semana sin desbordar a ' + ancho + ' px', async ({page}) => {
    await page.setViewportSize({width: ancho, height: 800});
    await abrirHoy(page, semana);
    await expect(page.locator('.hbar i')).toHaveAttribute('style', 'width:50%');
    await expect(page.locator('.wkh')).toContainText('1 de 3 sesiones hechas');
    await expect(page.locator('.agr')).toHaveCount(3);
    await expect(page.locator('.agr.ok')).toContainText('Empuje');
    await expect(page.locator('.agr.miss')).toContainText('1/4 series');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('Desde la semana de Hoy se abre la sesión elegida', async ({page}) => {
  await abrirHoy(page, semana);
  await page.locator('.agr[data-id="vie"]').click();
  await expect(page.locator('.seshead')).toBeVisible();
  await expect(page.locator('body')).toContainText('Pierna');
});

test('Sin sesiones, Hoy explica cómo empezar y no enseña una lista vacía', async ({page}) => {
  await abrirHoy(page, []);
  await expect(page.locator('.hero')).toContainText('Empieza en 3 pasos');
  await expect(accion(page, 'hoyDay')).toHaveCount(7);
  await expect(page.locator('.agr')).toHaveCount(0);
});
