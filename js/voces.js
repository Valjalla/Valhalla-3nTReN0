/* ---------- voz grabada ---------- */
// Cada frase tiene su grabación en voz/<archivo>.mp3. Los archivos van por posición: go01 es la primera de V_GO y pr01 la primera de V_PREP.
// Si cambias o añades una frase, graba su archivo; mientras falte, la dice la voz del teléfono.
const VOZ_REST = [20, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
const VOZ = {'Voz activada': 'on', 'A descansar': 'de0', 3: 'n3', 2: 'n2', 1: 'n1'};
V_GO.forEach((t, i) => { VOZ[t] = 'go' + pad(i + 1); });
V_PREP.forEach((t, i) => { VOZ[t] = 'pr' + pad(i + 1); });
VOZ_REST.forEach(n => { VOZ['Descansa ' + durTxt(n)] = 'de' + n; });
const vozBuf = new Map(); // archivo → promesa con el audio listo para sonar
// Se descodifica aparte del audio que suena: en el iPhone, si ese está parado o se cierra, la descodificación puede no acabar nunca.
let vozOff = null;
const vozDec = b => new Promise((ok, no) => { vozOff = vozOff || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100); const p = vozOff.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); });
function vozLoad(f) {
  if (!vozBuf.has(f)) {
    const p = Promise.race([fetch('voz/' + f + '.mp3').then(r => { if (!r.ok) throw new Error('archivo ' + r.status); return r.arrayBuffer(); }).then(vozDec), new Promise((_, no) => setTimeout(() => no(new Error('tarda demasiado')), 6000))]);
    p.catch(() => vozBuf.delete(f)); vozBuf.set(f, p);
  }
  return vozBuf.get(f);
}
let vozSrc = null, vozN = 0, vozInfo = ''; // vozInfo: qué pasó con la última frase (se enseña en «Probar la voz»)
function vozStop() { vozN++; if (vozSrc) { try { vozSrc.stop(); } catch (e) {} vozSrc = null; } }
// dice una frase con la grabación; si no la hay, falla o el audio del móvil está parado, con la voz del teléfono
async function say(t) {
  vozStop(); const f = VOZ[t], n = vozN, max = t.length < 2 ? 900 : 2500; // un número tarde confunde; una frase, no
  const tel = por => { vozInfo = 'Voz del teléfono: ' + por; sayTel(t); };
  if (!f || !ac) return tel(f ? 'audio sin iniciar' : 'frase sin grabar');
  const err = Symbol(), b = await Promise.race([vozLoad(f).catch(e => ({[err]: (e && e.message) || 'no se puede leer'})), new Promise(r => setTimeout(() => r(null), max))]);
  if (n !== vozN) return; // ya hay otra frase
  if (!b || b[err]) return tel(b ? b[err] : 'la grabación tarda');
  const ok = await acOk(max); if (n !== vozN) return;
  if (!ok) { acBad = ac.currentTime || .001; return tel('audio ' + ac.state); }
  try {
    const a = ac, s = a.createBufferSource(), t1 = a.currentTime; s.buffer = b; s.connect(a.destination); s.onended = () => { if (vozSrc === s) vozSrc = null; }; s.start(); vozSrc = s; vozInfo = 'Voz grabada';
    // si el reloj del audio no avanza, no está sonando nada: habla el teléfono y el próximo toque estrena audio
    setTimeout(() => { if (n === vozN && a === ac && a.currentTime === t1) { acBad = t1 || .001; tel('audio parado'); } }, 700);
  } catch (e) { tel(e.message); }
}
// deja preparadas las frases del descanso que empieza, para que suenen a tiempo
let vozNext = {};
function vozReady() { vozNext = {prep: pick(V_PREP), go: pick(V_GO)}; ['3', '2', '1', vozNext.prep, vozNext.go].forEach(t => vozLoad(VOZ[t]).catch(() => {})); }
