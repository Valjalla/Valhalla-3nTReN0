/* ---------- Progreso ---------- */
function doneSets(from) {
  const out = [], t = today();
  ses.forEach(s => { if ((from && s.date < from) || s.date > t) return;
    s.items.forEach(it => it.sets.forEach(x => { if (x.d) { out.push({date: s.date, sid: s.id, it: x.v || x.ex ? {...it, v: x.v || it.v, ...(x.ex ? {ex: x.ex, name: x.name, m: x.m, mat: x.mat} : {})} : it, r: num(x.r), k: num(x.k)}); if (x.r2 !== undefined && (x.r2 !== '' || x.k2)) out.push({date: s.date, sid: s.id, it, r: num(x.r2), k: num(x.k2), extra: true}); } })); });
  return out;
}

const bkHtml = () => { const f = LS.getItem('entreno.copia'), des = undo && undo.kind === 'bk'; return `<h3 aria-level="2">Tus datos</h3><details class="det" ${des ? 'open' : ''}><summary>Copia de seguridad</summary>
  <p class="sub">Tus datos se guardan solo en este móvil. Haz una copia de vez en cuando para no perderlos.</p>
  <p class="note"><b>${f ? 'Última copia: ' + esc(nice(f, {day: 'numeric', month: 'long', year: 'numeric'})) : 'Aún no has hecho ninguna copia aquí.'}</b></p>
  <div class="btns cbt"><button class="btn p" data-a="bkFile">Guardar una copia</button><label class="btn bkl">Recuperar una copia<input type="file" accept=".json,application/json,text/plain" id="bk-file" class="vh"></label>${des ? '<button class="btn" data-a="undo">Deshacer restauración</button>' : ''}</div>
  <p class="note">En el iPhone, elige «Guardar en Archivos» y tendrás la copia en iCloud.</p>
  <details class="bkt"><summary>Hacerlo con texto, para Notas</summary>
  <textarea class="f" id="bk" aria-label="Datos de la copia de seguridad" placeholder="Pega aquí una copia para recuperarla"></textarea>
  <div class="btns"><button class="btn" data-a="bkCopy">Copiar mis datos</button><button class="btn" data-a="bkLoad">Recuperar desde el texto</button></div></details></details>`; };
