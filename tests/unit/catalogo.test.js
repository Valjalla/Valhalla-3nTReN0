const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const antiguos = require('../fixtures/ids-v77.json');

const ruta = archivo => path.resolve(__dirname, '../..', archivo);
const leer = archivo => fs.readFileSync(ruta(archivo), 'utf8');
const window = {};
const contexto = vm.createContext({window});
for (const archivo of ['data.js', 'desc.js', 'plans.js', 'frases.js']) {
  vm.runInContext(leer(archivo), contexto, {filename: archivo});
}
const {CACHE, IMGS} = vm.runInNewContext(leer('sw.js') + '\n({CACHE, IMGS})',
  {self: {addEventListener() {}}});
const ejercicios = [];
for (const [musculo, , filas] of window.MUSCULOS) {
  for (const fila of filas) {
    const [material, nombre, variantes, imagen, id] = fila.split('|');
    ejercicios.push({fila, musculo, material, nombre, variantes, imagen, id});
  }
}

test('Cada fila tiene cinco campos y un identificador único', () => {
  const ids = new Set();
  for (const {fila, id} of ejercicios) {
    assert.equal(fila.split('|').length, 5, fila);
    assert.ok(id.trim() && !ids.has(id), fila);
    ids.add(id);
  }
});

test('Los identificadores de la versión 77 conservan músculo, material y nombre', () => {
  const indice = new Map(ejercicios.map(e => [e.id, [e.musculo, e.material, e.nombre]]));
  for (const [id, datos] of Object.entries(antiguos)) assert.deepEqual(indice.get(id), datos, id);
});

test('Los materiales existen y ninguna variante está vacía', () => {
  const materiales = new Set(window.MATERIALES.map(([id]) => id));
  for (const e of ejercicios) {
    assert.ok(materiales.has(e.material), e.fila);
    assert.ok(e.variantes.split(';').every(v => v.trim()), e.fila);
  }
});

test('Cada imagen indicada existe y se guarda para usarla sin conexión', () => {
  const imagenes = new Set([...ejercicios.map(e => e.imagen), ...Object.values(window.VIMG || {})]);
  for (const imagen of imagenes) {
    if (!imagen) continue; // Hay ejercicios sin foto.
    const archivo = './img/' + imagen + (imagen.startsWith('il/') ? '.webp' : '.jpg');
    assert.ok(fs.statSync(ruta(archivo)).isFile(), archivo);
    assert.ok(IMGS.includes(archivo), 'Falta en IMGS ' + archivo);
  }
});

test('La versión de la página coincide con la caché', () => {
  const meta = leer('index.html').match(/<meta\b[^>]*name=["']app-version["'][^>]*>/i);
  assert.ok(meta);
  const version = meta[0].match(/content=["'](\d+)["']/i);
  assert.ok(version);
  assert.equal(CACHE, 'entreno-v' + version[1]);
});

test('Los planes tienen identificadores únicos y nombres únicos por nivel', () => {
  const ids = new Set(), nombres = new Set();
  assert.ok(window.PLANES.length);
  for (const {id, lvl, name} of window.PLANES) {
    const clave = lvl + '|' + name.trim();
    assert.ok(id && !ids.has(id), 'Identificador repetido o vacío ' + id);
    assert.ok(!nombres.has(clave), 'Nombre repetido ' + clave);
    ids.add(id);
    nombres.add(clave);
  }
});

test('Cada plan utiliza ejercicios y variantes del catálogo', () => {
  for (const plan of window.PLANES) {
    for (const sesion of plan.ses) {
      for (const fila of sesion.items) {
        const [material, nombre, variante] = fila.split('|');
        const ejercicio = ejercicios.find(e => e.material === material && e.nombre === nombre);
        const detalle = [plan.id, sesion.name, fila].join(' · ');
        assert.ok(ejercicio, detalle);
        assert.ok(ejercicio.variantes.split(';').includes(variante), detalle);
      }
    }
  }
});
