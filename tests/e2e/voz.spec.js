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

test('Si falta una grabación, la dice la voz del teléfono', async ({page}) => {
  await page.route('**/voz/*.mp3', r => r.fulfill({status: 404}));
  await abrir(page); await espiar(page);
  await page.evaluate(() => { say('A descansar'); });
  await expect.poll(() => page.evaluate(() => telefono)).toEqual(['A descansar']);
});
