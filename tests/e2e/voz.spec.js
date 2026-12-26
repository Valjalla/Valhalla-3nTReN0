const {test, expect, abrir} = require('./app');

// cuenta qué grabaciones suenan y qué frases dice la voz del teléfono
const espiar = page => page.evaluate(() => {
  window.sonado = []; window.telefono = [];
  ac = new AudioContext();
  const crear = ac.createBufferSource.bind(ac);
  ac.createBufferSource = () => { const s = crear(), iniciar = s.start.bind(s); s.start = () => { sonado.push(s.buffer.duration); iniciar(); }; return s; };
  sayTel = t => telefono.push(t);
});

test('Las frases del descanso suenan con la voz grabada', async ({page}) => {
  await abrir(page); await espiar(page);
  for (const frase of ['A descansar', '3', 'Descansa 1 minuto y 30 segundos']) {
    const antes = await page.evaluate(() => sonado.length);
    await page.evaluate(t => say(t), frase);
    await expect.poll(() => page.evaluate(() => sonado.length)).toBe(antes + 1);
    expect(await page.evaluate(() => sonado.at(-1))).toBeGreaterThan(.2);
  }
  expect(await page.evaluate(() => [V_GO, V_PREP].flat().every(t => VOZ[t]))).toBe(true);
  expect(await page.evaluate(() => telefono)).toEqual([]);
});

test('Si el iPhone interrumpe el audio, se reanuda solo antes de hablar', async ({page}) => {
  await abrir(page); await espiar(page);
  await page.evaluate(async () => { await ac.suspend(); say('A descansar'); });
  await expect.poll(() => page.evaluate(() => sonado.length)).toBe(1);
  expect(await page.evaluate(() => [ac.state, telefono.length])).toEqual(['running', 0]);
});

test('Si el audio está bloqueado, habla la voz del teléfono y el siguiente toque lo arregla', async ({page}) => {
  await abrir(page); await espiar(page);
  await page.evaluate(async () => { window.viejo = ac; await ac.suspend(); ac.resume = () => new Promise(() => {}); say('A descansar'); });
  await expect.poll(() => page.evaluate(() => telefono)).toEqual(['A descansar']);
  await page.evaluate(() => unlockAudio());
  expect(await page.evaluate(() => ac !== viejo)).toBe(true);
  await page.evaluate(() => { telefono.length = 0; const c = ac.createBufferSource.bind(ac); ac.createBufferSource = () => { sonado.push(1); return c(); }; say('3'); });
  await expect.poll(() => page.evaluate(() => sonado.length)).toBe(1);
});

test('La voz grabada suena aunque el audio principal no pueda descodificar', async ({page}) => {
  await abrir(page); await espiar(page);
  await page.evaluate(() => { ac.decodeAudioData = () => new Promise(() => {}); say('A descansar'); });
  await expect.poll(() => page.evaluate(() => sonado.length)).toBe(1);
  expect(await page.evaluate(() => [telefono.length, vozInfo])).toEqual([0, 'Voz grabada']);
});

test('Si una grabación no carga nunca, habla la voz del teléfono', async ({page}) => {
  await abrir(page); await espiar(page);
  await page.route('**/voz/de0.mp3', () => {});
  await page.evaluate(() => { say('A descansar'); });
  await expect.poll(() => page.evaluate(() => telefono)).toEqual(['A descansar']);
});

test('Si falta una grabación, la dice la voz del teléfono', async ({page}) => {
  await page.route('**/voz/*.mp3', r => r.fulfill({status: 404}));
  await abrir(page); await espiar(page);
  await page.evaluate(() => { say('A descansar'); });
  await expect.poll(() => page.evaluate(() => telefono)).toEqual(['A descansar']);
});
