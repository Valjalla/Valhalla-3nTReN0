setInterval(tick, 250);
addEventListener('scroll', () => { if (st.tab === 'cal' && st.open) tick(); }, {passive: true});
document.addEventListener('visibilitychange', tick);

/* ---------- render y eventos ---------- */
const cur = () => ses.find(x => x.id === st.open);
// al seguir entrenando, deshacer lo anterior borraría las series nuevas: deja de ofrecerse
function undoFin() { if (undo && undo.kind === 'ses') { undo = null; $('toast').classList.remove('on', 'con'); } }
function render() {
  $('ejHead').hidden = st.tab !== 'ej';
  $('draft').hidden = st.tab !== 'ej' || !!targetSes() || !plan.length;
  if (st.tab === 'body') { st.tab = 'prog'; st.pv = 'body'; }
  setTimeout(() => { const els = [$('draft'), $('tabs')].filter(x => x && !x.hidden); const top = Math.min(...els.map(x => x.getBoundingClientRect().top)); if (isFinite(top)) document.documentElement.style.setProperty('--botH', Math.max(0, innerHeight - top) + 'px'); });
  $('count').innerHTML = `<b>${plan.length}</b> ${plan.length === 1 ? 'ejercicio' : 'ejercicios'} en tu rutina`;
  const v = $('view');
  setTimeout(() => { toast.u = undo; tick(); }); // solo el aviso de esa misma acción ofrece Deshacer
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === st.tab));
  if (st.tab === 'hoy') viewHoy(v); else if (st.tab === 'ej') viewEj(v); else if (st.tab === 'tpl') viewTpl(v); else if (st.tab === 'cal') viewCal(v); else if (st.pv === 'body') viewBody(v); else viewProg(v);
}
function sheetPick() {
  $('sh-t').textContent = 'Asignar entreno';
  $('sh-b').innerHTML = `<p class="sub">Elige el entreno para el ${esc(nice(st.day, {weekday: 'long', day: 'numeric', month: 'long'}))}. En el siguiente paso puedes repetirlo cada semana.</p><div class="list">${tpls.map(t => `<button class="row" data-a="pickTpl" data-id="${t.id}"><span class="t"><b>${esc(t.name)}</b><span>${nEj(t)} · ${esc([...new Set(t.items.map(p => p.m))].join(', '))}</span></span><span class="go">›</span></button>`).join('')}</div>`;
  $('sh-f').innerHTML = '<button class="btn" data-a="closeSheet">Cancelar</button>';
}
function openSheet(kind) { st.sheet = kind; ({swap: sheetSwap, bulk: sheetBulk, sched: sheetSched, pick: sheetPick, pplan: sheetPlanSched, share: sheetShare, imp: sheetImp, cust: sheetCust, sport: sheetSport, impText: sheetImpText, gen: sheetGen, own: sheetOwn, ownl: sheetOwnList}[kind] || sheetPlan)(); $('sheet').hidden = false; }

