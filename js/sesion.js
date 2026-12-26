/* kg desplazados con el peso corporal: % del peso que mueve cada ejercicio de autocarga.
   Flexiones medidas (Ebben et al. 2011, fuerza pico / masa corporal): clásicas 64 %, rodillas 49 %, pies elevados 70-74 %, manos elevadas 41-55 %.
   Dominadas y fondos 100 % (criterio habitual, p. ej. Hevy). El resto son estimaciones (est: true). */
const BW_ISO = /plancha|hollow|isométric|colgarse|dead hang|puente lateral|wall sit|l-sit|front lever|back lever|pino \(handstand\)|tuck colgado|bandera|human flag/i;
const BW_TAB = [
  [/^Flexiones en pino/, .9, 1], [/^Flexiones pike/, .7, 1], [/^Flexiones esfinge/, .6, 1], [/^Flexiones sobre dedos|^Flexiones diamante|^Flexiones en anillas|^Flexiones$/, .64, 0],
  [/^Dominadas|^Muscle/, 1, 0], [/^Fondos en paralelas/, 1, 0], [/^Fondos en banco/, .55, 1],
  [/^Remo invertido|^Remo bajo mesa/, .6, 1], [/^Pistol|^Shrimp/, .85, 1], [/^Sentadilla búlgara/, .8, 1], [/^Sissy/, .7, 1], [/^Sentadilla cosaca/, .75, 1], [/^Sentadilla$/, .75, 1],
  [/^Zancadas$/, .75, 1], [/^Step-up/, .9, 1], [/^Elevación de talones/, 1, 1], [/^Curl nórdico|^Nórdico inverso/, .6, 1], [/^Puente de glúteo|^Hip thrust en sofá|^Puente de isquios/, .5, 1]
];
const BW_VAR = [[/rodillas apoyadas|de rodillas/i, .49, 0], [/pies elevados|declinad/i, .72, 0], [/manos elevadas|inclinad|en pared/i, .48, 0]];
function bwPct(it) {
  if (!it || !['sin', 'cal'].includes(it.mat) || it.m === 'Cardio' || BW_ISO.test(it.name + ' ' + (it.v || ''))) return null;
  const t = BW_TAB.find(x => x[0].test(it.name)); if (!t) return null;
  let p = t[1], est = !!t[2];
  if (/^Flexiones|^Fondos en banco/.test(it.name)) { const v = BW_VAR.find(x => x[0].test(it.v || '')); if (v && /^Flexiones$/.test(it.name)) { p = v[1]; est = !!v[2]; } else if (v && /pies elevados/i.test(it.v)) p = Math.min(1, p + .1); }
  return {p, est, assist: /asistid|con banda|con goma/i.test(it.v || '') && !/lastre/i.test(it.v || '')};
}
// último peso apuntado en Cuerpo hasta esa fecha (o el primero que haya)
function bwAt(date) {
  const w = body.filter(b => num(b.peso) > 0).sort((a, b) => a.date < b.date ? -1 : 1); if (!w.length) return 0;
  let r = w[0]; w.forEach(b => { if (!date || b.date <= date) r = b; }); return num(r.peso);
}
// kg de una serie: % del peso corporal × reps, más el lastre (o menos la asistencia)
const bwKg = (it, r, k, W) => { const b = bwPct(it); if (!b || !W || !r) return 0; return r * Math.max(0, b.p * W + (b.assist ? -k : k)); };
const effIt = (it, x) => x.v || x.ex ? {...it, v: x.v || it.v, ...(x.ex ? {ex: x.ex, name: x.name, m: x.m, mat: x.mat} : {})} : it;
function sesSummary(s) {
  let sets = 0, reps = 0, vol = 0, cmin = 0, ckm = 0, bw = 0; const W = bwAt(s.date);
  s.items.forEach(it => it.sets.forEach(x => { if (x.d) { sets++; if (isC(effIt(it, x))) { cmin += num(x.r); ckm += num(x.k); } else { reps += num(x.r) + num(x.r2 || 0); vol += num(x.r) * num(x.k) + num(x.r2 || 0) * num(x.k2 || 0); const e = effIt(it, x); bw += bwKg(e, num(x.r), num(x.k), W) + bwKg(e, num(x.r2 || 0), num(x.k2 || 0), W); } } }));
  return {sets, reps, vol, cmin, ckm, bw};
}
const sumHtml = s => { const r = sesSummary(s); return `<div class="kpi"><b>${r.sets}/${setsAll(s)}</b><span>series hechas</span></div>${s.items.length && s.items.every(isC) && !r.reps ? '' : `<div class="kpi"><b>${fmt(r.reps)}</b><span>repeticiones</span></div><div class="kpi"><b>${fmt(r.vol)}</b><span>kg de volumen</span></div>`}${r.bw ? `<div class="kpi"><b>${fmt(Math.round(r.bw))}</b><span>kg con tu peso</span></div>` : ''}${r.cmin || r.ckm ? `<div class="kpi"><b>${fmt(r.cmin)}</b><span>min de cardio</span></div><div class="kpi"><b>${fmt(r.ckm, 1)}</b><span>km</span></div>` : ''}`; };

