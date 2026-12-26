/* ---------- Ejercicios ---------- */
const STEPS = ['Músculo', 'Material', 'Ejercicio', 'Variante'];
const targetSes = () => st.target && ses.find(s => s.id === st.target);
const selList = () => { const t = targetSes(); return t ? t.items : plan; };
const confBtn = m => { const n = selList().filter(p => p.m === m).length; return n ? `<div class="confb"><span>${n} ${n === 1 ? 'ejercicio' : 'ejercicios'} de ${esc(m.toLowerCase())} elegido${n === 1 ? '' : 's'}</span><button class="btn p" data-a="exConfirm">✓ Confirmar y elegir otro músculo</button></div>` : ''; };
const inList = (exId, v) => {
  const t = targetSes();
  return (t ? t.items : plan).some(p => p.ex === exId && p.v === v);
};

function viewEj(v) {
  const vals = [st.m, st.mat ? (st.mat === '*' ? 'Todo' : MAT[st.mat].n) : null, st.ex ? exById(st.ex).name : null, null];
  $('steps').innerHTML = STEPS.map((s, i) => `<button data-step="${i}" class="${i === st.step ? 'on' : i < st.step ? 'done' : ''}" ${i > st.step ? 'disabled' : ''}>${esc(i < st.step && vals[i] ? vals[i] : (i + 1) + '. ' + s)}</button>`).join('');
  { const n = $('steps'), on = n.querySelector('.on'); if (on) n.scrollLeft = on.offsetLeft - n.offsetLeft - (n.clientWidth - on.offsetWidth) / 2; } // el paso actual siempre a la vista
  const crBack = !st.q && !st.target && st.crFrom && (st.step === 0 || (st.crFrom === 'car' && st.step === 1 && st.m === 'Cardio'));
  $('back').hidden = st.step === 0 && !st.q && !crBack;
  const backIn = crBack ? `<button class="btn bk" data-a="goBack">‹ Volver a ${st.crFrom === 'car' ? 'elegir el tipo de entreno' : 'elegir series o circuito'}</button>` : st.step === 3 && st.fromQ ? `<button class="btn bk" data-a="goBack">‹ Volver a los resultados de “${esc(st.fromQ)}”</button>` : st.step > 0 ? `<button class="btn bk" data-a="goBack">‹ Volver a ${STEPS[st.step - 1].toLowerCase()}</button>` : '';
  $('title').textContent = st.step === 3 && st.ex ? exById(st.ex).name : 'Elige tu ejercicio';
  const t = targetSes();
  const ban = t ? `<div class="banner"><span>Añadiendo a la sesión <b>${esc(t.name)}</b> del ${esc(nice(t.date))}</span><button class="btn p" data-a="endTarget">Volver a la sesión</button></div>` : '';
  if (st.q.trim()) {
    const {hits, total} = searchEx(st.q);
    const t2 = targetSes();
    v.innerHTML = ban + `<h2 class="ask">Resultados</h2><p class="sub">${total} ${total === 1 ? 'ejercicio' : 'ejercicios'} en toda la base${st.lat ? ' con variante ' + LATN[st.lat].toLowerCase() + ' · <button class="btn" style="min-height:32px;padding:0 10px" data-a="lat" data-n="">Quitar filtro</button>' : ''}. Toca una variante para añadirla ${t2 ? 'a la sesión' : 'a tu rutina'}.</p>`
      + (hits.length ? `<div class="list">${hits.map(({e, vi}) => `<div class="tpl" style="margin:0"><button class="row" style="border:0;padding:0;background:none;min-height:0" data-hit="${e.id}">${thumb(e.id)}<span class="t"><b>${esc(e.name)}</b><span>${esc(e.m)} · ${esc(MAT[e.mat].n)}</span></span><span class="go">›</span></button>
        <div class="vchips">${[...vi].sort((a, b) => e.dif[a] - e.dif[b] || a - b).map(i => { const on = inList(e.id, e.vars[i]); return `<button class="vchip ${on ? 'on' : ''} ${e.dif[i] < 0 ? 'r' : e.dif[i] > 0 ? 'p' : ''}" title="${DIFN[e.dif[i]]}" data-qadd="${e.id}:${i}" aria-pressed="${on}">${on ? '✓' : '+'} ${esc(e.vars[i])}</button>`; }).join('')}</div></div>`).join('')}</div>`
        : `<p class="empty">No hay ejercicios que coincidan con “${esc(st.q)}”. Prueba con menos palabras.</p>`);
    return;
  }
  if (st.step === 0) {
    const EXf = EX.filter(exHas);
    const nOwn = own.filter(o => !o.hide).length;
    const sl = selList(), fin = sl.length ? `<div class="finsel"><b>Llevas ${sl.length} ${sl.length === 1 ? 'ejercicio' : 'ejercicios'}</b><span>${esc([...new Set(sl.map(p => p.m))].join(', '))}. Elige otro músculo para añadir más o termina aquí.</span><button class="btn p" data-a="exFinish">✓ Terminar selección</button></div>` : '';
    v.innerHTML = ban + (crBack ? backIn : "") + fin + `<div class="btns" style="margin:0 0 14px"><button class="btn p" data-a="ownNew">+ Crear ejercicio</button>${nOwn ? `<button class="btn" data-a="ownList">Mis ejercicios (${nOwn})</button>` : ''}</div><h2 class="ask">¿Qué músculo quieres trabajar?</h2><p class="sub">${EXf.length} ejercicios${st.lat ? ' con variante ' + LATN[st.lat].toLowerCase() : ''} en ${MUSCULOS.length} grupos musculares.</p>
    <div class="grid">${MUSCULOS.map(([m, d]) => { const n = EXf.filter(e => e.m === m).length; return n ? `<button class="opt" data-m="${esc(m)}"><b>${esc(m)}</b><span>${esc(d)}</span><i>${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}</i></button>` : ''; }).join('')}</div>`;
  } else if (st.step === 1) {
    const ex = EX.filter(e => e.m === st.m && exHas(e));
    v.innerHTML = ban + backIn + `<span class="crumb">${esc(st.m)}</span>${st.lat && st.m !== 'Cardio' ? `<span class="crumb">${LATN[st.lat]}</span>` : ''}<h2 class="ask">¿Con qué material?</h2><p class="sub">Solo aparecen los materiales con ejercicios para ${esc(st.m.toLowerCase())}.</p>
    <div class="grid">${MATERIALES.filter(([k]) => ex.some(e => e.mat === k)).map(([k, n, d]) => (st.m === 'Cardio' && k === 'maq' ? ['maq', 'Máquinas de cardio', 'Cinta, bici, elíptica, remo, escaladora…'] : [k, n, d])).map(([k, n, d]) => `<button class="opt" data-mat="${k}"><b>${esc(n)}</b><span>${esc(d)}</span><i>${((n) => n + (n === 1 ? " ejercicio" : " ejercicios"))(ex.filter(e => e.mat === k).length)}</i></button>`).join('')}
    <button class="opt" data-mat="*"><b>Todo el material</b><span>Todos los ejercicios de ${esc(st.m.toLowerCase())}</span><i>${ex.length} ejercicios</i></button></div>`;
  } else if (st.step === 2) {
    const ex = EX.filter(e => e.m === st.m && (st.mat === '*' || e.mat === st.mat) && exHas(e));
    v.innerHTML = ban + backIn + `<span class="crumb">${esc(st.m)}</span>${st.lat && st.m !== 'Cardio' ? `<span class="crumb">${LATN[st.lat]}</span>` : ''}<span class="crumb">${esc(st.mat === '*' ? 'Todo el material' : MAT[st.mat].n)}</span>
    ${confBtn(st.m)}<h2 class="ask">¿Qué ejercicio?</h2><p class="sub">${ex.length} ${ex.length === 1 ? 'ejercicio' : 'ejercicios'}.</p>
    <div class="list">${ex.map(e => `<button class="row" data-ex="${e.id}">${thumb(e.id)}<span class="t"><b>${esc(e.name)}${e.own ? ' <span class="owntag">Propio</span>' : ''}</b><span>${(n => n + (n === 1 ? ' variante' : ' variantes') + (st.lat ? ' ' + (st.lat === 'u' ? 'unilateral' : 'bilateral') + (n === 1 ? '' : 'es') : ''))(st.lat ? e.lat.filter(x => x === st.lat).length : e.vars.length)}${!st.lat && e.lat.includes('u') && e.lat.includes('b') ? ' · bilateral y unilateral' : !st.lat && e.lat[0] === 'u' ? ' · unilateral' : ''}${st.mat === '*' ? ' · ' + esc(MAT[e.mat].n) : ''}</span></span><span class="go">›</span></button>`).join('')}</div>
    <div class="btns"><button class="btn" data-a="ownNew" data-om="${esc(st.m)}" data-omat="${st.mat === '*' ? '' : st.mat}">+ Crear un ejercicio de ${esc(st.m.toLowerCase())}</button></div>`;
  } else {
    const e = exById(st.ex);
    v.innerHTML = ban + backIn + `<span class="crumb">${esc(e.m)}</span><span class="crumb">${esc(MAT[e.mat].n)}</span>
    ${e.img || e.foto ? `<div class="media" data-zoom="${e.id}" role="button" aria-label="${esc(e.name)}: ampliar posición inicial y final" style="background-image:url('${imgSrc(e.id)}')"><span class="tag">Inicio y final del movimiento</span><span class="zh">⤢ Ampliar</span></div>` : ''}
    ${e.own ? `<div class="tpl" style="margin:0 0 12px"><b>Ejercicio propio</b>${e.desc ? `<p class="sub" style="white-space:pre-line;margin:6px 0 0">${esc(e.desc)}</p>` : ''}<div class="btns"><button class="btn" data-a="ownEdit" data-id="${e.id}">Editar ejercicio</button></div></div>` : ''}
    <h2 class="ask">Elige la variante</h2><p class="sub">${t ? 'Se añaden a la sesión seleccionada.' : 'Se añaden a tu rutina, que luego programas en el calendario.'}</p>
    ${vlatSeg(e)}${new Set(e.dif).size > 1 ? '<p class="note" style="margin:0 0 6px">Ordenadas de más fácil a más difícil: las regresiones simplifican el ejercicio y las progresiones lo complican.</p>' : ''}<div class="list">${e.vars.map((vr, i) => i).filter(i => !(st.vlat && e.lat[i] && e.lat[i] !== st.vlat && new Set(e.lat).size > 1)).sort((a, b) => e.dif[a] - e.dif[b] || a - b).map((i, k, arr) => { const vr = e.vars[i], on = inList(e.id, vr); if (st.vlat && e.lat[i] && e.lat[i] !== st.vlat && new Set(e.lat).size > 1) return '';
      const hd = new Set(e.dif).size > 1 && (k === 0 || e.dif[arr[k - 1]] !== e.dif[i]) ? `<p class="difh ${e.dif[i] < 0 ? 'r' : e.dif[i] > 0 ? 'p' : ''}">${DIFH[e.dif[i]]}</p>` : '';
      const ds = (window.VDESC || {})[e.name + '|' + vr] || (e.own && e.vdesc ? e.vdesc[i] : '');
      return hd + `<div class="row"><span class="t"><b>${esc(vr)}</b>${ds ? `<span class="vdesc">${esc(ds)}</span>` : ''}<span>${difTag(e.dif[i])}${e.lat[i] && !norm(vr).includes(norm(LATN[e.lat[i]])) ? `<span class="lat ${e.lat[i]}">${LATN[e.lat[i]]}</span> ` : ''}</span></span><button class="btn ${on ? 'ok' : 'p'}" data-add="${i}" aria-pressed="${on}">${on ? '✓ Añadido' : '+ Añadir'}</button></div>`; }).join('')}</div>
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

