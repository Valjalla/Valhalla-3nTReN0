// datos guardados en el móvil
const K = {plan: 'entreno.v1', ses: 'entreno.sesiones', body: 'entreno.cuerpo', tpl: 'entreno.plantillas', vid: 'entreno.videos'};
let plan = load(K.plan, []), ses = load(K.ses, []), body = load(K.body, []), tpls = load(K.tpl, []), vids = load(K.vid, {});
const save = () => { try { localStorage.setItem(K.plan, JSON.stringify(plan)); localStorage.setItem(K.ses, JSON.stringify(ses)); localStorage.setItem(K.body, JSON.stringify(body)); localStorage.setItem(K.tpl, JSON.stringify(tpls)); localStorage.setItem(K.vid, JSON.stringify(vids)); } catch (e) { toast('No se pudo guardar en este dispositivo'); } };

let cfg = load('entreno.ajustes', {restSet: 90, restEx: 120}), rest = load('entreno.descanso', null);
const cfgFix = c => {
  if (c.voice === undefined) c.voice = true; // la voz de ánimo viene activada salvo que la hayas apagado
  c.restSet = c.restSet ?? 90; c.restEx = c.restEx ?? 120;
  c.al = c.al || {time: '18:00', before: 0};
  c.pm = c.pm || {type: 'norm', rounds: 3, restEx: 15, restRound: 90};
  return c;
};
cfgFix(cfg);
// comprueba una copia de seguridad y la devuelve completa, o null si no es válida
const bkCheck = o => {
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  if (!obj(o) || o.app !== 'entreno') return null;
  const r = {};
  for (const k of ['plan', 'ses', 'body', 'tpls', 'own']) { const v = o[k] ?? []; if (!Array.isArray(v) || !v.every(obj)) return null; r[k] = v; }
  r.vids = o.vids ?? {}; r.cfg = o.cfg ?? null;
  if (!obj(r.vids) || (r.cfg && !obj(r.cfg))) return null;
  if (!r.ses.every(s => typeof s.id === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.date) && typeof s.name === 'string' && Array.isArray(s.items) && s.items.every(it => obj(it) && Array.isArray(it.sets) && it.sets.every(obj)))) return null;
  if (!r.tpls.every(t => typeof t.id === 'string' && typeof t.name === 'string' && Array.isArray(t.items) && t.items.every(obj))) return null;
  if (!r.body.every(x => /^\d{4}-\d\d-\d\d$/.test(x.date)) || !r.own.every(ownOk)) return null;
  return r;
};
const saveT = () => { try { localStorage.setItem('entreno.ajustes', JSON.stringify(cfg)); localStorage.setItem('entreno.descanso', JSON.stringify(rest)); } catch (e) {} };
let st = {tab: 'hoy', pv: 'train', step: 0, m: null, mat: null, ex: null, q: '', target: null, month: today().slice(0, 7), day: today(), open: null, range: 30, metric: 'peso', sheet: null, editTpl: null, planName: '', src: null};
let undo = null;
// sesiones programadas que aún no has empezado: todo su cardio en máquina (calentamiento incluido) pasa a la primera máquina de la sesión
{ let ch = 0; const t0 = today(); ses.forEach(s => { if (s.date < t0 || s.t0 || s.acc || s.fin || (s.items || []).some(it => (it.sets || []).some(x => x.d))) return; let mq = null;
  const fix = it => { if (!it || it.m !== 'Cardio' || it.mat !== 'maq') return; const e0 = CMQ().find(e => e.id === it.ex); if (!e0) return; if (!mq) { mq = e0; return; } if (e0.id === mq.id) return; it.ex = mq.id; it.name = mq.name; it.v = mq.vars.includes(it.v) ? it.v : mqVar(it.v, mq); ch++; };
  (s.items || []).forEach(fix); if (mq) (s.wu || []).forEach(w => { if (w.m === 'Cardio' && w.mat === 'maq' && w.ex !== mq.id) { w.ex = mq.id; w.name = mq.name; w.v = mqVar('Ritmo suave', mq); ch++; } }); }); if (ch) save(); }

function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 1800); }
function go(p) { if (p.tab && p.tab !== 'ej') st.crFrom = null; const fwd = (p.step !== undefined && p.step > (st.step || 0) && (p.tab || st.tab) === 'ej') || (p.open && p.open !== st.open); Object.assign(st, p); if (fwd) navPush(); render(); window.scrollTo({top: 0}); }