// copia de seguridad: texto, fecha de la última y restauración
const bkText = () => JSON.stringify({app: 'entreno', v: 5, plan, ses, body, tpls, vids, cfg, own});
const bkMark = () => { try { LS.setItem('entreno.copia', today()); } catch (e) {} };
function bkRestore(txt) {
  // primero se comprueba toda la copia; si algo no cuadra, no se toca ningún dato
  let o; try { o = bkCheck(JSON.parse(txt)); } catch (e) { o = null; }
  if (!o) return toast('No es una copia válida. Tus datos siguen igual');
  undo = {kind: 'bk', data: JSON.stringify({plan, ses, body, tpls, vids, cfg, own})};
  plan = o.plan; ses = o.ses; body = o.body; tpls = o.tpls; vids = o.vids;
  if (o.cfg) { cfg = cfgFix(o.cfg); saveT(); }
  o.own.forEach(x => { if (!own.some(y => y.id === x.id)) { own.push(x); EX.push(ownEx(x)); } });
  if (o.own.length) saveOwn();
  save(); render(); toast('Datos restaurados');
}
const A = {
  openPlan: () => { st.src = null; openSheet('plan'); }, closeSheet, schedForm: () => { st.src = null; openSheet('sched'); }, schedule,
  schedHere: () => { st.src = null; openSheet('sched'); },
  tplSave: () => {
    const name = ($('pl-name')?.value || '').trim() || 'Entreno ' + (tpls.length + 1);
    const items = plan.map(p => ({...p}));
    const ed = st.editTpl && tpls.find(t => t.id === st.editTpl);
    const pm = cfg.pm, meta = {...(pm.type === 'circ' ? {type: 'circ', rounds: Math.max(1, parseInt(pm.rounds) || 3), restEx: +pm.restEx || 0, restRound: +pm.restRound || 0, dv: !!pm.dv} : {type: 'norm'}), wu: !!pm.wu, kind: kindOf(null)};
    if (pm.type === 'circ' && !parseInt(pm.rounds)) { $('pl-rounds')?.focus(); return toast('Indica cuántas vueltas'); }
    if (ed) { Object.assign(ed, {name, items}, meta); } else tpls.push({id: uid(), name, items, ...meta});
    st.editTpl = null; st.planName = ''; plan = []; cfg.pm.kind = null; Object.assign(st, {step: 0, m: null, mat: null, ex: null}); saveT(); save(); closeSheet(); toast(ed ? 'Entreno actualizado' : 'Entreno guardado'); go({tab: 'tpl'});
  },
  custTog: () => { st.cc = {kind: null}; st.crKeep = false; openSheet('cust'); },
  sportOpen: () => { const p = cfg.sp || {}; st.sp = {ex: p.ex || null, v: p.v || null, min: p.min || 60, date: today()}; openSheet('sport'); },
  sportSet: d => { const c = st.sp, i = d.n.indexOf(':'), k = d.n.slice(0, i), v = d.n.slice(i + 1); if (k === 'ex') { c.ex = v; const e = EX.find(x => x.id === v); c.v = e ? e.vars[0] : null; } else if (k === 'min') { c.min = +v; } else c[k] = v; const sc = $('sh-b').scrollTop; sheetSport(); $('sh-b').scrollTop = sc; if (k === 'ex') document.querySelectorAll('.spq')[1]?.scrollIntoView({block: 'center'}); },
  sportGo: d => { const c = st.sp, e = EX.find(x => x.id === c.ex); if (!e || !c.v || !(c.min > 0)) return; cfg.sp = {ex: c.ex, v: c.v, min: c.min}; saveT();
    undo = {kind: 'ses', data: JSON.stringify(ses), open: null};
    const s = makeSes(c.date, `${e.name} · ${c.v}`, [{ex: e.id, name: e.name, v: c.v, m: 'Cardio', mat: e.mat, s: '1', r: String(c.min), k: ''}], {type: 'norm', kind: 'car'});
    s.sport = true; if (d.n === 'done') { s.items[0].sets[0].d = true; s.acc = c.min * 60; s.fin = Date.now(); }
    ses.push(s); save(); closeSheet(); toast(d.n === 'done' ? 'Actividad registrada' : 'Actividad programada'); go({tab: 'cal', month: c.date.slice(0, 7), day: c.date, open: null}); },
  postpone: d => { const s = ses.find(x => x.id === d.id); if (!s) return; undo = {kind: 'ses', data: JSON.stringify(ses), open: null}; const nd = addDays(s.date > today() ? s.date : today(), 1); s.date = nd; save();
    const n = ses.filter(x => x.date === nd).length; toast(`Pospuesto a mañana${n > 1 ? `: ese día tendrás ${n} entrenos` : ''}`); if (st.tab === 'hoy') render(); else go({tab: 'cal', month: nd.slice(0, 7), day: nd, open: s.id}); },
  custBack: () => { st.cc.kind = null; sheetCust(); },
  custSet: d => { if (d.n === 'kind:car') return A.custCarOwn(); // en el personalizado, cardio va directo a elegir los ejercicios (el material se elige ahí)
    const c = st.cc, i = d.n.indexOf(':'), k = d.n.slice(0, i), v = d.n.slice(i + 1); c[k] = ['lvl', 'min'].includes(k) ? +v : v;
    sheetCust(); $('sh-b').scrollTop = k === 'kind' ? 0 : $('sh-b').scrollTop; },
  custCarOwn: () => { crStart('car', 'norm'); go({tab: 'ej', step: 1, m: 'Cardio', mat: null, ex: null, target: null}); toast('Elige tus ejercicios de cardio y luego pulsa “Ver rutina”'); },
  kindMix: () => { const t = targetSes(); if (t) t.kind = 'mix'; else { cfg.pm.kind = 'mix'; if (st.crFrom) st.crFrom = 'mix'; } saveT(); save(); $('q').value = ''; $('qx').hidden = true; go({step: 0, m: null, mat: null, ex: null, q: '', fromQ: null}); toast('Ahora puedes combinar fuerza y cardio'); },
  tplNew: () => { crStart(st.cc?.kind || 'mus', 'norm'); go({tab: 'ej', step: 0, target: null}); toast('Añade ejercicios y guarda el entreno desde “Ver rutina”'); },
  tplEdit: d => { st.crFrom = null; const t = tpls.find(x => x.id === d.id); plan = t.items.map(p => ({...p})); st.editTpl = t.id; st.planName = t.name; cfg.pm = t.type === 'circ' ? {type: 'circ', rounds: t.rounds, restEx: t.restEx, restRound: t.restRound, wu: !!t.wu, dv: !!t.dv} : {...cfg.pm, type: 'norm', wu: !!t.wu}; cfg.pm.kind = t.kind || null; st.pr = 0; saveT(); save(); go({tab: 'ej', step: 0, target: null}); openSheet('plan'); },
  tplDup: d => { const t = tpls.find(x => x.id === d.id); tpls.push({...t, id: uid(), name: t.name + ' (copia)', items: t.items.map(p => ({...p}))}); save(); render(); },
  askYes: () => { $('ask').hidden = true; const f = askFn; askFn = null; if (f) f(); },
  askNo: () => { $('ask').hidden = true; askFn = null; },
  tplDel: d => { const t = tpls.find(x => x.id === d.id); if (!t) return; ask(`¿Borrar el entreno «${t.name}»? Las sesiones que ya tengas en el calendario no se borran.`, 'Borrar entreno', () => { undo = {kind: 'tpl', data: JSON.stringify(tpls)}; tpls = tpls.filter(x => x.id !== d.id); save(); render(); toast('Entreno borrado'); }); },
  genOpen: () => { const p = cfg.gen || {}, nm = (() => { const d = new Date(); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); return ymd(d); })(); st.gen = {step: 0, mq: p.mq || null, kind: p.kind || null, cw: p.cw || null, ca: p.ca || null, ctype: p.ctype || null, mode: p.mode || null, mats: p.mats || ['sin'], obj: p.obj || null, tipo: p.tipo || null, lvl: p.lvl || null, seq: p.seq || null, car: typeof p.car === 'boolean' ? p.car : null, min: p.min || null, wu: p.wu !== false, met: p.met || null, wd: p.wd || [1, 3, 5], weeks: p.weeks || 8, cm: p.cm || null, cwd: p.cwd || [], d0: nm, seed: Date.now() % 1e9}; const g = st.gen; if (g.kind === 'mus') { g.car = false; g.cm = 'no'; } else if (g.kind === 'mix') { g.car = true; if (g.cm === 'no') g.cm = null; } openSheet('gen'); },
  genMat: d => { const g = st.gen, i = g.mats.indexOf(d.n); if (i >= 0) g.mats.splice(i, 1); else g.mats.push(d.n); sheetGen(); },
  genSet: d => { const g = st.gen, [k, v] = d.n.split(':'); g[k] = ['lvl', 'min', 'weeks'].includes(k) ? +v : k === 'car' ? v === '1' : v;
    genFix(g);
    if (k === 'kind') { if (v === 'mus') { g.car = false; g.cm = 'no'; if (g.met === 'hyr') g.met = null; } else if (v === 'mix') { g.car = true; if (g.cm === 'no') g.cm = null; } }
    if (k === 'cw') { const L = v === 'gym' ? CMQ().map(e => e.name) : v === 'ext' ? GEN_CEXT : []; if (!L.includes(g.ca)) g.ca = v === 'gym' && g.mq && L.includes(g.mq) ? g.mq : null; if (g.ctype && !genCTs(g).concat('mix').includes(g.ctype)) g.ctype = null; }
    if (k === 'cm' && v === 'days' && !g.cwd.length) { const fr = [1, 2, 3, 4, 5, 6, 7].filter(x => !g.wd.includes(x)); g.cwd = [...fr.filter(x => g.wd.includes(x - 1 || 7)), ...fr].filter((x, i, a) => a.indexOf(x) === i).slice(0, 2).sort(); }
    sheetGen(); },
  genWd: d => { const a = st.gen.wd, n = +d.n, i = a.indexOf(n); if (i >= 0) a.splice(i, 1); else a.push(n); a.sort(); sheetGen(); },
  genCwd: d => { const a = st.gen.cwd, n = +d.n, i = a.indexOf(n); if (i >= 0) a.splice(i, 1); else a.push(n); a.sort(); sheetGen(); },
  genProgGo: () => { const g = st.gen, P = g.prog, id = 'g' + uid(); undo = {kind: 'ses', data: JSON.stringify(ses), open: null}; let n = 0;
    P.ses.forEach(x => { if (!x.items.length) return; const wu = !!g.wu && x.t !== 'car', s = makeSes(x.date, `${x.name} · sem. ${x.w}`, x.items, {...(x.circ ? {type: 'circ', ...x.conf} : {type: 'norm'}), wu, kind: x.t === 'car' || g.kind === 'car' ? 'car' : g.kind === 'mus' && !x.items.some(isC) ? 'mus' : null}); s.planRun = id; ses.push(s); n++; });
    save(); closeSheet(); toast(`${n} sesiones programadas`); const d0 = P.ses[0].date; go({tab: 'cal', month: d0.slice(0, 7), day: d0, open: null}); },
  genNext: () => { const g = st.gen; genFix(g); const S = genSteps(g); if (S[g.step] === 'days') g.d0 = $('gen-d0')?.value || g.d0; if (g.d0 < today()) g.d0 = today(); g.step++; if (g.step === S.length) { cfg.gen = {mode: g.mode, mats: g.mats, obj: g.obj, tipo: g.tipo, lvl: g.lvl, seq: g.seq, car: g.car, min: g.min, wu: g.wu, met: g.met, wd: g.wd, weeks: g.weeks, cm: g.cm, cwd: g.cwd, mq: g.mq, kind: g.kind, cw: g.cw, ca: g.ca, ctype: g.ctype}; saveT(); genRun(); } sheetGen(); $('sh-b').scrollTop = 0; },
  genBack: () => { const g = st.gen; if (genSteps(g)[g.step] === 'days') g.d0 = $('gen-d0')?.value || g.d0; g.step = Math.min(g.step, genSteps(g).length) - 1; sheetGen(); },
  genAgain: () => { st.gen.seed = (st.gen.seed * 7 + 13) % 1e9; genRun(); sheetGen(); $('sh-b').scrollTop = 0; },
  genSave: d => { const t = genTpl(); tpls.push(t); save(); closeSheet(); if (d.n === 'go') A.tplStart({id: t.id}); else { toast('Entreno guardado'); go({tab: 'tpl', tplView: 'mine'}); } },
  genEdit: () => { const t = genTpl(); if (plan.length) undo = {kind: 'plan', data: JSON.stringify(plan)}; plan = t.items.map(p => ({...p})); st.editTpl = null; st.planName = t.name; cfg.pm = t.type === 'circ' ? {type: 'circ', rounds: t.rounds, restEx: t.restEx, restRound: t.restRound, wu: t.wu} : {...cfg.pm, type: 'norm', wu: t.wu}; cfg.pm.kind = t.kind || null; saveT(); save(); closeSheet(); go({tab: 'ej', step: 0, target: null}); openSheet('plan'); },
  ownNew: d => { st.exf = {id: null, name: '', m: d.om || (st.tab === 'ej' && st.m) || MUSCULOS[0][0], mat: d.omat || (st.tab === 'ej' && st.mat && st.mat !== '*' ? st.mat : 'sin'), vars: [{n: '', d: 0, l: 'b'}], desc: '', pini: '', pfin: '', vid: ''}; openSheet('own'); },
  ownList: () => openSheet('ownl'),
  ownOpen: d => { const e = exById(d.id); closeSheet(); go({tab: 'ej', q: '', step: 3, m: e.m, mat: e.mat, ex: e.id}); },
  ownEdit: d => { const o = own.find(x => x.id === d.id); if (!o) return; st.exf = {id: o.id, name: o.name, m: o.m, mat: o.mat, vars: o.vars.map(v => ({...v})), desc: o.desc || '', pini: o.pini || '', pfin: o.pfin || '', vid: vids[o.id] || ''}; openSheet('own'); },
  ofAdd: () => { ofRead().vars.push({n: '', d: 0, l: 'b'}); sheetOwn(); setTimeout(() => document.querySelector(`[data-ofv="${st.exf.vars.length - 1}"]`)?.focus(), 50); },
  ofDel: d => { const f = ofRead(); if (f.vars.length > 1) f.vars.splice(+d.i, 1); sheetOwn(); },
  ownSave: async () => { const f = ofRead(); f.name = f.name.trim();
    if (!f.name) { $('of-name').focus(); return toast('Ponle un nombre al ejercicio'); }
    if (EX.some(e => !e.hide && e.id !== f.id && e.m === f.m && e.mat === f.mat && norm(e.name) === norm(f.name))) return toast('Ya existe un ejercicio con ese nombre, músculo y material');
    let vars = f.vars.map(v => ({n: v.n.trim(), d: +v.d || 0, l: f.m === 'Cardio' ? '' : v.l || 'b'})).filter(v => v.n);
    if (!vars.length) vars = [{n: 'Normal', d: 0, l: f.m === 'Cardio' ? '' : (f.vars[0].l || 'b')}];
    if (new Set(vars.map(v => norm(v.n))).size < vars.length) return toast('Hay dos variantes con el mismo nombre');
    const foto = f.pini || f.pfin ? await ofSprite(f.pini, f.pfin) : '';
    const o = {id: f.id || 'c' + uid(), m: f.m, mat: f.mat, name: f.name, vars, desc: f.desc.trim(), foto, pini: f.pini, pfin: f.pfin};
    const i = own.findIndex(x => x.id === o.id), prev = i >= 0 ? own[i] : null; if (i >= 0) own[i] = o; else own.push(o);
    if (!saveOwn()) { if (prev) own[i] = prev; else own.pop(); return; }
    const k = EX.findIndex(e => e.id === o.id); if (k >= 0) EX[k] = ownEx(o); else EX.push(ownEx(o));
    if (f.vid && ytId(f.vid)) vids[o.id] = f.vid.trim(); else if (!f.vid) delete vids[o.id]; save();
    closeSheet(); toast(prev ? 'Ejercicio actualizado' : 'Ejercicio creado'); go({tab: 'ej', q: '', step: 3, m: o.m, mat: o.mat, ex: o.id}); },
  ownDel: () => { const f = st.exf, o = own.find(x => x.id === f.id); if (!o || !confirm('¿Borrar este ejercicio? Desaparece de la lista, pero tus sesiones y entrenos que ya lo usan lo conservan.')) return;
    o.hide = true; saveOwn(); const e = exById(o.id); if (e) e.hide = true; closeSheet(); toast('Ejercicio borrado'); go({tab: 'ej', q: '', step: 0}); },
  goBack: () => { if (navDepth > 0) history.back(); else backAction(); },
  tplStart: d => { const t = tpls.find(x => x.id === d.id); const s = makeSes(today(), t.name, t.items, t); ses.push(s); save(); go({tab: 'cal', day: today(), month: today().slice(0, 7), open: s.id}); toast('Sesión de hoy creada'); },
  tplSched: d => { st.src = d.id; openSheet('sched'); },
  sesToTpl: () => { const s = cur(); tpls.push({id: uid(), name: s.name, kind: kindOf(s), wu: !!(s.wu && s.wu.length), ...(s.circ ? {type: 'circ', ...s.circ, dv: s.items.some(it => it.sets.some(x => x.v || x.ex))} : {type: 'norm'}), items: s.items.map(it => { const rv = {}; if (s.circ) it.sets.forEach((x, j) => { if (j && (x.v || x.ex || x.r !== it.sets[0].r || x.k !== it.sets[0].k)) rv[j] = {ex: x.ex || '', v: x.v || '', r: x.r || '', k: x.k || ''}; }); return {ex: it.ex, name: it.name, v: it.v, m: it.m, mat: it.mat, s: String(it.sets.length), r: it.sets[0]?.r || '', k: it.sets[0]?.k || '', ...(Object.keys(rv).length ? {rv} : {})}; })}); save(); toast('Guardado en Entrenos'); },
  vidSave: () => { const u = $('vid-url').value.trim(); if (!/^https?:\/\//.test(u)) return toast('Pega un enlace que empiece por https://'); vids[st.ex] = u; save(); render(); toast(ytId(u) ? 'Vídeo integrado' : 'Enlace guardado'); },
  vidDel: () => { delete vids[st.ex]; save(); render(); },
  planDown: d => { const i = +d.i; [plan[i + 1], plan[i]] = [plan[i], plan[i + 1]]; save(); sheetPlan(); },
  pType: d => { cfg.pm.type = d.n; saveT(); sheetPlan(); if (d.n === 'circ') setTimeout(() => $('pl-rounds')?.focus(), 50); },
  roundAdd: () => { cur().items.forEach(it => { const p = it.sets[it.sets.length - 1] || {r: '', k: ''}; it.sets.push({r: p.r, k: p.k, d: false}); }); cur().circ.rounds++; save(); render(); },
  roundDel: () => { const s = cur(); if (Math.max(...s.items.map(it => it.sets.length)) < 2) return; s.items.forEach(it => { if (it.sets.length > 1) it.sets.pop(); }); s.circ.rounds = Math.max(1, s.circ.rounds - 1); save(); render(); },
  tplNewC: () => { crStart(st.cc?.kind || 'mus', 'circ'); go({tab: 'ej', step: 0, target: null}); toast('Elige los ejercicios del circuito y luego pulsa “Ver rutina”'); },
  planUp: d => { const i = +d.i; [plan[i - 1], plan[i]] = [plan[i], plan[i - 1]]; save(); sheetPlan(); },
  planDel: d => { undo = {kind: 'plan', data: JSON.stringify(plan)}; plan.splice(+d.i, 1); save(); sheetPlan(); render(); },
  planStart: () => { const n = ($('pl-name') && $('pl-name').value.trim()) || st.planName || 'Entrenamiento'; const s = makeSes(today(), n, plan, cfg.pm); ses.push(s); save(); closeSheet(); A.hoyGo({id: s.id}); },
  pullNext: d => { const s = ses.find(x => x.id === d.id); if (!s) return; undo = {kind: 'ses', data: JSON.stringify(ses), open: null}; s.date = today(); save(); A.hoyGo({id: s.id}); toast('Adelantado a hoy'); },
  pDv: d => { cfg.pm.dv = d.n === '1'; st.pr = cfg.pm.dv ? 1 : 0; saveT(); sheetPlan(); },
  pRound: d => { st.pr = +d.n; sheetPlan(); },
  pRvClear: () => { plan.forEach(p => { if (p.rv) delete p.rv[st.pr]; }); save(); sheetPlan(); toast('Vuelta ' + (st.pr + 1) + ' igual que la 1'); },
  planMore: () => { closeSheet(); go({tab: 'ej', step: 0, m: null, mat: null, ex: null}); toast(kindOf() === 'car' ? 'Elige otra máquina o actividad de cardio y vuelve con “Ver rutina”' : 'Elige más ejercicios y vuelve con “Ver rutina”'); },
  planClear: () => ask('¿Vaciar la rutina? Se quitan todos los ejercicios que llevas elegidos.', 'Vaciar', () => A.planClearGo()),
  planClearGo: () => { undo = {kind: 'plan', data: JSON.stringify(plan)}; plan = []; save(); sheetPlan(); render(); },
  undo: () => { $('toast').classList.remove('on', 'con'); if (!undo) return; const u = undo; undo = null;
    if (u.kind === 'plan') { plan = JSON.parse(u.data); save(); sheetPlan(); }
    else if (u.kind === 'ses') { ses = JSON.parse(u.data); st.open = u.open; save(); }
    else if (u.kind === 'body') { body = JSON.parse(u.data); save(); }
    else if (u.kind === 'tpl') { tpls = JSON.parse(u.data); save(); }
    else if (u.kind === 'bk') { ({plan, ses, body, tpls, vids, cfg, own} = JSON.parse(u.data)); for (let i = EX.length; i--;) if (EX[i].own) EX.splice(i, 1); own.forEach(o => EX.push(ownEx(o))); saveOwn(); saveT(); save(); }
    render(); toast('Deshecho'); },
  exConfirm: () => { go({step: 0, m: null, mat: null, ex: null}); window.scrollTo(0, 0); toast(kindOf() === 'car' ? 'Elige otra actividad o termina la selección' : 'Elige otro músculo o termina la selección'); },
  exFinish: () => { if (targetSes()) return A.endTarget(); A.openPlan(); },
  endTarget: () => { const id = st.target; $('q').value = ''; $('qx').hidden = true; go({target: null, tab: 'cal', open: id, q: ''}); },
  mPrev: () => { const [y, m] = st.month.split('-').map(Number); go({month: ymd(new Date(y, m - 2, 1)).slice(0, 7)}); },
  mNext: () => { const [y, m] = st.month.split('-').map(Number); go({month: ymd(new Date(y, m, 1)).slice(0, 7)}); },
  mToday: () => go({month: today().slice(0, 7), day: today()}),
  newSes: () => { const s = {id: uid(), date: st.day, name: 'Entrenamiento', items: []}; ses.push(s); save(); go({open: s.id}); },
  setDone: d => {
    const s = cur(), it = s.items[+d.i], x = it.sets[+d.j]; x.d = !x.d; undoFin();
    // actividad deportiva: al marcarla cuenta su duración, sin cronómetro
    if (s.sport) { if (x.d) { s.acc = Math.round((num(x.r) || 0) * 60); s.fin = Date.now(); s.t0 = null; toast('Actividad hecha'); } else { s.fin = null; s.acc = 0; } rest = null; save(); saveT(); render(); return; }
    if (x.d) {
      if (!s.t0 && !s.fin) { ses.forEach(o => { if (o.t0) { o.acc = elapsed(o); o.t0 = null; } }); s.t0 = Date.now(); }
      const lastSet = +d.j === it.sets.length - 1, lastEx = +d.i === s.items.length - 1;
      if (s.circ) {
        if (lastSet && lastEx) { rest = null; toast('¡Circuito completado! Pulsa Terminar'); }
        else { const sec = lastEx ? s.circ.restRound : s.circ.restEx; if (lastEx) toast(`Vuelta ${+d.j + 1} completada`); if (sec) startRest(sec); else rest = null; }
      }
      else if (lastSet && lastEx) { rest = null; toast('Último ejercicio hecho. Pulsa Terminar cuando acabes'); }
      else if (lastSet && isC(it) && isC(s.items[+d.i + 1])) rest = null;
      else startRest(lastSet ? cfg.restEx : cfg.restSet);
    }
    save(); saveT(); render(); },
  sesStart: () => { const s = cur(); fillLast(s); ses.forEach(o => { if (o.t0 && o !== s) { o.acc = elapsed(o); o.t0 = null; } }); s.t0 = Date.now(); s.fin = false; save(); render(); },
  sesReset: () => ask('¿Reiniciar el entreno? Se pone el crono a 0 y se desmarcan todas las series. Los pesos y repeticiones apuntados se mantienen.', 'Reiniciar', () => A.sesResetGo()),
  sesResetGo: () => { const s = cur(); undo = {kind: 'ses', data: JSON.stringify(ses), open: st.open, reset: true}; s.t0 = null; s.acc = 0; s.fin = false; s.items.forEach(it => it.sets.forEach(x => { x.d = false; })); (s.wu || []).forEach(w => { w.d = false; }); rest = null; save(); saveT(); render(); toast('Entreno reiniciado'); },
  wuGen: d => { const s = cur(); if (!s.items.length) return; s.wu = genWU(s.items, d.n === '1' && !(s.wuAlt)); s.wuAlt = d.n === '1' ? !s.wuAlt : false; save(); render(); toast('Calentamiento listo'); },
  wuDel: () => { const s = cur(); undo = {kind: 'ses', data: JSON.stringify(ses), open: st.open}; delete s.wu; save(); render(); toast('Calentamiento quitado'); },
  wuDone: d => { const s = cur(); const w = s.wu[+d.i]; w.d = !w.d; if (w.d && !s.t0 && !s.fin) { ses.forEach(o => { if (o.t0) { o.acc = elapsed(o); o.t0 = null; } }); s.t0 = Date.now(); toast('¡Entreno en marcha!'); } save(); render(); },
  sesPause: () => { const s = cur(); s.acc = elapsed(s); s.t0 = null; save(); render(); },
  vozTest: async () => { $('voz-out').textContent = 'Probando…'; vozInfo = ''; say(pick(V_GO)); for (let i = 0; i < 60 && !vozInfo; i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 900)); if ($('voz-out')) $('voz-out').textContent = (vozInfo || 'Sin respuesta') + '.'; },
  voiceTog: () => { cfg.voice = !cfg.voice; saveT(); if (cfg.voice) { sayOk = true; say('Voz activada'); } render(); },
  swapOpen: d => { st.swap = +d.i; st.swapP = null; st.swapM = null; openSheet('swap'); },
  planSwap: d => { st.swapP = +d.i; st.swapM = null; openSheet('swap'); },
  swapBack: () => { st.swapP = null; openSheet('plan'); },
  swapTo: d => { if (st.swapP != null) { const p = plan[st.swapP], e = exById(d.ex); if (!p || !e) return; undo = {kind: 'plan', data: JSON.stringify(plan)}; const sameMat = p.mat === e.mat; Object.assign(p, {ex: e.id, name: e.name, v: e.vars[+d.n], m: e.m, mat: e.mat}); if (!sameMat) p.k = ''; st.swapP = null; save(); openSheet('plan'); render(); toast('Ejercicio reemplazado'); return; }
    const s = cur(), e = exById(d.ex); if (!s || !e) return; swapItem(s, st.swap, e, e.vars[+d.n]); save(); closeSheet(); render(); toast('Ejercicio cambiado'); },
  sugApply: d => { const s = cur(), it = s.items[+d.i]; if (d.k === 'v') { const e = exById(it.ex); swapItem(s, +d.i, e, e.vars[+d.n]); toast('Progresión aplicada'); } else { it.sets.forEach(x => { if (!x.d) { x[d.k] = d.n; if ('r2' in x) x[d.k + '2'] = d.n; } }); toast('Aplicado a las series que faltan'); } save(); render(); },
  sesFinish: () => { const s = cur(), q = setsAll(s) - setsDone(s);
    if (q) ask(q === 1 ? 'Te queda 1 serie sin marcar. ¿Terminar el entreno?' : `Te quedan ${q} series sin marcar. ¿Terminar el entreno?`, 'Terminar', () => A.sesEnd()); else A.sesEnd(); },
  sesEnd: () => { const s = cur(); s.acc = elapsed(s); s.t0 = null; s.fin = true; rest = null; save(); saveT(); render(); scrollTo(0, 0); toast((setsAll(s) && setsDone(s) === setsAll(s) ? '¡Buen trabajo! ' : '') + 'Entreno terminado: ' + fmtT(s.acc)); },
  sesReopen: () => { cur().fin = false; save(); render(); },
  restGo: d => { startRest(+d.n); render(); },
  restAdd: d => { if (rest) { rest.end += +d.n * 1000; rest.total += +d.n; saveT(); tick(); } },
  restSkip: () => { rest = null; saveT(); render(); },
  goLive: () => { const r = ses.find(o => o.t0) || cur(); if (r) go({tab: 'cal', open: r.id, day: r.date, month: r.date.slice(0, 7)}); },
  assignTpl: () => openSheet('pick'),
  tplTab: d => go({tplView: d.n}),
  mkGo: () => $('crear').scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}),
  pFmt: d => go({pt: d.n, pN: 0}),
  pMore: () => { const y = scrollY; st.pN = (st.pN || PAGE) + PAGE; render(); scrollTo(0, y); },
  tplShare: d => { st.shareId = d.id; openSheet('share'); },
  shNative: async () => { const t = tpls.find(x => x.id === st.shareId); if (!t) return; try { await navigator.share({title: 'Entreno de Valhalla: ' + t.name, text: shareMsg(t)}); } catch (e) {} },
  shCopy: async () => { const t = tpls.find(x => x.id === st.shareId); if (!t) return; try { await navigator.clipboard.writeText(tplLink(t)); toast('Enlace copiado'); } catch (e) { toast('No se pudo copiar'); } },
  impOpen: () => openSheet('impText'),
  impPaste: async () => { try { $('imp-txt').value = await navigator.clipboard.readText(); A.impGo(); } catch (e) { toast('Mantén pulsado el recuadro y elige Pegar'); } },
  impGo: () => { const o = decodeTpl($('imp-txt').value); if (!o) return toast('Ese texto no contiene un entreno de Valhalla'); st.imp = o; openSheet('imp'); },
  impCopy: async () => { try { await navigator.clipboard.writeText(tplLink(st.imp)); toast('Copiado. Ahora abre Valhalla'); } catch (e) { toast('No se pudo copiar'); } },
  impSave: () => { if (!st.imp) return; const {pend = [], ...ti} = st.imp;
    pend.forEach(d => { const o = {id: 'c' + uid(), ...d, foto: ''}; own.push(o); EX.push(ownEx(o)); ti.items.forEach(it => { if (it.pend === d.name && it.mat === d.mat) { it.ex = o.id; delete it.pend; } }); });
    if (pend.length) { saveOwn(); toast(pend.length === 1 ? 'Se ha creado 1 ejercicio nuevo' : `Se han creado ${pend.length} ejercicios nuevos`); }
    tpls.push({id: uid(), ...ti}); st.imp = null; save(); closeSheet(); toast('Entreno importado'); go({tab: 'tpl', tplView: 'mine'}); },
  goTab: d => go({tab: d.n}), goPlans: () => go({tab: 'tpl', tplView: 'plans'}), goBody: () => go({tab: 'prog', pv: 'body'}), pv: d => go({pv: d.n}),
  hoyDay: d => go({tab: 'cal', open: null, day: d.d, month: d.d.slice(0, 7)}),
  pickToday: () => { st.day = today(); st.month = today().slice(0, 7); openSheet('pick'); },
  freeSes: () => { const s = {id: uid(), date: today(), name: 'Entreno libre', items: []}; ses.push(s); save(); go({tab: 'cal', day: s.date, month: s.date.slice(0, 7), open: s.id}); },
  hoyGo: d => { const s = ses.find(x => x.id === d.id); if (!s) return; if (s.date === today() && !s.t0 && !s.fin && !s.acc && !setsDone(s) && s.items.length) { fillLast(s); ses.forEach(o => { if (o.t0) { o.acc = elapsed(o); o.t0 = null; } }); s.t0 = Date.now(); save(); toast('¡Entreno en marcha!'); } go({tab: 'cal', open: s.id, day: s.date, month: s.date.slice(0, 7)}); },
  pFilt: d => go({pm: d.n || null, pl: 0, pt: '', pN: 0}),
  vlat: d => { st.vlat = d.n || null; render(); },
  pDisc: d => go({pd: d.n || null, pm: null, pl: 0, pt: '', pN: 0}),
  pLvl: d => go({pl: +d.n || 0, pN: 0}),
  planSched: d => { st.planId = d.id; openSheet('pplan'); },
  planSave: d => { const p = PLANES.find(x => x.id === d.id);
    p.ses.forEach(x => tpls.push({id: uid(), name: `${p.name} · ${x.name}`, items: x.items.map(planItem), ...(x.type === 'circ' ? {type: 'circ', rounds: x.rounds, restEx: x.restEx, restRound: x.restRound} : {type: 'norm'})}));
    save(); toast(`${p.ses.length} entrenos guardados`); },
  bulkOpen: () => openSheet('bulk'),
  bulkGo: () => { const n = bulkList().length; if (!n) return; ask(`¿Borrar ${n} ${n === 1 ? 'sesión' : 'sesiones'}? Podrás deshacerlo justo después.`, 'Borrar', () => A.bulkGoNow()); },
  bulkGoNow: () => { const del = new Set(bulkList().map(s => s.id)); if (!del.size) return; const data = JSON.stringify(ses); ses = ses.filter(s => !del.has(s.id)); save(); closeSheet(); undo = {kind: 'ses', data, open: null}; st.open = null; render(); toast(del.size + (del.size === 1 ? ' sesión borrada' : ' sesiones borradas')); },
  planUnsched: d => ask('¿Quitar las sesiones pendientes de este plan? Las ya hechas se quedan.', 'Quitar', () => A.planUnschedGo(d)),
  planUnschedGo: d => { undo = {kind: 'ses', data: JSON.stringify(ses), open: null}; const t = today(); ses = ses.filter(s => !(s.planRun === d.id && s.date >= t && !s.fin)); save(); render(); toast('Sesiones pendientes quitadas'); },
  planGo: () => {
    const p = PLANES.find(x => x.id === st.planId), d0 = $('pp-date').value < today() ? today() : $('pp-date').value;
    const weeks = Math.max(1, Math.min(52, parseInt($('pp-weeks').value) || p.semanas));
    const wd = [1, 2, 3, 4, 5, 6, 7].filter(i => $('pp-d' + i).checked), mq = $('pp-mq') ? $('pp-mq').value : '';
    if (!wd.length) return toast('Elige al menos un día');
    let k = 0, n = 0;
    for (let off = 0; off < weeks * 7; off++) {
      const date = addDays(d0, off), dow = parse(date).getDay() || 7; if (!wd.includes(dow)) continue;
      const w = Math.floor(off / 7) + 1, f = p.fases.find(([a, b]) => w >= a && w <= b), add = f ? f[2] : 0;
      const x = p.ses[k++ % p.ses.length];
      const items = x.items.map(planItem).map(it => swapMq(it, mq)).map(it => ({...it, s: String(Math.max(1, (parseInt(it.s) || 1) + (x.type === 'circ' || isC(it) ? 0 : add)))}));
      const conf = x.type === 'circ' ? {type: 'circ', rounds: Math.max(1, x.rounds + add), restEx: x.restEx, restRound: x.restRound} : null;
      const s = makeSes(date, `${x.name} · sem. ${w}`, items, conf); s.planRun = p.id; ses.push(s); n++;
    }
    save(); closeSheet(); toast(`${n} sesiones programadas`); go({tab: 'cal', month: d0.slice(0, 7), day: d0, open: null});
  },
  icsAll: () => offerIcs(ses.filter(s => s.date >= today() && !s.fin).sort((a, b) => a.date.localeCompare(b.date))),
  icsDay: () => { $('ics-out').innerHTML = ''; offerIcs(ses.filter(s => s.date === st.day)); $('ics-out').scrollIntoView({block: 'center'}); },
  icsShare: async () => { try { const f = new File([offerIcs.txt], 'entrenos.ics', {type: 'text/calendar'}); if (navigator.canShare && navigator.canShare({files: [f]})) await navigator.share({files: [f]}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = 'entrenos.ics'; a.click(); } } catch (e) {} },
  eqTog: d => { const e = EX.find(x => x.name === d.n && isEq(x)); cfg.eq = {...(cfg.eq || {}), [d.n]: !eqOn(e)}; cfg.eqSeen = true; saveT(); if (st.sheet === 'gen') sheetGen(); else { const op = document.querySelector('.eqcard')?.open; render(); if (op) document.querySelector('.eqcard')?.setAttribute('open', ''); } },
  pfSet: d => { const [k, v] = d.n.split(':'); cfg.pf = {...(cfg.pf || {}), [k]: v}; saveT(); render(); },
  hkSkip: () => { cfg.hkSkip = today(); saveT(); render(); },
  hkPaste: async () => { try { const t = await navigator.clipboard.readText(); if (t && t.trim()) return importHealth(t); toast('El portapapeles está vacío. Ejecuta antes el Atajo'); } catch (e) { $('hk-box').hidden = false; $('hk-txt').focus(); toast('Pega el texto aquí y pulsa Importar'); } },
  hkManual: () => { $('hk-box').hidden = false; $('hk-txt').focus(); },
  hkImport: () => importHealth($('hk-txt').value),
  pickTpl: d => { st.src = d.id; openSheet('sched'); },
  setAdd: d => { const it = cur().items[+d.i]; const p = it.sets[it.sets.length - 1] || {r: '', k: ''}; it.sets.push(sideOf(it) ? {r: p.r, k: p.k, r2: p.r2 ?? p.r, k2: p.k2 ?? p.k, d: false} : {r: p.r, k: p.k, d: false}); save(); render(); },
  setDel: d => { const it = cur().items[+d.i]; if (it.sets.length > 1) { undo = {kind: 'ses', data: JSON.stringify(ses), open: st.open}; it.sets.splice(+d.j, 1); save(); render(); toast('Serie quitada'); } },
  itUp: d => { const s = cur(), i = +d.i; [s.items[i - 1], s.items[i]] = [s.items[i], s.items[i - 1]]; save(); render(); },
  itDel: d => { undo = {kind: 'ses', data: JSON.stringify(ses), open: st.open}; cur().items.splice(+d.i, 1); save(); render(); toast('Ejercicio quitado'); },
  addToSes: () => go({target: st.open, tab: 'ej', step: 0, q: ''}),
  allDone: () => { undo = {kind: 'ses', data: JSON.stringify(ses), open: st.open}; cur().items.forEach(it => it.sets.forEach(x => x.d = true)); save(); render(); toast('¡Sesión completada!'); },
  dupSes: () => { const s = cur(); const n = JSON.parse(JSON.stringify(s)); n.id = uid(); n.date = addDays(s.date, 7); n.items.forEach(it => it.sets.forEach(x => x.d = false)); (n.wu || []).forEach(w => w.d = false); n.t0 = null; n.acc = 0; n.fin = false; ses.push(n); save(); toast('Copiada al ' + nice(n.date)); },
  delSes: () => { const s0 = cur(); ask(`¿Borrar la sesión «${s0.name}» del ${nice(s0.date, {weekday: 'long', day: 'numeric', month: 'long'})}?${s0.items.some(it => it.sets.some(x => x.d)) ? ' Tiene series hechas: también se borran de tu progreso.' : ''}`, 'Borrar sesión', () => A.delSesGo()); },
  delSesGo: () => { const s = cur(); undo = {kind: 'ses', data: JSON.stringify(ses), open: st.open}; ses = ses.filter(x => x.id !== s.id); st.day = s.date; st.month = s.date.slice(0, 7); st.open = null; save(); render(); toast('Sesión borrada'); },
  bodySave: () => {
    const g = id => $(id).value.trim().replace(',', '.');
    const e = {id: uid(), date: $('b-date').value || today(), peso: g('b-peso'), grasa: g('b-grasa'), musc: g('b-musc'), cint: g('b-cint'), pasos: g('b-pasos'), kcal: g('b-kcal'), nota: $('b-nota').value.trim()};
    if (!BKEYS.some(k => e[k])) return toast('Escribe al menos un dato');
    const old = body.find(x => x.date === e.date);
    if (old) { for (const k of [...BKEYS, 'nota']) if (e[k]) old[k] = e[k]; } else body.push(e);
    save(); render(); toast(old ? 'Medición del día actualizada' : 'Medición guardada');
  },
  bodyDel: d => ask('¿Borrar esta medición?', 'Borrar', () => { undo = {kind: 'body', data: JSON.stringify(body)}; body = body.filter(x => x.id !== d.id); save(); render(); }),
  bkFile: async () => {
    const f = new File([bkText()], `valhalla-${today()}.json`, {type: 'application/json'});
    try { if (navigator.canShare && navigator.canShare({files: [f]})) await navigator.share({files: [f]}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } }
    catch (e) { if (e.name !== 'AbortError') toast('No se pudo guardar. Prueba con el texto'); return; }
    bkMark(); render(); toast('Copia guardada');
  },
  bkCopy: async () => { const t = bkText(); $('bk').value = t; try { await navigator.clipboard.writeText(t); bkMark(); toast('Copiado. Pégalo en Notas para guardarlo'); } catch (e) { $('bk').select(); toast('Selecciona el texto y cópialo'); } },
  bkLoad: () => bkRestore($('bk').value)
};