const pvTabs = () => `<div class="seg main">${[['train', 'Entrenamiento'], ['body', 'Cuerpo']].map(([n, l]) => { const on = (st.pv === 'body') === (n === 'body'); return `<button data-a="pv" data-n="${n}" class="${on ? 'on' : ''}" aria-pressed="${on}">${l}</button>`; }).join('')}</div>`;
function viewProg(v) {
  $('title').textContent = 'Progreso'; $('back').hidden = true;
  if (!ses.some(s => s.items.some(it => it.sets.some(x => x.d)))) { v.innerHTML = `${pvTabs()}<div class="hero rest" style="margin-top:14px"><span class="kick">Progreso</span><h2>Aún no hay series hechas</h2><div class="note">Cuando marques series como hechas en un entreno verás aquí sesiones, kilos levantados, series por músculo y tus mejores marcas.</div><div class="btns"><button class="btn" data-a="goTab" data-n="hoy">Ir a Hoy</button></div></div>${bkHtml()}`; return; }
  const from = st.range ? addDays(today(), -(st.range - 1)) : null;
  const all = doneSets(from), d = all.filter(x => !isC(x.it)), dc = all.filter(x => isC(x.it));
  const sessions = new Set(all.map(x => x.sid)).size, reps = d.reduce((a, x) => a + x.r, 0), vol = d.reduce((a, x) => a + x.r * x.k, 0), bwv = d.reduce((a, x) => a + bwKg(x.it, x.r, x.k, bwAt(x.date)), 0), bwAny = d.some(x => bwPct(x.it));
  const solo = !d.length && dc.length > 0; // en este periodo solo hay cardio
  const cmin = dc.reduce((a, x) => a + x.r, 0), ckm = dc.reduce((a, x) => a + x.k, 0);
  const tsec = ses.filter(s => (!from || s.date >= from) && s.date <= today()).reduce((a, s) => a + Math.min(elapsed(s), 4 * 3600), 0); // tope de 4 h por sesión, por si se quedó el crono en marcha
  const wk = [], m0 = monday(today());
  for (let i = 7; i >= 0; i--) wk.push({w: addDays(m0, -7 * i), vol: 0, sets: 0});
  doneSets(wk[0].w).filter(x => !isC(x.it)).forEach(x => { const w = wk.find(y => y.w === monday(x.date)); if (w) { w.vol += x.r * x.k; w.sets++; } });
  const wMax = Math.max(1, ...wk.map(w => w.vol));
  const byM = {}; all.filter(x => !x.extra).forEach(x => byM[x.it.m] = (byM[x.it.m] || 0) + 1);
  const mList = Object.entries(byM).sort((a, b) => b[1] - a[1]), mMax = Math.max(1, ...mList.map(x => x[1]));
  const rec = {}; doneSets(null).filter(x => !isC(x.it)).forEach(x => { const k = x.it.name + ' · ' + x.it.v; const r = rec[k] = rec[k] || {name: x.it.name, v: x.it.v, kg: -1, date: '', reps: 0, sets: 0};
    r.sets++; if (x.k > r.kg || (x.k === r.kg && x.r > r.reps)) { r.kg = x.k; r.reps = x.r; r.date = x.date; } });
  const recs = Object.values(rec).sort((a, b) => b.sets - a.sets || a.name.localeCompare(b.name));
  const durT = tsec >= 3600 ? Math.floor(tsec / 3600) + ' h' + (Math.floor(tsec % 3600 / 60) ? ' ' + Math.floor(tsec % 3600 / 60) : '') : Math.round(tsec / 60) + ' min';
  const recRow = r => `<div class="row rec"><span class="t"><b>${esc(r.name)}</b><span>${esc(r.v)} · ${esc(nice(r.date))} · ${r.sets} ${r.sets === 1 ? 'serie' : 'series'}</span></span><span class="rk">${r.kg > 0 ? `<b>${fmt(r.kg, 1)} kg</b><small>× ${fmt(r.reps)} reps</small>` : `<b>${fmt(r.reps)}</b><small>reps</small>`}</span></div>`;
  v.innerHTML = `${pvTabs()}<div class="seg rng">${[[7, '7 días'], [30, '30 días'], [90, '90 días'], [0, 'Todo']].map(([n, l]) => `<button data-range="${n}" class="${st.range === n ? 'on' : ''}" aria-pressed="${st.range === n}">${l}</button>`).join('')}</div>
  <section class="phero"><div><b>${sessions}</b><span>${sessions === 1 ? 'sesión' : 'sesiones'}</span></div><div><b>${durT}</b><span>de entreno</span></div></section>
  <div class="kpis k2">${solo ? '' : `<div class="kpi"><b>${fmt(vol)}</b><span>kg levantados</span></div>`}<div class="kpi"><b>${all.filter(x => !x.extra).length}</b><span>series</span></div>${solo ? '' : `<div class="kpi"><b>${fmt(reps)}</b><span>repeticiones</span></div>`}${bwv ? `<div class="kpi"><b>${fmt(Math.round(bwv))}</b><span>kg con tu peso</span></div>` : ''}${cmin ? `<div class="kpi"><b>${fmt(cmin)}</b><span>min de cardio</span></div>` : ''}${ckm ? `<div class="kpi"><b>${fmt(ckm, 1)}</b><span>km de cardio</span></div>` : ''}</div>
  ${bwv ? '<details class="det gwhy" style="margin-top:12px"><summary>Qué es «kg con tu peso»</summary><p class="note" style="margin:0">Suma lo que mueves en los ejercicios de autocarga (dominadas, flexiones, fondos, sentadillas…): un porcentaje de tu peso corporal por repetición, más el lastre o menos la asistencia. Es una cifra aproximada: en dominadas, fondos y flexiones el porcentaje está medido, y en sentadillas, zancadas o remo invertido es una estimación. Va aparte de los kg levantados con pesas.</p></details>' : bwAny ? '<p class="note">Apunta tu peso en Cuerpo y verás también los kg que mueves en los ejercicios de autocarga.</p>' : ''}
  <h3 aria-level="2">Kilos por semana</h3>
  ${wMax > 1 ? `<div class="cols" role="img" aria-label="Kilos levantados cada semana: ${esc(wk.map(w => nice(w.w, {day: 'numeric', month: 'short'}) + ', ' + fmt(w.vol) + ' kg').join('; '))}">${wk.map((w, i) => `<div class="${i === 7 ? 'now' : ''}"><small>${w.vol ? (w.vol >= 1000 ? fmt(w.vol / 1000, 1) + ' t' : fmt(w.vol)) : ''}</small><i style="height:${Math.max(2, Math.round(w.vol / wMax * 120))}px"></i><span>${i === 7 ? 'Esta<br>sem.' : parse(w.w).getDate() + '<br>' + esc(nice(w.w, {month: 'short'}))}</span></div>`).join('')}</div><p class="note">Las cifras con «t» son toneladas: 1 t son 1000 kg.</p>` : '<p class="empty">Cuando marques series con peso como hechas verás aquí los kilos de cada semana.</p>'}
  <h3 aria-level="2">Series por músculo</h3>
  ${mList.length ? `<div class="bars">${mList.map(([m, n]) => `<div class="bar"><span>${esc(m)}</span><span class="tr"><i style="width:${n / mMax * 100}%"></i></span><span class="v">${n}</span></div>`).join('')}</div>` : '<p class="empty">Aún no hay series marcadas como hechas en este periodo.</p>'}
  <h3 aria-level="2">Mejores marcas</h3>
  ${recs.length ? `<div class="list">${recs.slice(0, 6).map(recRow).join('')}</div>${recs.length > 6 ? `<details class="det"><summary>Ver las otras ${recs.length - 6} marcas</summary><div class="list">${recs.slice(6).map(recRow).join('')}</div></details>` : ''}` : '<p class="empty">Las marcas aparecen cuando marcas series de fuerza como hechas.</p>'}
  ${bkHtml()}`;
}

