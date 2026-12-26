// La versión nueva (carpeta /Valhalla-2/) comparte dirección con la app actual: guarda sus datos con otro prefijo
// para no leer ni cambiar los entrenos de la otra. En cualquier otra dirección las claves son las de siempre.
const LS_PRE = location.pathname.startsWith('/Valhalla-2/') ? 'valhalla2:' : '';
const LS = {getItem: k => localStorage.getItem(LS_PRE + k), setItem: (k, v) => localStorage.setItem(LS_PRE + k, v)};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAT = Object.fromEntries(MATERIALES.map(([k,n,d]) => [k,{n,d}]));
const EX = [];
MUSCULOS.forEach(([m, desc, rows]) => rows.forEach(r => {
  const [mat, name, vars, img, id] = r.split('|');
  EX.push({id, m, mat, name, vars: vars.split(';'), img});
}));
const exById = id => EX.find(e => e.id === id);
// máquinas de cardio y cambio de una por otra conservando la intensidad de la variante
const CMQ = () => EX.filter(e => !e.hide && e.m === 'Cardio' && e.mat === 'maq');
const mqVar = (v, e) => { const k = /interval|hiit|sprint|tabata|cuesta/i.test(v) ? /interval|hiit|sprint|tabata/i : /suave|caminar|técnica/i.test(v) ? /suave|caminar|técnica|continu/i : /resistencia|inclinación|cuesta/i.test(v) ? /resistencia|inclinación|cuesta|continu/i : /continu|ritmo/i; return e.vars.find(x => k.test(x)) || e.vars.find(x => /continu/i.test(x)) || e.vars[0]; };
// cada sesión de un plan usa una sola máquina de cardio (la primera que aparece) y se juntan los bloques seguidos iguales
(window.PLANES || []).forEach(p => p.ses.forEach(x => { let mq = null, out = [];
  x.items.forEach(str => { const f = str.split('|'); if (f[0] === 'maq' && CMQ().some(e => e.name === f[1])) { if (!mq) mq = f[1]; else if (f[1] !== mq) { const e = CMQ().find(z => z.name === mq); f[2] = e.vars.includes(f[2]) ? f[2] : mqVar(f[2], e); f[1] = mq; } }
    const prev = out.length && out[out.length - 1].split('|'); if (x.type !== 'circ' && prev && f[0] === 'maq' && prev[0] === 'maq' && prev[1] === f[1] && prev[2] === f[2] && !/s$/.test(f[4]) && !/s$/.test(prev[4])) { prev[4] = String((+prev[4] || 0) + (+f[4] || 0)); out[out.length - 1] = prev.join('|'); } else out.push(f.join('|')); });
  x.items = out; }));
const planMq = p => [...new Set(p.ses.flatMap(x => x.items.map(s => s.split('|')).filter(f => f[0] === 'maq' && CMQ().some(e => e.name === f[1])).map(f => f[1])))];
const swapMq = (it, mq) => { if (!mq || it.mat !== 'maq' || it.m !== 'Cardio' || it.name === mq) return it; const e = CMQ().find(z => z.name === mq); return e ? {...it, ex: e.id, name: e.name, v: mqVar(it.v, e)} : it; };
// Lateralidad de cada variante: 'u' unilateral (un lado o alterno), 'b' bilateral, '' no aplica (cardio)
const UNI_EX = /zancad|búlgara|step-up|pistol|shrimp|cosaca|maleta|concentrado|patada de tríceps|una pierna|patada lateral|almeja|clamshell|patada de glúteo|patada en cuadrupedia|turco|windmill|bird dog|aducción tumbado|copenhague|abducción|extensión de rodilla en polea|curl femoral de pie|sirena|paseo lateral/i;
const UNI_V = /unilateral|una pierna|una mano|un brazo|altern|maleta|arquero|pistol|con pierna extendida|con patada|con elevación de pierna|kroc|tres apoyos|meadows|curtsy|cruzad|derecha|izquierda|pie en silla|desde step|desde disco|lateral \(abducción\)/i;
const BI_V = /bilateral|dos manos|dos kettlebells|simultáneo|doble/i;
EX.forEach(e => { e.lat = e.vars.map(v => e.m === 'Cardio' ? '' : BI_V.test(v) ? 'b' : (UNI_V.test(v) || UNI_EX.test(e.name)) ? 'u' : 'b'); });
// dificultad de cada variante dentro de su ejercicio: -1 regresión (más fácil), 0 base, 1 progresión (más difícil)
const DIF_REG = /asistid|rodillas apoyadas|con rodillas$|rodilla apoyada|^rodillas$|parcial|sin flexión|^lentos?$|manos elevadas|con apoyo|sin peso|a una silla|al banco|negativ|contra la pared|en pared|rango corto|pulsos|piernas flexionadas|rodillas flexionadas|preparación|cabeza apoyada|piernas en mesa|ayuda|ritmo suave|ritmo muy suave|^caminar|paseo|andando|sin impacto|^básico|técnica|pequeños|^tuck|desde banco|ruta llana|rodaje suave|trote suave|isométric/i, DIF_PROG = /lastre|explosiv|con salto|saltando|arquero|déficit|una y media|1½|tempo|palmada|una pierna|una mano|pistol|^complet|extendid|piernas rectas|con elevación|con toque|spiderman|rkc|bottom-up|overhead|zercher|intervalos|sprint|hiit|tabata|cuesta|doble salto|ondas dobles|doble rack|^series|fartlek|con giro|amplios|bajas|con alcance|kroc|cheat|con mochila|tirada larga|rápid|desnivel|explosivas|subidas|bajadas|con peso|en anillas|ondas dobles|^cruzado$|de dos en dos|muscle|con pausa abajo|bulgar/i;
const DIF_BWREG = /inclinad|bilateral|de rodillas|apoyado en/i, DIF_BWPROG = /declinad|pies elevados|unilateral|45°/i
const DIF_BW = new Set(['sin', 'cal', 'trx', 'pil']);
EX.forEach(e => { e.dif = e.vars.map(v => { let r = DIF_REG.test(v), p = DIF_PROG.test(v);
  if (DIF_BW.has(e.mat)) { if (DIF_BWREG.test(v)) r = true; if (DIF_BWPROG.test(v)) p = true; }
  if (/rollout|rueda|pallof|plancha|fallout/i.test(e.name) && /de rodillas/i.test(v)) r = true;
  if (/pino|sissy|handstand/i.test(e.name) && /libre/i.test(v)) p = true;
  return r && !p ? -1 : p && !r ? 1 : 0; }); });