function viewSes(v) {
  const s = cur();
  if (!s) { st.open = null; return viewCal(v); }
  $('back').hidden = false;
  $('title').textContent = s.circ ? 'Circuito' : 'Sesión';
  const nD = setsDone(s), nA = setsAll(s), now = s.fin ? -1 : s.items.findIndex(it => it.sets.some(x => !x.d)); // ejercicio que toca
  const sumBox = `<div class="kpis k2" id="ss-sum" style="margin:16px 0">${sumHtml(s)}</div>`;
  const dr = s.circ ? (s.circ.restEx || 30) : cfg.restSet;
  v.innerHTML = `<h2 style="font-size:26px;margin:0 0 2px">${esc(s.name)}</h2><p class="sub" style="margin:0">${esc(nice(s.date, {weekday: 'long', day: 'numeric', month: 'long'}))}${s.time ? ' · ' + esc(s.time) : ''}</p>
  <div class="seshead"><div class="sh1"><div><span class="note">${s.fin ? (nA && nD === nA ? '¡Entreno completado!' : 'Entreno terminado') : s.t0 ? 'En marcha' : (s.acc ? 'En pausa' : 'Duración del entreno')}</span><b id="ses-clock">${fmtT(elapsed(s))}</b></div>${nA ? `<div class="shp"><span class="note">Series hechas</span><strong>${nD}<small>/${nA}</small></strong></div>` : ''}</div>
    ${nA ? `<div class="shbar" aria-hidden="true"><i style="width:${Math.round(nD / nA * 100)}%"></i></div>` : ''}
    <div class="shb">${s.fin ? '<button class="btn" data-a="sesReopen">Reabrir</button><button class="btn w" data-a="goTab" data-n="hoy">Volver a Hoy</button>' : s.t0 ? '<button class="btn" data-a="sesPause">Pausa</button><button class="btn w" data-a="sesFinish">Terminar</button>' : `<button class="btn w" data-a="sesStart">${s.acc ? 'Reanudar' : '▶ Empezar'}</button>${s.acc ? '<button class="btn" data-a="sesFinish">Terminar</button>' : ''}`}${undo && undo.reset ? '<button class="btn" data-a="undo">Deshacer</button>' : ''}</div></div>
  ${s.fin || nA < 2 ? '' : `<div class="srest ${rest ? 'on' : ''}" id="ses-rest"><div><span class="note">Descanso</span><b id="ses-rt">${rest ? fmtT((rest.end - Date.now()) / 1000) : fmtT(dr)}</b></div>
    ${rest ? '<button class="btn" data-a="restAdd" data-n="-15" aria-label="Quitar 15 segundos">−15</button><button class="btn" data-a="restAdd" data-n="15" aria-label="Añadir 15 segundos">+15</button><button class="btn" data-a="restSkip">Saltar</button>' : `<button class="btn" data-a="restGo" data-n="${dr}">Descansar</button><button class="btn vo" data-a="voiceTog" aria-pressed="${!!cfg.voice}" aria-label="Voz en los descansos">${cfg.voice ? '🔊' : '🔇'}</button>`}</div>`}
  ${s.fin ? sumBox : ''}
  ${s.wu && s.wu.length ? wuHtml(s) : ''}${s.circ && s.items.length ? circHtml(s) : s.items.length ? s.items.map((it, i) => { const lt = last(it, s); const full = it.sets.length > 0 && it.sets.every(x => x.d), nx = i === now ? it.sets.findIndex(x => !x.d) : -1; return `<${full ? 'details' : 'div'} class="ex ${full ? 'full' : i === now ? 'now' : ''}">
    ${full ? `<summary class="exh">${thumb(it.ex, it.v)}<div><b>${esc(it.name)}</b><small>${esc(it.v)} · ${it.sets.length} ${it.sets.length === 1 ? 'serie' : 'series'}</small></div><span class="okk" aria-label="Completado">✓</span></summary>` : `<div class="exh">${thumb(it.ex, it.v)}<div>${i === now ? '<span class="nowt">Ahora</span>' : ''}<b>${esc(it.name)}</b><small>${esc(it.v)} · ${esc(MAT[it.mat]?.n)}</small></div></div>`}
    ${(b => b ? `<p class="note bwn">⚖️ Con tu peso: ${bwAt(s.date) ? `≈${fmt(Math.round(b.p * bwAt(s.date)))} kg por repetición (${Math.round(b.p * 100)} % de ${fmt(bwAt(s.date), 1)} kg${b.est ? ', aproximado' : ''})${b.assist ? '. Apunta en kg la ayuda de la banda y se resta' : '. Si añades lastre, apúntalo en kg y se suma'}.` : `apunta tu peso en Progreso › Cuerpo y contaré los kg que mueves (${Math.round(b.p * 100)} % de tu peso por repetición).`}</p>` : '')(bwPct(it))}
    ${(sg => sg ? `<div class="sug"><span>💡 ${sg.txt}</span><button class="btn" data-a="sugApply" data-i="${i}" data-k="${sg.a}" data-n="${esc(sg.val)}">${esc(sg.btn)}</button></div>` : '')(sugOf(it, s))}
    ${sideOf(it) ? `<p class="note" style="margin:8px 0 0">Unilateral: apunta cada ${sideOf(it) === 'Lado' ? 'lado' : sideOf(it).toLowerCase()} por separado. Marca ✓ cuando acabes los dos.</p>` : ''}
    <div class="sets${sideOf(it) ? ' uni' : ''}"><span class="hd">#</span><span class="hd">${isC(it) ? 'Min' : 'Reps'}</span><span class="hd">${isC(it) ? 'Km' : 'Kg'}</span><span class="hd">Hecha</span><span></span>
    ${it.sets.map((x, j) => `<span class="n">${j + 1}${sideOf(it) ? `<small class="sd">${sideOf(it)} izq.</small>` : ''}</span>
      <input id="r-${i}-${j}" inputmode="numeric" data-set="${i}-${j}-r" value="${esc(x.r)}" placeholder="${isC(it) ? 'min' : 'reps'}" aria-label="${isC(it) ? 'Minutos' : 'Repeticiones'} serie ${j + 1}">
      <input id="k-${i}-${j}" inputmode="decimal" enterkeyhint="done" data-set="${i}-${j}-k" value="${esc(x.k)}" placeholder="${isC(it) ? 'km' : 'kg'}" aria-label="${isC(it) ? 'Kilómetros' : 'Kilos'} serie ${j + 1}">
      <button class="chk ${x.d ? 'on' : j === nx ? 'nx' : ''}" data-a="setDone" data-i="${i}" data-j="${j}" aria-pressed="${x.d}" aria-label="Serie ${j + 1} hecha">✓</button>
      <button class="mini" data-a="setDel" data-i="${i}" data-j="${j}" aria-label="Quitar serie" ${it.sets.length > 1 ? '' : 'disabled'}>−</button>${sideOf(it) ? `<span class="n"><small class="sd">${sideOf(it)} der.</small></span>
      <input id="r2-${i}-${j}" inputmode="numeric" data-set="${i}-${j}-r2" value="${esc(x.r2 ?? '')}" placeholder="reps" aria-label="Repeticiones serie ${j + 1}, ${sideOf(it).toLowerCase()} derecho">
      <input id="k2-${i}-${j}" inputmode="decimal" data-set="${i}-${j}-k2" value="${esc(x.k2 ?? '')}" placeholder="kg" aria-label="Kilos serie ${j + 1}, ${sideOf(it).toLowerCase()} derecho"><span></span><span></span>` : ''}`).join('')}</div>
    ${lt ? `<p class="note" style="margin:10px 0 0">Última vez: ${esc(lt)}</p>` : ''}
    <div class="exb"><button class="btn" data-a="setAdd" data-i="${i}">+ Serie</button><button class="btn" data-a="swapOpen" data-i="${i}" ${full ? 'disabled' : ''}>⇄ Cambiar</button><button class="mini" data-a="itUp" data-i="${i}" aria-label="Subir ejercicio" ${i ? '' : 'disabled'}>↑</button><button class="mini" data-a="itDel" data-i="${i}" aria-label="Quitar ejercicio">✕</button></div>
  </${full ? 'details' : 'div'}>`; }).join('') : '<p class="empty">Esta sesión no tiene ejercicios todavía. Añade el primero para empezar a apuntar series.</p>'}
  ${s.items.length && !s.fin ? `<button class="btn p finb" data-a="sesFinish">✓ Finalizar entreno</button>` : ''}
  <div class="btns"><button class="btn ${s.items.length ? '' : 'p finb'}" data-a="addToSes">+ Añadir ejercicio</button>${s.items.length && !isDone(s) && !s.t0 && !s.acc && !setsDone(s) ? `<button class="btn" data-a="postpone" data-id="${s.id}">Posponer a mañana</button>` : ''}${undo && undo.kind === 'ses' && !undo.reset ? '<button class="btn" data-a="undo">Deshacer</button>' : ''}</div>
  ${s.fin || !s.items.length ? '' : '<h3>Resumen</h3>' + sumBox}
  <details class="det"><summary>Ajustes de la sesión</summary>
  <p class="note" style="margin:0 0 6px">Al marcar una serie empieza el descanso solo. Con la voz activada, te avisa cuando queda poco.</p>
  <label class="chkl" style="margin:4px 0 12px"><input type="checkbox" id="ss-wake" ${cfg.wake !== false ? 'checked' : ''}> Mantener la pantalla encendida mientras el entreno está en marcha</label>
  <label class="chkl" style="margin:4px 0 12px"><input type="checkbox" id="ss-voice" ${cfg.voice ? 'checked' : ''}> Voz en los descansos</label>
  ${cfg.voice ? `<label class="chkl" style="margin:4px 0 12px"><input type="checkbox" id="ss-loud" ${cfg.loud ? 'checked' : ''}><span>Voz también con el iPhone en silencio<small class="note" style="display:block">Si escuchas música de otra app, se parará.</small></span></label>
  <div class="btns" style="margin:0 0 14px;align-items:center"><button class="btn" data-a="vozTest">🔊 Probar la voz</button><span class="note" id="voz-out" role="status"></span></div>` : ''}
  ${s.circ ? `<div class="form"><label class="l">Descanso entre ejercicios<select class="f" id="cs-ex">${RESTC.map(n => `<option value="${n}" ${n === s.circ.restEx ? 'selected' : ''}>${n ? fmtT(n) : 'Sin descanso'}</option>`).join('')}</select></label>
    <label class="l">Entre vueltas<select class="f" id="cs-rr">${RESTC.map(n => `<option value="${n}" ${n === s.circ.restRound ? 'selected' : ''}>${n ? fmtT(n) : 'Sin descanso'}</option>`).join('')}</select></label></div>` : `<div class="form"><label class="l">Descanso entre series<select class="f" id="rs-set">${RESTS.map(n => `<option value="${n}" ${n === cfg.restSet ? 'selected' : ''}>${fmtT(n)}</option>`).join('')}</select></label>
    <label class="l">Entre ejercicios<select class="f" id="rs-ex">${RESTS.map(n => `<option value="${n}" ${n === cfg.restEx ? 'selected' : ''}>${fmtT(n)}</option>`).join('')}</select></label></div>`}
  <div class="form" style="margin-top:12px"><label class="l">Nombre<input class="f" id="ss-name" value="${esc(s.name)}"></label><label class="l">Fecha<input class="f" id="ss-date" type="date" value="${esc(s.date)}"></label><label class="l">Hora (para el aviso)<input class="f" id="ss-time" type="time" value="${esc(s.time || cfg.al.time)}"></label></div>
  <p class="l" style="margin:14px 0 6px">Calentamiento <span class="note">(opcional)</span></p>
  <div class="btns" style="margin:0">${s.wu && s.wu.length ? '<button class="btn" data-a="wuGen" data-n="1">↻ Otro calentamiento</button><button class="btn dl" data-a="wuDel">Quitar calentamiento</button>' : `<button class="btn" data-a="wuGen" ${s.items.length ? '' : 'disabled'}>+ Generar calentamiento</button>`}</div>
  ${s.items.length ? '' : '<p class="note">Añade antes algún ejercicio para que el calentamiento se adapte a la sesión.</p>'}</details>
  <details class="det"><summary>Más opciones</summary><div class="btns" style="margin:0"><button class="btn" data-a="allDone">Marcar todo hecho</button><button class="btn" data-a="dupSes">Repetir la semana que viene</button><button class="btn" data-a="sesToTpl">Guardar como entreno</button>${(s.t0 || s.acc || s.fin || nD) ? '<button class="btn" data-a="sesReset">↺ Reiniciar entreno</button>' : ''}<button class="btn dl" data-a="delSes">Borrar sesión</button></div></details>`;
}