/* ---------- Cuerpo ---------- */
const METRICS = [['peso', 'Peso', 'kg'], ['grasa', '% grasa', '%'], ['musc', 'Masa muscular', 'kg'], ['cint', 'Cintura', 'cm'], ['pasos', 'Pasos', ''], ['kcal', 'Kcal activas', 'kcal']];
const BKEYS = ['peso', 'grasa', 'musc', 'cint', 'pasos', 'kcal'];
// Lee el texto que copia el Atajo de Salud: líneas "clave: valor"
function parseHealth(txt) {
  const keys = [[/^(fecha|date|dia|día)/, 'date'], [/^(pasos|steps)/, 'pasos'], [/^(kcal|calor|energ)/, 'kcal'], [/^(peso|weight)/, 'peso'], [/^(%|grasa|fat|body ?fat)/, 'grasa'], [/^(m[uú]scul|masa m|lean)/, 'musc'], [/^(cintura|waist)/, 'cint']];
  const out = []; let r = null;
  for (const line of String(txt).split(/\r?\n/)) {
    const m = line.match(/^\s*([^:=]+)[:=]\s*(.+)$/); if (!m) continue;
    const kk = norm(m[1].trim()), key = (keys.find(([re]) => re.test(kk)) || [])[1]; if (!key) continue;
    let v = m[2].trim();
    if (key === 'date') { const d = v.match(/(\d{4})-(\d{1,2})-(\d{1,2})/) || v.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (!d) continue; const iso = d[0].includes('-') ? `${d[1]}-${pad(+d[2])}-${pad(+d[3])}` : `${d[3]}-${pad(+d[2])}-${pad(+d[1])}`; r = {date: iso}; out.push(r); continue; }
    v = v.replace(/[^\d.,-]/g, '');
    if (key === 'pasos' || key === 'kcal') v = String(Math.round(num(v.replace(/[.,](\d{3})(?!\d)/g, '$1'))));
    else v = v.replace(',', '.');
    if (!v || !isFinite(+v)) continue;
    if (key === 'grasa' && +v > 0 && +v < 1) v = String(Math.round(+v * 1000) / 10);
    if (!r) { r = {date: today()}; out.push(r); }
    r[key] = v;
  }
  return out.filter(x => BKEYS.some(k => x[k]));
}
function importHealth(txt) {
  const recs = parseHealth(txt);
  if (!recs.length) return toast('No encontré datos. Revisa el texto del Atajo');
  undo = {kind: 'body', data: JSON.stringify(body)};
  recs.forEach(r => { const old = body.find(x => x.date === r.date); if (old) BKEYS.forEach(k => { if (r[k]) old[k] = r[k]; }); else body.push({id: uid(), nota: 'Salud', peso: '', grasa: '', musc: '', cint: '', pasos: '', kcal: '', ...r}); });
  cfg.hkOn = true; saveT(); save(); render(); toast(recs.length > 1 ? `${recs.length} días importados de Salud` : 'Datos de Salud importados');
}
const has = (x, k) => x && x[k] !== '' && x[k] != null;

