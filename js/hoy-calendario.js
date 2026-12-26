/* ---------- Hoy ---------- */
const isDone = s => !!s.fin || (setsAll(s) > 0 && setsDone(s) === setsAll(s));
function viewHoy(v) {
  $('title').textContent = 'Hoy'; $('back').hidden = true;
  const t = today(), m0 = monday(t), week = [...Array(7)].map((_, i) => addDays(m0, i));
  const byDay = {}; ses.forEach(s => (byDay[s.date] = byDay[s.date] || []).push(s));
  const todayS = (byDay[t] || []).slice().sort((a, b) => isDone(a) - isDone(b));
  const wS = ses.filter(s => s.date >= m0 && s.date <= week[6]), wDone = wS.filter(isDone).length;
  const last3 = ses.filter(s => s.date <= t && isDone(s) && setsDone(s)).sort((a, b) => b.date.localeCompare(a.date) || (b.fin || 0) - (a.fin || 0)).slice(0, 3);
  const next = ses.filter(s => s.date > t && !isDone(s)).sort((a, b) => a.date.localeCompare(b.date))[0];
  const dstr = nice(t, {weekday: 'long', day: 'numeric', month: 'long'});
  let hero;
  if (todayS.length) {
    const s = todayS.find(x => !isDone(x)) || todayS[0], dn = setsDone(s), all = setsAll(s), fin = isDone(s);
    hero = `<div class="hero"><span class="kick">${fin ? 'Entreno de hoy hecho' : s.t0 ? 'En marcha' : 'Entreno de hoy'}</span><h2>${esc(s.name)}</h2>
      <div class="note">${s.sport ? `Actividad deportiva · ${esc(s.items[0]?.sets[0]?.r || '')} min${fin ? ' · hecha' : ''}` : `${s.items.length} ${s.items.length === 1 ? 'ejercicio' : 'ejercicios'} · ${dn}/${all} series`}${s.circ ? ' · ' + esc(s.circ.rounds) + ' vueltas' : ''}${s.time ? ' · ' + esc(s.time) : ''}</div>
      <div class="imgs">${s.items.slice(0, 7).map(it => thumb(it.ex, it.v)).join('')}</div>
      ${dn && all ? `<div class="hbar" aria-hidden="true"><i style="width:${Math.round(dn / all * 100)}%"></i></div>` : ''}
      <div class="btns" style="margin:0"><button class="btn" data-a="hoyGo" data-id="${s.id}">${fin ? 'Ver resumen' : s.t0 || s.acc || dn ? 'Continuar' : '▶ Empezar entreno'}</button>${!fin && !s.t0 && !s.acc && !dn ? `<button class="btn g" data-a="postpone" data-id="${s.id}">Posponer a mañana</button>` : ''}</div>${undo && undo.kind === 'ses' ? '<div class="btns" style="margin:8px 0 0"><button class="btn g" data-a="undo">Deshacer</button></div>' : ''}</div>
      ${todayS.length > 1 ? `<div class="list">${todayS.filter(x => x !== s).map(x => `<button class="row" data-a="hoyGo" data-id="${x.id}"><span class="t"><b>${esc(x.name)}</b><span>${isDone(x) ? 'Hecho' : setsDone(x) + '/' + setsAll(x) + ' series'}</span></span><span class="go">›</span></button>`).join('')}</div>` : ''}`;
  } else if (!ses.length && !tpls.length) {
    hero = `<div class="hero"><span class="kick">Bienvenido a Valhalla</span><h2>Empieza en 3 pasos</h2>
      <ol class="steps3"><li>Elige un plan hecho para tu material y nivel, o crea tu propio entreno.</li><li>Prográmalo en el calendario los días que vas a entrenar.</li><li>Cada día abre esta pantalla y pulsa Empezar.</li></ol>
      <div class="btns"><button class="btn" data-a="goPlans">Ver planes</button><button class="btn g" data-a="goTab" data-n="ej">Crear mi entreno</button></div></div>`;
  } else {
    hero = `<div class="hero rest"><span class="kick">Hoy</span><h2>Día libre</h2><div class="note">${next ? `Próximo entreno: <b>${esc(next.name)}</b>, ${esc(nice(next.date, {weekday: 'long', day: 'numeric', month: 'short'}))}.` : 'No tienes entrenos programados.'} ¿Te apetece entrenar igualmente?</div>
      <div class="btns">${next ? `<button class="btn" data-a="pullNext" data-id="${next.id}">▶ Adelantarlo a hoy</button>` : ''}${tpls.length ? `<button class="btn ${next ? 'g' : ''}" data-a="pickToday">Hacer un entreno guardado</button>` : next ? '' : '<button class="btn" data-a="goPlans">Ver planes</button>'}<button class="btn g" data-a="freeSes">Entreno libre</button></div></div>`;
  }
  const lb = [...body].filter(x => has(x, 'peso')).sort((a, b) => a.date.localeCompare(b.date)).pop();
  const hkCard = cfg.hkOn && cfg.hkSkip !== t && !body.some(x => x.date === t && x.nota === 'Salud') ? `<div class="banner hk"><span>❤️ <b>Datos de Salud de hoy</b><br>Si el Atajo ya se ha ejecutado, impórtalos con un toque.</span><div class="btns" style="margin:0"><button class="btn p" data-a="hkPaste">Importar</button><button class="btn" data-a="hkSkip">Hoy no</button></div></div>` : '';
  v.innerHTML = `<p class="hello">${esc(dstr.charAt(0).toUpperCase() + dstr.slice(1))}</p>${hkCard}${hero}
  <section class="wk"><div class="wkh"><h3>Esta semana</h3>${wS.length ? `<span><b>${wDone}</b> de ${wS.length} ${wS.length === 1 ? 'sesión hecha' : 'sesiones hechas'}</span>` : '<span>Sin sesiones todavía</span>'}</div>
  ${wS.length ? `<div class="wkb" aria-hidden="true"><i style="width:${Math.round(wDone / wS.length * 100)}%"></i></div>` : ''}
  <div class="week">${week.map((d, i) => { const l = byDay[d] || []; const ok = l.length && l.every(isDone), cls = l.length ? (ok ? 'done' : 'plan') : ''; return `<button data-a="hoyDay" data-d="${d}" class="${cls} ${d === t ? 'today' : ''}"><span class="oculto">${esc(nice(d, {weekday: 'long', day: 'numeric'}))}${l.length ? ', ' + l.length + (l.length === 1 ? ' sesión' : ' sesiones') + (ok ? ', hecho' : '') : ''}</span><small aria-hidden="true">${'LMXJVSD'[i]}</small><b aria-hidden="true">${parse(d).getDate()}</b><i aria-hidden="true">${ok ? '✓' : ''}</i></button>`; }).join('')}</div>
  ${wS.length ? `<div class="agenda">${week.map((d, i) => (byDay[d] || []).map((x, j) => { const fin = isDone(x), past = d < t && !fin; return `<button class="agr ${fin ? 'ok' : past ? 'miss' : ''}" data-a="hoyGo" data-id="${x.id}"><span class="ad ${d === t ? 'hoy' : ''}">${j ? '' : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][i]}</span><span class="t"><b>${esc(x.name)}</b><span>${fin ? '✓ Hecho' : past ? 'Sin completar · ' + setsDone(x) + '/' + setsAll(x) + ' series' : x.items.length + (x.items.length === 1 ? ' ejercicio' : ' ejercicios') + (x.time ? ' · ' + esc(x.time) : '')}</span></span><span class="go">›</span></button>`; }).join('')).join('')}</div>` : ''}</section>
  ${ses.length ? `
  <h3>Últimos entrenos</h3>
  ${last3.length ? `<div class="list">${last3.map(x => { const r = sesSummary(x), du = elapsed(x), bits = [[r.sets, r.sets === 1 ? 'serie' : 'series']]; if (r.vol) bits.push([fmt(r.vol), 'kg']); if (r.cmin) bits.push([fmt(r.cmin), 'min de cardio']); if (r.bw && !r.vol) bits.push([fmt(r.bw), 'kg con tu peso']); if (du > 60) bits.push([Math.round(du / 60), 'min']);
    return `<button class="row lw" data-a="hoyGo" data-id="${x.id}"><span class="t"><b>${esc(x.name)}</b><span>${esc(nice(x.date, {weekday: 'long', day: 'numeric', month: 'short'}))}</span><span class="lws">${bits.map(([n, u]) => `<span><strong>${n}</strong> ${u}</span>`).join('')}</span></span><span class="go">›</span></button>`; }).join('')}</div>` : '<p class="empty">Cuando termines un entreno, aquí verás su resumen.</p>'}` : ''}
  ${next && todayS.length ? `<h3>Próximo</h3><div class="list"><button class="row" data-a="hoyGo" data-id="${next.id}"><span class="t"><b>${esc(next.name)}</b><span>${esc(nice(next.date, {weekday: 'long', day: 'numeric', month: 'short'}))} · ${nEj(next)}</span></span><span class="go">›</span></button></div>` : ''}
  <h3>Cuerpo</h3>
  <div class="list"><button class="row" data-a="goBody"><span class="t"><b>${lb ? fmt(num(lb.peso), 1) + ' kg' : 'Sin mediciones'}</b><span>${lb ? 'Última medición: ' + esc(nice(lb.date, {day: 'numeric', month: 'short'})) : 'Apunta tu peso para ver tu evolución'}</span></span><span class="go">›</span></button></div>`;
}

