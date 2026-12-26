/* ---------- Ejercicios ---------- */
const STEPS = ['Músculo', 'Material', 'Ejercicio', 'Variante'];
const targetSes = () => st.target && ses.find(s => s.id === st.target);
const selList = () => { const t = targetSes(); return t ? t.items : plan; };
const confBtn = m => { const n = selList().filter(p => p.m === m).length; return n ? `<div class="confb"><span>${n} ${n === 1 ? 'ejercicio' : 'ejercicios'} de ${esc(m.toLowerCase())} elegido${n === 1 ? '' : 's'}</span><button class="btn p" data-a="exConfirm">✓ Confirmar y elegir ${kindOf() === 'car' ? 'otra actividad' : 'otro músculo'}</button></div>` : ''; };
const inList = (exId, v) => {
  const t = targetSes();
  return (t ? t.items : plan).some(p => p.ex === exId && p.v === v);
};

function viewEj(v) {
  const kd = kindOf(), car = kd === 'car';
  if (car && !st.q.trim() && (st.step === 0 || st.m !== 'Cardio')) Object.assign(st, {step: 1, m: 'Cardio', mat: null, ex: null}); // sin paso de músculo
  if (kd === 'mus' && !st.q.trim() && st.m === 'Cardio') Object.assign(st, {step: 0, m: null, mat: null, ex: null});
  const vals = [st.m, st.mat ? (st.mat === '*' ? 'Todo' : MAT[st.mat].n) : null, st.ex ? exById(st.ex).name : null, null];
  $('steps').innerHTML = STEPS.map((s, i) => car && i === 0 ? '' : `<button data-step="${i}" ${i === st.step ? 'aria-current="step"' : ''} class="${i === st.step ? 'on' : i < st.step ? 'done' : ''}" ${i > st.step ? 'disabled' : ''}>${esc(i < st.step && vals[i] ? vals[i] : s)}</button>`).join('');
  { const n = $('steps'), on = n.querySelector('.on'); if (on) n.scrollLeft = on.offsetLeft - n.offsetLeft - (n.clientWidth - on.offsetWidth) / 2; } // el paso actual siempre a la vista
  const crBack = !st.q && !st.target && st.crFrom && (st.step === 0 || (st.crFrom === 'car' && st.step === 1 && st.m === 'Cardio'));
  $('back').hidden = (st.step === 0 || (car && st.step === 1)) && !st.q && !crBack;
  $('title').textContent = st.step === 3 && st.ex ? exById(st.ex).name : 'Elige tu ejercicio';
  const t = targetSes();
  const ban = t ? `<div class="banner"><span>Añadiendo a la sesión <b>${esc(t.name)}</b> del ${esc(nice(t.date))}</span><button class="btn p" data-a="endTarget">Volver a la sesión</button></div>` : '';
  const kBan = kd ? `<div class="banner"><span>${targetSes() ? 'Sesión' : 'Rutina'} <b>solo de ${car ? 'cardio' : 'fuerza'}</b></span><button class="btn" data-a="kindMix">Pasar a mixta</button></div>` : '';
  if (st.q.trim()) {
    const {hits, total} = searchEx(st.q);
    const t2 = targetSes();
    v.innerHTML = ban + kBan + `<h2 class="ask">Resultados</h2><p class="sub">${total} ${total === 1 ? 'ejercicio' : 'ejercicios'} ${kd ? 'de ' + (car ? 'cardio' : 'fuerza') : 'en toda la base'}${st.lat ? ' con variante ' + LATN[st.lat].toLowerCase() + ' · <button class="btn" style="min-height:32px;padding:0 10px" data-a="lat" data-n="">Quitar filtro</button>' : ''}. Toca una variante para añadirla ${t2 ? 'a la sesión' : 'a tu rutina'}.</p>`
      + (hits.length ? `<div class="list">${hits.map(({e, vi}) => `<div class="tpl" style="margin:0"><button class="row" style="border:0;padding:0;background:none;min-height:0" data-hit="${e.id}">${thumb(e.id)}<span class="t"><b>${esc(e.name)}</b><span>${esc(e.m)} · ${esc(MAT[e.mat].n)}</span></span><span class="go">›</span></button>
        <div class="vchips">${[...vi].sort((a, b) => e.dif[a] - e.dif[b] || a - b).map(i => { const on = inList(e.id, e.vars[i]); return `<button class="vchip ${on ? 'on' : ''} ${e.dif[i] < 0 ? 'r' : e.dif[i] > 0 ? 'p' : ''}" title="${DIFN[e.dif[i]]}" data-qadd="${e.id}:${i}" aria-pressed="${on}">${on ? '✓' : '+'} ${esc(e.vars[i])}</button>`; }).join('')}</div></div>`).join('')}</div>`
        : `<p class="empty">No hay ejercicios que coincidan con “${esc(st.q)}”. Prueba con menos palabras.</p>`);
    return;
  }
  const sl = selList(), fin = sl.length ? `<div class="finsel"><b>Llevas ${sl.length} ${sl.length === 1 ? 'ejercicio' : 'ejercicios'}</b><span>${esc([...new Set(sl.map(p => p.m))].join(', '))}. Elige ${car ? 'otra máquina o actividad' : 'otro músculo'} para añadir más o termina aquí.</span><button class="btn p" data-a="exFinish">✓ Terminar selección</button></div>` : '';
  if (st.step === 0) {
    const EXf = EX.filter(e => exHas(e) && cabe(e, kd));
    const nOwn = own.filter(o => !o.hide).length;
    v.innerHTML = ban + kBan + fin + `<h2 class="ask">¿Qué músculo quieres trabajar?</h2><p class="sub">${EXf.length} ejercicios${st.lat ? ' con variante ' + LATN[st.lat].toLowerCase() : ''} en ${new Set(EXf.map(e => e.m)).size} grupos musculares.</p>
    <div class="mgrid">${MUSCULOS.map(([m]) => { const L = EXf.filter(e => e.m === m), f = L.find(e => imgSrc(e.id)); return L.length ? `<button class="mus" data-m="${esc(m)}">${f ? `<i aria-hidden="true" style="background-image:url('${imgSrc(f.id)}')"></i>` : ''}<span><b>${esc(m)}</b><span>${L.length} ${L.length === 1 ? 'ejercicio' : 'ejercicios'}</span></span></button>` : ''; }).join('')}</div>
    <h3>Tus ejercicios</h3><p class="sub" style="margin-bottom:0">¿Falta alguno? Créalo con tus fotos y úsalo como los demás.</p>
    <div class="btns"><button class="btn" data-a="ownNew">＋ Crear ejercicio</button>${nOwn ? `<button class="btn" data-a="ownList">Mis ejercicios (${nOwn})</button>` : ''}</div>`;
  } else if (st.step === 1) {
    const ex = EX.filter(e => e.m === st.m && exHas(e));
    v.innerHTML = ban + (car ? kBan : '') + (car ? fin : '') + `<h2 class="ask">${car ? '¿Qué tipo de cardio?' : '¿Con qué material?'}</h2><div class="grid mats">${MATERIALES.filter(([k]) => ex.some(e => e.mat === k)).map(([k, n, d]) => (st.m === 'Cardio' && k === 'maq' ? ['maq', 'Máquinas de cardio', 'Cinta, bici, elíptica, remo, escaladora…'] : [k, n, d])).map(([k, n, d]) => `<button class="opt" data-mat="${k}"><b>${esc(n)}</b><span>${esc(d)}</span><i>${((n) => n + (n === 1 ? " ejercicio" : " ejercicios"))(ex.filter(e => e.mat === k).length)}</i></button>`).join('')}
    <button class="opt" data-mat="*"><b>Todo el material</b><span>Todos los ejercicios de ${esc(st.m.toLowerCase())}</span><i>${ex.length} ejercicios</i></button></div>`;
  } else if (st.step === 2) {
    const ex = EX.filter(e => e.m === st.m && (st.mat === '*' || e.mat === st.mat) && exHas(e));
    v.innerHTML = ban + `${confBtn(st.m)}<div class="wkh"><h2 class="ask">¿Qué ejercicio?</h2><span>${ex.length} ${ex.length === 1 ? 'ejercicio' : 'ejercicios'}</span></div>
    <div class="list">${ex.map(e => `<button class="row" data-ex="${e.id}">${thumb(e.id)}<span class="t"><b>${esc(e.name)}${e.own ? ' <span class="owntag">Propio</span>' : ''}</b><span>${(n => n + (n === 1 ? ' variante' : ' variantes') + (st.lat ? ' ' + (st.lat === 'u' ? 'unilateral' : 'bilateral') + (n === 1 ? '' : 'es') : ''))(st.lat ? e.lat.filter(x => x === st.lat).length : e.vars.length)}${!st.lat && e.lat.includes('u') && e.lat.includes('b') ? ' · bilateral y unilateral' : !st.lat && e.lat[0] === 'u' ? ' · unilateral' : ''}${st.mat === '*' ? ' · ' + esc(MAT[e.mat].n) : ''}</span></span><span class="go">›</span></button>`).join('')}</div>
    <div class="btns"><button class="btn" data-a="ownNew" data-om="${esc(st.m)}" data-omat="${st.mat === '*' ? '' : st.mat}">+ Crear un ejercicio de ${esc(st.m.toLowerCase())}</button></div>`;
  } else {
    const e = exById(st.ex);
    v.innerHTML = ban + `${e.img || e.foto ? `<div class="media" data-zoom="${e.id}" role="button" aria-label="Inicio y final del movimiento de ${esc(e.name)}. ⤢ Ampliar" style="background-image:url('${imgSrc(e.id)}')"><span class="tag">Inicio y final del movimiento</span><span class="zh">⤢ Ampliar</span></div>` : ''}
    ${e.own ? `<div class="tpl" style="margin:0 0 12px"><b>Ejercicio propio</b>${e.desc ? `<p class="sub" style="white-space:pre-line;margin:6px 0 0">${esc(e.desc)}</p>` : ''}<div class="btns"><button class="btn" data-a="ownEdit" data-id="${e.id}">Editar ejercicio</button></div></div>` : ''}
    <h2 class="ask">Elige la variante</h2><p class="sub">${esc(e.m)} · ${esc(MAT[e.mat].n)}. ${t ? 'Se añaden a la sesión seleccionada.' : 'Se añaden a tu rutina, que luego programas en el calendario.'}</p>
    ${vlatSeg(e)}${new Set(e.dif).size > 1 ? '<p class="note" style="margin:0 0 6px">Van de más fácil a más difícil.</p>' : ''}<div class="list">${e.vars.map((vr, i) => i).filter(i => !(st.vlat && e.lat[i] && e.lat[i] !== st.vlat && new Set(e.lat).size > 1)).sort((a, b) => e.dif[a] - e.dif[b] || a - b).map((i, k, arr) => { const vr = e.vars[i], on = inList(e.id, vr); if (st.vlat && e.lat[i] && e.lat[i] !== st.vlat && new Set(e.lat).size > 1) return '';
      const hd = new Set(e.dif).size > 1 && (k === 0 || e.dif[arr[k - 1]] !== e.dif[i]) ? `<p class="difh ${e.dif[i] < 0 ? 'r' : e.dif[i] > 0 ? 'p' : ''}">${DIFH[e.dif[i]]}</p>` : '';
      const ds = (window.VDESC || {})[e.name + '|' + vr] || (e.own && e.vdesc ? e.vdesc[i] : '');
      return hd + `<div class="row var ${on ? 'sel' : ''}">${e.vimg && e.vimg.some(Boolean) ? thumb(e.id, vr) : ''}<span class="t"><b>${esc(vr)}</b>${ds ? `<span class="vdesc">${esc(ds)}</span>` : ''}<span>${difTag(e.dif[i])}${e.lat[i] && !norm(vr).includes(norm(LATN[e.lat[i]])) ? `<span class="lat ${e.lat[i]}">${LATN[e.lat[i]]}</span> ` : ''}</span></span><button class="btn ${on ? 'ok' : 'p'}" data-add="${i}" aria-pressed="${on}" aria-label="${on ? 'Quitar' : 'Añadir'} ${esc(vr)}">${on ? '✓' : '＋'}</button></div>`; }).join('')}</div>
    ${confBtn(e.m)}${videoBlock(e)}`;
  }
}

