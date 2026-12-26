/* ---------- Entrenos guardados ---------- */
/* ---------- planes predeterminados ---------- */
const LVL = ['', 'Principiante', 'Intermedio', 'Avanzado'];
function planItem(str) {
  const [mat, name, v, sets, r] = str.split('|'); const e = EX.find(x => x.mat === mat && x.name === name);
  return {ex: e.id, name, v, m: e.m, mat, s: sets, r: r || '', k: ''};
}
const estMin = (items, circ, rounds, restEx, restRound) => {
  let s = 0;
  // en cardio, r son minutos; si acaba en "s" (30 s), son segundos
  const cs = it => { const r = String(it.r || '').trim(); return /\d\s*s$/.test(r) ? num(r) : num(r) * 60; };
  if (circ) s = (rounds || 3) * items.reduce((a, it) => a + (isC(it) ? cs(it) || 60 : 45) + (+restEx || 0), 0) + ((rounds || 3) - 1) * (+restRound || 0);
  else s = items.reduce((a, it) => a + (isC(it) ? (parseInt(it.s) || 1) * (cs(it) || 300) : (parseInt(it.s) || 3) * (45 + (cfg.restSet || 90))), 0);
  return Math.max(5, Math.round(s / 300) * 5);
};
const srTxt = (it, circ) => { const r = String(it.r || '').trim(), cm = isC(it) && /^[\d,.]+$/.test(r) ? ' min' : ''; const kg = it.k && !isC(it) ? ' · ' + it.k + ' kg' : ''; return circ ? (r ? r + cm + kg : '') : `${it.s || 3}×${r || '?'}${cm}${kg}`; };
const exList = (items, circ) => items.map(it => `<div class="exl">${thumb(it.ex, it.v) || '<span></span>'}<span>${/^Pilates con /.test(it.name) ? `<b>${esc(it.v)}</b><small>${esc(it.name.replace(/^Pilates /, ''))}</small>` : `<b>${esc(it.name)}</b><small>${esc(it.v)}</small>`}</span><span class="sr">${esc(srTxt(it, circ))}</span></div>`).join('');
const thumbsOf = items => [...new Set(items.map(i => i.ex))].slice(0, 8).map(thumb).join('');
const PAGE = 12;
// pestañas de la sección, línea de datos de una tarjeta y nombres de los músculos que trabaja
const tplTabs = on => `<div class="seg main">${[['mine', 'Mis entrenos'], ['plans', 'Planes']].map(([k, l]) => `<button data-a="tplTab" data-n="${k}" class="${on === k ? 'on' : ''}" aria-pressed="${on === k}">${l}</button>`).join('')}</div>`;
const factsOf = l => `<div class="facts">${l.map(([n, u]) => `<span><strong>${esc(n)}</strong> ${u}</span>`).join('')}</div>`;
function viewPlans(v) {
  if (!st.pd) st.pm = null;
  const base = PLANES.filter(p => (!st.pd || p.disc === st.pd) && (!st.pm || p.sub === st.pm));
  const list = base.filter(p => (!st.pl || p.lvl === st.pl) && (!st.pt || (st.pt === 'c' ? p.circ : p.fb)));
  const cnt = f => PLANES.filter(f).length;
  const subs = st.pd ? PLAN_SUBS[st.pd].filter(s => cnt(p => p.disc === st.pd && p.sub === s)) : [];
  const pill = (a, k, on, l, n, off) => `<button data-a="${a}" data-n="${esc(k)}" class="${on ? 'on' : ''}" aria-pressed="${!!on}" ${off ? 'disabled' : ''}>${esc(l)}${n == null ? '' : `<small>${n}</small>`}</button>`;
  const about = [({'Musculación': 'Planes para ganar músculo y fuerza, por series o en circuito.', 'Musculación + cardio': 'Fuerza primero y después un bloque de cardio, en la misma sesión.', 'Cardio': 'Resistencia y corazón: carrera, bici, máquinas o sin material.', 'Pilates': 'Control del core, postura y movilidad, en suelo o con accesorios.'})[st.pd], ({c: 'En circuito: ejercicios seguidos con poco descanso, repetidos por vueltas.', f: 'Fullbody: todo el cuerpo en cada sesión, ideal para 2 o 3 días por semana.'})[st.pt]].filter(Boolean);
  v.innerHTML = `${tplTabs('plans')}
  <section class="filt"><p class="flabel">Tipo de entreno</p>
  <div class="seg">${pill('pDisc', '', !st.pd, 'Todos')}${PLAN_DISC.map(d => pill('pDisc', d, st.pd === d, discN(d), cnt(p => p.disc === d))).join('')}</div>
  ${subs.length > 1 ? `<p class="flabel">Material</p><div class="seg">${pill('pFilt', '', !st.pm, 'Todo')}${subs.map(s => pill('pFilt', s, st.pm === s, s, cnt(p => p.disc === st.pd && p.sub === s))).join('')}</div>` : ''}
  <p class="flabel">Tu nivel</p>
  <div class="lvls">${[['Todos', ''], ['Principiante', 'Menos de 6 meses'], ['Intermedio', '6 meses a 2 años'], ['Avanzado', 'Más de 2 años']].map(([l, d], i) => `<button data-a="pLvl" data-n="${i}" class="${(st.pl || 0) === i ? 'on' : ''}" aria-pressed="${(st.pl || 0) === i}" ${!i || (st.pl || 0) === i || base.some(p => p.lvl === i && (!st.pt || (st.pt === 'c' ? p.circ : p.fb))) ? '' : 'disabled'}><b>${l}</b>${d ? `<span>${d}</span>` : '<span>Cualquier nivel</span>'}</button>`).join('')}</div>
  <p class="flabel">Formato</p>
  <div class="seg">${[['', 'Todos'], ['c', 'En circuito'], ['f', 'Fullbody']].map(([k, l]) => pill('pFmt', k, (st.pt || '') === k, l, null, k && (st.pt || '') !== k && !base.some(p => (!st.pl || p.lvl === st.pl) && (k === 'c' ? p.circ : p.fb)))).join('')}</div>
  ${about.map(x => `<p class="note">${x}</p>`).join('')}</section>
  ${undo && undo.kind === 'ses' ? '<div class="btns"><button class="btn" data-a="undo">Deshacer</button></div>' : ''}
  <div class="wkh plh" style="margin-bottom:4px"><h3 aria-level="2">${list.length} ${list.length === 1 ? 'plan' : 'planes'}</h3></div>
  <p class="note" style="margin:0 0 12px">Para personas sin lesiones. Si notas dolor articular, para y consulta a un profesional.</p>
  ${list.slice(0, st.pN || PAGE).map(p => { const pend = ses.filter(s => s.planRun === p.id && s.date >= today() && !s.fin).length;
    const S2 = p.ses.map(x => ({x, items: x.items.map(planItem)})), all = S2.flatMap(y => y.items);
    const mins = S2.map(({x, items}) => estMin(items, x.type === 'circ', x.rounds, x.restEx, x.restRound)), avg = Math.round(mins.reduce((a, b) => a + b, 0) / mins.length / 5) * 5;
    const need = [...new Set(p.ses.flatMap(x => x.items).map(s => { const [mt, nm] = String(s).split('|'); const e = EX.find(x => x.mat === mt && x.name === nm); return e && !eqOn(e) ? e.name : null; }).filter(Boolean))];
    return `<article class="tpl pl big"><div class="tags"><span class="lv${p.lvl}">${LVL[p.lvl]}</span><span>${esc(p.disc === 'Musculación' ? p.sub : discN(p.disc) + ' · ' + p.sub)}</span>${p.circ ? '<span>Circuito</span>' : ''}${p.fb ? '<span>Fullbody</span>' : ''}</div>
    <h2>${esc(p.name)}</h2>
    ${factsOf([[p.dias, p.dias === 1 ? 'día por semana' : 'días por semana'], [p.semanas, 'semanas'], ['≈' + avg, 'min']])}
    <div class="imgs">${thumbsOf(all)}</div>
    <p class="desc">${esc(p.desc)}</p>
    ${need.length ? `<p class="need">Necesitas: ${esc(need.join(', '))}</p>` : ''}
    <div class="btns"><button class="btn p" data-a="planSched" data-id="${p.id}">Programar plan</button><button class="btn" data-a="planSave" data-id="${p.id}">Guardar en mis entrenos</button>${pend ? `<button class="btn" data-a="planUnsched" data-id="${p.id}">${pend === 1 ? 'Quitar 1 sesión pendiente' : `Quitar ${pend} sesiones pendientes`}</button>` : ''}</div>
    <details data-lazy="${p.id}"><summary>Ver ${p.ses.length === 1 ? 'la sesión' : `las ${p.ses.length} sesiones`}</summary></details>
    <details><summary>Cómo progresar</summary><ul>${p.prog.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details></article>`; }).join('') || '<p class="empty">No hay planes con estos filtros. Prueba con otro nivel o formato.</p>'}
  ${list.length > (st.pN || PAGE) ? `<div class="btns more"><button class="btn" data-a="pMore" id="p-more">Mostrar más planes (quedan ${list.length - (st.pN || PAGE)})</button></div>` : ''}`;
  // al acercarte al final de la lista se cargan más planes solos
  const mb = $('p-more'); if (mb && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); A.pMore(); } }, {rootMargin: '600px'}); io.observe(mb); }
}
// las sesiones de cada plan se dibujan solo al abrir "Ver sesiones"
const planSesHtml = p => { const S2 = p.ses.map(x => ({x, items: x.items.map(planItem)})); return S2.map(({x, items}) => `<div class="sesh"><b>${esc(x.name)}</b>${x.type === 'circ' ? `<span class="badge">Circuito · ${x.rounds} vueltas</span>` : ''}<span class="note">≈${estMin(items, x.type === 'circ', x.rounds, x.restEx, x.restRound)} min</span></div>${exList(items, x.type === 'circ')}`).join(''); };
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.lazy && d.open && !d.dataset.done) { const p = PLANES.find(x => x.id === d.dataset.lazy); if (p) { d.insertAdjacentHTML('beforeend', planSesHtml(p)); d.dataset.done = '1'; } } }, true);
function sheetPlanSched() {
  const p = PLANES.find(x => x.id === st.planId);
  const nextMon = (() => { const d = new Date(); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); return ymd(d); })();
  $('sh-t').textContent = 'Programar plan';
  $('sh-b').innerHTML = `<p class="sub"><b>${esc(p.name)}</b> · ${LVL[p.lvl]} · recomendado ${p.dias} días por semana.</p>
  <div class="form"><label class="l">Empieza el<input class="f" type="date" id="pp-date" min="${today()}" value="${nextMon}"></label><label class="l">Semanas<input class="f" id="pp-weeks" inputmode="numeric" value="${p.semanas}"></label></div>
  <p class="l" style="margin:14px 0 6px;color:var(--mut);font-size:14px">Días de entreno</p>
  <div class="wds">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => `<label><input type="checkbox" id="pp-d${i + 1}" ${p.wd.includes(i + 1) ? 'checked' : ''}>${d}</label>`).join('')}</div>
  ${(L => L.length ? `<label class="l" style="margin-top:14px">Máquina de cardio<select class="f" id="pp-mq"><option value="">${L.length > 1 ? 'Las del plan (' + esc(L.join(', ')) + ')' : esc(L[0]) + ' (la del plan)'}</option>${CMQ().filter(e => !L.includes(e.name) || L.length > 1).map(e => `<option value="${esc(e.name)}">${esc(e.name)}</option>`).join('')}</select></label><p class="note" style="margin:4px 0 0">Cada sesión usa una sola máquina. Elige la tuya y se usará en todo el plan.</p>` : '')(planMq(p))}
  <p class="note" style="margin-top:12px">Las sesiones (${p.ses.map(x => esc(x.name)).join(', ')}) se reparten por orden en los días elegidos, y las series o vueltas suben según la progresión del plan. Te recomiendo descansar al menos un día entre sesiones duras.</p>`;
  $('sh-f').innerHTML = '<button class="btn" data-a="closeSheet">Cancelar</button><button class="btn p" data-a="planGo">Programar</button>';
}

