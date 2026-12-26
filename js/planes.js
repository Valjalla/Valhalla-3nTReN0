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
function viewPlans(v) {
  if (!st.pd) st.pm = null;
  const base = PLANES.filter(p => (!st.pd || p.disc === st.pd) && (!st.pm || p.sub === st.pm));
  const list = base.filter(p => (!st.pl || p.lvl === st.pl) && (!st.pt || (st.pt === 'c' ? p.circ : p.fb)));
  const cnt = f => PLANES.filter(f).length;
  const subs = st.pd ? PLAN_SUBS[st.pd].filter(s => cnt(p => p.disc === st.pd && p.sub === s)) : [];
  v.innerHTML = `<div class="seg"><button data-a="tplTab" data-n="mine">Mis entrenos</button><button data-a="tplTab" data-n="plans" class="on">Planes predeterminados</button></div>
  <p class="sub">Para personas sin lesiones. Si notas dolor articular, para y consulta a un profesional.</p>
  <details class="det"><summary>¿Cuál es mi nivel?</summary><p class="sub">Principiante: menos de 6 meses entrenando. Intermedio: de 6 meses a 2 años. Avanzado: más de 2 años.</p></details>
  <p class="flabel">1. Tipo de entreno</p>
  <div class="seg"><button data-a="pDisc" data-n="" class="${!st.pd ? 'on' : ''}">Todos</button>${PLAN_DISC.map(d => `<button data-a="pDisc" data-n="${esc(d)}" class="${st.pd === d ? 'on' : ''}">${esc(discN(d))}<small>${cnt(p => p.disc === d)}</small></button>`).join('')}</div>
  ${st.pd ? `<p class="note" style="margin:-6px 0 10px">${({'Musculación': 'Planes de fuerza para ganar músculo y fuerza, por series o en circuito.', 'Musculación + cardio': 'Fuerza primero y después un bloque de cardio, en la misma sesión.', 'Cardio': 'Resistencia y corazón: carrera, bici, máquinas o sin material.', 'Pilates': 'Control del core, postura y movilidad, en suelo o con accesorios.'})[st.pd] || ''}</p>` : ''}
  ${st.pd ? `<p class="flabel">2. Material</p>
  <div class="seg"><button data-a="pFilt" data-n="" class="${!st.pm ? 'on' : ''}">Todo</button>${subs.map(s => `<button data-a="pFilt" data-n="${esc(s)}" class="${st.pm === s ? 'on' : ''}">${esc(s)}<small>${cnt(p => p.disc === st.pd && p.sub === s)}</small></button>`).join('')}</div>` : ''}
  <p class="flabel">${st.pd ? '3' : '2'}. Nivel</p>
  <div class="seg">${[0, 1, 2, 3].map(l => { const n = l ? base.filter(p => p.lvl === l).length : base.length; return `<button data-a="pLvl" data-n="${l}" class="${(st.pl || 0) === l ? 'on' : ''}" ${n ? '' : 'disabled'}>${l ? LVL[l] : 'Todos'}<small>${n}</small></button>`; }).join('')}</div>
  ${st.pl ? `<p class="note" style="margin:-6px 0 10px">${['', 'Para empezar o volver tras un parón: ejercicios sencillos y menos volumen.', 'Con 6 meses a 2 años entrenando: más series y variantes más exigentes.', 'Más de 2 años: volumen alto y progresiones difíciles.'][st.pl]}</p>` : ''}
  <details class="det" ${st.pt ? 'open' : ''}><summary>Formato: ${st.pt === 'c' ? 'en circuito' : st.pt === 'f' ? 'fullbody' : 'todos'}</summary><div class="seg" style="margin:0">${[['', 'Todos'], ['c', 'En circuito'], ['f', 'Fullbody']].map(([k, l]) => `<button data-a="pFmt" data-n="${k}" class="${(st.pt || '') === k ? 'on' : ''}">${l}</button>`).join('')}</div>${st.pt ? `<p class="note" style="margin:6px 0 0">${st.pt === 'c' ? 'Ejercicios seguidos con poco descanso, repetidos por vueltas: más intensidad cardiovascular en menos tiempo.' : 'Todo el cuerpo en cada sesión, ideal si entrenas 2 o 3 días por semana.'}</p>` : ''}</details>
  <p class="note">${list.length} ${list.length === 1 ? 'plan' : 'planes'}</p>
  ${list.slice(0, st.pN || PAGE).map(p => { const pend = ses.filter(s => s.planRun === p.id && s.date >= today() && !s.fin).length;
    const S2 = p.ses.map(x => ({x, items: x.items.map(planItem)})), all = S2.flatMap(y => y.items);
    const mins = S2.map(({x, items}) => estMin(items, x.type === 'circ', x.rounds, x.restEx, x.restRound)), avg = Math.round(mins.reduce((a, b) => a + b, 0) / mins.length / 5) * 5;
    return `<div class="tpl pl"><b>${esc(p.name)}</b>
    <div class="tags"><span class="lv${p.lvl}">${LVL[p.lvl]}</span><span>${esc(p.disc === 'Musculación' ? p.sub : discN(p.disc) + ' · ' + p.sub)}</span>${p.circ ? '<span>Circuito</span>' : ''}${p.fb ? '<span>Fullbody</span>' : ''}${(n => n.length ? `<span class="need">Necesita: ${esc(n.join(', '))}</span>` : '')([...new Set(p.ses.flatMap(x => x.items).map(s => { const [mt, nm] = String(s).split('|'); const e = EX.find(x => x.mat === mt && x.name === nm); return e && !eqOn(e) ? e.name : null; }).filter(Boolean))])}</div>
    <div class="stats"><div><b>${p.dias}</b><span>días/sem</span></div><div><b>${p.semanas}</b><span>semanas</span></div><div><b>${p.ses.length}</b><span>${p.ses.length === 1 ? 'sesión' : 'sesiones'}</span></div><div><b>≈${avg}</b><span>min</span></div></div>
    <div class="imgs">${thumbsOf(all)}</div>
    <p class="desc">${esc(p.desc)}</p>
    <details data-lazy="${p.id}"><summary>Ver sesiones (${p.ses.length})</summary></details>
    <details><summary>Progresión</summary><ul>${p.prog.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
    <div class="btns"><button class="btn p" data-a="planSched" data-id="${p.id}">Programar plan</button><button class="btn" data-a="planSave" data-id="${p.id}">Guardar en mis entrenos</button>${pend ? `<button class="btn" data-a="planUnsched" data-id="${p.id}">Quitar ${pend} sesiones pendientes</button>` : ''}</div></div>`; }).join('') || '<p class="empty">No hay planes con estos filtros.</p>'}
  ${list.length > (st.pN || PAGE) ? `<div class="btns more"><button class="btn" data-a="pMore" id="p-more">Mostrar más planes (quedan ${list.length - (st.pN || PAGE)})</button></div>` : ''}
  ${undo && undo.kind === 'ses' ? '<div class="btns"><button class="btn" data-a="undo">Deshacer</button></div>' : ''}`;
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
  <div class="form"><label class="l">Empieza el<input class="f" type="date" id="pp-date" value="${nextMon}"></label><label class="l">Semanas<input class="f" id="pp-weeks" inputmode="numeric" value="${p.semanas}"></label></div>
  <p class="l" style="margin:14px 0 6px;color:var(--mut);font-size:14px">Días de entreno</p>
  <div class="wds">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => `<label><input type="checkbox" id="pp-d${i + 1}" ${p.wd.includes(i + 1) ? 'checked' : ''}>${d}</label>`).join('')}</div>
  ${(L => L.length ? `<label class="l" style="margin-top:14px">Máquina de cardio<select class="f" id="pp-mq"><option value="">${L.length > 1 ? 'Las del plan (' + esc(L.join(', ')) + ')' : esc(L[0]) + ' (la del plan)'}</option>${CMQ().filter(e => !L.includes(e.name) || L.length > 1).map(e => `<option value="${esc(e.name)}">${esc(e.name)}</option>`).join('')}</select></label><p class="note" style="margin:4px 0 0">Cada sesión usa una sola máquina. Elige la tuya y se usará en todo el plan.</p>` : '')(planMq(p))}
  <p class="note" style="margin-top:12px">Las sesiones (${p.ses.map(x => esc(x.name)).join(', ')}) se reparten por orden en los días elegidos, y las series o vueltas suben según la progresión del plan. Te recomiendo descansar al menos un día entre sesiones duras.</p>`;
  $('sh-f').innerHTML = '<button class="btn" data-a="closeSheet">Cancelar</button><button class="btn p" data-a="planGo">Programar</button>';
}

function viewTpl(v) {
  $('title').textContent = st.tplView === 'plans' ? 'Planes predeterminados' : 'Mis entrenos'; $('back').hidden = true;
  if (st.tplView === 'plans') return viewPlans(v);
  v.innerHTML = `<div class="seg"><button data-a="tplTab" data-n="mine" class="on">Mis entrenos</button><button data-a="tplTab" data-n="plans">Planes predeterminados</button></div><p class="sub">Monta un entreno una vez y repítelo cuando quieras: empiézalo hoy o prográmalo en el calendario.</p>
  <button class="gencta" data-a="genOpen"><span class="gt"><b>✨ Crear con el asistente</b><span>Responde unas preguntas y te propone un entreno suelto o un programa de varias semanas (full body, torso / pierna, PPL, Hyrox…).</span></span><span class="ga">Empezar ›</span></button>
  <button class="gencta own" data-a="custTog"><span class="gt"><b>🛠️ Crear entreno personalizado</b><span>Eliges tú cada ejercicio, su variante, series, repeticiones y kilos.</span></span><span class="ga">Empezar ›</span></button><button class="gencta own sport" data-a="sportOpen"><span class="gt"><b>⚽ Actividad deportiva</b><span>Pádel, fútbol, tenis, senderismo… Regístrala hoy o prográmala, con su duración.</span></span><span class="ga">Elegir ›</span></button>
  <div class="btns" style="margin-bottom:14px"><button class="btn" data-a="impOpen">Importar un entreno compartido</button>${undo && undo.kind === 'tpl' ? '<button class="btn" data-a="undo">Deshacer borrado</button>' : ''}</div>
  ${tpls.length ? tpls.map(t => { const c = t.type === 'circ', mus = [...new Set(t.items.map(p => p.m))];
    return `<div class="tpl"><b>${esc(t.name)}</b>
    <div class="pl"><div class="tags">${c ? `<span>Circuito · ${esc(t.rounds)} vueltas</span>` : '<span>Por series</span>'}${mus.slice(0, 4).map(m => `<span>${esc(m)}</span>`).join('')}${mus.length > 4 ? `<span>+${mus.length - 4}</span>` : ''}</div></div>
    <div class="stats"><div><b>${t.items.length}</b><span>ejercicios</span></div><div><b>${c ? esc(t.rounds) : t.items.reduce((a, p) => a + (parseInt(p.s) || 3), 0)}</b><span>${c ? 'vueltas' : 'series'}</span></div><div><b>≈${estMin(t.items, c, t.rounds, t.restEx, t.restRound)}</b><span>min</span></div><div><b>${mus.length}</b><span>${mus.length === 1 ? 'grupo' : 'grupos'}</span></div></div>
    <div class="imgs">${thumbsOf(t.items)}</div>
    <details class="pl"><summary>Ver ejercicios (${t.items.length})</summary>${exList(t.items, c)}</details>
    <div class="btns"><button class="btn p" data-a="tplStart" data-id="${t.id}">▶ Empezar hoy</button><button class="btn" data-a="tplSched" data-id="${t.id}">Programar</button><button class="btn" data-a="tplShare" data-id="${t.id}">Compartir</button><button class="btn" data-a="tplEdit" data-id="${t.id}">Editar</button><button class="btn" data-a="tplDup" data-id="${t.id}">Duplicar</button><button class="btn" data-a="tplDel" data-id="${t.id}">Borrar</button></div></div>`; }).join('')
  : '<p class="empty">Aún no tienes entrenos guardados. Crea uno con los botones de arriba, guarda uno de los Planes predeterminados o importa uno que te compartan.</p>'}`;
}