function videoBlock(e) {
  const u = vids[e.id], id = u && ytId(u);
  const q = encodeURIComponent('cómo hacer ' + e.name + ' técnica');
  return `<h3>Vídeo</h3>
  ${id ? `<iframe class="vid" src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0" title="Vídeo de ${esc(e.name)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>
    <div class="btns"><button class="btn" data-a="vidDel">Cambiar vídeo</button></div>`
  : `${u ? `<p><a href="${esc(u)}" target="_blank" rel="noopener">Abrir el vídeo guardado</a></p>` : ''}
    <p class="sub">Busca un vídeo de técnica en YouTube, copia su enlace y pégalo aquí: quedará integrado en este ejercicio.</p>
    <div class="btns"><a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">Buscar en YouTube</a></div>
    <div class="btns"><input class="f" id="vid-url" inputmode="url" placeholder="https://youtu.be/…" aria-label="Enlace del vídeo" style="flex:1;min-width:200px"><button class="btn p" data-a="vidSave">Guardar vídeo</button></div>`}`;
}

function toggleVariant(i, exId = st.ex) {
  const e = exById(exId), vr = e.vars[i], t = targetSes();
  if (!cabe(e)) return toast(`Aquí solo hay ${kindOf() === 'car' ? 'cardio' : 'fuerza'}. Para mezclar, pulsa «Pasar a mixta»`);
  const list = t ? t.items : plan;
  const at = list.findIndex(p => p.ex === e.id && p.v === vr);
  if (at >= 0) { list.splice(at, 1); toast('Quitado'); }
  else {
    const base = {ex: e.id, name: e.name, v: vr, m: e.m, mat: e.mat};
    const LR = lastRK(e.id, vr, t && t.id) || [], lr = LR[LR.length - 1] || {};
    list.push(t ? {...base, sets: Array.from({length: t && t.circ ? Math.max(1, ...t.items.map(x => x.sets.length), 1) : isC(base) ? 1 : 3}, (_, j) => { const l = LR[Math.min(j, LR.length - 1)] || {}; return {r: l.r || '', k: l.k || '', d: false}; })} : {...base, s: '', r: '', k: ''});
    toast((t ? 'Añadido a la sesión' : 'Añadido a tu rutina') + (lr.r || lr.k ? ` · la última vez: ${LR.map(l => (l.r || '?') + '×' + (l.k || 0)).join(', ')}` : ''));
  }
  save(); render();
}

