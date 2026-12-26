/* ---------- cronómetros ---------- */
const RESTS = [30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
const RESTC = [0, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240];

/* arrastrar para ordenar la rutina */
let drag = null;
document.addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-grab]'); if (!g) return;
  const row = g.closest('.it'); if (!row) return;
  e.preventDefault(); drag = {row, box: $('sh-b')}; row.classList.add('drag');
  try { g.setPointerCapture(e.pointerId); } catch (x) {}
});
document.addEventListener('pointermove', e => {
  if (!drag) return; e.preventDefault();
  const rows = [...drag.box.querySelectorAll('.it')].filter(r => r !== drag.row);
  const after = rows.find(r => { const b = r.getBoundingClientRect(); return e.clientY < b.top + b.height / 2; });
  if (after) drag.box.insertBefore(drag.row, after); else rows.length && rows[rows.length - 1].after(drag.row);
  const bb = drag.box.getBoundingClientRect();
  if (e.clientY < bb.top + 40) drag.box.scrollTop -= 12; else if (e.clientY > bb.bottom - 40) drag.box.scrollTop += 12;
}, {passive: false});
const endDrag = () => {
  if (!drag) return;
  const order = [...drag.box.querySelectorAll('.it')].map(r => +r.dataset.idx);
  drag = null; plan = order.map(i => plan[i]); save(); sheetPlan();
};
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
let ac = null;
// iOS (Safari 17+): 'transient' baja un momento la música de otras apps, pero calla con el iPhone en silencio;
// 'playback' suena también en silencio, aunque para esa música. Lo elige la persona (cfg.loud).
function audioMode() { try { const t = cfg.loud ? 'playback' : 'transient'; if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch (e) {} }
// iOS deja el audio en 'suspended' o 'interrupted' (llamada, Siri, bloqueo, otra app): hay que reanudarlo siempre que no esté en marcha
let acBad = 0; // si es mayor que 0, el audio estaba parado en ese instante
function unlockAudio() {
  audioMode();
  try {
    if (acBad && ac && ac.state === 'running' && ac.currentTime > acBad) acBad = 0; // se recuperó solo: no hace falta otro
    if (ac && (acBad || ac.state === 'closed')) { try { ac.close().catch(() => {}); } catch (e) {} ac = null; }
    acBad = 0; ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch (e) {}
}
const acResume = () => { if (ac && ac.state !== 'running' && document.visibilityState === 'visible') ac.resume().catch(() => {}); };
document.addEventListener('visibilitychange', acResume); addEventListener('pageshow', acResume); addEventListener('focus', acResume);
// cualquier toque sirve para tener el audio listo, no solo los botones
document.addEventListener('touchend', () => { if (cfg.voice || rest || ac) unlockAudio(); }, {passive: true, capture: true});
// espera (hasta ms) a que el audio esté en marcha; el iPhone puede tardar un poco en arrancarlo
async function acOk(ms) {
  const a = ac, t0 = Date.now(); if (!a) return false;
  while (a.state !== 'running' && Date.now() - t0 < ms) { a.resume().catch(() => {}); await new Promise(r => setTimeout(r, 60)); }
  return a.state === 'running';
}
function tone(f, at, dur, vol, type) { const g = ac.createGain(), os = ac.createOscillator(); os.type = type || 'square'; os.frequency.value = f; os.connect(g); g.connect(ac.destination);
  g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .015); g.gain.exponentialRampToValueAtTime(.0001, at + dur); os.start(at); os.stop(at + dur + .02); }
// tic corto de la cuenta atrás (el último, más agudo)
function tick1(last) { try { if (!ac) return; const t = ac.currentTime; tone(last ? 1175 : 880, t, .12, .5); } catch (e) {} }
function beep() {
  // fanfarria corta y fuerte: tres notas que suben y un acorde final
  try { if (!ac) return; const t = ac.currentTime;
    [[523, 0], [659, .12], [784, .24]].forEach(([f, o]) => tone(f, t + o, .14, .55));
    [1047, 1319, 1568].forEach(f => tone(f, t + .38, .5, .35, 'sawtooth'));
  } catch (e) {}
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {}
}
let sayOk = false;
function sayTel(t) { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; const v = speechSynthesis.getVoices().find(x => /^es(-|_)ES/i.test(x.lang)) || speechSynthesis.getVoices().find(x => /^es/i.test(x.lang)); if (v) u.voice = v; u.rate = 1.05; if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel(); speechSynthesis.resume(); speechSynthesis.speak(u); } catch (e) {} }
function unlockVoice() { if (sayOk || !cfg.voice || !window.speechSynthesis) return; sayOk = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} }
// frases de la voz: aviso a 10 segundos y ánimo al acabar el descanso (cambian cada vez)
const V_PREP = ['Diez segundos. Prepárate', 'Quedan diez segundos. Respira hondo', 'Diez segundos. Coloca las manos', 'Diez segundos. Concéntrate', 'Quedan diez. Ponte en posición', 'Diez segundos. Visualiza la serie', 'Quedan diez segundos. Hombros atrás y a por ello', 'Diez segundos. Aprieta el abdomen', 'Diez segundos para volver', 'Quedan diez. Mente fría, cuerpo listo', 'Diez segundos. Céntrate en la técnica', 'Diez segundos. Sacude los brazos y prepárate'];
const V_GO = ['¡Dale caña!', '¡Vamos, a por ella!', '¡Tú puedes, a darlo todo!', '¡Fuerza, guerrero!', '¡Una más, sin miedo!', '¡Arriba, a por la siguiente!', '¡Hoy eres más fuerte que ayer!', '¡Vamos, que no se diga!', '¡A muerte con esta serie!',
  '¡Los dioses te miran, no les falles!', '¡Levanta ese martillo!', '¡Thor estaría orgulloso!', '¡Entrena como un vikingo!', '¡Esta serie es tuya!', '¡Sin excusas, a por ella!', '¡El dolor es pasajero, el orgullo es para siempre!', '¡Concéntrate y rómpela!', '¡Cada repetición cuenta!',
  '¡Demuestra de qué estás hecho!', '¡Más fuerte, más rápido, mejor!', '¡No pares ahora!', '¡Tu yo del futuro te lo agradecerá!', '¡Venga, que esto lo tienes!', '¡Respira y empuja!', '¡Hoy no se negocia!', '¡Eres una máquina!', '¡Con todo, a por la siguiente!', '¡Aquí se viene a ganar!',
  '¡Un paso más cerca de tu meta!', '¡Fuego en las venas!', '¡Que hable tu esfuerzo!', '¡A romperla!', '¡Nadie lo va a hacer por ti!', '¡Lo difícil te hace fuerte!', '¡Hazlo por ti!', '¡Saca la fiera que llevas dentro!', '¡Ritmo y cabeza, vamos!', '¡Última energía, toda dentro!', '¡Ahora o nunca!', '¡Termina lo que empezaste!'];