/* ---------- metabolismo basal ---------- */
// Mifflin-St Jeor (1990): la más exacta en adultos sanos, con y sin obesidad (revisión sistemática, Frankenfield 2005).
// Ten Haaf (2014): la más exacta y precisa en personas que entrenan (metaanálisis en deportistas, 2023).
// Katch-McArdle: usa la masa magra; se muestra como referencia si hay % de grasa.
const pfAge = n => { if (!n) return null; const d = parse(n), t = new Date(); let a = t.getFullYear() - d.getFullYear(); if (t.getMonth() < d.getMonth() || (t.getMonth() === d.getMonth() && t.getDate() < d.getDate())) a--; return a > 0 && a < 120 ? a : null; };
function bmrCalc() {
  const pf = cfg.pf || {}, b = [...body].sort((x, y) => x.date.localeCompare(y.date)).reverse();
  const w = b.find(x => has(x, 'peso')), fat = b.find(x => has(x, 'grasa'));
  const W = w ? num(w.peso) : null, H = num(pf.alt) || null, A = pfAge(pf.nac), male = pf.sexo === 'h';
  const miss = [!pf.sexo && 'sexo', !A && 'fecha de nacimiento', !H && 'altura', !W && 'peso (apúntalo abajo en una medición)'].filter(Boolean);
  if (miss.length) return {miss};
  const mif = 10 * W + 6.25 * H - 5 * A + (male ? 5 : -161);
  const haaf = 11.936 * W + 5.87728 * H - 8.129 * A + (male ? 191.027 : 0) + 29.279;
  const km = fat ? 370 + 21.6 * W * (1 - num(fat.grasa) / 100) : null;
  const dep = pf.dep === 's';
  return {W, H, A, male, dep, mif, haaf, km, main: dep ? haaf : mif, form: dep ? 'Ten Haaf (2014)' : 'Mifflin-St Jeor', wDate: w.date};
}
function bmrHtml() {
  const r = bmrCalc(), k = x => Math.round(x).toLocaleString('es-ES');
  if (r.miss) return `<p class="note" style="margin:8px 0 0">Para calcularlo falta: ${r.miss.join(', ')}.</p>`;
  return `<div class="bmr"><b>${k(r.main)}</b><span>kcal al día en reposo</span></div>
  <p class="sub" style="margin:6px 0 0">Fórmula: <b>${r.form}</b>${r.dep ? ', la más fiable en personas que entrenan de forma regular.' : ', la más fiable para adultos en general.'} ${r.male ? 'Hombre' : 'Mujer'}, ${r.A} años, ${fmt(r.H, 0)} cm y ${fmt(r.W, 1)} kg (medición del ${esc(nice(r.wDate))}).</p>
  <details class="det" style="margin-top:8px"><summary>Otras estimaciones y fuentes</summary>
  <p class="sub">${r.dep ? `Mifflin-St Jeor: <b>${k(r.mif)} kcal</b>` : `Ten Haaf (deportistas): <b>${k(r.haaf)} kcal</b>`}${r.km ? ` · Katch-McArdle (con tu masa magra): <b>${k(r.km)} kcal</b>` : ''}</p>
  <p class="note">Es lo que gastas en reposo total (sin moverte ni digerir). Tu gasto real del día es mayor: suma la actividad y el entrenamiento. Las fórmulas aciertan con un margen de ±10% en la mayoría de personas. Fuentes: <a href="https://pure.psu.edu/en/publications/comparison-of-predictive-equations-for-resting-metabolic-rate-in-/" target="_blank" rel="noopener">revisión de 2005 (población general)</a> y <a href="https://pubmed.ncbi.nlm.nih.gov/37632665/" target="_blank" rel="noopener">metaanálisis de 2023 (deportistas)</a>.</p></details>`;
}
function viewBody(v) {
  $('title').textContent = 'Progreso'; $('back').hidden = true;
  const b = [...body].sort((x, y) => x.date.localeCompare(y.date));
  const lastOf = k => [...b].reverse().find(x => has(x, k));
  const prevOf = k => [...b].reverse().filter(x => has(x, k))[1];
  const delta = (k, u) => { const a = lastOf(k), p = prevOf(k); if (!a || !p) return ''; const d = num(a[k]) - num(p[k]); if (!d) return '<em>sin cambios</em>'; return `<em class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${fmt(Math.abs(d), 1)} ${u}</em>`; };
  const val = (k, u) => { const a = lastOf(k); return a ? fmt(num(a[k]), 1) + ' ' + u : '–'; };
  const lb = b[b.length - 1];
  const fatKg = has(lb, 'peso') && has(lb, 'grasa') ? num(lb.peso) * num(lb.grasa) / 100 : null;
  const fp = b.filter(x => has(x, 'peso')), f0 = fp[0], f1 = fp[fp.length - 1];
  v.innerHTML = `${pvTabs()}${lb ? `<section class="phero body"><div><b>${val('peso', 'kg')}</b><span>${lastOf('peso') ? 'peso' : 'sin peso apuntado'} ${delta('peso', 'kg')}</span></div>${f0 && f1 && f0 !== f1 ? `<div><b>${num(f1.peso) - num(f0.peso) >= 0 ? '+' : '−'}${fmt(Math.abs(num(f1.peso) - num(f0.peso)), 1)} kg</b><span>desde el ${esc(nice(f0.date, {day: 'numeric', month: 'short'}))}</span></div>` : ''}</section>
  <div class="kpis k2">${METRICS.filter(([k]) => k !== 'peso' && lastOf(k)).map(([k, l, u]) => `<div class="kpi"><b>${val(k, u)}</b><span>${l}</span> ${delta(k, u)}</div>`).join('')}${fatKg != null ? `<div class="kpi"><b>${fmt(fatKg, 1)} kg</b><span>Masa grasa</span></div><div class="kpi"><b>${fmt(num(lb.peso) - fatKg, 1)} kg</b><span>Masa magra</span></div>` : ''}</div>
  <p class="note">Última medición: ${esc(nice(lb.date, {day: 'numeric', month: 'long', year: 'numeric'}))}</p>` : '<div class="hero rest"><span class="kick">Cuerpo</span><h2>Apunta tu primera medición</h2><div class="note">Con el peso basta. Verás tu evolución en una gráfica y tu gasto en reposo.</div></div>'}
  ${undo && undo.kind === 'body' ? '<div class="btns"><button class="btn" data-a="undo">Deshacer borrado</button></div>' : ''}
  <details class="det nmed" ${lb ? '' : 'open'}><summary>＋ Nueva medición</summary>  <div class="form">
    <label class="l">Fecha<input class="f" type="date" id="b-date" value="${today()}"></label>
    <label class="l">Peso (kg)<input class="f" id="b-peso" inputmode="decimal" placeholder="75,0"></label>
    <label class="l">% grasa<input class="f" id="b-grasa" inputmode="decimal" placeholder="18,0"></label>
    <label class="l">Masa muscular (kg)<input class="f" id="b-musc" inputmode="decimal" placeholder="58,0"></label>
    <label class="l">Cintura (cm)<input class="f" id="b-cint" inputmode="decimal" placeholder="82"></label>
    <label class="l">Pasos<input class="f" id="b-pasos" inputmode="numeric" placeholder="8000"></label>
    <label class="l">Kcal activas<input class="f" id="b-kcal" inputmode="numeric" placeholder="450"></label>
    <label class="l">Notas<input class="f" id="b-nota" placeholder="En ayunas, báscula de casa…"></label>
  </div>
  <div class="btns"><button class="btn p" data-a="bodySave">Guardar medición</button></div></details>
  ${lb ? `<h3 aria-level="2">Evolución</h3>
  <div class="seg">${METRICS.filter(([k]) => k === st.metric || lastOf(k)).map(([k, l]) => `<button data-metric="${k}" class="${st.metric === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  <svg id="chart" role="img" aria-label="Gráfica de evolución"></svg>` : ''}
  <h3 aria-level="2">Metabolismo basal</h3>
  <div class="tpl" style="margin:0">${(pf => `<div class="seg" style="margin-bottom:8px"><button data-a="pfSet" data-n="sexo:h" class="${pf.sexo === 'h' ? 'on' : ''}">Hombre</button><button data-a="pfSet" data-n="sexo:m" class="${pf.sexo === 'm' ? 'on' : ''}">Mujer</button></div>
    <div class="form"><label class="l">Fecha de nacimiento<input class="f" type="date" id="pf-nac" value="${esc(pf.nac || '')}"></label><label class="l">Altura (cm)<input class="f" id="pf-alt" inputmode="numeric" value="${esc(pf.alt || '')}" placeholder="175"></label></div>
    <p class="flabel" style="margin-top:12px">¿Entrenas fuerza o deporte 3 o más días por semana?</p><div class="seg" style="margin-bottom:0"><button data-a="pfSet" data-n="dep:s" class="${pf.dep === 's' ? 'on' : ''}">Sí</button><button data-a="pfSet" data-n="dep:n" class="${pf.dep === 'n' ? 'on' : ''}">No</button></div>`)(cfg.pf || {})}
    <div id="bmr-out">${bmrHtml()}</div></div>
  ${b.length ? `<details class="det"><summary>Historial (${b.length} ${b.length === 1 ? 'medición' : 'mediciones'})</summary><div class="list">${[...b].reverse().map(x => `<div class="row"><span class="t"><b>${esc(nice(x.date, {day: 'numeric', month: 'long', year: 'numeric'}))}</b><span>${METRICS.filter(([k]) => has(x, k)).map(([k, l, u]) => `${l} ${esc(x[k])}${u ? ' ' + u.replace('kcal', '').trim() : ''}`).join(' · ')}${x.nota ? ' · ' + esc(x.nota) : ''}</span></span><button class="mini" data-a="bodyDel" data-id="${esc(x.id)}" aria-label="Borrar medición del ${esc(nice(x.date))}">✕</button></div>`).join('')}</div></details>` : ''}
  <details class="det"><summary>Importar desde Salud (Renpho, Zepp, Garmin…)</summary>
  <p class="sub">Renpho, Zepp Life, Xiaomi, Garmin y la mayoría de básculas y relojes guardan sus datos en la app Salud. Un Atajo de iPhone los lee cada día y los manda a Valhalla.</p>
  <div class="btns"><button class="btn p" data-a="hkPaste">Pegar datos de Salud</button><button class="btn" data-a="hkManual">Pegar a mano</button></div>
  <div id="hk-box" hidden><textarea class="f" id="hk-txt" aria-label="Texto del Atajo" placeholder="fecha: 2026-12-20&#10;pasos: 8432&#10;kcal: 512&#10;peso: 78,4&#10;grasa: 19,1"></textarea><div class="btns"><button class="btn p" data-a="hkImport">Importar</button></div></div>
  <details style="margin-top:12px"><summary style="min-height:44px;display:flex;align-items:center;font-weight:600;cursor:pointer">Cómo hacerlo automático (una sola vez)</summary>
  <p class="sub"><b>1. Crea el Atajo</b> en la app Atajos: pulsa <b>+</b> y llámalo “Valhalla Salud”.</p>
  <ol class="sub" style="padding-left:20px">
    <li><b>Buscar muestras de salud</b>: tipo <i>Pasos</i>, fecha <i>hoy</i>, agrupar por <i>día</i>, valor <i>suma</i>. Repite con <i>Energía activa</i> (suma), <i>Peso</i>, <i>Porcentaje de grasa corporal</i> y <i>Masa corporal magra</i> (ordenar por más reciente, límite 1).</li>
    <li><b>Texto</b>, una línea por dato, insertando cada resultado como variable:<br><code>fecha: (Fecha actual, ISO 8601)</code><br><code>pasos: (Pasos)</code><br><code>kcal: (Energía activa)</code><br><code>peso: (Peso)</code><br><code>grasa: (Grasa corporal)</code><br><code>musculo: (Masa magra)</code></li>
    <li><b>Copiar al portapapeles</b> (el Texto).</li>
    <li><b>Codificar URL</b> (el Texto).</li>
    <li><b>URL</b>: <code>${APP_URL.replace(/^https/, 'webapp')}#salud=</code> y justo detrás la variable <i>Texto codificado</i>. Usa <b>#</b> y no <b>?</b>: así tus datos se quedan en el iPhone y no viajan a internet.</li>
    <li><b>Abrir URLs</b>.</li>
  </ol>
  <p class="sub"><b>2. Automatízalo</b>: en Atajos › <b>Automatización</b> › <b>+</b> › <b>Hora del día</b> (por ejemplo 21:30, diariamente) › marca <b>Ejecutar inmediatamente</b> › elige el atajo “Valhalla Salud”.</p>
  <p class="note">Cada noche el Atajo lee Salud, abre Valhalla y los datos se guardan solos. Si el iPhone abre Valhalla sin los datos, los tienes copiados: en Hoy aparece <b>Importar</b> y con un toque se guardan. Repetir el mismo día actualiza ese día. Si un dato no existe en Salud, se ignora.</p></details>
  </details>
`;
  drawChart();
}

function drawChart() {
  const svg = $('chart'); if (!svg) return;
  const W = svg.clientWidth || 600, H = 220, P = {l: 44, r: 16, t: 24, b: 30};
  const [k, , u] = METRICS.find(m => m[0] === st.metric);
  const pts = body.filter(x => has(x, k)).sort((a, b) => a.date.localeCompare(b.date)).map(x => ({d: x.date, v: num(x[k])}));
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (!pts.length) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="currentColor" opacity=".6" font-size="14">Sin datos todavía</text>`; return; }
  const t0 = parse(pts[0].d).getTime(), t1 = parse(pts[pts.length - 1].d).getTime();
  let lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v));
  if (hi - lo < 1) { lo -= 1; hi += 1; } const pv = (hi - lo) * .15; lo -= pv; hi += pv;
  const X = d => P.l + (t1 === t0 ? (W - P.l - P.r) / 2 : (parse(d).getTime() - t0) / (t1 - t0) * (W - P.l - P.r));
  const Y = v => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b);
  const ticks = [lo + pv, (lo + hi) / 2, hi - pv], L = pts[pts.length - 1];
  svg.innerHTML = ticks.map(t => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="currentColor" opacity=".12"/><text x="${P.l - 6}" y="${Y(t) + 4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".65">${fmt(t, 1)}</text>`).join('')
    + `<polyline fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round" points="${pts.map(p => X(p.d) + ',' + Y(p.v)).join(' ')}"/>`
    + pts.map(p => `<circle cx="${X(p.d)}" cy="${Y(p.v)}" r="4" fill="var(--acc)"/>`).join('')
    + `<text x="${P.l}" y="${H - 8}" font-size="12" fill="currentColor" opacity=".65">${esc(nice(pts[0].d, {day: 'numeric', month: 'short'}))}</text>`
    + (pts.length > 1 ? `<text x="${W - P.r}" y="${H - 8}" text-anchor="end" font-size="12" fill="currentColor" opacity=".65">${esc(nice(L.d, {day: 'numeric', month: 'short'}))}</text>` : '')
    + `<text x="${X(L.d)}" y="${Y(L.v) + (pts.length > 1 && pts[pts.length - 2].v > L.v ? 20 : -10)}" text-anchor="${pts.length > 1 ? 'end' : 'middle'}" font-size="13" font-weight="600" fill="currentColor">${fmt(L.v, 1)} ${u}</text>`;
}
const chartObs = new ResizeObserver(() => drawChart());
chartObs.observe(document.body);

