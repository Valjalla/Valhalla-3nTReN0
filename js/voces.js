/* ---------- voz grabada ---------- */
// Cada frase tiene su grabación en voz/<archivo>.mp3. Los archivos van por posición: go01 es la primera de V_GO y pr01 la primera de V_PREP.
// Si cambias o añades una frase, graba su archivo; mientras falte, la dice la voz del teléfono.
const VOZ_REST = [20, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
const VOZ = {'Voz activada': 'on', 'A descansar': 'de0', 3: 'n3', 2: 'n2', 1: 'n1'};
V_GO.forEach((t, i) => { VOZ[t] = 'go' + pad(i + 1); });
V_PREP.forEach((t, i) => { VOZ[t] = 'pr' + pad(i + 1); });
VOZ_REST.forEach(n => { VOZ['Descansa ' + durTxt(n)] = 'de' + n; });
const vozBuf = new Map(); // archivo → promesa con el audio listo para sonar
function vozLoad(f) {
  if (!vozBuf.has(f)) {
    const p = fetch('voz/' + f + '.mp3').then(r => { if (!r.ok) throw new Error('voz ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)));
    p.catch(() => vozBuf.delete(f)); vozBuf.set(f, p);
  }
  return vozBuf.get(f);
}
let vozSrc = null, vozN = 0;
function vozStop() { vozN++; if (vozSrc) { try { vozSrc.stop(); } catch (e) {} vozSrc = null; } }
// dice una frase con la grabación; si no la hay, falla o el audio del móvil está parado, con la voz del teléfono
async function say(t) {
  vozStop(); const f = VOZ[t], n = vozN, t0 = Date.now(), max = t.length < 2 ? 900 : 4000; // un número tarde confunde; una frase, no
  if (!f || !ac) return sayTel(t);
  const [b, ok] = await Promise.all([vozLoad(f).catch(() => null), acOk()]);
  if (n !== vozN || Date.now() - t0 > max) return; // ya hay otra frase, o llegaría tarde
  if (!ok) acBad = true; // el próximo toque estrena audio nuevo
  if (!b || !ok) return sayTel(t);
  try { const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.onended = () => { if (vozSrc === s) vozSrc = null; }; s.start(); vozSrc = s; }
  catch (e) { sayTel(t); }
}
// deja preparadas las frases del descanso que empieza, para que suenen a tiempo
let vozNext = {};
function vozReady() { vozNext = {prep: pick(V_PREP), go: pick(V_GO)}; if (ac) ['3', '2', '1', vozNext.prep, vozNext.go].forEach(t => vozLoad(VOZ[t]).catch(() => {})); }
