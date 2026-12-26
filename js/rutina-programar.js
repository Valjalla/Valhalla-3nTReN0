/* ---------- Rutina (borrador) y programación ---------- */
function sheetPlan() {
  const ed = st.editTpl && tpls.find(t => t.id === st.editTpl);
  $('sh-t').textContent = ed ? 'Editando entreno' : 'Mi rutina';
  const pm = cfg.pm, circ = pm.type === 'circ', nR = Math.max(1, Math.min(30, parseInt(pm.rounds) || 3)), pr = circ && pm.dv && (st.pr || 0) < nR ? (st.pr || 0) : 0;
  const rvRow = (p, i) => { const o = (p.rv || {})[pr] || {}, ox = o.ex && o.ex !== p.ex ? exById(o.ex) : null, e = ox || exById(p.ex), ov = !!ox || (o.v && o.v !== p.v);
    const exOpts = MUSCULOS.filter(([m]) => cabe({m}, kindOf(null))).map(([mm]) => { const L = EX.filter(x => x.m === mm && (exHas(x) || x.id === p.ex || (ox && x.id === ox.id))); return L.length ? `<optgroup label="${esc(mm)}">${L.map(x => `<option value="${x.id}" ${x.id === (ox ? ox.id : p.ex) ? 'selected' : ''}>${esc(x.name)}${x.id === p.ex ? ' (vuelta 1)' : ' · ' + esc(MAT[x.mat]?.n || '')}</option>`).join('')}</optgroup>` : ''; }).join('');
    return `<div class="it rv" data-idx="${i}"><span class="n">${i + 1}</span><span style="display:flex;gap:10px;align-items:center">${thumb(e ? e.id : p.ex, o.v || (ox ? e.vars[0] : p.v))}<span><b>${esc(e ? e.name : p.name)}</b><small>Vuelta ${pr + 1} · ${ox ? 'ejercicio cambiado' : ov ? 'variante cambiada' : o.r || o.k ? 'reps o kilos cambiados' : 'como en la vuelta 1'}</small></span></span><span></span>
    <div class="ctl"><label style="flex:1 1 100%">Ejercicio <select class="f" data-rv="${i}-ex">${exOpts}</select></label>
      <label style="flex:1 1 100%">Variante <select class="f" data-rv="${i}-v">${(e ? e.vars : [p.v]).map(v => `<option ${v === (o.v || (ox ? e.vars[0] : p.v)) ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>
      <label>${isC(e || p) ? 'Min' : 'Reps'} <input inputmode="numeric" data-rv="${i}-r" value="${esc(o.r || '')}" placeholder="${esc(isC(e || p) === isC(p) && p.r || (isC(e || p) ? 30 : 10))}"></label>
      <label>${isC(e || p) ? 'Km' : 'Kg'} <input inputmode="decimal" data-rv="${i}-k" value="${esc(o.k || '')}" placeholder="${esc(p.k || '–')}"></label></div></div>`; };
  $('sh-b').innerHTML = (plan.length ? `<label class="l" style="margin-bottom:8px">Nombre del entreno<input class="f" id="pl-name" value="${esc(st.planName || (ed ? ed.name : ''))}" placeholder="Pierna A, Torso, Full body…"></label>
    <div class="seg main" style="margin:12px 0 8px"><button data-a="pType" data-n="norm" aria-pressed="${!circ}" class="${circ ? '' : 'on'}">Por series</button><button data-a="pType" data-n="circ" aria-pressed="${!!circ}" class="${circ ? 'on' : ''}">En circuito</button></div>
    ${!circ ? '<p class="sub" style="margin:0 0 8px">Todas las series de un ejercicio, con su descanso, y luego el siguiente.</p>' : ''}${circ ? `<p class="sub" style="margin:0 0 8px">Todos los ejercicios seguidos, y se repite por vueltas.</p>
    <div class="form rcfg"><label class="l">Vueltas<select class="f" id="pl-rounds" data-pm="rounds">${(n => [...Array(Math.max(12, n))].map((_, k) => `<option value="${k + 1}" ${k + 1 === n ? 'selected' : ''}>${k + 1} ${k ? 'vueltas' : 'vuelta'}</option>`).join(''))(nR)}</select></label>
      <label class="l">Descanso entre ejercicios<select class="f" id="pl-rex" data-pm="restEx">${RESTC.map(n => `<option value="${n}" ${n === +pm.restEx ? 'selected' : ''}>${n ? fmtT(n) : 'Sin descanso'}</option>`).join('')}</select></label>
      <label class="l">Descanso entre vueltas<select class="f" id="pl-rr" data-pm="restRound">${RESTC.map(n => `<option value="${n}" ${n === +pm.restRound ? 'selected' : ''}>${n ? fmtT(n) : 'Sin descanso'}</option>`).join('')}</select></label></div>
    <p class="flabel" style="margin-top:10px">¿Cómo son las vueltas?</p><div class="seg"><button data-a="pDv" data-n="0" class="${pm.dv ? '' : 'on'}">Todas iguales</button><button data-a="pDv" data-n="1" class="${pm.dv ? 'on' : ''}">Cada vuelta distinta</button></div>
    <p class="note" style="margin:0 0 8px">${pm.dv ? 'Monta la vuelta 1 y luego cambia en cada vuelta el ejercicio, la variante, las reps o los kilos. Lo que dejes vacío se copia de la vuelta 1.' : 'Montas la rotación una vez y se repite igual en todas las vueltas.'}</p>
    ${pm.dv && nR > 1 ? `<div class="rtabs">${Array.from({length: nR}, (_, j) => `<button data-a="pRound" data-n="${j}" class="${j === pr ? 'on' : ''}">Vuelta ${j + 1}</button>`).join('')}</div>` : ''}` : ''}
    ${pr ? '' : `<div class="wkh rh"><h3>${plan.length} ${plan.length === 1 ? 'ejercicio' : 'ejercicios'}</h3>${plan.length > 1 ? '<span>Arrastra desde ≡ para ordenar</span>' : ''}</div>`}` : '') + (plan.length && pr ? plan.map(rvRow).join('') + `<button class="btn" data-a="pRvClear" style="margin-top:8px">Dejar la vuelta ${pr + 1} igual que la 1</button>` : '') + (plan.length && !pr ? plan.map((p, i) => `<div class="it rit" data-idx="${i}">
    <div class="rtop">${thumb(p.ex, p.v) || `<span class="n">${i + 1}</span>`}<span class="t"><b>${esc(p.name)}</b><small>${esc(p.v)} · ${esc(p.m)}</small></span><button class="mini grab" data-grab="${i}" aria-label="Arrastrar para ordenar">≡</button></div>
    <div class="rin">${circ ? '' : `<label><input id="ps-${i}" inputmode="numeric" data-pf="s" data-i="${i}" value="${esc(p.s)}" placeholder="${isC(p) ? 1 : 3}"><span>${isC(p) ? 'bloques' : 'series'}</span></label>`}
      <label><input id="pr-${i}" inputmode="numeric" data-pf="r" data-i="${i}" value="${esc(p.r)}" placeholder="${isC(p) ? 30 : 10}"><span>${isC(p) ? 'min' : 'reps'}</span></label>
      <label><input id="pk-${i}" inputmode="decimal" data-pf="k" data-i="${i}" value="${esc(p.k)}" placeholder="–"><span>${isC(p) ? 'km' : 'kg'}</span></label></div>
    <div class="rac"><button data-a="planSwap" data-i="${i}">⇄ Cambiar</button><button data-a="planDel" data-i="${i}">✕ Quitar</button><button class="ar" data-a="planUp" data-i="${i}" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><button class="ar" data-a="planDown" data-i="${i}" aria-label="Bajar" ${i < plan.length - 1 ? '' : 'disabled'}>↓</button></div></div>`).join('') : '') + (plan.length ? `<div class="btns" style="margin:12px 0"><button class="btn wide" data-a="planMore">＋ Añadir ${kindOf(null) === 'car' ? 'otra actividad de cardio' : 'más ejercicios'}</button></div>
    <label class="chkl rwu"><input type="checkbox" id="pl-wu" ${pm.wu ? 'checked' : ''}><span><b>Empezar con calentamiento</b><small>Unos 5 minutos adaptados a tus ejercicios. No cuenta en tu progreso.</small></span></label>
    <button class="linkb" data-a="planClear">Vaciar la rutina</button>` : '<p class="empty">Aún no hay ejercicios. Elige ' + (kindOf(null) === 'car' ? 'una máquina o actividad de cardio' : 'músculo, material, ejercicio y variante') + ', y pulsa “Añadir”.</p>');
  $('sh-f').innerHTML = plan.length ? `${undo ? '<button class="btn" data-a="undo">Deshacer</button>' : ''}<button class="btn" data-a="tplSave">${ed ? 'Guardar cambios' : 'Guardar'}</button><button class="btn" data-a="schedForm">Programar</button><button class="btn p" data-a="planStart">▶ Empezar</button>` : `${undo ? '<button class="btn" data-a="undo">Deshacer</button>' : ''}<button class="btn p" data-a="closeSheet">Elegir ejercicios</button>`;
}

const srcItems = () => { const t = st.src && tpls.find(x => x.id === st.src); return t ? t.items : plan; };
const srcConf = () => { const t = st.src && tpls.find(x => x.id === st.src); return t ? t : cfg.pm; };
function sheetSched() {
  const t = st.src && tpls.find(x => x.id === st.src);
  $('sh-t').textContent = 'Programar';
  $('sh-b').innerHTML = `<div class="form">
    <label class="l">Nombre de la sesión<input class="f" id="sc-name" value="${esc(t ? t.name : (st.planName || 'Entrenamiento'))}"></label>
    <label class="l">Primer día<input class="f" id="sc-date" type="date" value="${esc(st.day || today())}"></label>
  </div>
  <label class="chkl" style="margin-top:12px"><input type="checkbox" id="sc-rep" onchange="$('sc-wl').hidden = !this.checked"> Repetir cada semana</label>
  <label class="l" id="sc-wl" hidden>Durante cuántas semanas<input class="f" id="sc-weeks" inputmode="numeric" value="4" style="max-width:160px"></label>
  <p class="sub" style="margin-top:12px">${nEj({items: srcItems()})}, ${srcConf().type === 'circ' ? 'con las vueltas y los descansos que hayas puesto' : srcItems().every(isC) ? 'con los minutos que hayas puesto' : 'con las series, reps y kilos que hayas puesto (3 series si lo dejaste vacío)'}.</p>`;
  $('sh-f').innerHTML = `${t ? '<button class="btn" data-a="closeSheet">Cancelar</button>' : '<button class="btn" data-a="openPlan">Volver</button>'}<button class="btn p" data-a="schedule">Programar</button>`;
}

function schedule() {
  const date = $('sc-date').value || today(), name = $('sc-name').value.trim() || 'Entrenamiento';
  const weeks = $('sc-rep').checked ? Math.max(1, Math.min(52, parseInt($('sc-weeks').value) || 1)) : 1;
  for (let w = 0; w < weeks; w++) {
    ses.push(makeSes(addDays(date, w * 7), name, srcItems(), srcConf()));
  }
  save(); closeSheet();
  toast(weeks > 1 ? `${weeks} sesiones programadas` : 'Sesión programada');
  go({tab: 'cal', month: date.slice(0, 7), day: date, open: null});
}

/* ---------- calentamiento ---------- */
const WU_LOW = new Set(['Cuádriceps', 'Isquiotibiales', 'Glúteos', 'Gemelos', 'Aductores']), WU_PUSH = new Set(['Pecho', 'Hombros', 'Tríceps']), WU_PULL = new Set(['Espalda', 'Bíceps', 'Trapecio', 'Antebrazo']), WU_CORE = new Set(['Abdominales', 'Lumbar']);
function wuIt(mat, name, v, dose, m) { const e = EX.find(x => x.mat === mat && x.name === name && (!m || x.m === m)); return e ? {ex: e.id, name, v, m: e.m, mat, dose, d: false} : null; }
function genWU(items, alt) {
  const ms = new Set(items.map(it => it.m)), mats = new Set(items.map(it => it.mat)), out = [];
  const has = S => [...ms].some(m => S.has(m)), k = alt ? 1 : 0;
  const onlyPil = [...ms].every(m => m === 'Pilates'), onlyCar = [...ms].every(m => m === 'Cardio');
  if (onlyPil) {
    out.push(wuIt('sin', 'Gato-vaca', 'Clásico', '8 repeticiones lentas'), wuIt('sin', 'Pelvic curl (articular columna)', 'Clásico', '8 repeticiones'), wuIt('sin', 'Giro de columna (spine twist)', 'Sentado', '6 por lado'), wuIt('sin', 'Círculos con una pierna', 'Pequeños', '5 por sentido y pierna'));
    return out.filter(Boolean);
  }
  if (onlyCar) {
    const c = items[0], e = EX.find(x => x.id === c.ex);
    out.push(e ? {ex: e.id, name: e.name, v: e.vars.find(v => /suave|^caminar$|paseo|técnica|rodaje|ruta llana|sin impacto|básico/i.test(v)) || e.vars[0], m: e.m, mat: e.mat, dose: '5 min muy suave', d: false} : null);
    out.push(wuIt('sin', 'Zancadas', 'Caminando', '8 por pierna'), wuIt('sin', 'Elevación de talones', 'Bilateral', '15 repeticiones'), wuIt('sin', 'Skipping', 'Rodillas altas', '30 s'));
    return out.filter(Boolean);
  }
  // 1) subir pulsaciones
  const cm = items.find(it => it.m === 'Cardio' && it.mat === 'maq'), cme = cm && EX.find(x => x.id === cm.ex), gymW = mats.has('maq') || mats.has('pol');
  const wl = gymW ? [['Elíptica', 'Continua'], ['Bici estática', 'Ritmo suave'], ['Cinta de correr', 'Caminar en inclinación'], ['Remo ergómetro', 'Técnica']].map(([n, v]) => ({e: EX.find(x => x.mat === 'maq' && x.name === n), v})).filter(x => x.e && eqOn(x.e)) : [];
  // si la sesión ya tiene cardio en máquina, se calienta en esa misma máquina
  const wm = cme ? {e: cme, v: mqVar('Ritmo suave', cme)} : wl[k] || wl[0] || (gymW ? {e: EX.find(x => x.mat === 'maq' && x.name === 'Bici estática'), v: 'Ritmo suave'} : null);
  if (wm && wm.e) out.push(wuIt('maq', wm.e.name, wm.v, '5 min suave'));
  else out.push(wuIt('sin', 'Jumping jacks', k ? 'Clásicos' : 'Sin impacto', '1 min'), wuIt('sin', 'Skipping', k ? 'Talones al glúteo' : 'Rodillas altas', '30 s'));
  // 2) movilidad general
  out.push(wuIt('sin', 'Gato-vaca', 'Clásico', '8 repeticiones'));
  // 3) activación de lo que se va a trabajar
  const band = mats.has('ban');
  if (has(WU_LOW)) out.push(wuIt('sin', 'Sentadilla', 'Libre', '12 repeticiones'), k ? wuIt('sin', 'Zancadas', 'Hacia atrás', '6 por pierna') : wuIt('sin', 'Puente de glúteo', 'Bilateral', '12 repeticiones'));
  if (has(WU_PUSH)) out.push(wuIt('sin', 'Flexiones', 'Inclinadas (manos elevadas)', '8 repeticiones'));
  if (has(WU_PUSH) || has(WU_PULL)) out.push(band ? wuIt('ban', 'Pull-apart', k ? 'Dislocaciones (por encima de la cabeza)' : 'Prono', '12 repeticiones') : wuIt('sin', 'Elevaciones Y en suelo', 'Boca abajo', '10 repeticiones'));
  if (has(WU_CORE) || out.length < 4) out.push(k ? wuIt('sin', 'Bird dog', 'Clásico', '6 por lado') : wuIt('sin', 'Dead bug', 'Clásico', '6 por lado'));
  // 4) series de aproximación del primer ejercicio con carga
  const f = items.find(it => ['bar', 'man', 'pes', 'maq', 'pol', 'mul'].includes(it.mat) && it.m !== 'Cardio');
  if (f) out.push({ex: f.ex, name: f.name, v: 'Series de aproximación', m: f.m, mat: f.mat, dose: '2 series ligeras: 50% y 75% del peso', d: false});
  return out.filter(Boolean);
}
function wuHtml(s) {
  const n = s.wu.filter(w => w.d).length;
  return `<div class="part"><h3>Calentamiento</h3><span>${n}/${s.wu.length} hechos · ≈${Math.max(5, Math.round(s.wu.length * 1.5))} min</span></div><div class="list wu">${s.wu.map((w, i) => `<div class="row">${thumb(w.ex) || '<span></span>'}<span class="t"><b>${esc(w.name)}</b><span>${esc(w.v)} · <strong>${esc(w.dose)}</strong></span></span><button class="chk ${w.d ? 'on' : ''}" data-a="wuDone" data-i="${i}" aria-pressed="${w.d}" aria-label="${esc(w.name)} hecho">✓</button></div>`).join('')}</div>
  <div class="part"><h3>Parte principal</h3></div>`;
}
// reps y peso de la última vez que se hizo ese ejercicio y variante (para rellenar por defecto)
function lastRK(ex, v, sid) {
  const t = today(); let best = null, bd = '';
  ses.forEach(s => { if (s.id === sid || s.date > t) return; const L = []; let tot = 0; s.items.forEach(it => it.sets.forEach(x => { if ((x.ex || it.ex) !== ex || (x.v || it.v) !== v) return; tot++; if (x.d && (x.r || x.k)) L.push({r: x.r || '', k: x.k || '', r2: x.r2, k2: x.k2}); })); if (L.length && (!best || s.date >= bd)) { best = L; best.all = L.length === tot; best.date = s.date; bd = s.date; } });
  return best;
}
function fillLast(s) {
  const cnt = {};
  s.items.forEach(it => it.sets.forEach(x => { if (x.d || x.fl) return; const key = (x.ex || it.ex) + '|' + (x.v || it.v), L = lastRK(x.ex || it.ex, x.v || it.v, s.id); if (!L) return; const n = cnt[key] = (cnt[key] ?? -1) + 1, l = L[Math.min(n, L.length - 1)]; x.fl = 1; if (!x.r) x.r = l.r; if (!x.k) x.k = l.k; if ('r2' in x) { if (!x.r2) x.r2 = l.r2 ?? l.r; if (!x.k2) x.k2 = l.k2 ?? l.k; } }));
}
// propuesta de progresión: si la última vez completaste todas las series, sugiere subir
function sugOf(it, s) {
  if (s.fin || isC(it) || it.sets.every(x => x.d)) return null;
  const L = lastRK(it.ex, it.v, s.id); if (!L || !L.all) return null;
  const kg = Math.max(...L.map(l => num(l.k))), reps = Math.min(...L.map(l => num(l.r))), open = it.sets.filter(x => !x.d);
  if (kg > 0) { const inc = it.mat === 'man' ? 2 : it.mat === 'pes' ? 4 : it.mat === 'ban' ? 0 : 2.5; if (!inc) return null; const nk = Math.round((kg + inc) * 10) / 10;
    if (open.every(x => num(x.k) >= nk)) return null;
    return {txt: `La última vez completaste todas las series con ${String(kg).replace('.', ',')} kg. Prueba con <b>${String(nk).replace('.', ',')} kg</b>.`, btn: `Aplicar ${String(nk).replace('.', ',')} kg`, a: 'k', val: String(nk).replace('.', ',')}; }
  if (!reps) return null;
  const e = exById(it.ex), di = e ? e.vars.indexOf(it.v) : -1;
  if (e && di >= 0 && reps >= 12) { const nx = e.vars.map((v, i) => i).filter(i => e.dif[i] > e.dif[di]).sort((a, b) => e.dif[a] - e.dif[b] || a - b)[0];
    if (nx != null) return {txt: `Hiciste ${reps} reps o más en todas las series. Toca subir de nivel: <b>${esc(e.vars[nx])}</b>.`, btn: 'Cambiar a ' + e.vars[nx], a: 'v', val: String(nx)}; }
  const nr = reps + (reps >= 10 ? 2 : 1); if (open.every(x => num(x.r) >= nr)) return null;
  return {txt: `La última vez hiciste ${reps} reps en todas las series. Prueba con <b>${nr}</b>.`, btn: `Aplicar ${nr} reps`, a: 'r', val: String(nr)};
}
function swapItem(s, i, e, v) {
  const it = s.items[i]; undo = {kind: 'ses', data: JSON.stringify(ses), open: st.open};
  const LR = lastRK(e.id, v, s.id) || [], pick = j => LR[Math.min(j, LR.length - 1)] || {};
  if (s.circ) { let j = 0; it.sets.forEach(x => { if (x.d) return; ['ex', 'name', 'm', 'mat', 'v'].forEach(k => delete x[k]); if (e.id !== it.ex) Object.assign(x, {ex: e.id, name: e.name, m: e.m, mat: e.mat, v}); else if (v !== it.v) x.v = v; const l = pick(j++); x.r = l.r || ''; x.k = l.k || ''; }); return; }
  const done = it.sets.filter(x => x.d), rest = it.sets.filter(x => !x.d); if (!rest.length) return;
  const ni = {ex: e.id, name: e.name, v, m: e.m, mat: e.mat, sets: rest.map((x, j) => { const l = pick(j), o = {r: l.r || '', k: l.k || '', d: false}; if (sideOf({name: e.name, v, m: e.m, ex: e.id})) { o.r2 = l.r2 ?? o.r; o.k2 = l.k2 ?? o.k; } return o; })};
  if (done.length) { it.sets = done; s.items.splice(i + 1, 0, ni); } else s.items[i] = ni;
}
function sheetSwap() {
  // también sirve para reemplazar un ejercicio de la rutina o de un entreno guardado (st.swapP)
  const pl = st.swapP != null, s = pl ? null : cur(), i = pl ? st.swapP : st.swap, it = pl ? plan[i] : s && s.items[i]; if (!it) return closeSheet();
  const e0 = exById(it.ex), chips = e => `<div class="vchips">${e.vars.map((v, k) => k).sort((a, b) => e.dif[a] - e.dif[b] || a - b).map(k => `<button class="vchip ${e.dif[k] < 0 ? 'r' : e.dif[k] > 0 ? 'p' : ''}" data-a="swapTo" data-ex="${e.id}" data-n="${k}" ${e.id === it.ex && e.vars[k] === it.v ? 'disabled' : ''}>${esc(e.vars[k])}</button>`).join('')}</div>`;
  const kd = kindOf(s), car = kd === 'car', M = car ? 'Cardio' : st.swapM || it.m;
  const alt = EX.filter(e => e.m === M && e.id !== it.ex && exHas(e) && (eqOn(e) || (car && e.mat === 'dep'))).sort((a, b) => (a.mat === it.mat ? 0 : 1) - (b.mat === it.mat ? 0 : 1) || (MAT[a.mat]?.n || '').localeCompare(MAT[b.mat]?.n || ''));
  $('sh-t').textContent = 'Cambiar ejercicio';
  $('sh-b').innerHTML = `<p class="sub">Cambias <b>${esc(it.name)}</b> (${esc(it.v)}) por otra variante u otro ejercicio. ${car ? 'Puedes elegir otra máquina u otra actividad de cardio.' : `Te sugiero los de ${esc(it.m.toLowerCase())}, pero puedes elegir cualquier músculo.`}${pl ? (isC(it) ? ' Se mantienen los minutos y el orden.' : ' Se mantienen las series, repeticiones y orden.') : ''} ${!pl && it.sets.some(x => x.d) ? 'Las series que ya hiciste se quedan como están; el cambio se aplica a las que faltan.' : ''}</p>
    ${e0 && e0.vars.length > 1 ? `<h3 style="margin-top:6px">Otra variante</h3><div class="tpl" style="margin:0 0 12px">${chips(e0)}</div>` : ''}
    ${car ? '' : `<label class="l" style="margin:4px 0 10px">Músculo<select class="f" id="sw-m">${MUSCULOS.filter(([m]) => cabe({m}, kd)).map(([n]) => `<option value="${esc(n)}" ${n === M ? 'selected' : ''}>${esc(n)}${n === it.m ? ' (el mismo, sugerido)' : ''}</option>`).join('')}</select></label>`}
    <h3>${M === it.m ? `Sugeridos: otro ejercicio de ${esc(it.m.toLowerCase())}` : `Ejercicios de ${esc(M.toLowerCase())}`}</h3><div class="list">${alt.map(e => `<div class="tpl" style="margin:0"><div class="row" style="border:0;padding:0;background:none;min-height:0">${thumb(e.id)}<span class="t"><b>${esc(e.name)}</b><span>${esc(MAT[e.mat]?.n || '')}</span></span></div>${chips(e)}</div>`).join('') || '<p class="empty">No hay alternativas con tu material.</p>'}</div>`;
  $('sh-f').innerHTML = pl ? '<button class="btn" data-a="swapBack">Volver a la rutina</button>' : '<button class="btn" data-a="closeSheet">Cancelar</button>';
}
// pantalla encendida mientras hay un entreno en marcha
let wl = null, wlBusy = false;
function wakeSync() {
  if (!('wakeLock' in navigator) || wlBusy) return;
  const want = cfg.wake !== false && document.visibilityState === 'visible' && ses.some(o => o.t0);
  if (want && !wl) { wlBusy = true; navigator.wakeLock.request('screen').then(l => { wl = l; l.addEventListener('release', () => { wl = null; }); }).catch(() => {}).finally(() => { wlBusy = false; }); }
  else if (!want && wl) { wlBusy = true; wl.release().catch(() => {}).finally(() => { wl = null; wlBusy = false; }); }
}
function makeSes(date, name, items, conf) {
  const circ = conf && conf.type === 'circ', rounds = Math.max(1, Math.min(30, parseInt(conf && conf.rounds) || 3));
  const s = {id: uid(), date, name, items: items.map(p => ({ex: p.ex, name: p.name, v: p.v, m: p.m, mat: p.mat,
    sets: Array.from({length: circ ? rounds : Math.max(1, Math.min(20, parseInt(p.s) || (isC(p) ? 1 : 3)))}, (_, j) => { const o = (circ && conf.dv && p.rv && p.rv[j]) || {}, r = o.r || p.r || '', k = o.k || p.k || '', x = sideOf(p) ? {r, k, r2: r, k2: k, d: false} : {r, k, d: false}; const oe = o.ex && o.ex !== p.ex && exById(o.ex); if (oe) Object.assign(x, {ex: oe.id, name: oe.name, m: oe.m, mat: oe.mat, v: o.v || oe.vars[0]}); else if (o.v && o.v !== p.v) x.v = o.v; return x; })}))};
  if (circ) s.circ = {rounds, restEx: +conf.restEx || 0, restRound: +conf.restRound || 0, ...(conf.dv ? {dv: true} : {})};
  if (conf && conf.kind) s.kind = conf.kind;
  if (conf && conf.wu && s.items.length) s.wu = genWU(s.items);
  if (date <= today()) fillLast(s);
  return s;
}