// al azar, pero nunca la misma frase dos veces seguidas
const lastPick = new Map();
const pick = a => { let x; do x = a[Math.floor(Math.random() * a.length)]; while (a.length > 1 && x === lastPick.get(a)); lastPick.set(a, x); return x; };
const durTxt = sec => { const m = Math.floor(sec / 60), r = sec % 60, mt = m ? m + (m === 1 ? ' minuto' : ' minutos') : ''; return m ? (r ? mt + ' y ' + r + ' segundos' : mt) : sec + ' segundos'; };
function startRest(sec) { rest = {end: Date.now() + sec * 1000, total: sec}; saveT(); if (cfg.voice) vozReady(); if (cfg.voice && sec >= 20) say(VOZ['Descansa ' + durTxt(sec)] ? 'Descansa ' + durTxt(sec) : 'A descansar'); }
function tick() {
  const run = ses.find(o => o.t0); wakeSync();
  if (rest) { const left = Math.ceil((rest.end - Date.now()) / 1000);
    if (left >= 1 && left <= 3 && rest.said !== left && rest.total > 5) { rest.said = left; tick1(false); if (cfg.voice) say(String(left)); }
    else if (cfg.voice && left <= 10 && left >= 7 && rest.total >= 20 && rest.said !== 10) { rest.said = 10; say(vozNext.prep || pick(V_PREP)); } }
  if (rest && rest.end <= Date.now()) { rest = null; saveT(); beep(); if (cfg.voice) setTimeout(() => say(vozNext.go || pick(V_GO)), 700); try { navigator.vibrate && navigator.vibrate([300, 120, 300]); } catch (e) {} toast('¡Descanso terminado! A por la siguiente'); if (st.open) render(); }
  const ck = st.tab === 'cal' && st.open && $('ses-rest'), past = ck ? ck.getBoundingClientRect().bottom < 70 : false;
  const showLive = !!(run || rest) && (!(st.tab === 'cal' && st.open) || past);
  $('live').hidden = !showLive;
  $('lv-ses').hidden = !run;
  if (run) $('lv-clock').textContent = fmtT(elapsed(run));
  $('lv-rest').hidden = !rest;
  if (rest) $('lv-rt').textContent = fmtT((rest.end - Date.now()) / 1000);
  const sc = $('ses-clock'), s = cur(); if (sc && s) sc.textContent = fmtT(elapsed(s));
  const rt = $('ses-rt'); if (rt && rest) rt.textContent = fmtT((rest.end - Date.now()) / 1000);
}
