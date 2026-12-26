/* ---------- crear ejercicios propios ---------- */
const OWN_LAT = [['b', 'Bilateral'], ['u', 'Unilateral']];
function sheetOwn() {
  const f = st.exf, ed = !!f.id, card = f.m === 'Cardio';
  $('sh-t').textContent = ed ? 'Editar ejercicio' : 'Crear ejercicio';
  $('sh-b').innerHTML = `<p class="sub" style="margin-top:0">Rellena los datos y quedará como uno más: aparece en los filtros y en la búsqueda, y lo puedes añadir a rutinas, sesiones y entrenos compartidos.</p>
  <div class="form"><label class="l">Nombre del ejercicio *<input class="f" id="of-name" value="${esc(f.name)}" placeholder="Ej.: Remo con mochila"></label>
  <label class="l">Músculo principal *<select class="f" id="of-m">${MUSCULOS.map(([m]) => `<option ${m === f.m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
  <label class="l">Material *<select class="f" id="of-mat">${MATERIALES.map(([k, n]) => `<option value="${k}" ${k === f.mat ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
  <p class="flabel" style="margin-top:16px">Variantes *</p><p class="note" style="margin:0 0 8px">Cada forma de hacerlo. Indica si es más fácil (regresión) o más difícil (progresión)${card ? '' : ' y si se trabaja un lado cada vez'}.</p>
  <div id="of-vars">${f.vars.map((v, i) => `<div class="ofv"><input class="f" data-ofv="${i}" value="${esc(v.n)}" placeholder="${i ? 'Otra variante' : 'Normal'}" aria-label="Nombre de la variante ${i + 1}">
    <select class="f" data-ofd="${i}" aria-label="Dificultad">${[[-1, '↓ Regresión'], [0, 'Base'], [1, '↑ Progresión']].map(([k, n]) => `<option value="${k}" ${k === +v.d ? 'selected' : ''}>${n}</option>`).join('')}</select>
    ${card ? '' : `<select class="f" data-ofl="${i}" aria-label="Lateralidad">${OWN_LAT.map(([k, n]) => `<option value="${k}" ${k === v.l ? 'selected' : ''}>${n}</option>`).join('')}</select>`}
    <button class="mini" data-a="ofDel" data-i="${i}" aria-label="Quitar variante" ${f.vars.length > 1 ? '' : 'disabled'}>✕</button></div>`).join('')}</div>
  <div class="btns"><button class="btn" data-a="ofAdd">+ Añadir variante</button></div>
  <label class="l" style="margin-top:12px">Técnica y consejos (opcional)<textarea class="f" id="of-desc" placeholder="Posición inicial, cómo se hace, errores a evitar…">${esc(f.desc)}</textarea></label>
  <p class="flabel" style="margin-top:16px">Fotos (opcional)</p><p class="note" style="margin:0 0 8px">Una de la posición inicial y otra de la final, como en el resto de ejercicios. Puedes hacerlas con la cámara.</p>
  <div class="ofph">${['ini', 'fin'].map((k, j) => `<label class="ofp">${f['p' + k] ? `<span style="background-image:url('${f['p' + k]}')"></span>` : `<span class="e">＋</span>`}<b>${j ? '2 · Final' : '1 · Inicio'}</b><input type="file" accept="image/*" data-ofp="${k}" hidden></label>`).join('')}</div>
  <label class="l" style="margin-top:12px">Vídeo de YouTube (opcional)<input class="f" id="of-vid" inputmode="url" value="${esc(f.vid)}" placeholder="https://youtu.be/…"></label>`;
  $('sh-f').innerHTML = `${ed ? '<button class="btn dl" data-a="ownDel">Borrar</button>' : ''}<button class="btn" data-a="closeSheet">Cancelar</button><button class="btn p" data-a="ownSave">${ed ? 'Guardar cambios' : 'Crear ejercicio'}</button>`;
}
const ofRead = () => { const f = st.exf; if (!f || !$('of-name')) return f;
  f.name = $('of-name').value; f.m = $('of-m').value; f.mat = $('of-mat').value; f.desc = $('of-desc').value; f.vid = $('of-vid').value;
  f.vars.forEach((v, i) => { v.n = document.querySelector(`[data-ofv="${i}"]`).value; v.d = +document.querySelector(`[data-ofd="${i}"]`).value; const l = document.querySelector(`[data-ofl="${i}"]`); if (l) v.l = l.value; });
  return f; };
// une la foto de inicio y la de final en una sola imagen 960×360 (igual que las de la base)
function ofSprite(a, b) { return new Promise(res => {
  const c = document.createElement('canvas'); c.width = 960; c.height = 360; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 960, 360);
  const draw = (src, dx) => new Promise(r => { if (!src) return r(); const im = new Image(); im.onload = () => { const s = Math.max(480 / im.width, 360 / im.height), w = im.width * s, h = im.height * s; x.save(); x.beginPath(); x.rect(dx, 0, 480, 360); x.clip(); x.drawImage(im, dx + (480 - w) / 2, (360 - h) / 2, w, h); x.restore(); r(); }; im.onerror = r; im.src = src; });
  draw(a || b, 0).then(() => draw(b || a, 480)).then(() => res(c.toDataURL('image/jpeg', .72))); }); }
const ofSmall = file => new Promise(res => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .8)); }; im.onerror = () => res(''); im.src = r.result; }; r.readAsDataURL(file); });
function sheetOwnList() {
  $('sh-t').textContent = 'Mis ejercicios';
  const L = own.filter(o => !o.hide);
  $('sh-b').innerHTML = L.length ? `<div class="list">${L.map(o => `<div class="row">${thumb(o.id)}<span class="t"><b>${esc(o.name)}</b><span>${esc(o.m)} · ${esc(MAT[o.mat]?.n)} · ${o.vars.length} ${o.vars.length === 1 ? 'variante' : 'variantes'}</span></span><button class="btn" data-a="ownOpen" data-id="${o.id}">Ver</button><button class="btn" data-a="ownEdit" data-id="${o.id}">Editar</button></div>`).join('')}</div>` : '<p class="empty">Aún no has creado ejercicios.</p>';
  $('sh-f').innerHTML = '<button class="btn" data-a="closeSheet">Cerrar</button><button class="btn p" data-a="ownNew">+ Crear ejercicio</button>';
}

