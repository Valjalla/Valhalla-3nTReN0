const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.resolve(__dirname, '../..');
const leer = archivo => fs.readFileSync(path.join(raiz, archivo), 'utf8');

test('Los scripts y estilos locales de index.html existen y están en CORE', () => {
  const base = new URL('https://app.test/');
  const core = vm.runInNewContext(leer('sw.js') + '\nCORE', {self: {addEventListener() {}}});
  const cache = new Set(core.map(ruta => new URL(ruta, base).href));
  const etiquetas = leer('index.html').matchAll(/<(script|link)\b[^>]*>/gi);
  const locales = new Set();
  for (const [etiqueta, tipo] of etiquetas) {
    const atributos = {};
    for (const [, clave, doble, simple, libre] of etiqueta.matchAll(/\s(src|href|rel)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
      atributos[clave.toLowerCase()] = doble ?? simple ?? libre;
    }
    const script = tipo.toLowerCase() === 'script';
    if (!script && !atributos.rel?.toLowerCase().split(/\s+/).includes('stylesheet')) continue;
    const ruta = script ? atributos.src : atributos.href;
    if (ruta === undefined) continue;
    const url = new URL(ruta, base);
    if (url.origin !== base.origin) continue;
    locales.add(tipo.toLowerCase());
    assert.ok(fs.statSync(path.join(raiz, decodeURIComponent(url.pathname)), {throwIfNoEntry: false})?.isFile(), `Falta ${ruta}`);
    assert.ok(cache.has(url.href), `Falta ${ruta} en CORE`);
  }
  assert.ok(locales.has('script') && locales.has('link'), 'Se esperaban scripts y estilos locales');
});

test('Cada frase de la voz tiene su grabación y se guarda para usarla sin conexión', () => {
  const lista = vm.runInNewContext(leer('sw.js') + '\nVOCES', {self: {addEventListener() {}}});
  const enDisco = fs.readdirSync(path.join(raiz, 'voz')).filter(f => f.endsWith('.mp3')).map(f => './voz/' + f);
  assert.deepEqual([...lista].sort(), enDisco.sort());
  const dv = leer('js/descanso-voz.js'), n = k => vm.runInNewContext(dv.match(new RegExp('const ' + k + ' = (\\[[\\s\\S]*?\\]);'))[1]).length;
  assert.equal(lista.filter(f => /\/go\d/.test(f)).length, n('V_GO'));
  assert.equal(lista.filter(f => /\/pr\d/.test(f)).length, n('V_PREP'));
  for (const f of enDisco) assert.ok(fs.statSync(path.join(raiz, f)).size > 2000, 'Grabación vacía: ' + f);
});

test('Ninguna frase hablada dice «Valhalla»', () => {
  assert.doesNotMatch(leer('js/descanso-voz.js') + leer('js/voces.js'), /valhalla/i);
});