/* ---------- Calendario y sesiones ---------- */
const setsDone = s => s.items.reduce((a, it) => a + it.sets.filter(x => x.d).length, 0);
const setsAll = s => s.items.reduce((a, it) => a + it.sets.length, 0);

const nEj = s => s.items.length + (s.items.length === 1 ? ' ejercicio' : ' ejercicios');
function viewCal(v) {
  $('title').textContent = 'Calendario';
  if (st.open) return viewSes(v);
  $('back').hidden = true;
  const [y, m] = st.month.split('-').map(Number);
  const first = new Date(y, m - 1, 1), start = new Date(y, m - 1, 1 - (first.getDay() + 6) % 7);
  const cells = [];
  const dias = Math.ceil(((first.getDay() + 6) % 7 + new Date(y, m, 0).getDate()) / 7) * 7;
  for (let i = 0; i < dias; i++) { const d = new Date(start); d.setDate(start.getDate() + i); cells.push(ymd(d)); }
  const byDay = {}; ses.forEach(s => (byDay[s.date] = byDay[s.date] || []).push(s));
  const dayS = (byDay[st.day] || []), full = s => !!s.fin || (setsAll(s) > 0 && setsDone(s) === setsAll(s));
  const mes = ses.filter(s => s.date.slice(0, 7) === st.month), hechas = mes.filter(full).length;
  v.innerHTML = `<section class="wk calw"><div class="mhead"><button class="mini" data-a="mPrev" aria-label="Mes anterior">‹</button><h2>${esc(first.toLocaleDateString('es-ES', {month: 'long'}) + ' ' + y)}</h2><button class="btn" data-a="mToday">Hoy</button><button class="mini" data-a="mNext" aria-label="Mes siguiente">›</button></div>
  <div class="cal">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => `<div class="wd">${d}</div>`).join('')}
  ${cells.map(c => { const list = byDay[c] || [];
    const cls = list.length ? (list.every(full) ? 'done' : 'plan') : '';
    return `<button data-day="${c}" class="${cls} ${c.slice(0, 7) !== st.month ? 'out' : ''} ${c === today() ? 'today' : ''} ${c === st.day ? 'sel' : ''}" aria-pressed="${c === st.day}" aria-label="${esc(nice(c, {weekday: 'long', day: 'numeric', month: 'long'}))}${list.length ? ', ' + list.length + (list.length === 1 ? ' sesión' : ' sesiones') + (cls === 'done' ? ', hecho' : '') : ''}"><b>${parse(c).getDate()}</b><span class="dots">${cls === 'done' && list.length === 1 ? '✓' : list.map(() => '<i></i>').join('')}</span></button>`; }).join('')}</div>
  <p class="note calr">${mes.length ? `Este mes: <b>${hechas}</b> de ${mes.length} ${mes.length === 1 ? 'sesión hecha' : 'sesiones hechas'}` : 'Sin sesiones este mes'}</p></section>
  <h3 class="cap">${esc(nice(st.day, {weekday: 'long', day: 'numeric', month: 'long'}))}</h3>
  ${dayS.length ? `<div class="list">${dayS.map(s => `<button class="row" data-open="${s.id}"><span class="t"><b>${esc(s.name)}</b><span>${full(s) ? '<strong class="okt">✓ Hecho</strong> · ' : ''}${nEj(s)} · ${setsDone(s)} de ${setsAll(s)} series</span></span><span class="go">›</span></button>`).join('')}</div>` : '<p class="empty" style="padding:0 0 8px">Día libre. Puedes añadir un entreno.</p>'}
  <div class="btns cbt">${undo && undo.kind === 'ses' ? '<button class="btn p" data-a="undo">Deshacer borrado</button>' : ''}${tpls.length ? '<button class="btn p" data-a="assignTpl">＋ Añadir uno de mis entrenos</button>' : ''}${plan.length ? `<button class="btn" data-a="schedHere">Programar mi rutina aquí (${plan.length})</button>` : ''}<button class="btn ${tpls.length ? '' : 'p'}" data-a="newSes">＋ Sesión vacía</button>${dayS.length ? '<button class="btn" data-a="icsDay">Crear aviso</button>' : ''}</div>
  ${upcoming()}
  <details class="det"><summary>Avisos en el iPhone</summary>
  <p class="sub">Los avisos se crean en el Calendario del iPhone, que te manda la notificación a la hora indicada los días con entreno, aunque esta app esté cerrada.</p>
  <div class="form"><label class="l">Hora del entreno<input class="f" type="time" id="al-time" value="${esc(cfg.al.time)}"></label>
    <label class="l">Avisar<select class="f" id="al-before">${[[0, 'A esa hora'], [10, '10 min antes'], [15, '15 min antes'], [30, '30 min antes'], [60, '1 hora antes'], [120, '2 horas antes']].map(([n, l]) => `<option value="${n}" ${n === +cfg.al.before ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
  <div class="btns"><button class="btn p" data-a="icsAll">Añadir avisos de las próximas sesiones</button></div>
  <div id="ics-out"></div>
  <p class="note">Cada sesión usa su propia hora si se la pones al abrirla. Si cambias o añades sesiones, vuelve a pulsar el botón: el iPhone actualiza los avisos que ya tenía.</p></details>
  ${ses.some(s => s.date >= today()) ? '<button class="linkb" data-a="bulkOpen">Borrar varias sesiones…</button>' : ''}`;
}

/* ---------- avisos (.ics para el Calendario del iPhone) ---------- */
const icsEsc = t => String(t).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
function icsFor(list) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ev = list.map(s => {
    const t = (s.time || cfg.al.time || '18:00').split(':'), d = s.date.replace(/-/g, '');
    const desc = s.items.map(it => `${it.name} (${it.v})`).join('\n') + (s.circ ? `\nCircuito: ${s.circ.rounds} vueltas` : '');
    return ['BEGIN:VEVENT', `UID:${s.id}@entreno`, `DTSTAMP:${stamp}`, `DTSTART:${d}T${pad(+t[0])}${pad(+t[1] || 0)}00`, 'DURATION:PT1H',
      `SUMMARY:${icsEsc('Toca entrenar: ' + s.name)}`, `DESCRIPTION:${icsEsc(desc)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc('Toca entrenar: ' + s.name)}`, `TRIGGER:-PT${+cfg.al.before || 0}M`, 'END:VALARM', 'END:VEVENT'].join('\r\n');
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Entreno//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...ev, 'END:VCALENDAR'].join('\r\n');
}
function offerIcs(list) {
  const out = $('ics-out');
  if (!list.length) return toast('No hay sesiones pendientes para avisar');
  const txt = icsFor(list), url = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt);
  const box = out || $('view');
  box.insertAdjacentHTML('beforeend', `<div class="banner" style="margin-top:12px"><span>${list.length} ${list.length === 1 ? 'aviso listo' : 'avisos listos'}. Ábrelo y pulsa “Añadir todo” en el Calendario.</span><a class="btn p" style="display:inline-flex;align-items:center;text-decoration:none" href="${url}">Abrir en Calendario</a><button class="btn" data-a="icsShare">Compartir archivo</button></div>`);
  offerIcs.txt = txt;
}

function upcoming() {
  const t = today(), next = ses.filter(s => s.date > t && s.date !== st.day && setsDone(s) < setsAll(s)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  if (!next.length) return '';
  return `<h3>Próximas sesiones</h3><div class="list">${next.map(s => `<button class="row" data-open="${s.id}"><span class="t"><b>${esc(s.name)}</b><span>${esc(nice(s.date))} · ${nEj(s)}</span></span><span class="go">›</span></button>`).join('')}</div>`;
}

