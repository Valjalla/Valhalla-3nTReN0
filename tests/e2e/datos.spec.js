const {test, expect, abrir, cerrarInicio, pestana, accion, leer} = require('./app');

const clave = 'entreno.sesiones';
const sesion = {
  id: 'antigua', date: '2024-05-10', name: 'Pecho de la versión 77', fin: true,
  items: [
    {ex: '0-0', m: 'Pecho', mat: 'bar', name: 'Press banca', v: 'Plano',
      sets: [{r: '8', k: '50', d: true}]},
    {ex: '0-1', m: 'Pecho', mat: 'man', name: 'Press con mancuernas', v: 'Inclinado',
      sets: [{r: '10', k: '15', d: true}]},
  ],
};
const iniciales = {[clave]: JSON.stringify([sesion])};

async function abrirCopia(page) {
  await page.getByText('Copia de seguridad', {exact: true}).click();
  await expect(page.locator('#bk')).toBeVisible();
}

async function copiar(page) {
  await page.locator('#bk').fill('');
  await accion(page, 'bkCopy').click();
  return JSON.parse(await page.locator('#bk').inputValue());
}

async function restaurar(page, copia) {
  await page.locator('#bk').fill(JSON.stringify(copia));
  await accion(page, 'bkLoad').click();
  await expect(page.locator('#toast')).toHaveText('Datos restaurados');
  await abrirCopia(page);
}

test('Una sesión antigua conserva sus identificadores y muestra sus ejercicios', async ({page}) => {
  await abrir(page, iniciales);
  await page.locator('[data-a="hoyGo"][data-id="antigua"]').click();
  for (const item of sesion.items) {
    await expect(page.locator('#view')).toContainText(item.name);
    await expect(page.locator('#view')).toContainText(item.v);
  }
  await expect(accion(page, 'sesReopen')).toBeVisible();
  expect(await leer(page, clave)).toEqual([sesion]);
});

test('El arranque aparta el texto dañado y permite guardar sesiones nuevas', async ({page}) => {
  const roto = '[{"id":';
  await abrir(page, {[clave]: roto});
  await pestana(page, 'cal');
  await accion(page, 'newSes').click();
  expect(await leer(page, clave)).toMatchObject([{name: 'Entrenamiento', items: []}]);
  expect(await page.evaluate(k => localStorage.getItem(k + '.danado'), clave)).toBe(roto);
});

test('Copiar, sustituir y restaurar recupera los datos incluso tras recargar', async ({page}) => {
  await abrir(page, iniciales);
  await pestana(page, 'prog');
  await abrirCopia(page);
  const original = await copiar(page);
  expect(original.ses).toEqual([sesion]);
  await restaurar(page, {app: 'entreno', ses: []});
  expect(await leer(page, clave)).toEqual([]);
  await restaurar(page, original);
  await page.reload({waitUntil: 'domcontentloaded'});
  await cerrarInicio(page);
  await pestana(page, 'prog');
  await abrirCopia(page);
  expect(await copiar(page)).toEqual(original);
});

for (const [caso, texto] of [
  ['JSON roto', '{"app":"entreno",'],
  ['ses no es una lista', JSON.stringify({app: 'entreno', ses: {}})],
  ['sesión sin items', JSON.stringify({app: 'entreno', ses: [{...sesion, items: undefined}]})],
]) {
  test('La copia rechazada conserva todos los datos · ' + caso, async ({page}) => {
    await abrir(page, iniciales);
    await pestana(page, 'prog');
    await abrirCopia(page);
    const original = await copiar(page);
    const almacen = () => page.evaluate(() => ({...localStorage}));
    const antes = await almacen();
    await page.locator('#bk').fill(texto);
    await accion(page, 'bkLoad').click();
    await expect(page.locator('#toast')).toHaveText('El texto no es una copia válida');
    expect(await almacen()).toEqual(antes);
    expect(await copiar(page)).toEqual(original);
  });
}

for (const [caso, cambios] of [
  ['sesiones', {ses: []}],
  ['ajustes', {cfg: {restSet: 37, voice: false}}],
  ['ejercicios propios', {own: [{id: 'propio-1', name: 'Mi flexión', m: 'Pecho',
    mat: 'sin', vars: [{n: 'Normal'}]}]}],
]) {
  test('Deshacer la restauración recupera el estado anterior de ' + caso, async ({page}) => {
    await abrir(page, iniciales);
    await pestana(page, 'prog');
    await abrirCopia(page);
    const original = await copiar(page);
    await restaurar(page, {...original, ...cambios});
    expect(await copiar(page)).toMatchObject(cambios);
    await page.locator('details:has(#bk) [data-a="undo"]').click();
    await expect(page.locator('#toast')).toHaveText('Deshecho');
    await abrirCopia(page);
    expect(await copiar(page)).toEqual(original);
    expect(await leer(page, clave)).toEqual([sesion]);
  });
}