function circHtml(s) {
  const R = Math.max(...s.items.map(it => it.sets.length));
  const ord = `<details class="det"><summary>Cambiar, ordenar o quitar ejercicios (${s.items.length})</summary><div class="list">${s.items.map((it, i) => `<div class="row" style="padding:8px 8px 8px 12px;min-height:0">${thumb(it.ex)}<span class="t"><b>${i + 1}. ${esc(it.name)}</b><span>${esc(it.v)}</span></span><button class="mini" data-a="swapOpen" data-i="${i}" aria-label="Cambiar ejercicio">⇄</button><button class="mini" data-a="itUp" data-i="${i}" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><button class="mini" data-a="itDel" data-i="${i}" aria-label="Quitar ejercicio">✕</button></div>`).join('')}</div></details>`;
  let h = '';
  const cr = s.fin ? -1 : Array.from({length: R}, (_, j) => j).find(j => s.items.some(it => it.sets[j] && !it.sets[j].d)) ?? -1, ci = cr < 0 ? -1 : s.items.findIndex(it => it.sets[cr] && !it.sets[cr].d);
  for (let j = 0; j < R; j++) {
    const done = s.items.filter(it => it.sets[j] && it.sets[j].d).length;
    h += `<div class="round ${j === cr ? 'now' : ''}"><h4>Vuelta ${j + 1} de ${R}<span>${done}/${s.items.length} hechos</span></h4>${s.items.map((it, i) => { const x = it.sets[j]; if (!x) return ''; const car = isC(effIt(it, x)); return `<div class="crow ${x.d ? 'dn' : ''}">${thumb(x.ex || it.ex, x.v || it.v) || '<span></span>'}<span><b>${esc(x.name || it.name)}</b><small>${esc(x.v || it.v)}${sideOf(it) ? ` · <span class="sd">${sideOf(it)} izq.</span>` : ''}</small></span>
      <input id="r-${i}-${j}" inputmode="numeric" data-set="${i}-${j}-r" value="${esc(x.r)}" placeholder="${car ? 'min' : 'reps'}" aria-label="${car ? 'Minutos' : 'Repeticiones'} vuelta ${j + 1}">
      <input id="k-${i}-${j}" inputmode="decimal" data-set="${i}-${j}-k" value="${esc(x.k)}" placeholder="${car ? 'km' : 'kg'}" aria-label="${car ? 'Kilómetros' : 'Kilos'} vuelta ${j + 1}">
      <button class="chk ${x.d ? 'on' : j === cr && i === ci ? 'nx' : ''}" data-a="setDone" data-i="${i}" data-j="${j}" aria-pressed="${x.d}" aria-label="Hecho">✓</button></div>${sideOf(it) ? `<div class="crow" style="border-top:0;padding-top:0"><span></span><span><small class="sd">${sideOf(it)} der.</small></span>
      <input id="r2-${i}-${j}" inputmode="numeric" data-set="${i}-${j}-r2" value="${esc(x.r2 ?? '')}" placeholder="reps" aria-label="Repeticiones vuelta ${j + 1}, derecho">
      <input id="k2-${i}-${j}" inputmode="decimal" data-set="${i}-${j}-k2" value="${esc(x.k2 ?? '')}" placeholder="kg" aria-label="Kilos vuelta ${j + 1}, derecho"><span></span></div>` : ''}`; }).join('')}</div>`;
  }
  return h + `<div class="btns"><button class="btn" data-a="roundAdd">+ Vuelta</button><button class="btn" data-a="roundDel" ${R > 1 ? '' : 'disabled'}>− Vuelta</button></div>` + ord;
}

// series hechas la última vez que se hizo ese ejercicio y variante
const rk = (r, k) => num(k) ? `${r || '?'}×${k} kg` : `${r || '?'} reps`;
function last(it, s0) {
  const prev = ses.filter(x => x.id !== s0.id && x.date <= s0.date).sort((a, b) => b.date.localeCompare(a.date));
  for (const x of prev) { const m = x.items.find(y => y.ex === it.ex && y.v === it.v); if (m) { const d = m.sets.filter(z => z.d); if (d.length) return `${d.map(z => isC(it) ? `${z.r || '?'} min${z.k ? ' · ' + z.k + ' km' : ''}` : `${rk(z.r, z.k)}${z.r2 ? ' / ' + rk(z.r2, z.k2) : ''}`).join(', ')} (${nice(x.date)})`; } }
  return '';
}