const SLOW = new Set(['pDisc', 'pFilt', 'pLvl', 'pFmt', 'tplTab']);
document.addEventListener('click', ev => {
  unlockAudio(); unlockVoice();
  const b = ev.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.a && A[d.a]) { if (SLOW.has(d.a) && !b.classList.contains('on')) { b.parentElement?.querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.add('on', 'busy'); document.body.classList.add('wait'); requestAnimationFrame(() => setTimeout(() => { document.body.classList.remove('wait'); A[d.a](d); }, 0)); return; } return A[d.a](d); }
  if (d.tab) { if (d.tab === st.tab && d.tab === 'cal') st.open = null; if (d.tab === 'ej' && st.tab === 'ej') st.step = 0; if (d.tab === 'ej' && !(st.tab === 'ej' && st.crFrom && kindOf())) { st.crFrom = null; if (!plan.length && cfg.pm.kind) { cfg.pm.kind = null; saveT(); } } undo = null; return go({tab: d.tab}); }
  if (d.m) return go({step: 1, m: d.m, mat: null, ex: null});
  if (d.mat) return go({step: 2, mat: d.mat, ex: null});
  if (d.ex) return go({step: 3, ex: d.ex, vlat: null});
  if (d.hit) { const e = exById(d.hit); const fq = st.q; $('q').value = ''; $('qx').hidden = true; return go({q: '', step: 3, m: e.m, mat: e.mat, ex: e.id, fromQ: fq, vlat: null}); }
  if (d.step) return go({step: +d.step, q: ''});
  if (d.add !== undefined) return toggleVariant(+d.add);
  if (d.qadd) { const [id, i] = d.qadd.split(':'); return toggleVariant(+i, id); }
  if (d.day) { st.day = d.day; if (d.day.slice(0, 7) !== st.month) st.month = d.day.slice(0, 7); return render(); }
  if (d.open) { undo = null; return go({open: d.open}); }
  if (d.range !== undefined) return go({range: +d.range});
  if (d.metric) { st.metric = d.metric; render(); }
});

