/* ---------- asistente: genera un entreno ---------- */
const GEN_MATS = ['sin', 'man', 'ban', 'pes', 'bar', 'cal', 'trx', 'maq', 'pol'];
const GEN_TIPOS = {
  fb: ['Full body', ['Cuádriceps', 'Pecho', 'Espalda', 'Isquiotibiales', 'Hombros', 'Glúteos', 'Abdominales', 'Espalda', 'Bíceps', 'Tríceps', 'Gemelos', 'Lumbar']],
  sup: ['Tren superior', ['Pecho', 'Espalda', 'Hombros', 'Espalda', 'Pecho', 'Bíceps', 'Tríceps', 'Hombros', 'Abdominales', 'Trapecio']],
  inf: ['Tren inferior', ['Cuádriceps', 'Isquiotibiales', 'Glúteos', 'Cuádriceps', 'Gemelos', 'Glúteos', 'Aductores', 'Isquiotibiales', 'Abdominales', 'Lumbar']],
  emp: ['Empuje (pecho, hombro, tríceps)', ['Pecho', 'Hombros', 'Tríceps', 'Pecho', 'Hombros', 'Tríceps', 'Pecho', 'Abdominales']],
  tir: ['Tirón (espalda, bíceps)', ['Espalda', 'Bíceps', 'Espalda', 'Trapecio', 'Bíceps', 'Espalda', 'Antebrazo', 'Lumbar']],
  core: ['Core y abdomen', ['Abdominales', 'Lumbar', 'Abdominales', 'Glúteos', 'Abdominales', 'Lumbar', 'Abdominales', 'Aductores']],
  pt: ['Pecho y tríceps', ['Pecho', 'Tríceps', 'Pecho', 'Tríceps', 'Pecho', 'Tríceps', 'Abdominales']],
  eb: ['Espalda y bíceps', ['Espalda', 'Bíceps', 'Espalda', 'Trapecio', 'Bíceps', 'Espalda', 'Antebrazo', 'Lumbar']],
  hc: ['Hombros y core', ['Hombros', 'Abdominales', 'Hombros', 'Lumbar', 'Hombros', 'Trapecio', 'Abdominales']]
};
// programas: [nombre, explicación, rotación de días, días recomendados]
const GEN_MET = {
  fb: ['Full body', 'Todo el cuerpo en cada sesión, con ejercicios distintos cada día.', ['fb'], 3],
  tp: ['Torso / pierna', 'Alterna tren superior e inferior.', ['sup', 'inf'], 4],
  ppl: ['Empuje / tirón / pierna (PPL)', 'Rota pecho-hombro-tríceps, espalda-bíceps y pierna.', ['emp', 'tir', 'inf'], 3],
  spl: ['Por grupos musculares', 'Un par de grupos por día: pecho y tríceps, espalda y bíceps, pierna, y hombros y core.', ['pt', 'eb', 'inf', 'hc'], 4],
  hyr: ['Hyrox', 'Carrera combinada con las estaciones de Hyrox (SkiErg, trineo, burpees, remo, granjero, zancadas y wall balls), alternada con días de fuerza.', ['hyr', 'fb'], 3]
};
const GEN_WEEKS = [4, 6, 8, 12], WDN = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const genSteps = g => { const P = g.mode === 'prog';
  if (g.kind === 'car') return P ? ['mode', 'kind', 'cw', 'ctype', 'lvl', 'days', 'min'] : ['mode', 'kind', 'cw', 'ctype', 'lvl', 'min'];
  const S = P ? ['mode', 'kind', 'mat', 'obj', 'met', 'lvl', 'days', 'seq', 'car', 'min'] : ['mode', 'kind', 'mat', 'obj', 'tipo', 'lvl', 'seq', 'car', 'min'];
  return S.filter(k => !(k === 'car' && g.kind === 'mus') && !(k === 'seq' && g.lvl === 1)); };
