const {test: base, expect} = require('@playwright/test');

const test = base.extend({
  page: async ({page}, use) => {
    const errores = [];
    page.on('pageerror', error => errores.push(error.stack || error.message));
    await use(page);
    expect(errores, 'Errores de JavaScript en la página').toEqual([]);
  },
});

async function abrir(page, datos = {}) {
  await page.addInitScript(iniciales => {
    if (sessionStorage.getItem('preparado')) return;
    for (const [clave, valor] of Object.entries(iniciales)) localStorage.setItem(clave, valor);
    sessionStorage.setItem('preparado', '1');
  }, datos);
  await page.goto('/index.html', {waitUntil: 'domcontentloaded'});
  await cerrarInicio(page);
}

async function cerrarInicio(page) {
  const inicio = page.locator('#splash');
  await inicio.click();
  await expect(inicio).toHaveCount(0);
}

const pestana = (page, nombre) => page.locator('[data-tab="' + nombre + '"]').click();
const accion = (page, nombre) => page.locator('[data-a="' + nombre + '"]');
const leer = (page, clave) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), clave);

module.exports = {test, expect, abrir, cerrarInicio, pestana, accion, leer};