document.addEventListener('input', ev => {
  const t = ev.target, d = t.dataset;
  if (t.id === 'pf-nac' || t.id === 'pf-alt') { cfg.pf = {...(cfg.pf || {}), [t.id === 'pf-nac' ? 'nac' : 'alt']: t.value}; saveT(); $('bmr-out').innerHTML = bmrHtml(); return; }
  if (d.pf) { plan[+d.i][d.pf] = t.value; save(); }
  else if (d.rv) { const [i, f] = d.rv.split('-'), p = plan[+i], j = st.pr || 0; if (!p || !j) return; p.rv = {...(p.rv || {})}; if (f === 'ex') p.rv[j] = {...(p.rv[j] || {}), ex: t.value === p.ex ? '' : t.value, v: ''}; else { const oe = p.rv[j] && p.rv[j].ex; p.rv[j] = {...(p.rv[j] || {}), [f]: f === 'v' && !oe && t.value === p.v ? '' : t.value}; } save(); if (f === 'v' || f === 'ex') sheetPlan(); }
  else if (t.id === 'pl-name') st.planName = t.value;
  else if (d.pm) { cfg.pm[d.pm] = +t.value; saveT(); if (d.pm === 'rounds' && st.sheet === 'plan') { const sb = $('sh-b'), y = sb.scrollTop; openSheet('plan'); $('sh-b').scrollTop = y; } }
  else if (d.set) { const [i, j, f] = d.set.split('-'); undoFin(); const L = cur().items[+i].sets, old = L[+j][f]; L[+j][f] = t.value;
    // el peso nuevo pasa a las series siguientes que aún no están hechas y tenían el mismo
    if (f === 'k') { L.forEach((x, n) => { if (n > +j && !x.d && x.k === old) { x.k = t.value; const c = $(`k-${i}-${n}`); if (c) c.value = t.value; } }); }
    save(); if ($('ss-sum')) $('ss-sum').innerHTML = sumHtml(cur()); }
  else if (t.id === 'ss-name') { cur().name = t.value; save(); }
  else if (t.id === 'q') { $('qx').hidden = !t.value; st.q = t.value; render(); }
});
document.addEventListener('change', ev => {
  if (ev.target.id === 'bk-file' && ev.target.files[0]) { ev.target.files[0].text().then(bkRestore, () => toast('No se pudo leer el archivo')); ev.target.value = ''; return; }
  if (st.sheet === 'bulk' && ev.target.closest('#sh-b')) { if (ev.target.id === 'bk-from') { const p = $('bk-pend').checked; sheetBulk(ev.target.value, $('bk-to').value); $('bk-pend').checked = p; } bulkCount(); return; }
  if (ev.target.dataset && ev.target.dataset.ofp && ev.target.files[0]) { const k = ev.target.dataset.ofp; ofRead(); ofSmall(ev.target.files[0]).then(u => { if (u) { st.exf['p' + k] = u; sheetOwn(); } else toast('No se pudo leer la foto'); }); return; }
  if (ev.target.id === 'gen-wu') { st.gen.wu = ev.target.checked; return; }
  if (ev.target.id === 'sw-m') { st.swapM = ev.target.value; sheetSwap(); $('sh-b').scrollTop = 0; return; }
  if (ev.target.id === 'gen-d0') { st.gen.d0 = ev.target.value || st.gen.d0; return; }
  if (ev.target.id === 'ss-voice') { if (cfg.voice !== ev.target.checked) { const op = ev.target.closest('details'); A.voiceTog(); if (op) document.querySelector('#ss-voice')?.closest('details').setAttribute('open', ''); } return; }
  if (ev.target.id === 'ss-loud') { cfg.loud = ev.target.checked; saveT(); unlockAudio(); if (cfg.loud) say('Voz activada'); return; }
  if (ev.target.id === 'ss-wake') { cfg.wake = ev.target.checked; saveT(); wakeSync(); return; }
  if (ev.target.id === 'pl-wu') { cfg.pm.wu = ev.target.checked; saveT(); return; }
  if (ev.target.id === 'al-time' && ev.target.value) { cfg.al.time = ev.target.value; saveT(); return; }
  if (ev.target.id === 'al-before') { cfg.al.before = +ev.target.value; saveT(); return; }
  if (ev.target.id === 'ss-time' && ev.target.value) { cur().time = ev.target.value; save(); return; }
  if (ev.target.id === 'sp-date' && st.sp) { st.sp.date = ev.target.value || today(); sheetSport(); return; }
  if (ev.target.id === 'sp-min' && st.sp) { const n = parseInt(ev.target.value); if (n > 0) { st.sp.min = Math.min(600, n); const sc = $('sh-b').scrollTop; sheetSport(); $('sh-b').scrollTop = sc; } return; }
  if (ev.target.id === 'cs-ex' || ev.target.id === 'cs-rr') { cur().circ[ev.target.id === 'cs-ex' ? 'restEx' : 'restRound'] = +ev.target.value; save(); render(); return; }
  if (ev.target.id === 'rs-set' || ev.target.id === 'rs-ex') { cfg[ev.target.id === 'rs-set' ? 'restSet' : 'restEx'] = +ev.target.value; saveT(); render(); return; }
  if (ev.target.id === 'ss-date' && ev.target.value) { const s = cur(); s.date = ev.target.value; st.day = s.date; st.month = s.date.slice(0, 7); save(); toast('Sesión movida al ' + nice(s.date)); }
});
// volver al paso anterior: botón ‹ Atrás, botones de cada pantalla y el gesto de deslizar desde el borde (historial)
// empieza una rutina a medida; si se vuelve atrás y se cambia de tipo, se queda solo lo que encaja
function crStart(kind, type) {
  closeSheet(); const old = JSON.stringify(plan);
  if (!st.crKeep) { plan = []; st.editTpl = null; st.planName = ''; } else plan = plan.filter(p => cabe(p, kind === 'mix' ? null : kind));
  if (JSON.stringify(plan) !== old) undo = {kind: 'plan', data: old};
  st.crKeep = false; st.crFrom = kind; cfg.pm.type = type; cfg.pm.kind = kind; saveT(); save();
}
function backAction() {
  if (!$('ask').hidden) return A.askNo();
  if (!$('sheet').hidden) { if (st.sheet === 'gen' && st.gen && st.gen.step > 0) return A.genBack(); if (st.sheet === 'cust' && st.cc?.kind) return A.custBack(); if (st.sheet === 'sched' && !st.src) return openSheet('plan'); if (st.sheet === 'swap' && st.swapP != null) return A.swapBack(); return closeSheet(); }
  if (st.tab === 'cal' && st.open) return go({open: null});
  if (st.tab === 'ej' && st.step === 3 && st.fromQ) { const q = st.fromQ; $('q').value = q; $('qx').hidden = false; return go({q, step: 0, fromQ: null}); }
  if (st.q) { $('q').value = ''; $('qx').hidden = true; return go({q: ''}); }
  if (st.tab === 'ej' && !st.target && st.crFrom && (st.step === 0 || (st.crFrom === 'car' && st.step === 1 && st.m === 'Cardio'))) { const k = st.crFrom; go({tab: 'tpl', tplView: 'mine', step: 0}); st.crKeep = true; st.cc = {kind: k === 'car' ? null : k}; return openSheet('cust'); }
  if (st.tab === 'ej' && st.step > 0) return go({step: st.step - 1, fromQ: null});
}
let navDepth = 0;
// el aviso (toast) se coloca encima de la barra de abajo, que crece con el crono en marcha
if ('ResizeObserver' in window) new ResizeObserver(() => document.documentElement.style.setProperty('--dockH', $('dock').offsetHeight + 'px')).observe($('dock'));
const navPush = () => { try { history.pushState({v: ++navDepth}, ''); } catch (e) {} };
addEventListener('popstate', () => { navDepth = Math.max(0, navDepth - 1); backAction(); });
$('back').onclick = () => { if (navDepth > 0) history.back(); else backAction(); };
$('qx').onclick = () => { $('q').value = ''; $('qx').hidden = true; go({q: ''}); $('q').focus(); };
$('sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });

addEventListener('claude:export', e => e.detail.setRows('#view', EX.flatMap(x => x.vars.map(v => ({'Músculo': x.m, 'Material': MAT[x.mat].n, 'Ejercicio': x.name, 'Variante': v})))));

const start = d => { if (d && d.st) { Object.assign(st, d.st, {sheet: null, lat: null}); $('q').value = st.q || ''; $('qx').hidden = !st.q; }
  const inc = /[#&]e=/.test(location.hash) && decodeTpl(location.hash);
  if (inc) { st.tab = 'tpl'; st.tplView = 'mine'; st.imp = inc; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  // datos de Salud que llegan en la dirección desde el Atajo (?salud=... o #salud=...)
  let hk = null; try { const hm = location.hash.match(/[#&]salud=([^&]+)/); hk = new URLSearchParams(location.search).get('salud') || (hm && decodeURIComponent(hm[1].replace(/\+/g, ' '))); } catch (e) {}
  if (hk) { st.tab = 'prog'; st.pv = 'body'; try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  render(); if (inc) openSheet('imp'); if (hk) importHealth(String(hk).replace(/[;|]/g, '\n')); };
// si la app ya estaba abierta, el Atajo solo cambia el #salud=... de la dirección
addEventListener('hashchange', () => { const hm = location.hash.match(/[#&]salud=([^&]+)/); if (!hm) return; let hk = ''; try { hk = decodeURIComponent(hm[1].replace(/\+/g, ' ')); } catch (e) { return; } try { history.replaceState(null, '', location.pathname); } catch (e) {} go({tab: 'prog', pv: 'body', open: null}); importHealth(hk.replace(/[;|]/g, '\n')); });
// Frase motivadora al abrir la app (3 segundos o toque para saltar)
{
  const sp = $('splash'), F = window.FRASES || [];
  let last = -1; try { last = +LS.getItem('entreno.frase'); } catch (e) {}
  let i = Math.floor(Math.random() * F.length); if (F.length > 1 && i === last) i = (i + 1) % F.length;
  try { LS.setItem('entreno.frase', i); } catch (e) {}
  $('sp-q').textContent = F[i] || '¡A entrenar!';
  const hide = () => { if (sp.classList.contains('out')) return; sp.classList.add('out'); setTimeout(() => sp.remove(), 500); };
  const tmr = setTimeout(hide, 3000);
  sp.addEventListener('click', () => { clearTimeout(tmr); hide(); });
}
const h = window.claude && window.claude.hot;
if (h) { h.snapshot(() => ({st})); h.ready ? h.ready(start) : start(h.data || {}); } else start({});

// pide al navegador que no borre los datos guardados cuando falte espacio
try { navigator.storage?.persist?.().catch(() => {}); } catch (e) {}

if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude\.ai$|claudeusercontent/.test(location.hostname)) {
  navigator.serviceWorker.register('sw.js').then(r => { document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); }); }).catch(() => {});
  // Cuando hay una versión nueva, recarga una vez para mostrarla
  let reloaded = false; const hadCtrl = !!navigator.serviceWorker.controller;
  // El código se pide primero a internet, así que casi siempre la página ya es la versión nueva: solo se recarga si
  // la que se ve es más vieja que la del service worker nuevo (por ejemplo, si se abrió sin conexión).
  const myVer = 'entreno-v' + (document.querySelector('meta[name=app-version]')?.content || '');
  navigator.serviceWorker.addEventListener('controllerchange', () => { const c = navigator.serviceWorker.controller; if (!hadCtrl || reloaded || !c || ses.some(o => o.t0)) return;
    const ch = new MessageChannel(); ch.port1.onmessage = e => { if (e.data && e.data !== myVer && !reloaded) { reloaded = true; location.reload(); } }; c.postMessage('ver', [ch.port2]); });
}