// principiante: el asistente decide series o circuito según lo elegido antes (Gabi no quiere que se lo pregunte)
const genAutoSeq = g => {
  if (g.mode === 'prog' && g.met === 'hyr') return ['circ', 'Hyrox se entrena en formato circuito, encadenando estaciones.'];
  if (g.obj === 'gra' || g.obj === 'res') return ['circ', `para ${g.obj === 'gra' ? 'perder grasa' : 'ganar resistencia'} encaja mejor el circuito: pesos ligeros, poco descanso y más gasto.`];
  if (g.obj === 'sal' && g.mats.every(k => ['sin', 'cal', 'ban'].includes(k))) return ['circ', 'con tu propio peso o bandas, un circuito sencillo es la forma más amena de empezar.'];
  return ['norm', 'por series aprendes mejor la técnica de cada ejercicio y descansas lo necesario entre series.'];
};
const genFix = g => { if (g.lvl === 1 && g.kind !== 'car') g.seq = genAutoSeq(g)[0]; };
const GEN_KIND = {mus: ['Musculación', 'Solo fuerza, con pesas, máquinas o tu propio peso. Después eliges si lo haces por series o en circuito.'], car: ['Cardio', 'Solo cardio: en una máquina, al aire libre o en casa. Después eliges el tipo de entreno: aeróbico, anaeróbico, umbral…'], mix: ['Mixto', 'Fuerza y cardio. Después eliges si la fuerza va por series o en circuito, y cómo encaja el cardio.']};
const GEN_CW = {gym: ['En una máquina', 'Cinta, bici, elíptica, remo…: todo el entreno en la misma máquina, sin cambiar.'], ext: ['Al aire libre', 'Correr, caminar, bici, nadar…: una sola actividad en todo el entreno.'], casa: ['En casa', 'Sin máquinas: jumping jacks, skipping, burpees, boxeo de sombra y la comba si la tienes marcada.']};
const GEN_CEXT = ['Running', 'Caminar', 'Ciclismo', 'Natación', 'Remo o kayak', 'Patinaje'];
const GEN_CT = {
  aer: ['Aeróbico (continuo)', 'Ritmo cómodo y constante, en el que puedes hablar (zona 2, esfuerzo 4-5 de 10). Mejora el corazón, la resistencia de base y la quema de grasa.'],
  ana: ['Anaeróbico (intervalos HIIT)', 'Tramos muy intensos (8-9 de 10) con recuperaciones suaves. Mejora la velocidad y la potencia, y quema mucho en poco tiempo.'],
  umb: ['Umbral (tempo)', 'Bloques largos a ritmo exigente pero sostenible (7 de 10: solo puedes decir frases cortas), con pausas suaves. Sube el ritmo que aguantas sin fundirte.'],
  fart: ['Fartlek (cambios de ritmo)', 'Una pirámide de tramos rápidos de 1 a 4 minutos con recuperaciones entre medias. Mezcla trabajo aeróbico y anaeróbico.'],
  tab: ['Tabata', 'Cada vuelta son 8 tandas de 20 s a tope con 10 s de descanso (4 minutos), y 1 minuto de pausa entre vueltas. Muy intenso.'],
  mix: ['Combinado (recomendado)', 'Cada semana, la mayoría de días son aeróbicos y uno o dos son de intervalos, umbral o fartlek, que se van alternando. Es lo que mejor funciona a medio plazo.']
};
const genCTs = g => g.cw === 'casa' ? ['aer', 'ana', 'tab'] : ['aer', 'ana', 'umb', 'fart'];
const ctName = t => GEN_CT[t][0].replace(/ \(.*\)/, '');
const genAct = g => g.cw === 'gym' ? CMQ().find(e => e.name === g.ca) : g.cw === 'ext' ? EX.find(e => !e.hide && e.m === 'Cardio' && e.mat === 'ext' && e.name === g.ca) : null;
// variante de la actividad según la intensidad (prueba cada patrón por orden)
const CV = {easy: [/suave/i, /técnica|paseo|^caminar$|ruta llana|sin impacto|básico/i, /continu/i], aer: [/trote suave|rodaje suave|ritmo suave/i, /marcha rápida/i, /continu|carretera|crol/i], ste: [/carrera continua|ritmo continuo/i, /continu|marcha rápida|carretera|crol|^rodaje$/i], hard: [/interval|^series$|sprint|hiit/i, /tabata|cuestas?$|marcha rápida/i, /continu/i], tempo: [/con más resistencia|^cuestas$|ruta con desnivel/i, /carrera continua|ritmo continuo|marcha rápida/i, /continu/i], fart: [/fartlek/i, /interval|^series$|sprint|hiit/i, /marcha rápida|continu/i]};
const cv = (e, t) => { for (const r of CV[t]) { const v = e.vars.find(x => r.test(x)); if (v) return v; } return e.vars[0]; };
const cI = (e, v, r) => ({ex: e.id, name: e.name, v, m: 'Cardio', mat: e.mat, s: '1', r: String(r), k: ''});
const secR = n => n % 60 ? n + ' s' : String(n / 60);
// entreno de solo cardio: una sola máquina o actividad (o ejercicios sin material en casa). wb: semana del bloque (0-3), dl: descarga
function genCar(g, t, wb = 0, dl = false) {
  const B = Math.max(10, (g.min || 30) - (g.wu ? 5 : 0)), L = g.lvl || 2, p = dl ? 0 : wb;
  const fin = (items, circ, conf) => ({items, circ, conf, est: (circ ? estMin(items, true, conf.rounds, conf.restEx, conf.restRound) : estMin(items, false)) + (g.wu ? 5 : 0)});
  const fit = (per, extra, lo, hi) => Math.max(lo, Math.min(hi, Math.floor((B * 60 + extra) / per)));
  if (g.cw === 'casa') {
    const mv = (n, v) => { const e = EX.find(x => !x.hide && x.m === 'Cardio' && x.name === n); return e && (e.mat === 'sin' || eqOn(e)) && e.vars.includes(v) ? e : null; };
    const pick = list => { const L2 = list.map(([n, v]) => (e => e && [e, v])(mv(n, v))).filter(Boolean), o = (g.seed || 0) % L2.length; return [...L2.slice(o), ...L2.slice(0, o)]; };
    if (t === 'aer') { const M = pick([['Jumping jacks', 'Sin impacto'], ['Boxeo de sombra', 'Continuo'], ['Skipping', L > 1 ? 'Rodillas altas' : 'Talones al glúteo'], ['Subir escaleras', 'Andando'], ['Comba', 'Básico']]);
      // minutos por ejercicio que mejor encajan en el tiempo
      const d = (L > 1 ? [3, 2] : [2, 1]).map(d => ({d, n: fit(M.length * d * 60 + 60, 60, 1, 8)})).map(o => ({...o, gap: Math.abs(B * 60 - (o.n * (M.length * o.d * 60 + 60) - 60))})).sort((a, b) => a.gap - b.gap)[0];
      const items = M.map(([e, v]) => cI(e, v, d.d)), conf = {rounds: d.n, restEx: 0, restRound: 60}; if (dl) conf.rounds = Math.max(1, conf.rounds - 1); return fin(items, true, conf); }
    if (t === 'tab') { const M = pick([['Burpees', L > 1 ? 'Clásicos' : 'Sin flexión'], ['Jumping jacks', L > 2 ? 'Con sentadilla' : 'Clásicos'], ['Skipping', 'Rodillas altas'], ['Boxeo de sombra', 'Continuo'], ['Comba', L > 2 ? 'Doble salto' : 'Básico']]);
      const items = Array.from({length: 8}, (_, i) => cI(M[i % M.length][0], M[i % M.length][1], '20 s')), conf = {rounds: fit(300, 60, 2, 8), restEx: 10, restRound: 60}; if (dl) conf.rounds = Math.max(2, conf.rounds - 1); return fin(items, true, conf); }
    const M = pick([['Burpees', L > 1 ? 'Clásicos' : 'Sin flexión'], ['Skipping', 'Rodillas altas'], ['Jumping jacks', L > 2 ? 'Con sentadilla' : 'Clásicos'], ['Boxeo de sombra', 'Continuo'], ['Comba', L > 2 ? 'Doble salto' : 'Alterno']]);
    const W = [30, 40, 45][L - 1] + 5 * p, R = [30, 20, 15][L - 1], items = M.map(([e, v]) => cI(e, v, W + ' s')), conf = {rounds: fit(items.length * (W + R) + 60, 60, 2, 10), restEx: R, restRound: 60};
    if (dl) conf.rounds = Math.max(2, Math.round(conf.rounds * .6)); return fin(items, true, conf);
  }
  const e = genAct(g); if (!e) return fin([], false, {});
  if (t === 'aer') { let main = B >= 25 ? B - 5 : B; if (dl) main = Math.max(10, Math.round(main * .75 / 5) * 5); const v1 = cv(e, L === 1 ? 'aer' : 'ste'), v2 = cv(e, 'easy');
    return fin(B >= 25 && v1 !== v2 ? [cI(e, v1, main), cI(e, v2, 5)] : [cI(e, v1, B >= 25 && !dl ? B : main)], false, {}); }
  if (t === 'ana') { const W = Math.min(90, [30, 40, 60][L - 1] + 10 * p), R = [90, 80, 60][L - 1], conf = {rounds: fit(W + R, 0, 4, 20), restEx: 0, restRound: 0};
    if (dl) conf.rounds = Math.max(3, Math.round(conf.rounds * .6)); return fin([cI(e, cv(e, 'hard'), secR(W)), cI(e, cv(e, 'easy'), secR(R))], true, conf); }
  if (t === 'umb') { let T = [5, 8, 10][L - 1] + p; const R = 2; let n = Math.max(2, Math.floor(B / (T + R))); while (n * (T + R) > B && T > 3) T--; if (dl) n = Math.max(1, n - 1);
    return fin([cI(e, cv(e, 'tempo'), T), cI(e, cv(e, 'easy'), R)], true, {rounds: n, restEx: 0, restRound: 0}); }
  // fartlek: pirámide de tramos rápidos con recuperación suave, en la misma actividad
  let H = [[1, 2, 1], [1, 2, 3, 2, 1], [2, 3, 4, 3, 2]][L - 1].slice(); const rec = L === 1 ? 2 : 1;
  if (dl) H = H.slice(0, Math.max(2, H.length - 2));
  const core = () => H.reduce((a, h) => a + h + rec, 0); while (H.length > 2 && B - core() < 4) H.splice(Math.floor(H.length / 2), 1);
  const spare = Math.max(2, B - core()), open = Math.max(2, Math.round(spare / 2)), cool = Math.max(2, spare - open), vh = cv(e, 'fart'), ve = cv(e, 'easy'), vs = cv(e, 'ste');
  const items = [cI(e, vs, open)]; H.forEach((h, i) => { items.push(cI(e, vh, h)); items.push(cI(e, ve, rec + (i === H.length - 1 ? cool : 0))); });
  return fin(items, false, {});
}
// programa de cardio: días aeróbicos con algún día de intervalos, umbral o fartlek alternándose; cada semana sube un poco la exigencia
function genProgCar(g) {
  const wd = [...g.wd].sort((a, b) => a - b), deload = g.weeks >= 8, out = [], d0 = g.d0 || today(), n = wd.length, hard = g.cw === 'casa' ? ['ana', 'tab'] : ['ana', 'umb', 'fart'];
  for (let off = 0; off < g.weeks * 7; off++) {
    const date = addDays(d0, off), dow = parse(date).getDay() || 7, w = Math.floor(off / 7) + 1, wb = (w - 1) % 4, dl = deload && wb === 3, i = wd.indexOf(dow);
    if (i < 0) continue;
    const t = g.ctype !== 'mix' ? g.ctype : n === 1 ? (w % 2 ? 'aer' : hard[0]) : i === 1 ? hard[(w - 1) % hard.length] : n >= 5 && i === 3 ? hard[w % hard.length] : 'aer';
    out.push({date, w, t: 'c' + t, dl, name: ctName(t), ...genCar(g, t, wb, dl)});
  }
  return {ok: out.some(x => x.items.length), ses: out, nv: 1, deload};
}
// «Musculación + cardio» se llama Mixto en pantalla, igual que en el asistente
const discN = d => d === 'Musculación + cardio' ? 'Mixto' : d;
const tName = t => t === 'hyr' ? 'Hyrox' : GEN_TIPOS[t][0].replace(/ \(.*\)/, '');
const GEN_SEQ = {norm: 'Por series', circ: 'En circuito'};
// objetivo: [nombre, explicación, reps en series, reps en circuito, rango, descanso, prob. multiarticular, series extra, RIR]
const GEN_OBJ = {
  fue: ['Ganar fuerza', 'Pocas repeticiones con mucho peso y descansos largos. Prioriza los ejercicios básicos multiarticulares.', '5', '8', '3-6', '2-3 min', .95, 1, '1-2'],
  hip: ['Ganar músculo', 'Repeticiones medias cerca del fallo. Mezcla básicos y ejercicios de aislamiento.', '10', '12', '8-12', '60-90 s', .85, 0, '1-2'],
  gra: ['Perder grasa', 'Repeticiones medias-altas, poco descanso y muchos ejercicios que mueven varios músculos a la vez.', '12', '15', '10-15', '30-60 s', .9, 0, '2-3'],
  res: ['Resistencia muscular', 'Muchas repeticiones con peso ligero y descansos cortos.', '15', '20', '15-20', '30-45 s', .7, 0, '2-3'],
  sal: ['Salud y forma general', 'Esfuerzo moderado, técnica cómoda y variantes más sencillas.', '12', '12', '10-15', '60 s', .8, 0, '3']
};
const GEN_RND = {bar: 2.5, maq: 2.5, pol: 2.5, man: 2, pes: 4};
// peso orientativo: con historial, a partir de la 1RM estimada (Epley) para las reps objetivo
function genKg(it, reps) {
  const r = parseInt(reps); if (!r || !GEN_RND[it.mat]) return '';
  let best = 0; ses.forEach(s => s.items.forEach(x => x.sets.forEach(z => { if (z.d && (z.ex || x.ex) === it.ex && num(z.k) > 0 && num(z.r) > 0) best = Math.max(best, num(z.k) * (1 + num(z.r) / 30)); })));
  if (!best) return '';
  const st0 = GEN_RND[it.mat], kg = Math.max(st0, Math.round(best / (1 + r / 30) / st0) * st0);
  return String(Math.round(kg * 10) / 10).replace('.', ',');
}
const GEN_MIN = [20, 30, 45, 60, 75];
const GEN_HARD = /pistol|nórdico|pino|handstand|muscle|dragon|front lever|back lever|bandera|human flag|l-sit|shrimp|copenhague|plancha lateral pilates|teaser|curl nórdico|zercher|overhead|guillotina|turco/i;
const GEN_HARDV = /lastre|explosiv|arquero|con salto|déficit|una y media|tempo|palmada|completo|libres|comando|tras nuca|bottom-up|kroc|cheat/i;
const GEN_EASYV = /asistid|rodillas apoyadas|de rodillas|inclinad|con apoyo|sentado|bilateral|clásic|normal|libre$|plano|básic|frontal|goblet|tumbado|pies apoyados/i;
const G_RANK = {'Cuádriceps': 3, 'Isquiotibiales': 3, 'Glúteos': 3, 'Espalda': 3, 'Pecho': 3, 'Hombros': 2, 'Trapecio': 1, 'Aductores': 1, 'Bíceps': 1, 'Tríceps': 1, 'Gemelos': 1, 'Antebrazo': 1, 'Lumbar': 0, 'Abdominales': 0};
const G_REG = m => WU_LOW.has(m) || m === 'Lumbar' ? 'inf' : WU_PUSH.has(m) ? 'emp' : WU_PULL.has(m) ? 'tir' : 'core';
const G_COMP = /sentadilla|peso muerto|press|remo|dominad|zancad|hip thrust|fondos|flexiones|jalón|prensa|búlgara|step-up|swing|thruster|cargada|landmine|buenos días|good morning|invertido|australian|subida|empuje|trineo/i;
const G_ISO = /francés|pallof|extensión|curl|elevaci|apertura|contractor|patada|encogim|pullover|face pull|pull-apart|cruce/i;
const isComp = e => G_COMP.test(e.name) && !G_ISO.test(e.name);
// fatiga: 0 multiarticular de músculo grande, 1 multiarticular secundario, 2 aislamiento, 3 core y lumbar (al final, para no cansar la zona media que estabiliza todo lo anterior)
const gTier = it => G_RANK[it.m] === 0 ? 3 : isComp(it) ? (G_RANK[it.m] >= 3 ? 0 : 1) : 2;
function orderByFatigue(items, circ) {
  const s = items.map((it, i) => ({it, i, t: gTier(it)})).sort((a, b) => a.t - b.t || a.i - b.i).map(x => x.it);
  if (!circ) return s;
  // circuito: alternar zonas (pierna, empuje, tirón, core) para que descanse el músculo que acaba de trabajar
  const out = [], rest = [...s];
  while (rest.length) { const prev = out[out.length - 1];
    let k = prev ? rest.findIndex(x => G_REG(x.m) !== G_REG(prev.m)) : 0; if (k < 0) k = rest.findIndex(x => x.m !== prev.m); if (k < 0) k = 0;
    out.push(rest.splice(k, 1)[0]); }
  return out;
}
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
function genPlan(g) {
  let R = rng(g.seed || 1), used = new Set(), seen = {}; const pick = a => a[Math.floor(R() * a.length)], lv = g.lvl, circ = g.seq === 'circ', O = GEN_OBJ[g.obj] || GEN_OBJ.hip, vl = g.obj === 'sal' ? Math.min(lv, 2) : lv;
  const mats = new Set(g.mats), slots = GEN_TIPOS[g.tipo][1], noHinge = ['sup', 'emp', 'tir', 'pt', 'eb', 'hc'].includes(g.tipo);
  const isoRe = /plancha|hollow|isométric|colgarse|dead hang|puente lateral|side bridge|wall sit/i;
  const choose = m => {
    let c = EX.filter(e => !e.hide && e.m === m && mats.has(e.mat) && !used.has(e.id) && !(noHinge && /peso muerto|buenos días|rack pull/i.test(e.name)));
    if (lv === 1) c = c.filter(e => !GEN_HARD.test(e.name));
    if (!c.length) return null;
    // la primera vez que sale un músculo, un multiarticular; las siguientes, mejor un ejercicio de apoyo o aislamiento
    const first = !seen[m]; seen[m] = (seen[m] || 0) + 1;
    const cc = c.filter(e => first ? isComp(e) : !isComp(e)); if (cc.length && R() < (first ? O[6] : g.obj === 'fue' || g.obj === 'gra' ? .35 : .65)) c = cc;
    // con material elegido además de "sin", priorizar ese material
    const pref = c.filter(e => e.mat !== 'sin'), pool = pref.length && R() < (g.obj === 'fue' ? .92 : .75) ? pref : c;
    // en un programa, evitar lo que ya salió en las versiones anteriores de ese día
    const na = g.avoid ? pool.filter(e => !g.avoid.has(e.id)) : pool; const e = pick(na.length ? na : pool);
    let vs = e.vars.filter(v => !/^(derecha|izquierda)$/i.test(v));
    if (vl === 1) { const ez = vs.filter(v => GEN_EASYV.test(v) && !GEN_HARDV.test(v)); vs = ez.length ? ez : vs.filter(v => !GEN_HARDV.test(v)).slice(0, 2); }
    else if (vl === 2) { const ok = vs.filter(v => !/lastre|explosiv|una y media/i.test(v)); vs = ok.slice(0, 5); }
    if (!vs.length) vs = [e.vars[0]];
    if (g.avoidV) { const nv = vs.filter(v => !g.avoidV.has(e.id + '|' + v)); if (nv.length) vs = nv; }
    used.add(e.id);
    const iso = isoRe.test(e.name + ' ' + vs[0]);
    return {ex: e.id, name: e.name, v: pick(vs), m: e.m, mat: e.mat, iso};
  };
  const full = g.min - (g.wu ? 5 : 0), cmin = Math.max(5, Math.min(20, Math.round(g.min * .25 / 5) * 5));
  const budget = g.car ? (circ ? Math.round(full * .7) : full - cmin) : full, reps = circ ? O[3] : O[2];
  const conf = circ ? {rounds: [0, 2, 3, 4][lv], restEx: [0, 30, 20, 15][lv], restRound: [0, 120, 90, 60][lv]} : {};
  const est = list => estMin(list, circ, conf.rounds, conf.restEx, conf.restRound);
  const seed0 = g.seed || 1;
  let items, sets;
  // si no cabe en el tiempo, se baja a menos series por ejercicio antes que quitar ejercicios
  for (sets = Math.min(5, [0, 3, 3, 4][lv] + (g.obj === 'fue' && lv > 1 ? O[7] : 0)); ; sets--) {
    const R2 = rng(seed0); R = R2; used = new Set(); seen = {}; items = [];
    const mk = it => ({ex: it.ex, name: it.name, v: it.v, m: it.m, mat: it.mat, s: circ ? '1' : String(sets), r: it.iso ? (['', '20', '30', '45'][lv] + ' s') : reps, k: it.iso ? '' : genKg(it, reps)});
    let i = 0, guard = 0;
    while (guard++ < 40) {
      const m = slots[i % slots.length]; i++;
      const it = choose(m); if (!it) { if (i > slots.length * 2) break; continue; }
      const next = [...items, mk(it)];
      if (items.length >= 3 && est(next) > budget) break;
      items.push(next[next.length - 1]);
      if (items.length >= 10) break;
    }
    if (circ || sets <= 2 || est(items) <= budget) break;
  }
  if (circ) { while (conf.rounds > 2 && est(items) > budget) conf.rounds--; while (conf.rounds < 6 && estMin(items, true, conf.rounds + 1, conf.restEx, conf.restRound) <= budget) conf.rounds++; }
  const ord = orderByFatigue(items, circ);
  // en series, los dos primeros (los más exigentes) llevan una serie más en intermedio y avanzado
  ord.forEach((it, j) => { if (!circ) it.s = String(sets + (j < 2 && lv > 1 && sets >= 3 && gTier(it) === 0 && est(items) + 3 <= budget ? 1 : 0)); });
  items.splice(0, items.length, ...ord);
  if (g.car) {
    // cardio: con máquinas si hay; si no, sin material. En series va al final (para no llegar cansado a la fuerza); en circuito, estaciones intercaladas
    const gym = mats.has('maq') || mats.has('pol');
    // candidatos: lo que tiene marcado (máquinas solo si entrena en gimnasio) y siempre el cardio sin material
    const pool = EX.filter(e => !e.hide && e.m === 'Cardio' && eqOn(e) && (e.mat === 'sin' || e.mat === 'acc' || (e.mat === 'maq' && gym)) && !/^HIIT en casa$|^Subir escaleras$/.test(e.name));
    const selM = g.mq && g.mq !== '-' && CMQ().find(e => e.name === g.mq), machines = g.mq === '-' ? [] : selM ? [selM] : pool.filter(e => e.mat === 'maq').slice(0, 1), small = pool.filter(e => e.mat !== 'maq');
    const pickV = e => { const want = lv === 1 ? [-1, 0] : lv === 2 ? [0, 1] : [1, 0]; for (const d of want) { const ix = e.vars.map((v, i) => i).filter(i => e.dif[i] === d); if (ix.length) return e.vars[ix[Math.floor(R() * ix.length)]]; } return e.vars[0]; };
    const shuffle = a => a.map(x => [R(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    const C = selM ? [selM] : shuffle(gym && machines.length && !circ ? machines : circ ? [...small, ...(gym ? machines : [])] : small);
    const cit = (e, r) => e ? {ex: e.id, name: e.name, v: pickV(e), m: 'Cardio', mat: e.mat, s: '1', r: String(r), k: ''} : null;
    const off = Math.floor(R() * C.length);
    if (!C.length) {} else if (!circ) { if (gym && machines.length) items.push(cit(C[off], cmin)); else { const k = cmin >= 10 ? 3 : 2; for (let j = 0; j < k; j++) items.push(cit(C[(off + j) % C.length], Math.max(2, Math.round(cmin / k)))); } }
    else { const out = []; let q = off; items.forEach((it, j) => { out.push(it); if (j % 2 === 1) out.push(cit(C[q++ % C.length], 1)); }); if (items.length % 2 === 1) out.push(cit(C[q++ % C.length], 1)); items.splice(0, items.length, ...out); }
    for (let j = items.length - 1; j >= 0; j--) if (!items[j]) items.splice(j, 1);
    if (circ) { while (conf.rounds > 2 && est(items) > full) conf.rounds--; while (conf.rounds < 6 && estMin(items, true, conf.rounds + 1, conf.restEx, conf.restRound) <= full) conf.rounds++; }
  }
  return {items, circ, conf, est: est(items) + (g.wu ? 5 : 0)};
}
// sesión de Hyrox: carrera + 4 estaciones por vuelta (alterna las 8 entre sesiones); si falta material, un sustituto
const HYX = [['SkiErg', 'Intervalos', '2', [['Cuerdas de batida', 'Ondas dobles', '1'], ['Burpees', 'Clásicos', '2']]],
  ['Trineo', 'Empuje', '2', [['Sprints', 'En cuesta', '1'], ['Burpees', 'Sin flexión', '2']]],
  ['Trineo', 'Arrastre', '2', [['Sprints', 'Lanzaderas', '1'], ['Skipping', 'Rodillas altas', '2']]],
  ['Burpees', 'Con salto largo (broad jump)', '2', []],
  ['Remo ergómetro', 'Intervalos', '3', [['Jumping jacks', 'Clásicos', '2']]],
  ['Paseo del granjero', 'Dos kettlebells', '50 m', [['Paseo de maleta', 'Unilateral', '50 m'], ['Skipping', 'Rodillas altas', '1']]],
  ['Zancadas con mancuernas', 'Caminando', 'L', [['Zancadas', 'Caminando', 'L']]],
  ['Wall ball', 'Al objetivo (3 m)', 'W', [['Sentadilla', 'Con salto', 'W']]]];
function genHyrox(g, vi) {
  const mats = new Set(g.mats), gym = mats.has('maq') || mats.has('pol'), lv = g.lvl;
  const ok = e => e && !e.hide && (e.m === 'Cardio' ? eqOn(e) && (e.mat !== 'maq' || gym) : mats.has(e.mat));
  const byN = n => EX.find(e => e.name === n && !e.hide);
  const it = (e, v, r) => ({ex: e.id, name: e.name, v: e.vars.includes(v) ? v : e.vars[0], m: e.m, mat: e.mat, s: '1', r: r === 'L' ? String([0, 16, 20, 24][lv]) : r === 'W' ? String([0, 15, 20, 25][lv]) : r, k: ''});
  const tread = byN('Cinta de correr'), run = gym && ok(tread) ? it(tread, 'Carrera continua', String([0, 4, 5, 5][lv])) : it(byN('Running'), 'Carrera continua', String([0, 4, 5, 5][lv]));
  const items = [];
  for (let j = 0; j < 4; j++) {
    const [n, v, r, subs] = HYX[(vi % 2) + 2 * j]; let x = ok(byN(n)) ? it(byN(n), v, r) : null;
    for (const [n2, v2, r2] of subs) { if (x) break; if (ok(byN(n2)) || byN(n2)?.mat === 'sin') x = it(byN(n2), v2, r2); }
    items.push({...run}); if (x) items.push(x);
  }
  const per = estMin(items, true, 1, 0, 0) + 2, rounds = Math.max(1, Math.min(4, Math.floor((g.min - (g.wu ? 5 : 0)) / per)));
  return {items, circ: true, conf: {rounds, restEx: 0, restRound: 120}, est: estMin(items, true, rounds, 0, 120) + (g.wu ? 5 : 0)};
}
// día de cardio en un programa: alterna rodaje suave (base aeróbica) e intervalos
function genCardioDay(g, idx, dl) {
  const mats = new Set(g.mats), gym = mats.has('maq') || mats.has('pol');
  // bici, natación, kayak o patines solo si los ha marcado expresamente en su material de cardio
  const selM = gym && g.mq && g.mq !== '-' && CMQ().find(e => e.name === g.mq);
  const pool = selM ? [selM] : EX.filter(e => !e.hide && e.m === 'Cardio' && eqOn(e) && (e.mat !== 'maq' || (gym && g.mq !== '-')) && (!EQ_EXT.has(e.name) || (cfg.eq || {})[e.name] === true) && !/^HIIT en casa$|^Subir escaleras$|^Senderismo$|^Trail running$|^Step aeróbic$|^Caminar$/.test(e.name));
  const easy = idx % 2 === 0 || dl, re = easy ? /suave|continu|rodaje|carretera|crol|básico/i : /intervalo|series|sprint|tabata|fartlek|hiit/i;
  const C = selM ? pool : pool.filter(e => e.vars.some(v => re.test(v)) && !(easy ? /boxeo|jumping|skipping|burpees|cuerdas|cajón|trineo|comba|sprints/i : /boxeo|jumping|skipping|trineo|cajón/i).test(e.name));
  if (!C.length) return {name: 'Cardio', items: [], circ: false, conf: {}, est: 0};
  const e = C[(Math.floor(idx / 2) * 3 + (g.seed || 1)) % C.length], v = e.vars.find(v => re.test(v)) || e.vars[0];
  const mins = easy ? Math.max(20, Math.min(60, Math.round(g.min * .8 / 5) * 5)) : Math.max(15, Math.min(30, Math.round(g.min * .5 / 5) * 5));
  return {name: easy ? 'Cardio suave' : 'Cardio por intervalos', items: [{ex: e.id, name: e.name, v, m: 'Cardio', mat: e.mat, s: '1', r: String(mins), k: ''}], circ: false, conf: {}, est: mins};
}
// programa de varias semanas: cada tipo de día tiene versiones A/B(/C) con ejercicios o variantes distintos, que cambian cada bloque de 4 semanas
function genProg(g) {
  const rot = GEN_MET[g.met][2], wd = [...g.wd].sort((a, b) => a - b), nv = rot.length === 1 ? Math.min(3, Math.max(2, wd.length)) : 2;
  const cache = {}, hist = {}, deload = g.weeks >= 8;
  const hsh = (...a) => a.reduce((h, x) => (h * 31 + [...String(x)].reduce((q, c) => q * 7 + c.charCodeAt(0), 0)) % 999999937, g.seed || 1) || 1;
  const ver = (b, t, vi) => {
    const key = b + '|' + t + '|' + vi; if (cache[key]) return cache[key];
    if (vi > 0) ver(b, t, vi - 1); else if (b > 0) ver(b - 1, t, nv - 1);
    const H = (hist[t] || []).slice(-nv), g2 = {...g, tipo: t, car: g.cm === 'in', seed: hsh(b, t, vi), avoid: new Set(H.flatMap(r => r.items.map(i => i.ex))), avoidV: new Set(H.flatMap(r => r.items.map(i => i.ex + '|' + i.v)))};
    const r = t === 'hyr' ? genHyrox(g2, b * nv + vi) : genPlan(g2);
    (hist[t] = hist[t] || []).push(r); return cache[key] = r;
  };
  const prog = (r, wb, dl, t) => {
    const items = r.items.map(it => ({...it})), conf = {...r.conf};
    if (t === 'hyr') { if (dl) conf.rounds = Math.max(1, conf.rounds - 1); }
    else if (r.circ) conf.rounds = Math.max(2, conf.rounds + (dl ? -1 : wb >= 2 ? 1 : 0));
    else items.forEach((it, j) => {
      if (isC(it) || !/^\d+$/.test(String(it.r))) return;
      let n = parseInt(it.s) || 3;
      if (dl) n = Math.max(2, n - 1); else if (g.obj !== 'fue' && g.obj !== 'res' && wb >= 1 && j < (wb >= 2 ? 3 : 2)) n = Math.min(6, n + 1);
      it.s = String(n);
      const reps = g.obj === 'fue' ? (dl ? '5' : ['6', '5', '4', '3'][wb]) : g.obj === 'res' ? (dl ? '15' : ['15', '18', '20', '20'][wb]) : it.r;
      if (reps !== it.r) { it.r = reps; if (it.k) it.k = genKg(it, reps); }
    });
    return {items, circ: r.circ, conf, est: r.est};
  };
  const out = [], d0 = g.d0 || today(); let k = 0, kc = 0;
  for (let off = 0; off < g.weeks * 7; off++) {
    const date = addDays(d0, off), dow = parse(date).getDay() || 7, w = Math.floor(off / 7) + 1, b = Math.floor((w - 1) / 4), wb = (w - 1) % 4, dl = deload && wb === 3;
    if (wd.includes(dow)) { const t = rot[k % rot.length], vi = Math.floor(k / rot.length) % nv; k++; out.push({date, w, t, dl, name: `${tName(t)} ${'ABC'[vi]}`, ...prog(ver(b, t, vi), wb, dl, t)}); }
    if (g.cm === 'days' && g.cwd.includes(dow)) out.push({date, w, t: 'car', dl, ...genCardioDay(g, kc++, dl)});
  }
  return {ok: out.some(x => x.t !== 'car' && x.items.length >= 3), ses: out, nv, deload};
}
// confirmación propia (en vez de confirm()) para borrar
let askFn = null;
function ask(msg, ok, fn) { $('ask-t').textContent = msg; $('ask-y').textContent = ok || 'Borrar'; $('ask-y').className = 'btn ' + (ok === 'Terminar' ? 'p' : 'dl'); askFn = fn; $('ask').hidden = false; $('ask-y').focus(); }
const CT_HOW = {aer: 'Mantén un ritmo en el que puedas hablar con frases completas. Si te ahogas, baja.', ana: 'Los tramos rápidos, casi a tope (8-9 de 10). En la recuperación, muy suave hasta que puedas volver a apretar.', umb: 'Los bloques a 7 de 10: exigente pero constante, sin acabar fundido. Las pausas, suaves.', fart: 'Empieza suave, aprieta en cada tramo rápido (cuanto más corto, más fuerte) y recupera suave entre medias.', tab: 'Cada tanda de 20 s, a tope. Los 10 s, quieto respirando. Entre vueltas, 1 minuto para recuperar.'};
// ¿salen al menos 3 ejercicios de ese tipo con el material elegido?
const genOk = (g, tipo, lvls = [1, 2, 3]) => lvls.some(lvl => genPlan({...g, tipo, lvl, min: 45, seq: 'norm', car: false}).items.length >= 3);
function sheetGen() {
  const g = st.gen, S = genSteps(g), N = S.length, step = g.step, key = S[step], prog = g.mode === 'prog';
  $('sh-t').textContent = 'Asistente';
  const segB = (a, n, on, txt) => `<button data-a="${a}" data-n="${n}" class="${on ? 'on' : ''}">${txt}</button>`;
  // tarjetas de opción: el nombre y su explicación a la vista antes de elegir
  const opts = (a, L, two) => `<div class="gopts ${two ? 'two' : ''}">${L.map(([n, on, t, d, off]) => `<button class="gmode ${on ? 'on' : ''}" data-a="${a}" data-n="${n}" aria-pressed="${!!on}" ${off ? 'disabled' : ''}><b>${esc(t)}</b>${d ? `<span>${esc(d)}</span>` : ''}</button>`).join('')}</div>`;
  const nums = (k, L, u) => `<div class="gnums">${L.map(n => `<button data-a="genSet" data-n="${k}:${n}" class="${g[k] === n ? 'on' : ''}" aria-pressed="${g[k] === n}"><b>${n}</b><span>${u}</span></button>`).join('')}</div>`;
  const head = (q, help) => `<div class="gbar"><i style="width:${(step + 1) / N * 100}%"></i></div><p class="note gstep">Paso ${step + 1} de ${N}</p><h3 class="gq">${q}</h3>${help ? `<p class="sub" style="margin:0 0 12px">${help}</p>` : ''}`;
  const wdB = (a, list) => `<div class="seg gseg wdseg">${WDN.map((d, i) => segB(a, i + 1, list.includes(i + 1), d)).join('')}</div>`;
  const gymG = g.mats.includes('maq') || g.mats.includes('pol');
  // en gimnasio, el cardio se hace en una sola máquina que elige la persona
  const mqBox = gymG ? `<div class="tpl" style="margin:10px 0 0"><b>¿Con qué máquina de cardio?</b><p class="note" style="margin:4px 0 8px">Todo el cardio del entreno se hará en esta máquina, sin ir cambiando de una a otra.</p><div class="seg gseg" style="margin:0">${CMQ().map(e => segB('genSet', 'mq:' + e.name, g.mq === e.name, esc(e.name))).join('')}${segB('genSet', 'mq:-', g.mq === '-', 'Sin máquina')}</div>${g.mq === '-' ? '<p class="note" style="margin:6px 0 0">Usará cardio sin material y los accesorios que marques.</p>' : ''}</div>` : '';
  const eqBox = mqBox + `<div class="tpl" style="margin:10px 0 0"><b>${gymG ? 'Accesorios y cardio fuera' : '¿Qué material de cardio tienes?'}</b><p class="note" style="margin:4px 0 0">Solo se usará lo marcado.</p>${eqChips('maq')}</div>`;
  const O = GEN_OBJ[g.obj] || GEN_OBJ.hip, lvOk = n => prog || g.kind === 'car' || genOk(g, g.tipo, [n]);
  let b = '', ok = true;
  if (key === 'mode') { b = head('¿Qué quieres crear?') + opts('genSet', [['mode:one', g.mode === 'one', 'Un entreno', 'Una sesión suelta, para hacerla hoy o guardarla.'], ['mode:prog', prog, 'Un programa de varias semanas', 'Cambia los ejercicios y la carga entre sesiones, y lo programa en tu calendario.']]); ok = !!g.mode; }
  else if (key === 'kind') { b = head(prog ? '¿De qué quieres el programa?' : '¿De qué quieres el entreno?') + opts('genSet', Object.entries(GEN_KIND).map(([k, x]) => ['kind:' + k, g.kind === k, x[0], x[1]])); ok = !!g.kind; }
  else if (key === 'cw') { const L = g.cw === 'gym' ? CMQ() : g.cw === 'ext' ? GEN_CEXT.map(n => EX.find(e => !e.hide && e.m === 'Cardio' && e.mat === 'ext' && e.name === n)).filter(Boolean) : [];
    b = head('¿Dónde haces el cardio?') + opts('genSet', Object.entries(GEN_CW).map(([k, x]) => ['cw:' + k, g.cw === k, x[0], x[1]]))
      + (L.length ? `<div class="tpl" style="margin:10px 0 0"><b>${g.cw === 'gym' ? '¿Con qué máquina?' : '¿Qué actividad?'}</b><p class="note" style="margin:4px 0 8px">Todo el entreno se hace con ${g.cw === 'gym' ? 'esta máquina' : 'esta actividad'}.</p><div class="seg gseg" style="margin:0">${L.map(e => segB('genSet', 'ca:' + e.name, g.ca === e.name, esc(e.name))).join('')}</div>${g.ca && genAct(g) ? `<p class="note" style="margin:6px 0 0">${esc(genAct(g).vars.join(', '))}.</p>` : ''}</div>` : '');
    ok = !!g.cw && (g.cw === 'casa' || !!genAct(g)); }
  else if (key === 'ctype') { const L = genCTs(g).concat(prog ? ['mix'] : []); b = head(prog ? '¿Qué tipo de cardio?' : '¿Qué tipo de entreno de cardio?', 'Aeróbico (ritmo suave y largo) y anaeróbico (tramos a tope y cortos) son los dos grandes tipos; los demás los combinan.') + opts('genSet', L.map(k => ['ctype:' + k, g.ctype === k, GEN_CT[k][0], GEN_CT[k][1]])); ok = L.includes(g.ctype); }
  else if (key === 'mat') { b = head('¿Qué material tienes?', 'Elige todos los que puedas usar.') + opts('genMat', GEN_MATS.map(k => [k, g.mats.includes(k), MAT[k].n, MAT[k].d]), true); ok = g.mats.length > 0; }
  else if (key === 'obj') { const o = GEN_OBJ[g.obj]; b = head('¿Cuál es tu objetivo?', 'Con él elijo los ejercicios, las repeticiones y el peso orientativo.') + opts('genSet', Object.entries(GEN_OBJ).map(([k, x]) => ['obj:' + k, g.obj === k, x[0], x[1]])) + (o ? `<p class="note">Unas ${o[4]} repeticiones por serie, dejando ${o[8]} en reserva, y ${o[5]} de descanso.</p>` : ''); ok = !!g.obj; }
  else if (key === 'tipo') { b = head('¿Qué quieres entrenar?') + opts('genSet', Object.entries(GEN_TIPOS).map(([k, [n]]) => ['tipo:' + k, g.tipo === k, n.replace(/ \(.*\)/, ''), ({fb: 'Todo el cuerpo en una sesión: pierna, empuje, tirón y core.', sup: 'Pecho, espalda, hombros y brazos.', inf: 'Cuádriceps, glúteos, isquios y gemelos.', emp: 'Músculos que empujan: pecho, hombros y tríceps.', tir: 'Músculos que tiran: espalda, bíceps y antebrazo.', core: 'Abdomen, lumbar y glúteo: estabilidad y postura.', pt: 'Pecho y tríceps, que trabajan juntos en los empujes.', eb: 'Espalda y bíceps, que trabajan juntos en los tirones.', hc: 'Hombros y abdomen.'})[k], !genOk(g, k)].map((x, i, a) => i === 3 && a[4] ? 'No hay suficientes ejercicios con tu material.' : x)), true); ok = !!g.tipo && genOk(g, g.tipo); }
  else if (key === 'met') { b = head('¿Qué tipo de programa?') + opts('genSet', Object.entries(GEN_MET).filter(([k]) => g.kind !== 'mus' || k !== 'hyr').map(([k, x]) => ['met:' + k, g.met === k, x[0], `${x[1]} Lo ideal: ${x[3]} días por semana.`])); ok = !!g.met; }
  else if (key === 'lvl') { b = head('¿Cuál es tu nivel?') + opts('genSet', [[1, 'Menos de 6 meses entrenando.'], [2, 'De 6 meses a 2 años.'], [3, 'Más de 2 años.']].map(([n, d]) => { const off = !lvOk(n); return ['lvl:' + n, g.lvl === n, LVL[n], off ? 'Con tu material no hay suficientes ejercicios de este nivel.' : d, off]; })) + `${g.lvl === 1 && g.kind !== 'car' ? (([q, why]) => `<p class="note">Como estás empezando, elijo yo el formato: <b>${q === 'circ' ? 'en circuito' : 'por series'}</b>, porque ${why}</p>`)(genAutoSeq(g)) : ''}`; ok = !!g.lvl && lvOk(g.lvl); }
  else if (key === 'days' && g.kind === 'car') { b = head('¿Qué días haces cardio?', 'Lo ideal son 3 o 4 días por semana. Los días de intervalos o umbral van separados para que recuperes.') + wdB('genWd', g.wd) + `<p class="note">${g.wd.length} ${g.wd.length === 1 ? 'día' : 'días'} por semana.</p><p class="flabel" style="margin:14px 0 6px">¿Cuántas semanas?</p>${nums('weeks', GEN_WEEKS, 'semanas')}<label class="l" style="margin-top:14px">Empieza el<input class="f" type="date" min="${today()}" id="gen-d0" value="${esc(g.d0)}"></label>`; ok = g.wd.length > 0 && !!g.weeks; }
  else if (key === 'days') { const m = GEN_MET[g.met]; b = head(g.met === 'hyr' ? '¿Qué días entrenas?' : '¿Qué días entrenas fuerza?', `Para ${esc(m[0])} lo ideal son ${m[3]} días por semana, con algún día de descanso entre medias.`) + wdB('genWd', g.wd) + `<p class="note">${g.wd.length} ${g.wd.length === 1 ? 'día' : 'días'} por semana.</p><p class="flabel" style="margin:14px 0 6px">¿Cuántas semanas?</p>${nums('weeks', GEN_WEEKS, 'semanas')}<label class="l" style="margin-top:14px">Empieza el<input class="f" type="date" min="${today()}" id="gen-d0" value="${esc(g.d0)}"></label>`; ok = g.wd.length > 0 && !!g.weeks; }
  else if (key === 'seq') { b = head(prog ? (g.met === 'hyr' ? '¿Cómo quieres los días de fuerza?' : '¿Cómo quieres las sesiones?') : '¿Cómo lo quieres hacer?') + opts('genSet', [['norm', 'Todas las series de un ejercicio, descansando entre ellas, y luego el siguiente.'], ['circ', 'Todos los ejercicios seguidos, con poco descanso, y se repite por vueltas.']].map(([k, d]) => ['seq:' + k, g.seq === k, GEN_SEQ[k], d])); ok = !!g.seq; }
  else if (key === 'car' && !prog) { b = head(g.kind === 'mix' ? '¿Cómo quieres el cardio?' : '¿Lo combinas con cardio?') + (g.kind === 'mix' ? '' : opts('genSet', [['car:0', g.car === false, 'Solo fuerza'], ['car:1', g.car === true, 'Con cardio']], true)) + `<p class="note">${g.car ? (g.seq === 'circ' ? 'Se intercalan estaciones de cardio de 1 minuto cada dos ejercicios de fuerza: suben las pulsaciones mientras descansa el músculo trabajado.' : 'Un bloque de cardio al final (≈25% del tiempo), después de la fuerza, para no llegar cansado a los ejercicios técnicos.') + (g.mats.includes('maq') || g.mats.includes('pol') ? ' Usará la máquina que elijas abajo.' : ' Usará cardio sin material y los accesorios que marques.') : ''}</p>${g.car ? eqBox : ''}`; ok = g.car !== null && g.car !== undefined && (!g.car || !gymG || !!g.mq); }
  else if (key === 'car') { b = head(g.met === 'hyr' ? '¿Añades más cardio?' : '¿Y el cardio?', g.met === 'hyr' ? 'Las sesiones de Hyrox ya llevan carrera. Puedes sumar cardio a los días de fuerza o días propios.' : '') + `<div class="seg gseg">${g.kind === 'mix' ? '' : segB('genSet', 'cm:no', g.cm === 'no', 'Sin cardio')}${segB('genSet', 'cm:in', g.cm === 'in', 'Dentro de las sesiones')}${segB('genSet', 'cm:days', g.cm === 'days', 'En días propios')}</div>`
    + (g.cm === 'in' ? `<p class="note">Cada sesión de fuerza lleva su parte de cardio: ${g.seq === 'circ' ? 'estaciones de 1 minuto intercaladas entre los ejercicios' : 'un bloque al final (≈25% del tiempo), después de la fuerza'}.</p>` : g.cm === 'days' ? `<p class="note">Elige los días de cardio. Se alternan rodajes suaves, para la base aeróbica, e intervalos, que suben la intensidad. Mejor en días sin fuerza, para que recuperes.</p>${wdB('genCwd', g.cwd)}${g.cwd.some(d => g.wd.includes(d)) ? '<p class="note">Algún día coincide con fuerza: ese día tendrás las dos sesiones.</p>' : ''}` : '')
    + (g.cm === 'in' || g.cm === 'days' || g.met === 'hyr' ? eqBox : ''); ok = !!g.cm && (g.cm !== 'days' || g.cwd.length > 0) && (g.cm === 'no' || !gymG || !!g.mq); }
  else if (key === 'min') { const short = g.kind === 'car' && (g.ctype === 'ana' || g.ctype === 'tab'), MN = short ? GEN_MIN.filter(n => n <= 45) : GEN_MIN; b = head(prog ? '¿Cuánto dura cada sesión?' : '¿Cuánto tiempo tienes?', short ? 'Los intervalos intensos no deberían pasar de 45 minutos: más tiempo no mejora el resultado y aumenta el riesgo de lesión.' : g.kind === 'car' && prog && g.ctype === 'mix' ? 'Los días de intervalos duran como mucho unos 45 minutos aunque elijas más.' : '') + `${nums('min', MN, 'min')}${g.min ? `<p class="note">${g.kind === 'car' ? `Ajusto la duración de los bloques, los intervalos y las vueltas para que quepa en ${g.min} minutos.` : `Ajusto el número de ejercicios${g.seq === 'circ' ? ', series y vueltas' : ' y series'} para que quepa en ${g.min} minutos, contando los descansos.`}</p>` : ''}<label class="chkl" style="margin-top:8px"><input type="checkbox" id="gen-wu" ${g.wu ? 'checked' : ''}> Incluir calentamiento (≈5 min, entra en el tiempo): ${g.kind === 'car' ? 'ritmo muy suave y movilidad' : 'pulsaciones, movilidad y series suaves'}</label>`; ok = MN.includes(g.min); }
  else if (prog && g.kind === 'car') {
    const P = g.prog, weeks = [], e = genAct(g);
    P.ses.forEach(x => (weeks[x.w - 1] = weeks[x.w - 1] || []).push(x));
    const tl = [...new Set(P.ses.map(x => x.t.slice(1)))];
    b = !P.ok ? '<p class="empty">No he podido montar el programa. Vuelve atrás y elige otra actividad.</p>' : `<input class="f gname" id="gen-name" value="${esc(g.name)}" aria-label="Nombre del programa">
    <div class="pl"><div class="tags"><span>Cardio</span><span>${esc(g.cw === 'casa' ? 'En casa' : e ? e.name : '')}</span><span>${esc(GEN_CT[g.ctype][0])}</span><span>${LVL[g.lvl]}</span></div></div>
    <div class="facts gfacts"><span><strong>${g.weeks}</strong> semanas</span><span><strong>${g.wd.length}</strong> días por semana</span><span><strong>${P.ses.filter(x => x.items.length).length}</strong> sesiones</span><span><strong>≈${g.min}</strong> min</span></div>
    <details class="det gwhy"><summary>Cómo está pensado</summary><p class="note" style="margin:0">Tipos de sesión: ${tl.map(t => ctName(t).toLowerCase()).join(', ')}. ${g.ctype === 'mix' ? 'La mayoría de días son aeróbicos y los de más intensidad van separados. ' : ''}Cada semana los intervalos se alargan un poco${tl.includes('umb') ? ' y los bloques de umbral suben un minuto' : ''}, y los días aeróbicos mantienen su duración.${P.deload ? ' La cuarta semana de cada bloque es más suave (descarga) para que recuperes.' : ''}</p></details>
    ${weeks.map((L, i) => `<details class="det gw" ${i ? '' : 'open'}><summary>Semana ${i + 1}${L.some(x => x.dl) ? ' · descarga' : ''} <small>${L.length} sesiones</small></summary>${L.filter(x => x.items.length).map(x => `<div class="gses"><p class="gst"><b>${esc(x.name)}</b> · ${esc(nice(x.date))}${x.circ ? ` · ${x.conf.rounds} ${x.conf.rounds === 1 ? 'vuelta' : 'vueltas'}` : ''} · ≈${x.est} min</p>${exList(x.items, x.circ)}</div>`).join('')}</details>`).join('')}`;
  }
  else if (g.kind === 'car') {
    const r = g.res, e = genAct(g), t = g.ctype;
    b = !r.items.length ? '<p class="empty">No he podido montar el entreno. Vuelve atrás y elige otra actividad.</p>' : `<input class="f gname" id="gen-name" value="${esc(g.name)}" aria-label="Nombre del entreno">
    <div class="pl"><div class="tags"><span>Cardio</span><span>${esc(g.cw === 'casa' ? 'En casa' : e ? e.name : '')}</span><span>${esc(GEN_CT[t][0])}</span><span>${LVL[g.lvl]}</span>${r.circ ? `<span>${r.conf.rounds} ${r.conf.rounds === 1 ? 'vuelta' : 'vueltas'}</span>` : ''}${g.wu ? '<span>Con calentamiento</span>' : ''}</div></div>
    <div class="facts gfacts"><span><strong>${r.items.length}</strong> ${r.items.length === 1 ? 'bloque' : 'bloques'}</span>${r.circ ? `<span><strong>${r.conf.rounds}</strong> vueltas</span>` : ''}<span><strong>≈${r.est}</strong> min</span></div>
    <p class="note">${esc(GEN_CT[t][1])}</p>
    <div class="sug" style="margin:0 0 10px"><span>🎯 <b>Cómo hacerlo:</b> ${CT_HOW[t]}${r.circ ? ' Repite la lista las vueltas indicadas.' : ''}</span></div>
    ${exList(r.items, r.circ)}`;
  }
  else if (prog) {
    const P = g.prog, weeks = [];
    P.ses.forEach(x => (weeks[x.w - 1] = weeks[x.w - 1] || []).push(x));
    const fz = [...new Set(P.ses.filter(x => x.t !== 'car').map(x => x.t))], nf = g.wd.length;
    const pg = g.obj === 'fue' ? 'cada semana bajan las repeticiones (6, 5, 4, 3) para que subas el peso' : g.obj === 'res' ? 'cada semana suben las repeticiones (15, 18, 20)' : 'en las semanas 2 y 3 se añade una serie a los ejercicios principales';
    b = !P.ok ? '<p class="empty">Con ese material no hay suficientes ejercicios para este programa. Vuelve atrás y añade algún material más.</p>' : `<input class="f gname" id="gen-name" value="${esc(g.name)}" aria-label="Nombre del programa">
    <div class="pl"><div class="tags"><span>${esc(O[0])}</span><span>${esc(GEN_MET[g.met][0])}</span><span>${LVL[g.lvl]}</span>${g.cm === 'in' ? '<span>Cardio en las sesiones</span>' : g.cm === 'days' ? '<span>Días de cardio</span>' : ''}${g.mats.map(k => `<span>${esc(MAT[k].n)}</span>`).join('')}</div></div>
    <div class="facts gfacts"><span><strong>${g.weeks}</strong> semanas</span><span><strong>${nf}${g.cm === 'days' ? '+' + g.cwd.length : ''}</strong> días por semana</span><span><strong>${P.ses.filter(x => x.items.length).length}</strong> sesiones</span><span><strong>≈${g.min}</strong> min</span></div>
    <details class="det gwhy"><summary>Cómo está pensado</summary><p class="note" style="margin:0">Cada tipo de sesión (${fz.map(tName).join(', ')}) tiene ${P.nv} versiones con ejercicios o variantes distintos que se van alternando${g.weeks > 4 ? ', y cada 4 semanas cambian por otros para dar un estímulo nuevo' : ''}. Progresión: ${pg}.${P.deload ? ' La cuarta semana de cada bloque es de descarga (una serie menos) para recuperar y seguir progresando.' : ''}${g.cm === 'days' ? ' Los días de cardio alternan rodaje suave e intervalos.' : ''}</p></details>
    <div class="sug" style="margin:0 0 10px"><span>🎯 <b>${esc(O[0])}:</b> deja ${O[8]} repeticiones en reserva y descansa ${O[5]} entre series. La app te recordará lo que hiciste la última vez y te propondrá cuándo subir.</span></div>
    ${weeks.map((L, i) => `<details class="det gw" ${i ? '' : 'open'}><summary>Semana ${i + 1}${L.some(x => x.dl) ? ' · descarga' : ''} <small>${L.filter(x => x.items.length).length} sesiones</small></summary>${L.filter(x => x.items.length).map(x => `<div class="gses"><p class="gst"><b>${esc(x.name)}</b> · ${esc(nice(x.date))}${x.circ ? ` · ${x.conf.rounds} ${x.conf.rounds === 1 ? 'vuelta' : 'vueltas'}` : ''}</p>${exList(x.items, x.circ)}</div>`).join('')}</details>`).join('')}`;
  }
  else {
    const r = g.res, t = GEN_TIPOS[g.tipo][0];
    b = r.items.length < 3 ? `<p class="empty">Con ese material no hay suficientes ejercicios para ${esc(t.toLowerCase())}. Vuelve atrás y añade algún material más.</p>` : `<input class="f gname" id="gen-name" value="${esc(g.name)}" aria-label="Nombre del entreno">
    <div class="pl"><div class="tags"><span>${esc(O[0])}</span><span>${LVL[g.lvl]}</span><span>${r.circ ? `Circuito · ${r.conf.rounds} vueltas` : 'Por series'}</span>${g.car ? '<span>Con cardio</span>' : ''}${g.wu ? '<span>Con calentamiento</span>' : ''}${g.mats.map(k => `<span>${esc(MAT[k].n)}</span>`).join('')}</div></div>
    <div class="facts gfacts"><span><strong>${r.items.length}</strong> ejercicios</span><span><strong>${r.circ ? r.conf.rounds : r.items.reduce((a, p) => a + (parseInt(p.s) || 3), 0)}</strong> ${r.circ ? 'vueltas' : 'series'}</span><span><strong>≈${r.est}</strong> min</span><span><strong>${r.circ ? fmtT(r.conf.restEx) : O[5].replace(' min', '′').replace(' s', '″')}</strong> descanso</span></div>
    <details class="det gwhy"><summary>Cómo está pensado</summary><p class="note" style="margin:0">${r.circ ? `Descanso de ${fmtT(r.conf.restEx)} entre ejercicios y ${fmtT(r.conf.restRound)} entre vueltas. El orden alterna pierna, empuje, tirón y core para que descanse el músculo que acabas de trabajar.` : 'Orden según la fatiga: primero los multiarticulares de músculos grandes (cuando estás más fresco), luego los de apoyo, después el aislamiento y al final el core, que estabiliza todo lo anterior.' + (g.car ? ' El cardio va al final, cuando ya has hecho la fuerza.' : '')}</p></details>
    <div class="sug" style="margin:0 0 10px"><span>🎯 <b>${esc(O[0])}:</b> unas ${O[4]} repeticiones por serie, dejando ${O[8]} en reserva (RIR: las que aún podrías hacer), y ${O[5]} de descanso entre series. ${r.items.some(p => p.k) ? 'El peso indicado sale de tus mejores marcas. ' : ''}${r.items.some(p => !p.k && GEN_RND[p.mat] && !p.iso) ? 'Donde no hay peso, elige uno con el que llegues a esas repeticiones dejando ' + O[8] + ' en reserva; la app lo recordará para la próxima vez.' : ''}</span></div>
    ${exList(r.items, r.circ)}`;
  }
  $('sh-b').innerHTML = b;
  $('sh-f').innerHTML = step < N ? `${step ? '<button class="btn" data-a="genBack">Atrás</button>' : '<button class="btn" data-a="closeSheet">Cancelar</button>'}<button class="btn p" data-a="genNext" ${ok ? '' : 'disabled'}>${step === N - 1 ? (prog ? 'Crear programa' : 'Generar propuesta') : 'Siguiente'}</button>`
    : prog ? `<button class="btn" data-a="genBack">Cambiar respuestas</button><button class="btn" data-a="genAgain">↻ Otra</button>${g.prog.ok ? '<button class="btn p" data-a="genProgGo">▶ Programar en el calendario</button>' : ''}`
    : `<button class="btn" data-a="genBack">Cambiar respuestas</button><button class="btn" data-a="genAgain">↻ Otra</button>${g.res.items.length >= (g.kind === 'car' ? 1 : 3) ? '<button class="btn" data-a="genEdit">Editar</button><button class="btn" data-a="genSave">Guardar</button><button class="btn p" data-a="genSave" data-n="go">▶ Empezar hoy</button>' : ''}`;
}
const genRun = () => { const g = st.gen; if (g.kind === 'car') { const e = genAct(g), act = g.cw === 'casa' ? 'en casa' : e ? e.name : ''; if (g.mode === 'prog') { g.prog = genProgCar(g); g.name = `Cardio ${g.ctype === 'mix' ? 'combinado' : ctName(g.ctype).toLowerCase()} · ${act} · ${g.weeks} semanas`; } else { g.res = genCar(g, g.ctype); g.name = `${ctName(g.ctype)} · ${act} · ${g.min} min`; } return; } if (g.mode === 'prog') { g.prog = genProg(g); g.name = `${GEN_MET[g.met][0]} · ${g.weeks} semanas`; return; } g.res = genPlan(g); g.name = `${GEN_TIPOS[g.tipo][0].replace(/ \(.*\)/, '')} · ${g.min} min${g.car ? ' + cardio' : ''}${g.seq === 'circ' ? ' · circuito' : ''}`; };
const genTpl = () => { const g = st.gen, r = g.res; return {id: uid(), name: ($('gen-name')?.value || g.name).trim() || g.name, items: r.items, kind: g.kind === 'mus' || g.kind === 'car' ? g.kind : null, wu: !!g.wu, ...(r.circ ? {type: 'circ', ...r.conf} : {type: 'norm'})}; };