/* ---------- compartir e importar entrenos ---------- */
const APP_URL = /github\.io$/.test(location.hostname) ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://valjalla.github.io/Valhalla-3nTReN0/';
const b64e = s => { const u = new TextEncoder().encode(s); let b = ''; u.forEach(c => b += String.fromCharCode(c)); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
const tplLink = t => APP_URL + '#e=' + b64e(JSON.stringify({v: 1, n: t.name, t: t.type === 'circ' ? 'c' : 'n', r: t.rounds, e: t.restEx, rr: t.restRound, w: t.wu ? 1 : 0, d: t.dv ? 1 : 0, i: t.items.map(p => [p.m, p.mat, p.name, p.v, p.s || '', p.r || '', p.k || '', ...(t.dv && p.rv ? [p.rv] : [])]), x: [...new Set(t.items.map(p => p.ex))].map(id => own.find(o => o.id === id)).filter(Boolean).map(o => [o.m, o.mat, o.name, o.vars.map(v => [v.n, v.d, v.l]), o.desc || ''])}));
function decodeTpl(str) {
  const m = String(str || '').match(/[#&?]e=([\w-]+)/) || String(str || '').trim().match(/^([\w-]{20,})$/);
  if (!m) return null;
  try {
    const o = JSON.parse(b64d(m[1])); if (o.v !== 1 || !Array.isArray(o.i)) return null;
    // ejercicios propios de quien lo comparte: si aquí no existen, se crearán al guardar
    const defs = Array.isArray(o.x) ? o.x.map(([m2, mat2, n2, vs, ds]) => ({m: String(m2), mat: MAT[mat2] ? mat2 : 'sin', name: String(n2).slice(0, 80), vars: (vs || []).map(([a, b, c]) => ({n: String(a).slice(0, 60), d: +b || 0, l: c === 'u' ? 'u' : c === '' ? '' : 'b'})), desc: String(ds || '').slice(0, 2000)})).filter(d => d.name && d.vars.length && MUSCULOS.some(([mm]) => mm === d.m)) : [];
    const pend = [];
    const cleanRv = rv => { if (!rv || typeof rv !== 'object') return null; const out = {}; Object.keys(rv).forEach(j => { const q = rv[j] || {}; if (+j > 0 && +j < 30) out[+j] = {ex: q.ex && exById(String(q.ex)) ? String(q.ex) : '', v: String(q.v || '').slice(0, 60), r: String(q.r || '').slice(0, 10), k: String(q.k || '').slice(0, 10)}; }); return Object.keys(out).length ? out : null; };
    const items = o.i.map(([mm, mat, name, v, s, r, k, rv0]) => { const rv = o.d ? cleanRv(rv0) : null; const e = EX.find(x => !x.hide && x.m === mm && x.mat === mat && x.name === name) || EX.find(x => x.mat === mat && x.name === name) || EX.find(x => x.name === name);
      if (!e) { const d = defs.find(x => x.name === name && x.mat === mat); if (d) { if (!pend.includes(d)) pend.push(d); return {ex: null, name, v: String(v || d.vars[0].n), m: d.m, mat: d.mat, s: String(s || ''), r: String(r || ''), k: String(k || ''), ...(rv ? {rv} : {}), pend: d.name}; } }
      return e ? {ex: e.id, name: e.name, v: String(v || e.vars[0]), m: e.m, mat: e.mat, s: String(s || ''), r: String(r || ''), k: String(k || ''), ...(rv ? {rv} : {})} : null; }).filter(Boolean);
    if (!items.length) return null;
    return {name: String(o.n || 'Entreno compartido').slice(0, 80), items, pend, wu: !!o.w, ...(o.t === 'c' ? {type: 'circ', rounds: Math.max(1, parseInt(o.r) || 3), restEx: +o.e || 0, restRound: +o.rr || 0, dv: !!o.d} : {type: 'norm'})};
  } catch (e) { return null; }
}
const tplLines = t => t.items.map(p => `• ${p.name} (${p.v})${t.type === 'circ' ? (p.r ? ' ' + p.r : '') : (p.s || p.r ? ' ' + (p.s || 3) + '×' + (p.r || '?') : '')}`).join('\n');
const shareMsg = t => `Te paso mi entreno "${t.name}" de Valhalla${t.type === 'circ' ? ` (circuito de ${t.rounds} vueltas)` : ''}:\n${tplLines(t)}\n\nÁbrelo para importarlo en tu app:\n${tplLink(t)}`;
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function sheetShare() {
  const t = tpls.find(x => x.id === st.shareId); if (!t) return closeSheet();
  const msg = shareMsg(t);
  $('sh-t').textContent = 'Compartir entreno';
  $('sh-b').innerHTML = `<p class="sub"><b>${esc(t.name)}</b> · ${t.items.length} ejercicios. Quien lo reciba solo tiene que abrir el enlace para importarlo en su Valhalla.</p>
  <div class="share-list">${navigator.share ? '<button class="btn p" data-a="shNative">Compartir…</button>' : ''}
  <a class="btn wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">WhatsApp</a>
  <a class="btn" href="mailto:?subject=${encodeURIComponent('Entreno de Valhalla: ' + t.name)}&body=${encodeURIComponent(msg)}">Email</a>
  <button class="btn" data-a="shCopy">Copiar enlace</button></div>
  <p class="note" style="margin-top:12px">El enlace lleva el entreno dentro: nombre, ejercicios, variantes, series y repeticiones. No incluye tus kilos ni tu historial.</p>`;
  $('sh-f').innerHTML = '<button class="btn" data-a="closeSheet">Cerrar</button>';
}
function sheetImp() {
  const t = st.imp; if (!t) return closeSheet();
  $('sh-t').textContent = 'Importar entreno';
  $('sh-b').innerHTML = `<p class="sub">Te han compartido este entreno${t.type === 'circ' ? ` en circuito de ${esc(t.rounds)} vueltas` : ''}.</p>${t.pend && t.pend.length ? `<p class="note">Incluye ${t.pend.length === 1 ? 'un ejercicio creado' : t.pend.length + ' ejercicios creados'} por quien lo comparte (${t.pend.map(d => esc(d.name)).join(', ')}). Se añadirá${t.pend.length === 1 ? '' : 'n'} a tus ejercicios al guardar.</p>` : ''}
  <div class="tpl"><b>${esc(t.name)}</b><div class="imgs">${t.items.map(p => thumb(p.ex, p.v)).join('')}</div><div class="note" style="white-space:pre-line">${esc(tplLines(t))}</div></div>
  ${!standalone() && /iPhone|iPad/.test(navigator.userAgent) ? `<div class="banner"><span>¿Tienes Valhalla en la pantalla de inicio? El iPhone abre los enlaces en Safari, que guarda los datos aparte. Pulsa <b>Copiar para la app</b>, abre Valhalla y en Entrenos pulsa <b>Importar entreno</b>.</span><button class="btn p" data-a="impCopy">Copiar para la app</button></div>` : ''}`;
  $('sh-f').innerHTML = '<button class="btn" data-a="closeSheet">Cancelar</button><button class="btn p" data-a="impSave">Guardar en mis entrenos</button>';
}
function sheetCust() {
  const c = st.cc;
  $('sh-t').textContent = 'Entreno personalizado';
  const seqRows = `<div class="list"><button class="row" data-a="tplNew"><span class="t"><b>Por series</b><span>Haces todas las series de un ejercicio, con su descanso, y pasas al siguiente. Lo clásico para ganar fuerza y músculo.</span></span><span class="go">›</span></button>
  <button class="row" data-a="tplNewC"><span class="t"><b>En circuito</b><span>Haces todos los ejercicios seguidos, con poco descanso, y repites la ronda las vueltas que elijas. Más intenso y rápido.</span></span><span class="go">›</span></button></div>`;
  let b, f = `<button class="btn" data-a="${c.kind ? 'custBack' : 'closeSheet'}">${c.kind ? 'Atrás' : 'Cancelar'}</button>`;
  if (!c.kind) b = `<h2 class="ask" style="margin-top:4px">¿De qué quieres el entreno?</h2><p class="sub">Luego eliges tú cada ejercicio, su variante, series, repeticiones y kilos.</p>`
    + Object.entries(GEN_KIND).map(([k, x]) => `<button class="gmode" data-a="custSet" data-n="kind:${k}"><b>${x[0]}</b><span>${({mus: 'Solo fuerza. Después eliges si lo haces por series o en circuito.', car: 'Solo cardio. Te llevo directo a los ejercicios de cardio para que elijas el material y los ejercicios.', mix: 'Fuerza y cardio en el mismo entreno. Después eliges si lo haces por series o en circuito.'})[k]}</span></button>`).join('');
  else b = `<h2 class="ask" style="margin-top:4px">¿Cómo lo quieres hacer?</h2><p class="sub">${c.kind === 'mix' ? 'Elige los ejercicios de fuerza y añade el cardio desde el grupo Cardio de Ejercicios. En series, pon el cardio al final; en circuito, intercálalo entre los ejercicios.' : 'Luego eliges tú cada ejercicio, su variante, series, repeticiones y kilos.'}</p>` + seqRows;
  $('sh-b').innerHTML = b; $('sh-f').innerHTML = f;
}
const SPORTS = () => EX.filter(e => !e.hide && e.m === 'Cardio' && (e.mat === 'dep' || ['Senderismo', 'Ciclismo', 'Natación', 'Running', 'Patinaje'].includes(e.name)));
const SP_MIN = [30, 45, 60, 75, 90, 120, 180];
function sheetSport() {
  const c = st.sp, e = c.ex && EX.find(x => x.id === c.ex), t = today(), past = c.date < t, fut = c.date > t;
  $('sh-t').textContent = 'Actividad deportiva';
  $('sh-b').innerHTML = `<p class="sub" style="margin-top:0">Se guarda en tu calendario con su duración y cuenta en Progreso como tiempo entrenado y minutos de cardio.</p>
  <p class="flabel" style="margin:10px 0 6px">¿Qué actividad?</p><div class="seg gseg">${SPORTS().map(x => `<button data-a="sportSet" data-n="ex:${x.id}" class="${c.ex === x.id ? 'on' : ''}">${esc(x.name)}</button>`).join('')}</div>
  ${e ? `<p class="note">${esc((window.VDESC || {})[e.name + '|' + e.vars[0]] || '')}</p><p class="flabel" style="margin:12px 0 6px">¿Qué tipo?</p><div class="seg gseg">${e.vars.map(v => `<button data-a="sportSet" data-n="v:${esc(v)}" class="${c.v === v ? 'on' : ''}">${esc(v)}</button>`).join('')}</div>` : ''}
  <p class="flabel" style="margin:12px 0 6px">¿Cuánto dura?</p><div class="seg gseg">${SP_MIN.map(n => `<button data-a="sportSet" data-n="min:${n}" class="${c.min === n ? 'on' : ''}">${n < 60 ? n + ' min' : (n / 60 | 0) + ' h' + (n % 60 ? ' ' + n % 60 : '')}</button>`).join('')}</div>
  <label class="l" style="margin-top:8px">Otra duración (minutos)<input class="f" type="number" inputmode="numeric" min="5" max="600" id="sp-min" value="${SP_MIN.includes(c.min) ? '' : c.min || ''}" placeholder="Ej.: 50"></label>
  <label class="l" style="margin-top:12px">¿Cuándo?<input class="f" type="date" id="sp-date" value="${esc(c.date)}"></label>
  <p class="note">${past ? 'Es un día pasado: se guardará como hecha.' : fut ? 'Es un día futuro: se programará y la marcarás como hecha ese día.' : 'Hoy: puedes registrarla como hecha o dejarla programada para más tarde.'}</p>`;
  const ok = !!e && !!c.v && c.min > 0;
  $('sh-f').innerHTML = `<button class="btn" data-a="closeSheet">Cancelar</button>${fut ? '' : `<button class="btn ${past ? 'p' : ''}" data-a="sportGo" data-n="done" ${ok ? '' : 'disabled'}>✓ Registrar como hecha</button>`}${past ? '' : `<button class="btn ${fut ? 'p' : 'p'}" data-a="sportGo" data-n="plan" ${ok ? '' : 'disabled'}>Programar</button>`}`;
}
function sheetImpText() {
  $('sh-t').textContent = 'Importar entreno';
  $('sh-b').innerHTML = `<p class="sub">Copia el enlace que te han enviado por WhatsApp o email y pégalo aquí.</p><textarea class="f" id="imp-txt" aria-label="Enlace del entreno" placeholder="https://…#e=…"></textarea>`;
  $('sh-f').innerHTML = '<button class="btn" data-a="impPaste">Pegar</button><button class="btn p" data-a="impGo">Importar</button>';
}

/* ---------- borrar sesiones en bloque ---------- */
const sesPending = s => !s.fin && !s.t0 && !s.acc && setsDone(s) === 0;
const sesGroup = s => s.planRun ? 'plan:' + s.planRun : 'n:' + s.name.replace(/ · sem\. \d+$/, '');
const groupLabel = k => k.startsWith('plan:') ? 'Plan: ' + ((PLANES.find(p => p.id === k.slice(5)) || {}).name || 'plan') : k.slice(2);
function bulkList() {
  const f = $('bk-from')?.value || today(), t = $('bk-to')?.value || '9999-12-31', pend = $('bk-pend')?.checked !== false;
  const gs = new Set([...document.querySelectorAll('[data-bkg]:checked')].map(x => x.dataset.bkg));
  return ses.filter(s => s.date >= f && s.date <= t && (!pend || sesPending(s)) && gs.has(sesGroup(s)));
}
function bulkCount() { const n = bulkList().length, b = $('bk-go'); if (b) { b.textContent = n ? `Borrar ${n} ${n === 1 ? 'sesión' : 'sesiones'}` : 'Nada que borrar'; b.disabled = !n; } }
function sheetBulk() {
  const t = today(), fut = ses.filter(s => s.date >= t), groups = {};
  fut.forEach(s => { const k = sesGroup(s); groups[k] = (groups[k] || 0) + 1; });
  $('sh-t').textContent = 'Borrar sesiones';
  $('sh-b').innerHTML = `<p class="sub">Para deshacer una programación equivocada. Elige el periodo y qué entrenos quitar del calendario. Podrás deshacerlo justo después.</p>
  <div class="form"><label class="l">Desde<input class="f" type="date" id="bk-from" value="${t}"></label><label class="l">Hasta (vacío = sin límite)<input class="f" type="date" id="bk-to"></label></div>
  <label class="chkl"><input type="checkbox" id="bk-pend" checked> Solo las que no has empezado (conserva lo ya entrenado)</label>
  <p class="flabel">Entrenos</p>
  ${Object.keys(groups).length ? Object.entries(groups).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<label class="chkl"><input type="checkbox" data-bkg="${esc(k)}" checked> ${esc(groupLabel(k))} <span class="note">(${n} desde hoy)</span></label>`).join('') : '<p class="empty">No hay sesiones programadas desde hoy. Cambia la fecha "Desde" para ver otras.</p>'}`;
  $('sh-f').innerHTML = '<button class="btn" data-a="closeSheet">Cancelar</button><button class="btn del" id="bk-go" data-a="bulkGo">Borrar</button>';
  bulkCount();
}

function closeSheet() { $('sheet').hidden = true; st.sheet = null; st.swapP = null; st.swapM = null; undo = null; }