// dificultades fijadas a mano donde el nombre no basta
const DIF_FIX = {'Front lever': {'Completo': 0, 'Tuck': -1, 'Advanced tuck': -1, 'Una pierna': -1, 'Straddle': -1, 'Carpa invertida colgado (piernas sobre la cabeza)': -1, 'Remo en front lever': 1, 'Con lastre': 1}};
EX.forEach(e => { const f = DIF_FIX[e.name]; if (f) e.dif = e.vars.map((v, i) => v in f ? f[v] : e.dif[i]); });
// ejercicios creados por el usuario: se suman a la base y funcionan como los demás
// lee un dato guardado; si está dañado, aparta una copia en «<clave>.danado» antes de seguir, para no perderlo al volver a guardar
const load = (k, def) => {
  let raw = null; try { raw = LS.getItem(k); } catch (e) { return def; }
  if (raw === null) return def;
  try { const o = JSON.parse(raw); if (o === null) return def; if (def === null || (typeof o === 'object' && Array.isArray(o) === Array.isArray(def))) return o; } catch (e) {}
  try { LS.setItem(k + '.danado', raw); } catch (e) {}
  return def;
};
const ownOk = o => !!o && typeof o === 'object' && typeof o.id === 'string' && typeof o.name === 'string' && Array.isArray(o.vars) && o.vars.every(v => v && typeof v.n === 'string');
let own = load('entreno.propios', []).filter(ownOk);
const ownEx = o => ({id: o.id, m: o.m, mat: o.mat, name: o.name, vars: o.vars.map(v => v.n), lat: o.m === 'Cardio' ? o.vars.map(() => '') : o.vars.map(v => v.l || 'b'), dif: o.vars.map(v => +v.d || 0), foto: o.foto || '', desc: o.desc || '', own: true, hide: !!o.hide});
EX.forEach(e => { e.vimg = e.vars.map(v => (window.VIMG || {})[e.id + '|' + v] || ''); });
own.forEach(o => EX.push(ownEx(o)));
const saveOwn = () => { try { LS.setItem('entreno.propios', JSON.stringify(own)); return true; } catch (e) { toast('No queda espacio en el móvil para guardar las fotos. Prueba sin foto.'); return false; } };
const DIFN = {'-1': 'Regresión', 0: 'Base', 1: 'Progresión'}, DIFH = {'-1': '↓ Regresiones · más fácil', 0: 'Base', 1: '↑ Progresiones · más difícil'};
const difTag = d => d ? `<span class="dif ${d < 0 ? 'r' : 'p'}">${d < 0 ? '↓' : '↑'} ${DIFN[d]}</span> ` : '';
const exHas = e => !e.hide && (!st.lat || e.lat.includes(st.lat));
const LATN = {b: 'Bilateral', u: 'Unilateral'};
// material de cardio que tiene la persona: lo desmarcado no se propone. Lo poco habitual empieza desmarcado.
const EQ_EXT = new Set(['Ciclismo', 'Natación', 'Remo o kayak', 'Patinaje']), EQ_RARE = new Set(['Trineo', 'SkiErg', 'Cinta curva (sin motor)', 'Air bike', 'Cuerdas de batida', 'Escaladora', 'Saco de boxeo']);
const isEq = e => e && e.m === 'Cardio' && (e.mat === 'maq' || e.mat === 'acc' || EQ_EXT.has(e.name));
// los deportes (mat 'dep') no entran en el asistente ni en los cambios de ejercicio: solo se registran como actividad
const eqOn = e => e && e.mat === 'dep' ? false : !isEq(e) || ((cfg.eq || {})[e.name] ?? !EQ_RARE.has(e.name));
const EQ_GROUPS = [['maq', 'Máquinas'], ['acc', 'Accesorios'], ['ext', 'Para fuera']];
const eqChips = (skip) => EQ_GROUPS.filter(([k]) => k !== skip).map(([k, n]) => { const L = EX.filter(e => !e.hide && isEq(e) && e.mat === k); return L.length ? `<p class="flabel" style="margin:10px 0 4px">${n}</p><div class="eqc">${L.map(e => `<button data-a="eqTog" data-n="${esc(e.name)}" class="${eqOn(e) ? 'on' : ''}" aria-pressed="${eqOn(e)}">${eqOn(e) ? '✓ ' : ''}${esc(e.name)}</button>`).join('')}</div>` : ''; }).join('');
// Ejercicios unilaterales (un lado cada vez): se apuntan las series de cada lado por separado
const UPPER = new Set(['Pecho', 'Espalda', 'Hombros', 'Trapecio', 'Bíceps', 'Tríceps', 'Antebrazo']), LOWER = new Set(['Cuádriceps', 'Isquiotibiales', 'Glúteos', 'Gemelos', 'Aductores']);
const sideOf = it => {
  if (!it || isC(it)) return null; const e = exById(it.ex); if (!e || e.name !== it.name) return null;
  const i = e.vars.indexOf(it.v), l = i >= 0 ? e.lat[i] : '';
  if (l !== 'u' || /altern|cruzad/i.test(it.v)) return null;
  return /pierna|pie\b|patada|almeja|clamshell|círculos/i.test(it.name + ' ' + it.v) && !UPPER.has(it.m) || LOWER.has(it.m) ? 'Pierna' : UPPER.has(it.m) ? 'Brazo' : 'Lado';
};
// Buscador: sin tildes, singular o plural, varias palabras en cualquier orden y "sin X" para excluir (p. ej. "sentadilla sin barra")
const STOP = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'con', 'en', 'a', 'al', 'y', 'para', 'por', 'un', 'una']);
const stem = w => w.length > 4 && w.endsWith('es') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w;
function searchEx(q) {
  let words = norm(q).replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(Boolean), excl = [], matOnly = null;
  for (let k = 0; k < words.length; k++) if (words[k] === 'sin' && words[k + 1]) { if (words[k + 1] === 'material') matOnly = 'sin'; else excl.push(stem(words[k + 1])); words.splice(k, 2); k--; }
  const toks = words.filter(w => !STOP.has(w)).map(stem);
  const res = [], kd = kindOf();
  EX.forEach(e => {
    if (!exHas(e) || (matOnly && e.mat !== 'sin') || !cabe(e, kd)) return;
    const base = norm(e.name + ' ' + e.m + ' ' + MAT[e.mat].n);
    if (excl.some(x => base.includes(x))) return;
    const vi = [];
    e.vars.forEach((vr, i) => { if (st.lat && e.lat[i] && e.lat[i] !== st.lat) return; const txt = base + ' ' + norm(vr); if (toks.every(t => txt.includes(t)) && !excl.some(x => norm(vr).includes(x))) vi.push(i); });
    if (!vi.length) return;
    const nameHit = toks.filter(t => norm(e.name).includes(t)).length;
    res.push({e, vi: nameHit === toks.length ? e.vars.map((_, i) => i).filter(i => !st.lat || !e.lat[i] || e.lat[i] === st.lat).filter(i => !excl.some(x => norm(e.vars[i]).includes(x))) : vi, score: nameHit * 10 - e.name.length / 100});
  });
  res.sort((a, b) => b.score - a.score);
  return {hits: res.slice(0, 150), total: res.length};
}
const vlatSeg = e => { const ks = new Set(e.lat.filter(Boolean)); if (ks.size < 2) return ''; const nb = e.lat.filter(x => x === 'b').length, nu = e.lat.filter(x => x === 'u').length;
  return `<p class="flabel" style="margin:4px 0 6px">Lateralidad</p><div class="seg" style="margin-bottom:4px">${[['', `Todas (${e.vars.length})`], ['b', `Bilateral (${nb})`], ['u', `Unilateral (${nu})`]].map(([k, l]) => `<button data-a="vlat" data-n="${k}" class="${(st.vlat || '') === k ? 'on' : ''}">${l}</button>`).join('')}</div><p class="note" style="margin:0 0 12px">${st.vlat === 'u' ? 'Un lado cada vez, brazo o pierna. Ayuda a corregir desequilibrios entre lados; apuntas las series de cada lado por separado.' : st.vlat === 'b' ? 'Los dos lados a la vez. Permite mover más peso.' : 'Este ejercicio tiene variantes bilaterales (los dos lados a la vez) y unilaterales (un lado cada vez). Filtra si quieres ver solo unas.'}</p>`; };
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const fmt = (n, d = 0) => n.toLocaleString('es-ES', {maximumFractionDigits: d});
const vIdx = (e, v) => e && v != null ? e.vars.indexOf(v) : -1;
const vHas = (e, i) => !!(e && (i === 0 || (i >= 0 && e.vimg && e.vimg[i])));
// las ilustraciones propias (il/) van en webp; las fotos que quedan, en jpg
const imgFile = n => `img/${n}.${n.startsWith('il/') ? 'webp' : 'jpg'}`;
const imgSrc = (id, v) => { const e = exById(id), i = vIdx(e, v); return e && i > 0 && e.vimg && e.vimg[i] ? imgFile(e.vimg[i]) : e && e.foto ? e.foto : e && e.img ? imgFile(e.img) : ''; };
const thumb = (id, v, mark) => { const e = exById(id), i = vIdx(e, v), s = imgSrc(id, v); return s ? `<span class="thumb${mark && i >= 0 && !vHas(e, i) && !e.own ? ' gen' : ''}" data-zoom="${id}${i >= 0 ? '~' + i : ''}" role="button" aria-label="Ampliar foto${i >= 0 ? ' de ' + esc(e.vars[i]) : ''}" style="background-image:url('${s}')"></span>` : ''; };
function zoomOpen(z0) {
  const [id, vi] = String(z0).split('~'), e = exById(id), v = e && vi != null ? e.vars[+vi] : null, s = imgSrc(id, v); if (!e || !s) return;
  const z = document.createElement('div'); z.id = 'zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true');
  z.innerHTML = `<div class="zt"><h2>${esc(e.name)}${v ? `<small style="display:block;font-size:16px;font-weight:600;opacity:.8">${esc(v)}</small>` : ''}</h2><button class="zx" data-zclose aria-label="Cerrar">✕</button></div>
    <div class="zf" style="background-image:url('${s}')"><span>1 · Inicio</span></div><div class="zf" style="background-image:url('${s}');background-position:100% 0"><span>2 · Final</span></div>
<p class="note" style="color:rgba(255,255,255,.7)">Toca fuera o la ✕ para cerrar</p>`;
  document.body.appendChild(z); z.querySelector('.zx').focus();
}
const zoomClose = () => { const z = $('zoom'); if (z) z.remove(); };
document.addEventListener('click', ev => {
  const z = $('zoom'); if (z) { if (ev.target.closest('[data-zclose]') || !ev.target.closest('.zf')) { ev.stopPropagation(); ev.preventDefault(); zoomClose(); } return; }
  const t = ev.target.closest('[data-zoom]'); if (t) { ev.stopPropagation(); ev.preventDefault(); zoomOpen(t.dataset.zoom); }
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') zoomClose(); });
const ytId = u => { const m = String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/); return m ? m[1] : null; };
const isC = it => it && it.m === 'Cardio';
// «solo cardio» ('car') o «solo fuerza» ('mus'): al añadir o cambiar ejercicios solo se ofrece lo que encaja; null = cualquiera.
// El tipo viaja con el borrador (cfg.pm.kind), el entreno guardado y la sesión (s.kind).
const kindOf = (s = targetSes()) => { const k = s ? s.kind : cfg.pm.kind, L = s ? s.items : plan; return k === 'car' && L.every(isC) || k === 'mus' && !L.some(isC) ? k : null; };
const cabe = (e, k = kindOf()) => !k || isC(e) === (k === 'car');
const fmtT = sec => { sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), x = sec % 60; return h ? `${h}:${pad(m)}:${pad(x)}` : `${m}:${pad(x)}`; };
const elapsed = s => (s.acc || 0) + (s.t0 ? (Date.now() - s.t0) / 1000 : 0);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// fechas locales
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const nice = (s, o = {weekday: 'short', day: 'numeric', month: 'short'}) => parse(s).toLocaleDateString('es-ES', o);
const monday = s => { const d = parse(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); };