function viewTpl(v) {
  $('title').textContent = 'Entrenos'; $('back').hidden = true;
  if (st.tplView === 'plans') return viewPlans(v);
  const make = `<h3 id="crear">${tpls.length ? 'Crear otro' : 'Crea tu primer entreno'}</h3><div class="mk">
    <button class="mkb main" data-a="genOpen"><i aria-hidden="true">✨</i><span><b>Con el asistente</b><span>Responde unas preguntas y te propone un entreno o un programa de varias semanas.</span></span></button>
    <button class="mkb" data-a="custTog"><i aria-hidden="true">🛠️</i><span><b>A mi medida</b><span>Tú eliges ejercicios, series y kilos.</span></span></button>
    <button class="mkb" data-a="sportOpen"><i aria-hidden="true">⚽</i><span><b>Actividad deportiva</b><span>Pádel, fútbol, senderismo…</span></span></button></div>
    <div class="btns"><button class="btn" data-a="impOpen">Importar un entreno compartido</button></div>`;
  v.innerHTML = `${tplTabs('mine')}
  ${undo && undo.kind === 'tpl' ? '<div class="btns" style="margin:0 0 14px"><button class="btn" data-a="undo">Deshacer borrado</button></div>' : ''}
  ${tpls.length ? '<div class="btns" style="margin:0 0 14px"><button class="btn" data-a="mkGo">＋ Crear otro entreno</button></div>' : ''}
  ${tpls.length ? tpls.map(t => { const c = t.type === 'circ', mus = [...new Set(t.items.map(p => p.m))], nS = c ? t.rounds : t.items.reduce((a, p) => a + (parseInt(p.s) || 3), 0);
    return `<article class="tpl pl big"><div class="tags"><span>${c ? 'En circuito' : 'Por series'}</span>${mus.slice(0, 3).map(m => `<span>${esc(m)}</span>`).join('')}${mus.length > 3 ? `<span>+${mus.length - 3}</span>` : ''}</div>
    <h2>${esc(t.name)}</h2>
    ${factsOf([[t.items.length, t.items.length === 1 ? 'ejercicio' : 'ejercicios'], [nS, c ? (+nS === 1 ? 'vuelta' : 'vueltas') : (nS === 1 ? 'serie' : 'series')], ['≈' + estMin(t.items, c, t.rounds, t.restEx, t.restRound), 'min']])}
    <div class="imgs">${thumbsOf(t.items)}</div>
    <div class="btns"><button class="btn p" data-a="tplStart" data-id="${t.id}">▶ Empezar hoy</button><button class="btn" data-a="tplSched" data-id="${t.id}">Programar</button><button class="btn" data-a="tplEdit" data-id="${t.id}">Editar</button></div>
    <details><summary>Ver ejercicios</summary>${exList(t.items, c)}</details>
    <details><summary>Más opciones</summary><div class="btns"><button class="btn" data-a="tplShare" data-id="${t.id}">Compartir</button><button class="btn" data-a="tplDup" data-id="${t.id}">Duplicar</button><button class="btn" data-a="tplDel" data-id="${t.id}">Borrar</button></div></details></article>`; }).join('') : ''}
  ${make}
  ${tpls.length ? '' : '<p class="note" style="margin-top:14px">También puedes guardar uno de los planes ya hechos: están en la pestaña «Planes».</p>'}`;
}


