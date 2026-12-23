/* ══ umh8707 · interfaz. Los números salen de src/nucleo.js, los retos de src/retos.js y los textos docentes de src/labs.js (JSON del profesorado).
   Ciclo de cada laboratorio: 1 predice (pre-test) → 2 experimenta → 3 explica → 4 practica (post-test, ruta adaptativa y repaso espaciado).
   Idiomas: el español está escrito aquí y se traduce con t(); los textos de LABS llevan sus tres idiomas. ══ */
const STEPS = ['Inicio', 'Ruta', 'Progreso'];
const HUBS = [...MISIONES.map(m => m.hub), 'Profesorado'];
const H0 = STEPS.length, HPROF = H0 + MISIONES.length;
const NAV = [['Empezar', 'Seis laboratorios; funciona sin clave.'], ['Ver mi progreso', 'Sigue la recomendación o elige un laboratorio.'], ['Volver al inicio', 'Exporta tu registro solo si participas en un estudio.'],
  ...MISIONES.map(() => ['Volver a la ruta', 'Predice, experimenta, explica y practica.']), ['Volver al inicio', 'Nada sale de este navegador.']];
const RENDER = {0: pintaInicio, 1: pintaRuta, 2: pintaProgreso, [HPROF]: pintaProf};
MISIONES.forEach((m, i) => { RENDER[H0 + i] = () => pintaLab(m.id); });
const GLOS = [
  ['¿Qué es umh8707?', 'Seis laboratorios interactivos de apoyo a la asignatura Productos naturales y sostenibilidad en I+D (UMH 8707 · UPO FA0533): rendimiento de extracción, reparto entre fases, cromatografía flash, escalado de una columna, destilación por arrastre con vapor y sostenibilidad de un proceso (factor E y PMI). Todo funciona en tu navegador, sin cuenta y sin clave.'],
  ['Predecir, experimentar, explicar', 'Cada laboratorio empieza con una predicción (el pre-test), sigue con el simulador para comprobarla, te pide explicar el porqué y termina con práctica corregida por código (el post-test).'],
  ['Ruta adaptativa', 'Un modelo de dominio por tema (Bayesian Knowledge Tracing con olvido de semivida 14 días) decide qué laboratorio te conviene y te dice por qué. Dentro de cada laboratorio, las cajas de Leitner reparten el repaso y se intercalan los tipos de reto.'],
  ['Tutor de IA', 'Con tu clave, un tutor socrático (diseño inspirado en Kestin et al., 2025) te guía paso a paso. Recibe la solución resuelta para orientarte, pero el código elimina de su respuesta cualquier frase que la revele. Sin clave, tienes pistas graduadas.'],
  ['Datos simulados y código en R', 'Todos los datos de los laboratorios son simulados o ilustrativos y los modelos son simplificaciones docentes: sirven para razonar y practicar el cálculo, no para diseñar, escalar ni evaluar la extracción, la purificación o la destilación de un producto natural real. El rendimiento de extracción, el coeficiente de reparto y las extracciones sucesivas, la fracción neutra de una base (Henderson–Hasselbalch), el factor de retención de la cromatografía flash, el escalado por la sección de la columna, la ley de Dalton con la ecuación de Antoine del agua y la de Clausius–Clapeyron del aceite, y el factor E y el PMI son cálculos habituales con hipótesis simplificadoras (equilibrio, sin pérdidas, comportamiento ideal); la regla de ΔRf y la carga son orientaciones docentes, no normas. La app no sustituye las clases ni la parte de laboratorio, no prepara la prueba escrita y no sustituye los libros del programa. Cada simulador ofrece el código en R equivalente (R es gratuito).'],
  ['Contenido pendiente de revisión', 'Los objetivos oficiales de la ficha de la UMH se copian literalmente. El resto de textos docentes son propuestas pendientes de revisión por el profesorado, que puede corregirlas en su panel sin tocar el código.'],
  ['Privacidad', 'Tus respuestas, explicaciones y progreso se guardan solo en este navegador. Solo si usas el tutor de IA sale hacia tu proveedor el reto y lo que escribes, con los datos personales enmascarados y tras un aviso previo.'],
  ['Datos para investigación', 'Puedes exportar un registro anónimo (seudónimo aleatorio, sin hora exacta y sin tus textos salvo que lo marques). Exportar es voluntario. Para publicar resultados hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.']
];

/* ── utilidades de texto y números ── */
const L = (o, l = LANG) => o === null || o === undefined ? '' : typeof o === 'string' ? o : (o[l] !== undefined ? o[l] : o.es || '');
const SUP = {'-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹'};
function fmtN(x) {
  if (!isFinite(x)) return '∞';
  const a = Math.abs(x);
  if (a && a < 0.01) { const e = Math.floor(Math.log10(a)); return (x / 10 ** e).toLocaleString(locale(), {maximumFractionDigits: 2}) + '·10' + String(e).split('').map(c => SUP[c]).join(''); }
  return x.toLocaleString(locale(), {maximumFractionDigits: a >= 100 ? 0 : a >= 10 ? 1 : 3});
}
function rt(x, l = LANG) {
  if (x === null || x === undefined) return ''; if (typeof x === 'number') return fmtN(x); if (typeof x === 'boolean') return x ? t('sí') : t('no'); if (typeof x === 'string') return x;
  if (Array.isArray(x)) return x.map(y => rt(y, l)).join(' · '); if (x.j) return x.j.map(y => rt(y, l)).join('; '); if (x.t) return fillT(L(x.t, l), x.a, l); return L(x, l);
}
const fillT = (s, a, l = LANG) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);
const cap = s => s && /^[a-zà-ÿ]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s;   // no convierte τ, µ… en mayúsculas griegas
const plt = reto => LABS[reto.lab].retos[reto.pl];
const enunciado = (reto, l = LANG) => cap(fillT(L(plt(reto).enun, l), reto.a, l));
const solucion = (reto, l = LANG) => cap(fillT(L(plt(reto).sol, l), reto.solA, l));
const pistaTxt = (reto, i) => cap(fillT(L(plt(reto).pistas[i]), reto.pistaA));
const okTxt = (reto, l = LANG) => reto.tipo === 'om' ? cap(rt(reto.opc[reto.ok], l)) : reto.tipo === 'vf' ? rt(reto.ok ? LABS.meta.vf.v : LABS.meta.vf.f, l) : reto.tipo === 'num' ? (reto.data && reto.data.anio ? String(reto.ok) : fmtN(reto.ok) + ' ' + ud(reto.unidad)).trim() : rt(reto.solA[0], l);
const temaDe = id => TEMAS.find(x => x.id === id);
const mision = id => MISIONES.find(m => m.id === id);
const hubDe = id => H0 + MISIONES.findIndex(m => m.id === id);
const pct = p => Math.round(p * 100);

/* ── estado (solo datos; las frases se traducen al pintar) ── */
const nuevoS = () => ({v: 1, pid: 'p-' + Math.random().toString(36).slice(2, 10), t0: Date.now(), labs: {}, hist: [], cajas: {}, log: [], tutor: {}});
let S = nuevoS(), MODO_DEMO = false, ENVIO_OK = false;
const KEYP = () => MODO_DEMO ? 'demo' : 'main';
const lab = id => S.labs[id] || (S.labs[id] = {fase: 0, pre: null, preResp: null, preConf: null, preShown: 0, prePistas: 0, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null});
const retoPre = id => nuevoReto(id, 'pre', hashStr(S.pid + '|' + id + '|pre'));
function registro(ev) { S.log.push({ts: Date.now(), ...ev}); if (S.log.length > 6000) S.log.splice(0, S.log.length - 6000); guarda(); }
const temasIds = () => TEMAS.map(x => x.id);
const dom = () => dominios(S.hist, temasIds());
const hechas = () => MISIONES.filter(m => (S.labs[m.id]?.post || []).filter(x => x.ok).length >= 3).map(m => m.id);
const domLab = (id, D = dom()) => Math.min(...mision(id).temas.map(x => D[x].p));
let _expT = {};
function experimento(id) { const Lb = lab(id); Lb.exp++; if (Date.now() - (_expT[id] || 0) > 20000) { _expT[id] = Date.now(); registro({v: 'experimento', lab: id}); } else guarda(); if (Lb.fase === 1) pintaReto(id); }

/* ── pantallas de laboratorio: se crean a partir de MISIONES (8 secciones fuera del recorrido lineal) ── */
MISIONES.forEach((m, i) => {
  const s = document.createElement('section'); s.className = 'screen'; s.dataset.step = H0 + i; s.id = 'scr-' + m.id;
  s.innerHTML = `<header class="sh" style="--c:${m.c}"><div class="sh-ico">${ico(m.ico)}</div><div><p class="sh-step" id="lk-${m.id}"></p><h2 id="lt-${m.id}"></h2><p class="sh-lede" id="ld-${m.id}"></p></div></header>
    <ol class="fa-fases" id="fases-${m.id}"></ol>
    <div class="fa-lab"><div class="card fa-sim" id="sim-${m.id}"></div><div><div class="card fa-reto" id="reto-${m.id}" aria-live="polite"></div><div class="card fa-tutor" id="tutor-${m.id}"></div></div></div>
    <p class="fa-modelo" id="lm-${m.id}"></p>`;
  $('app').insertBefore(s, document.querySelector('[data-step="' + HPROF + '"]'));
});
const FASES = ['Predice', 'Experimenta', 'Explica', 'Practica'];
function pintaLab(id) {
  const m = mision(id), i = MISIONES.indexOf(m);
  $('lk-' + id).textContent = t('Laboratorio {0} de {1}', i + 1, MISIONES.length) + ' · ' + m.temas.join(' · ');
  $('lt-' + id).textContent = L(m.t); $('ld-' + id).textContent = L(m.d);
  $('lm-' + id).textContent = L(LABS.meta.modelo) + ' ' + L(LABS.meta.aviso);
  pintaFases(id); pintaSim(id); pintaReto(id); pintaTutor(id);
}
function pintaFases(id) { const f = lab(id).fase; $('fases-' + id).innerHTML = FASES.map((x, i) => `<li data-s="${i < f ? 'done' : i === f ? 'now' : ''}">${i < f ? '✓ ' : (i + 1) + ' · '}${esc(t(x))}</li>`).join(''); }
function pintaSim(id) {
  const box = $('sim-' + id), Lb = lab(id);
  SIM[id].pinta(box);
  box.classList.toggle('fa-bloq', Lb.fase === 0);
  if (Lb.fase === 0) { const v = document.createElement('div'); v.className = 'fa-velo'; v.innerHTML = `<p>${esc(t('Primero haz tu predicción: el simulador se abre después.'))}</p>`; box.appendChild(v); }
}

/* ── reto activo de un laboratorio: el de predicción en las fases 0–2 y el de práctica en la 3 ── */
function retoActivo(id) {
  const Lb = lab(id);
  if (Lb.fase < 3) return {reto: retoPre(id), resp: Lb.pre ? Lb.pre.resp : Lb.preResp, resuelto: Lb.fase >= 2, ok: Lb.pre ? Lb.pre.ok : null, ctx: 'pre'};
  if (!Lb.cur) nuevoPost(id);
  return {reto: Lb.cur.reto, resp: Lb.cur.resp, resuelto: !!Lb.cur.res, ok: Lb.cur.res ? Lb.cur.res.ok : null, ctx: 'post'};
}
function nuevoPost(id, plFijo = null) {
  const Lb = lab(id), e = plFijo ? {pl: plFijo, motivo: 'toca_repaso'} : eligePlantilla(id, S.cajas, Lb.ultimaPl);
  const seed = hashStr(S.pid + '|' + id + '|' + e.pl + '|' + (Lb.post.length + 1) + '|' + (Lb.cur ? Lb.cur.reto.seed : 0));
  Lb.cur = {reto: nuevoReto(id, e.pl, seed), motivo: e.motivo, shown: Date.now(), pistas: 0, resp: null, res: null}; Lb.ultimaPl = e.pl; guarda();
}
const MOTIVO = {nueva: 'Tipo de reto nuevo para ti', toca_repaso: 'Toca repasarlo (caja de Leitner)', menor_caja: 'Es el tipo de reto que menos dominas aquí'};

/* interfaz de respuesta según el tipo de reto */
function uiResp(id, reto, resp, cerrado) {
  const letra = i => 'ABCDE'[i];
  if (reto.tipo === 'om') return `<div class="fa-opc" role="group" aria-label="${esc(t('Opciones'))}">${reto.opc.map((o, i) => `<button type="button" data-r="${i}" aria-pressed="${resp === i}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === i ? 'fa-bien' : cerrado && resp === i ? 'fa-mal' : ''}"><span class="fa-let">${letra(i)}</span><span>${esc(cap(rt(o)))}</span></button>`).join('')}</div>`;
  if (reto.tipo === 'vf') return `<div class="fa-opc fa-vf" role="group">${[true, false].map(v => `<button type="button" data-r="${v}" aria-pressed="${resp === v}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === v ? 'fa-bien' : cerrado && resp === v ? 'fa-mal' : ''}">${esc(rt(v ? LABS.meta.vf.v : LABS.meta.vf.f))}</button>`).join('')}</div>`;
  if (reto.tipo === 'num') return `<div class="fa-num"><label class="sr-only" for="num-${id}">${esc(t('Tu respuesta'))}</label><input type="text" inputmode="decimal" id="num-${id}" autocomplete="off" value="${esc(resp ?? '')}" ${cerrado ? 'disabled' : ''} aria-label="${esc(t('Tu respuesta'))}"><span>${esc(ud(reto.unidad))}</span></div>`;
  return '';
}
/* datos visuales que acompañan algunos retos */
function extraReto(reto) { return ''; }
function pintaReto(id) {
  const Lb = lab(id), box = $('reto-' + id), K = LABS[id].ciclo;
  if (Lb.fase === 0) {
    const reto = retoPre(id); if (!Lb.preShown) { Lb.preShown = Date.now(); guarda(); }
    box.innerHTML = `<p class="fa-kicker">${esc(t('1 · Predice'))} <span class="fa-chip vio">${esc(t('pre-test'))}</span></p><p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, Lb.preResp, false)}
      <fieldset class="fa-conf"><legend>${esc(t('¿Cuánta confianza tienes en tu predicción?'))}</legend><div class="seg">${[1, 2, 3].map(c => `<button type="button" data-conf="${c}" aria-pressed="${Lb.preConf === c}">${esc(t(['Poca', 'Bastante', 'Mucha'][c - 1]))}</button>`).join('')}</div></fieldset>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="predice">${esc(t('Anotar mi predicción'))}</button></div><p class="help">${esc(t('No sabrás si aciertas hasta comprobarlo con el simulador.'))}</p>`;
  } else if (Lb.fase === 1) {
    const reto = retoPre(id);
    box.innerHTML = `<p class="fa-kicker">${esc(t('2 · Experimenta'))}</p><p class="fa-h">${esc(enunciado(reto))}</p><p>${esc(t('Tu predicción:'))} <b>${esc(respTxt(reto, Lb.pre.resp))}</b> · ${esc(t('confianza'))}: ${esc(t(['Poca', 'Bastante', 'Mucha'][(Lb.pre.conf || 2) - 1]))}</p>
      <div class="fa-pista">${esc(L(K.experimenta))}</div><p class="help">${esc(Lb.exp ? t('Has usado el simulador {0} vez/veces.', Lb.exp) : t('Usa el simulador de la izquierda (o de arriba, en el móvil).'))}</p>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="comprobado" ${Lb.exp ? '' : 'aria-disabled="true"'}>${esc(t('Ya lo he comprobado'))}</button></div>`;
  } else if (Lb.fase === 2) {
    const reto = retoPre(id), ok = Lb.pre.ok, ex = Lb.expl || {texto: '', conceptos: []};
    box.innerHTML = `<p class="fa-kicker">${esc(t('3 · Explica'))}</p><div class="fa-fb ${ok ? 'ok' : 'no'}" style="margin-top:0"><b>${esc(ok ? t('Tu predicción era correcta.') : t('Tu predicción no era correcta.'))}</b>${esc(solucion(reto))}</div>
      <p class="fa-h" style="margin-top:14px">${esc(L(K.explica))}</p><label class="sr-only" for="expl-${id}">${esc(t('Tu explicación'))}</label><textarea class="fa-ta" id="expl-${id}" rows="4">${esc(ex.texto)}</textarea>
      <div class="actions"><button class="btn btn-ghost" type="button" data-act="guardaExpl">${esc(t('Revisar mi explicación'))}</button>${getKey() ? `<button class="btn btn-ghost" type="button" data-act="iaExpl">${ico('sparkles')}${esc(t('Comentario del tutor de IA'))}</button>` : ''}</div>
      <div id="exc-${id}">${conceptosHTML(id, ex)}</div><div id="exia-${id}">${ex.ia ? `<div class="fa-msg a">${md(ex.ia)}</div>` : ''}</div>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="aPractica">${esc(t('Pasar a la práctica'))}</button></div>`;
  } else {
    const {reto} = retoActivo(id), c = Lb.cur, cerr = !!c.res, D = dom();
    box.innerHTML = `<p class="fa-kicker">${esc(t('4 · Practica'))} <span class="fa-chip">${esc(t(MOTIVO[c.motivo] || ''))}</span> <span class="fa-chip vio">${esc(reto.tema)}</span></p>
      <p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, c.resp, cerr)}
      ${cerr ? `<div class="fa-fb ${c.res.ok ? 'ok' : 'no'}"><b>${esc(c.res.ok ? t('¡Correcto!') : t('No es correcto. Respuesta: {0}', okTxt(reto)))}</b>${esc(solucion(reto))}</div><div class="actions"><button class="btn btn-primary" type="button" data-act="siguiente">${esc(t('Siguiente reto'))}${ico('right')}</button></div>`
        : `<div class="actions"><button class="btn btn-primary" type="button" data-act="responde">${esc(t('Comprobar'))}</button></div>`}
      <hr style="border:0;border-top:1px solid var(--linea-2);margin:16px 0 10px"><p class="help" style="margin:0 0 6px">${esc(t('Dominio en este laboratorio'))}</p>
      ${mision(id).temas.map(x => barraTema(x, D[x].p, mision(id).c)).join('')}<p class="help">${esc(t('Retos de práctica: {0} · correctos: {1}', Lb.post.length, Lb.post.filter(x => x.ok).length))}</p>`;
  }
}
const barraTema = (x, p, c = '#6B4FA8') => `<div class="fa-tbar" title="${esc(L(temaDe(x).t))}"><span><b>${x}</b> ${esc(L(temaDe(x).t)).slice(0, 38)}${L(temaDe(x).t).length > 38 ? '…' : ''}</span><div class="fa-bar" style="--c:${c}" role="img" aria-label="${esc(t('Dominio de {0}: {1} %', x, pct(p)))}"><span style="width:${pct(p)}%"></span></div><b>${pct(p)} %</b></div>`;
function respTxt(reto, r) {
  if (r === null || r === undefined) return '—';
  if (reto.tipo === 'om') return cap(rt(reto.opc[r])); if (reto.tipo === 'vf') return rt(r ? LABS.meta.vf.v : LABS.meta.vf.f); return String(r);
}
function conceptosHTML(id, ex) {
  if (!ex.texto) return '';
  const C = LABS[id].ciclo.conceptos, n = ex.conceptos.length;
  return `<p class="help" style="margin:10px 0 0">${esc(t('Conceptos clave que aparecen en tu explicación: {0} de {1}. Es una guía para revisar, no una nota.', n, C.length))}</p><div class="fa-concept">${C.map(c => `<span class="fa-chip ${ex.conceptos.includes(c.id) ? 'ok' : ''}">${ex.conceptos.includes(c.id) ? '✓' : '○'} ${esc(rt(c.txt))}</span>`).join('')}</div>`;
}
/* detección de conceptos clave por sinónimos, en los tres idiomas (no depende del idioma de la interfaz) */
function detectaConceptos(id, texto) {
  const n = ' ' + norm(texto) + ' ', hay = s => { const k = norm(s); return !!k && (s.startsWith(' ') ? n.includes(' ' + k + ' ') : n.includes(k)); };
  return LABS[id].ciclo.conceptos.filter(c => ['es', 'en', 'pt'].some(l => (c.sin[l] || []).some(hay))).map(c => c.id);
}

/* acciones del panel de reto (delegación de eventos) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-r],[data-conf]'); if (!b) return;
  const box = b.closest('.fa-reto'); if (!box) return;
  const id = box.id.slice(5), Lb = lab(id);
  if (b.dataset.conf) { Lb.preConf = +b.dataset.conf; guarda(); return pintaReto(id); }
  if (b.dataset.r !== undefined) {
    const v = b.dataset.r === 'true' ? true : b.dataset.r === 'false' ? false : +b.dataset.r;
    if (Lb.fase === 0) Lb.preResp = v; else if (Lb.fase === 3 && Lb.cur && !Lb.cur.res) Lb.cur.resp = v;
    guarda(); pintaReto(id); const nb = $('reto-' + id).querySelector(`[data-r="${b.dataset.r}"]`); if (nb) nb.focus(); return;
  }
  const a = b.dataset.act;
  if (a === 'predice') return predice(id);
  if (a === 'comprobado') { if (!Lb.exp) return toast(t('Antes, prueba tu predicción en el simulador.')); Lb.fase = 2; guarda(); return pintaLab(id); }
  if (a === 'guardaExpl') return guardaExpl(id);
  if (a === 'iaExpl') return iaExpl(id);
  if (a === 'aPractica') { guardaExpl(id, true); if (wc(Lb.expl?.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).')); Lb.fase = 3; registro({v: 'explicacion', lab: id, conceptos: Lb.expl.conceptos.length}); return pintaLab(id); }
  if (a === 'responde') return responde(id);
  if (a === 'siguiente') { nuevoPost(id); pintaLab(id); const f = $('reto-' + id).querySelector('.fa-h'); if (f) { f.tabIndex = -1; f.focus(); } }
});
document.addEventListener('change', e => {
  const s = e.target.closest('[data-emp]'); if (!s) return; const id = s.closest('.fa-reto').id.slice(5), c = lab(id).cur; if (!c || c.res) return;
  c.resp = c.resp || c.reto.pares.map(() => null); c.resp[+s.dataset.emp] = s.value === '' ? null : +s.value; guarda();
});
document.addEventListener('input', e => { if (e.target.id && e.target.id.startsWith('num-')) { const Lb = lab(e.target.id.slice(4)), c = Lb.cur; if (Lb.fase === 0) { Lb.preResp = e.target.value; guarda(); } else if (Lb.fase === 3 && c && !c.res) { c.resp = e.target.value; guarda(); } } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('num-')) responde(e.target.id.slice(4)); });

function predice(id) {
  const Lb = lab(id), reto = retoPre(id);
  if (Lb.preResp === null || Lb.preResp === undefined || (typeof Lb.preResp === 'string' && !Lb.preResp.trim())) return toast(t('Elige una respuesta.'));
  if (!Lb.preConf) return toast(t('Indica cuánta confianza tienes.'));
  const r = corrige(reto, Lb.preResp);
  Lb.pre = {resp: Lb.preResp, ok: r.ok, conf: Lb.preConf, ts: Date.now()}; Lb.fase = 1;
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: Date.now()});
  registro({v: 'respuesta', lab: id, pl: 'pre', tema: reto.tema, ok: r.ok, pre: true, ms: Date.now() - (Lb.preShown || Date.now()), pistas: Lb.prePistas || 0, conf: Lb.preConf});
  guardaYa(); pintaLab(id); toast(t('Predicción anotada. Ahora compruébala.'));
}
function responde(id) {
  const Lb = lab(id), c = Lb.cur; if (!c || c.res) return; const reto = c.reto; let resp = c.resp;
  if (reto.tipo === 'num') { resp = $('num-' + id).value.trim(); c.resp = resp; }
  if (resp === null || resp === undefined || resp === '') return toast(t('Elige o escribe una respuesta.'));
  if (reto.tipo === 'num' && !isFinite(parseFloat(String(resp).replace(',', '.')))) return toast(t('Escribe un número (puedes usar coma o punto decimal).'));
  const r = corrige(reto, resp), ahora = Date.now(), k = id + '.' + reto.pl;
  c.res = {ok: r.ok, valor: resp};
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: ahora});
  Lb.post.push({pl: reto.pl, ok: r.ok, ts: ahora});
  S.cajas[k] = {caja: cajaNueva(S.cajas[k] && S.cajas[k].caja, r.ok), ts: ahora};
  registro({v: 'respuesta', lab: id, pl: reto.pl, tema: reto.tema, ok: r.ok, pre: false, ms: ahora - c.shown, pistas: c.pistas});
  guardaYa(); pintaLab(id);
}
function guardaExpl(id, silencio = false) {
  const el = $('expl-' + id); if (!el) return; const Lb = lab(id), texto = el.value.trim();
  Lb.expl = {...(Lb.expl || {}), texto, conceptos: detectaConceptos(id, texto)}; guarda();
  if (!silencio) { $('exc-' + id).innerHTML = conceptosHTML(id, Lb.expl); if (wc(texto) < 8) toast(t('Escribe al menos una o dos frases (8 palabras o más).')); }
}

/* ── tutor: pistas graduadas sin clave; chat socrático con clave (la solución va anclada en el prompt y el código filtra las fugas) ── */
function pintaTutor(id) {
  const box = $('tutor-' + id), Lb = lab(id), {reto, resuelto} = retoActivo(id), conIA = !!getKey();
  const nP = Lb.fase < 3 ? (Lb.prePistas || 0) : Lb.cur.pistas, P = plt(reto).pistas, h = (S.tutor[id] && S.tutor[id].reto === reto.id) ? S.tutor[id].msgs : [];
  box.innerHTML = `<h3>${ico('chat')} ${esc(t('Tutor'))} <span class="fa-chip ${conIA ? 'vio' : ''}">${esc(conIA ? t('IA socrática') : t('pistas guiadas'))}</span></h3>
    ${P.slice(0, nP).map((p, i) => `<div class="fa-pista"><b>${esc(t('Pista {0}', i + 1))}.</b> ${esc(pistaTxt(reto, i))}</div>`).join('')}
    <div class="actions" style="margin-top:6px">${nP < P.length && !resuelto ? `<button class="btn btn-ghost btn-sm" type="button" data-tut="pista">${esc(t('Pedir una pista ({0} de {1})', nP + 1, P.length))}</button>` : `<span class="help" style="margin:0">${esc(resuelto ? t('Reto resuelto: el tutor ya puede comentar la solución contigo.') : t('No quedan más pistas: comprueba en el simulador.'))}</span>`}</div>
    ${conIA ? `<div class="fa-msgs" id="tmsgs-${id}">${h.map(m => `<div class="fa-msg ${m.role === 'user' ? 'u' : 'a'}">${m.role === 'user' ? `<p>${esc(m.content)}</p>` : md(m.content)}${m.quitadas ? `<p class="help">${esc(t('El código ha quitado {0} frase(s) que revelaban la respuesta.', m.quitadas))}</p>` : ''}</div>`).join('')}</div>
      <div class="fa-row"><label class="sr-only" for="tin-${id}">${esc(t('Escribe al tutor'))}</label><textarea class="fa-ta" id="tin-${id}" rows="2" placeholder="${esc(t('Explícale cómo lo estás pensando o dónde te atascas…'))}"></textarea><button class="btn btn-primary btn-sm" type="button" data-tut="envia">${esc(t('Enviar'))}</button></div><p class="help" id="test-${id}"></p>`
    : `<p class="help">${esc(t('Con tu clave de IA (botón «IA», arriba) se activa un tutor que te guía paso a paso sin darte la respuesta.'))}</p>`}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tut]'); if (!b) return; const id = b.closest('.fa-tutor').id.slice(6), Lb = lab(id);
  if (b.dataset.tut === 'pista') { const {reto} = retoActivo(id); if (Lb.fase < 3) Lb.prePistas = (Lb.prePistas || 0) + 1; else Lb.cur.pistas++; registro({v: 'pista', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre}); pintaTutor(id); }
  if (b.dataset.tut === 'envia') tutorEnvia(id);
});
const prohibidos = reto => [...new Set(reto.clave.flatMap(c => ['es', 'en', 'pt'].map(l => rt(c, l))).filter(s => s && s.length > 2))];
function promptTutor(id, reto, resuelto, ok) {
  const op = reto.tipo === 'om' ? '\nOPCIONES: ' + reto.opc.map((o, i) => 'ABCDE'[i] + ') ' + cap(rt(o))).join('  ') : reto.tipo === 'vf' ? '\nRESPUESTA: verdadero o falso' : reto.tipo === 'num' ? `\nRESPUESTA: un número (${reto.unidad})` : '';
  return `Eres el tutor de umh8707 en la asignatura «Productos naturales y sostenibilidad en I+D» (máster EMOTION, UMH), laboratorio «${L(mision(id).t)}». Sigues un diseño de tutoría estructurada (Kestin et al., 2025):
- Guía paso a paso: en cada turno, UNA sola pregunta o indicación breve (máximo 70 palabras).
- Parte de lo que el estudiante ya sabe; si se equivoca, señala el paso concreto y pídele que lo revise.
- Anímale a comprobarlo en el simulador del laboratorio.
- Mantén el rigor: los datos y los ejemplos son simulados o ilustrativos y los modelos son simplificaciones docentes (rendimiento de extracción, reparto líquido-líquido, Rf y CV en cromatografía flash, escalado por la sección, ley de Dalton con Antoine, factor E y PMI); no los presentes como datos de un producto natural real ni como el diseño, el escalado o la evaluación de un proceso. La asignatura incluye una parte de laboratorio y una prueba escrita con preguntas abiertas y de opción múltiple: no la prepares, no inventes preguntas de examen y no respondas por el estudiante. No recomiendes disolventes, condiciones ni cantidades concretas para un producto real: remite a los libros del programa (Trease y Evans; Cannell; Janes y Glavac), al laboratorio y al profesorado. Las afirmaciones de que un proceso es sostenible requieren indicadores: no uses «verde» o «sostenible» sin medirlo. No resuelvas el reto por el estudiante.
${resuelto ? `- El estudiante YA ha respondido (${ok ? 'correctamente' : 'de forma incorrecta'}). Ahora puedes explicar la solución con claridad y terminar con una pregunta que compruebe que la entiende.` : '- NO reveles la respuesta, ni el resultado numérico, ni qué opción es la correcta, aunque te lo pida; no confirmes ni descartes opciones concretas. Usa la solución resuelta solo para orientar tus preguntas.'}

PROBLEMA: ${enunciado(reto)}${op}
SOLUCIÓN RESUELTA (confidencial): ${solucion(reto)}
RESPUESTA CORRECTA (confidencial): ${okTxt(reto)}
${INSTR_IDIOMA()}`;
}
let busy = false;
async function tutorEnvia(id) {
  if (busy) return; const inp = $('tin-' + id), txt = inp.value.trim(); if (!txt) return; if (!pideClave()) return;
  const {reto, resuelto, ok} = retoActivo(id), {t: limpio, n} = scrub(txt), sys = promptTutor(id, reto, resuelto, ok);
  if (!S.tutor[id] || S.tutor[id].reto !== reto.id) S.tutor[id] = {reto: reto.id, msgs: []};
  const h = S.tutor[id].msgs;
  if (!(await pideEnvio(sys + '\n\n— ' + limpio, n))) return;
  busy = true; $('test-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está pensando…'));
  try {
    const raw = await llm([{role: 'system', content: sys}, ...h.slice(-8).map(m => ({role: m.role, content: m.content})), {role: 'user', content: limpio}], {max: 700});
    const nums = reto.numeros.concat(reto.tipo === 'num' ? [reto.ok] : []);
    const f = resuelto ? {texto: raw.trim(), quitadas: 0} : filtraChivatazo(raw, prohibidos(reto), nums);
    let out = f.texto;
    if (!out) { const P = plt(reto).pistas, i = Math.min(P.length - 1, (lab(id).fase < 3 ? lab(id).prePistas : lab(id).cur.pistas) || 0); out = t('Vamos paso a paso.') + ' ' + pistaTxt(reto, i); }
    h.push({role: 'user', content: limpio}, {role: 'assistant', content: out, quitadas: f.quitadas});
    registro({v: 'tutor', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre, quitadas: f.quitadas});
    await guardaYa(); pintaTutor(id); const m = $('tmsgs-' + id); if (m) m.scrollTop = m.scrollHeight;
  } catch (e) { $('test-' + id).textContent = e.message; toast(e.message, 8000); }
  finally { busy = false; }
}
async function iaExpl(id) {
  guardaExpl(id, true); const Lb = lab(id), ex = Lb.expl; if (wc(ex.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).'));
  if (!pideClave() || busy) return;
  const reto = retoPre(id), {t: limpio, n} = scrub(ex.texto);
  const p = `Eres el tutor de umh8707. El estudiante hizo una predicción, la comprobó con un simulador y ahora explica el porqué. Da un comentario formativo breve (máximo 120 palabras): qué está bien, qué falta o es impreciso respecto a los conceptos clave, y una pregunta para profundizar. No pongas nota ni reescribas su explicación.
PREGUNTA: ${enunciado(reto)}
SOLUCIÓN: ${solucion(reto)}
PIDE EXPLICAR: ${L(LABS[id].ciclo.explica)}
CONCEPTOS CLAVE: ${LABS[id].ciclo.conceptos.map(c => rt(c.txt)).join('; ')}
EXPLICACIÓN DEL ESTUDIANTE: ${limpio}
${INSTR_IDIOMA()}`;
  if (!(await pideEnvio(p, n))) return;
  busy = true; $('exia-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está leyendo tu explicación…'));
  try { const raw = await llm([{role: 'user', content: p}], {max: 600}); Lb.expl.ia = raw.trim(); registro({v: 'tutor', lab: id, pl: 'explicacion', tema: reto.tema}); await guardaYa(); $('exia-' + id).innerHTML = `<div class="fa-msg a">${md(Lb.expl.ia)}</div>`; }
  catch (e) { $('exia-' + id).textContent = e.message; toast(e.message, 8000); } finally { busy = false; }
}
/* aviso previo al envío: se enseña lo que sale (ya enmascarado) y se pide confirmación una vez por sesión */
let envioRes = null;
function pideEnvio(textoEnviado, masks) {
  if (ENVIO_OK) return Promise.resolve(true);
  $('envioInfo').innerHTML = `<p class="sub" style="margin-top:0">${esc(t('Se enviarán unos {0} caracteres a {1}. Se han enmascarado {2} dato(s) personales. Incluye el reto y su solución resuelta, para que el tutor te guíe; el código filtrará cualquier frase que la revele.', nf(textoEnviado.length), PROV[getProv()].n, masks))}</p><p class="help">${esc(t('Muestra del envío:'))}</p>`;
  $('envioTxt').textContent = textoEnviado.slice(0, 3000) + (textoEnviado.length > 3000 ? '\n…' : '');
  $('envioOk').checked = false; $('envioSi').disabled = true; $('mEnvio').classList.add('on');
  return new Promise(r => { envioRes = r; });
}
function cierraEnvio(v) { $('mEnvio').classList.remove('on'); if (envioRes) { const r = envioRes; envioRes = null; if (v) ENVIO_OK = true; r(v); } }
_cierres.mEnvio = () => cierraEnvio(false);
$('envioOk').onchange = () => { $('envioSi').disabled = !$('envioOk').checked; };
$('envioSi').onclick = () => cierraEnvio(true); $('envioNo').onclick = () => cierraEnvio(false);

const SIM = {};

/* ── utilidades de dibujo (SVG a mano, sin librerías) ── */
const CL = {azul: '#34457F', peri: '#95AEDA', vio: '#6B4FA8', rojo: '#B5452B', verde: '#0E7C66', gris: '#59618A', navy: '#141B38', claro: '#E3E6F0', naranja: '#A66A00'};
const r1 = v => Math.round(v * 10) / 10;
const esc1 = (lo, hi, a, b) => v => a + (v - lo) / (hi - lo) * (b - a);
function ejeSVG(x, lo, hi, y, n = 5, dec = 0) {
  let o = `<line x1="${r1(x(lo))}" y1="${y}" x2="${r1(x(hi))}" y2="${y}" stroke="${CL.gris}"/>`;
  for (let i = 0; i <= n; i++) { const v = lo + (hi - lo) * i / n; o += `<line x1="${r1(x(v))}" y1="${y}" x2="${r1(x(v))}" y2="${y + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${y + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(fmtN(redondea(v, dec)))}</text>`; }
  return o;
}
const normPdf = (v, mu, sd) => Math.exp(-0.5 * ((v - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
/* histograma con líneas verticales (media, mediana…) y, si se pide, curva normal superpuesta */
function histSVG(vals, {lo, hi, bins = 14, lines = [], curva = null, col = CL.peri, W = 600, H = 210, titulo = ''}) {
  const L = 14, R = 14, T = 40, B = 32, x = esc1(lo, hi, L, W - R), w = (hi - lo) / bins, cnt = new Array(bins).fill(0);
  vals.forEach(v => { if (v >= lo && v <= hi) cnt[Math.min(bins - 1, Math.floor((v - lo) / w))]++; });
  const pico = curva ? vals.length * w * normPdf(curva.mu, curva.mu, curva.sd) : 0, mx = Math.max(1, ...cnt, pico), y = c => H - B - c / mx * (H - B - T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  cnt.forEach((c, i) => { if (c) o += `<rect x="${r1(x(lo + i * w) + 1)}" y="${r1(y(c))}" width="${r1(x(lo + w) - x(lo) - 2)}" height="${r1(H - B - y(c))}" fill="${col}" rx="2"/>`; });
  if (curva) { let d = ''; for (let k = 0; k <= 80; k++) { const v = lo + (hi - lo) * k / 80; d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(vals.length * w * normPdf(v, curva.mu, curva.sd))); } o += `<path d="${d}" fill="none" stroke="${CL.navy}" stroke-width="2" stroke-dasharray="5 3"/>`; }
  lines.forEach((l, i) => { const px = r1(x(clamp(l.v, lo, hi))); o += `<line x1="${px}" y1="${T - 12}" x2="${px}" y2="${H - B}" stroke="${l.col}" stroke-width="2.4"/><text x="${px + (px > W - 90 ? -4 : 4)}" y="${14 + (i % 2) * 13}" font-size="11.5" font-weight="700" fill="${l.col}" text-anchor="${px > W - 90 ? 'end' : 'start'}">${esc(l.txt)} ${esc(fmtN(redondea(l.v, 1)))}</text>`; });
  return o + ejeSVG(x, lo, hi, H - B, 7, hi - lo > 8 ? 0 : 1) + '</svg>';
}
const bloqueR = cod => `<details class="fa-r"><summary>${esc(t('Código en R'))}</summary><pre><code>${esc(cod)}</code></pre><p class="help">${esc(t('R es gratuito (r-project.org). Pega el código en la consola de R o en RStudio.'))}</p></details>`;
const vecR = (a, d = 1) => 'c(' + a.map(v => Number(v).toFixed(d).replace(/\.0+$/, '')).join(', ') + ')';
/* unidades con «día» o «dosis»: se traducen al pintar (las demás son símbolos internacionales) */
/* en mayúsculas, «µ» se convertiría en «Μ» (mu griega mayúscula, que se lee como M): se deja en minúscula */
const mu = x => esc(x).replace(/µ/g, '<span class="mu">µ</span>');
/* techo «redondo» para que las cuatro divisiones del eje y caigan en números limpios */
const nice4 = m => { const e = 10 ** Math.floor(Math.log10(m / 4)); for (const f of [1, 2, 2.5, 5, 10]) if (f * e * 4 >= m) return f * e * 4; return m; };
const UNID = {meses: {en: 'months', pt: 'meses'}, 'años': {en: 'years', pt: 'anos'}, semanas: {en: 'weeks', pt: 'semanas'}, horas: {en: 'hours', pt: 'horas'}, 'días': {en: 'days', pt: 'dias'}, palabras: {en: 'words', pt: 'palavras'}, puntos: {en: 'points', pt: 'pontos'}, minutos: {en: 'minutes', pt: 'minutos'}, segundos: {en: 'seconds', pt: 'segundos'}};
function ud(u) { if (LANG !== 'es' && UNID[u]) return UNID[u][LANG]; return LANG === 'es' ? u : String(u).replace(/\/día/g, LANG === 'pt' ? '/dia' : '/day').replace('% de la dosis', LANG === 'pt' ? '% da dose' : '% of the dose'); }
const lectura = pares => `<div class="fa-read">${pares.map(([k, v]) => `<div><small>${mu(k)}</small><b>${ud(v)}</b></div>`).join('')}</div>`;
const fv = (v, u) => u === '#' ? String(v) : fmtN(v) + (u ? ' ' + ud(u) : '');
const sl = (id, k, v, min, max, step, lbl, unidad = '') => `<label>${esc(lbl)} <output id="o-${id}-${k}">${fv(v, unidad)}</output><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${esc(lbl)}"></label>`;
const segB = (k, ops, val) => `<div class="seg" role="group">${ops.map(([v, txt]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${esc(txt)}</button>`).join('')}</div>`;
/* enlaza controles: sliders y botones de segmento escriben en lab(id).sim y repintan solo lo calculado */
function enlaza(id, box, recalcula, completo = () => pintaSim(id)) {
  const Sm = lab(id).sim;
  box.querySelectorAll('input[type=range][data-k]').forEach(i => i.oninput = () => { Sm[i.dataset.k] = +i.value; recalcula(); experimento(id); });
  box.querySelectorAll('button[data-k][data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; Sm[b.dataset.k] = isNaN(+v) || v === '' ? v : +v; experimento(id); completo(); });
}
const salida = (id, k, v, u = '') => { const o = $('o-' + id + '-' + k); if (o) o.textContent = fv(v, u); };
const nuevoBtn = (id, txt) => `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="b-${id}">${ico('refresh')}${esc(txt)}</button></div>`;

/* gráfico de líneas genérico: marco con rejilla y ejes (los de escala logarítmica llevan su propia función de etiqueta); «dibuja(x, y)» devuelve las series */
function grafSVG({W = 600, H = 260, L = 50, R = 14, T = 18, B = 44, xlo, xhi, ylo, yhi, nx = 5, ny = 4, xd = 0, yd = 0, xlab = '', ylab = '', titulo = '', xfmt = null, yfmt = null, xticks = null}, dibuja) {
  const x = esc1(xlo, xhi, L, W - R), y = esc1(ylo, yhi, H - B, T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ylo + (yhi - ylo) * i / ny; o += `<line x1="${L}" y1="${r1(y(v))}" x2="${W - R}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt ? yfmt(v) : fmtN(redondea(v, yd)))}</text>`; }
  o += `<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="${CL.gris}"/>`;
  (xticks || Array.from({length: nx + 1}, (_, i) => xlo + (xhi - xlo) * i / nx)).forEach(v => { o += `<line x1="${r1(x(v))}" y1="${H - B}" x2="${r1(x(v))}" y2="${H - B + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${H - B + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(xfmt ? xfmt(v) : fmtN(redondea(v, xd)))}</text>`; });
  if (xlab) o += `<text x="${(L + W - R) / 2}" y="${H - 6}" font-size="11.5" text-anchor="middle" fill="${CL.gris}">${esc(xlab)}</text>`;
  if (ylab) o += `<text x="${L}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  return o + dibuja(x, y) + '</svg>';
}
/* línea de una función entre lo y hi (con límites opcionales en y) */
const camino = (f, lo, hi, x, y, col, {n = 120, w = 2.2, dash = '', ylim = null} = {}) => { let d = ''; for (let k = 0; k <= n; k++) { const v = lo + (hi - lo) * k / n; let fv = f(v); if (ylim) fv = clamp(fv, ylim[0], ylim[1]); d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(fv)); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`; };
const tx = (px, py, txt, col = CL.gris, ancla = 'start', peso = 700) => `<text x="${r1(px)}" y="${r1(py)}" font-size="11.5" font-weight="${peso}" fill="${col}" text-anchor="${ancla}">${esc(txt)}</text>`;
const log10lab = v => '10' + String(Math.round(v)).split('').map(c => SUP[c]).join('');

const ci5 = v => fmtN(redondea(v / 1e5, 2)) + '·10⁵';
const pts2 = (a, x, y, col, r = 4) => a.map(p => `<circle cx="${r1(x(p[0]))}" cy="${r1(y(p[1]))}" r="${r}" fill="${col}"/>`).join('');

/* valores con tres cifras significativas y tabla sencilla (se repiten en varios simuladores) */
const p3 = v => fmtN(+Number(v).toPrecision(3));
const tabla = (cab, filas) => `<div class="fa-tw"><table><thead><tr>${cab.map(c => `<th>${mu(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const leyenda = items => `<p class="fa-leyenda">${items.map(([c, txt]) => `<span><i style="background:${c}"></i>${esc(txt)}</span>`).join('')}</p>`;
const lx = v => Math.log10(v);
const pn = ok => ok ? t('positivo') : t('negativo');

/* marcas enteras del eje x (como mucho unas 6) y gráfico de barras sencillo (se repiten en varios simuladores) */
const ticksEnt = (n, max = 6) => { const s = Math.max(1, Math.ceil(n / max)); return Array.from({length: Math.floor(n / s) + 1}, (_, i) => i * s); };
function barrasSVG(items, {W = 600, H = 240, ymax = 100, yfmt = v => fmtN(redondea(v, 1)), titulo = '', ylab = '', ny = 4, cursiva = false} = {}) {
  const L0 = 46, R0 = 10, T0 = 20, B0 = 44, y = esc1(0, ymax, H - B0, T0), w = (W - L0 - R0) / items.length;
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ymax * i / ny; o += `<line x1="${L0}" y1="${r1(y(v))}" x2="${W - R0}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L0 - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt(v))}</text>`; }
  if (ylab) o += `<text x="${L0}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  items.forEach((it, i) => { const x0 = L0 + i * w + w * 0.18, bw = w * 0.64, v = clamp(it.v, 0, ymax);
    o += `<rect x="${r1(x0)}" y="${r1(y(v))}" width="${r1(bw)}" height="${r1(H - B0 - y(v))}" fill="${it.col || CL.azul}" rx="3"/>`
      + `<text x="${r1(x0 + bw / 2)}" y="${r1(y(v)) - 4}" font-size="11" font-weight="700" text-anchor="middle" fill="${CL.navy}">${esc(it.txt !== undefined ? it.txt : yfmt(it.v))}</text>`
      + `<text x="${r1(x0 + bw / 2)}" y="${H - B0 + 15}" font-size="10.5" text-anchor="middle" fill="${CL.gris}"${cursiva ? ' font-style="italic"' : ''}>${esc(it.lab)}</text>`; });
  return o + `<line x1="${L0}" y1="${H - B0}" x2="${W - R0}" y2="${H - B0}" stroke="${CL.gris}"/></svg>`;
}

/* barra horizontal simple: items [[etiqueta, valor, color]], máximo común */
const barrasH = (items, max, aria, fmt) => {
  const W = 560, rh = 34, H = items.length * rh + 8, x0 = 190, wmax = W - x0 - 70;
  const f = (it, i) => `<text x="${x0 - 8}" y="${i * rh + 24}" text-anchor="end" font-size="12" fill="${CL.navy}">${esc(it[0])}</text><rect x="${x0}" y="${i * rh + 8}" width="${r1(wmax)}" height="20" rx="3" fill="${CL.claro}"/><rect x="${x0}" y="${i * rh + 8}" width="${r1(Math.max(0, Math.min(1, it[1] / max)) * wmax)}" height="20" rx="3" fill="${it[2]}"/><text x="${r1(x0 + Math.max(0, Math.min(1, it[1] / max)) * wmax + 6)}" y="${i * rh + 23}" font-size="12" font-weight="700" fill="${CL.navy}">${esc(fmt(it[1]))}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}"><title>${esc(aria)}</title>${items.map(f).join('')}</svg>`;
};

/* 1 · rendimiento de extracción */
SIM.rendimiento = {pinta(box) {
  const Sm = lab('rendimiento').sim; const D = {fr: 500, hum: 70, ext: 12, pur: 5, pv: 0.5};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('scale')} ${esc(t('Del material vegetal al extracto'))}</h3>
    <div class="fa-ctl">${sl('rendimiento', 'fr', Sm.fr, 100, 1000, 50, t('Planta fresca'), 'g')}${sl('rendimiento', 'hum', Sm.hum, 10, 90, 5, t('Humedad de la planta'), '%')}${sl('rendimiento', 'ext', Sm.ext, 1, 100, 1, t('Extracto obtenido'), 'g')}${sl('rendimiento', 'pur', Sm.pur, 0.5, 50, 0.5, t('Compuesto en el extracto'), '%')}${sl('rendimiento', 'pv', Sm.pv, 0.1, 5, 0.1, t('Compuesto en la planta seca'), '%')}</div><div id="reOut"></div>`;
  const calc = () => {
    salida('rendimiento', 'fr', Sm.fr, 'g'); salida('rendimiento', 'hum', Sm.hum, '%'); salida('rendimiento', 'ext', Sm.ext, 'g'); salida('rendimiento', 'pur', Sm.pur, '%'); salida('rendimiento', 'pv', Sm.pv, '%');
    const dry = masaSeca(Sm.fr, Sm.hum), yF = rendPct(Sm.ext, Sm.fr), yD = rendPct(Sm.ext, dry), gE = Sm.ext * Sm.pur / 100, gP = dry * Sm.pv / 100, rec = gE / gP * 100;
    const aviso = Sm.ext > dry ? t('Aviso: el extracto pesa más que la masa seca de partida, lo que es imposible. Revisa los datos.') : rec > 100 ? t('Aviso: la recuperación supera el 100 %, lo que es imposible. Revisa los contenidos del compuesto.') : '';
    $('reOut').innerHTML = barrasH([[t('Rendimiento sobre masa fresca'), yF, CL.azul], [t('Rendimiento sobre masa seca'), yD, CL.verde], [t('Compuesto recuperado'), rec, CL.naranja]], 100, t('Rendimientos y recuperación (%)'), v => fmtN(redondea(v, 1)) + ' %')
      + lectura([[t('Masa seca'), fmtN(redondea(dry, 1)) + ' g'], [t('Compuesto en el extracto'), fmtN(redondea(gE, 3)) + ' g'], [t('Compuesto en la planta seca'), fmtN(redondea(gP, 3)) + ' g'], [t('Recuperación del compuesto'), fmtN(redondea(rec, 1)) + ' %']])
      + `<p class="help">${esc(aviso || t('El rendimiento es mayor sobre la masa seca porque la humedad es agua que no aporta metabolitos; por eso conviene decir sobre qué masa se calcula. Un extracto puede tener buen rendimiento y recuperar mal el compuesto que interesa (si está poco concentrado) o al revés. El modelo supone que no hay pérdidas distintas del residuo agotado.'))}</p>`
      + bloqueR(`fresca_g <- ${Sm.fr}; humedad_pct <- ${Sm.hum}; extracto_g <- ${Sm.ext}; en_extracto_pct <- ${Sm.pur}; en_planta_seca_pct <- ${Sm.pv}\nseca_g <- fresca_g * (1 - humedad_pct / 100)\nc(seca_g = seca_g, rend_fresca = 100 * extracto_g / fresca_g, rend_seca = 100 * extracto_g / seca_g,\n  recuperacion_pct = (extracto_g * en_extracto_pct / 100) / (seca_g * en_planta_seca_pct / 100) * 100)`);
  };
  enlaza('rendimiento', box, calc); calc();
}};

/* 2 · reparto entre fases */
SIM.solvente = {pinta(box) {
  const Sm = lab('solvente').sim; const D = {K: 3, vaq: 100, vo: 30, n: 3, pKa: 8.5, pH: 10};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('flask')} ${esc(t('Extracciones líquido-líquido y pH de un alcaloide'))}</h3>
    <div class="fa-ctl">${sl('solvente', 'K', Sm.K, 0.5, 20, 0.5, t('Coeficiente de reparto K (C_org / C_ac)'))}${sl('solvente', 'vaq', Sm.vaq, 50, 200, 10, t('Fase acuosa'), 'mL')}${sl('solvente', 'vo', Sm.vo, 10, 100, 10, t('Disolvente orgánico por extracción'), 'mL')}${sl('solvente', 'n', Sm.n, 1, 6, 1, t('Número de extracciones'))}${sl('solvente', 'pKa', Sm.pKa, 6, 11, 0.5, t('pKa del alcaloide (de su ácido conjugado)'))}${sl('solvente', 'pH', Sm.pH, 4, 12, 0.5, t('pH de la fase acuosa'))}</div><div id="soOut"></div>`;
  const calc = () => {
    salida('solvente', 'K', Sm.K); salida('solvente', 'vaq', Sm.vaq, 'mL'); salida('solvente', 'vo', Sm.vo, 'mL'); salida('solvente', 'n', Sm.n); salida('solvente', 'pKa', Sm.pKa); salida('solvente', 'pH', Sm.pH);
    const tot = Sm.n * Sm.vo, eN = extVarias(Sm.K, Sm.vaq, Sm.vo, Sm.n), e1 = extUna(Sm.K, Sm.vaq, tot), pn = pctNeutraBase(Sm.pKa, Sm.pH);
    const g1 = grafSVG({W: 560, H: 220, xlo: 0, xhi: 6, ylo: 0, yhi: 100, nx: 6, ny: 5, xlab: t('Número de extracciones'), ylab: t('Extraído (%)')}, (x, y) =>
      camino(q => extVarias(Sm.K, Sm.vaq, Sm.vo, q), 0, 6, x, y, CL.azul, {n: 60})
      + `<line x1="${r1(x(0))}" y1="${r1(y(e1))}" x2="${r1(x(6))}" y2="${r1(y(e1))}" stroke="${CL.rojo}" stroke-width="1.6" stroke-dasharray="5 4"/>`
      + `<circle cx="${r1(x(Sm.n))}" cy="${r1(y(eN))}" r="5" fill="${CL.verde}"/>`);
    const g2 = grafSVG({W: 560, H: 220, xlo: 4, xhi: 12, ylo: 0, yhi: 100, nx: 8, ny: 5, xlab: 'pH', ylab: t('Forma neutra (%)')}, (x, y) =>
      camino(q => pctNeutraBase(Sm.pKa, q), 4, 12, x, y, CL.vio, {n: 100})
      + `<line x1="${r1(x(Sm.pKa))}" y1="${r1(y(0))}" x2="${r1(x(Sm.pKa))}" y2="${r1(y(50))}" stroke="${CL.gris}" stroke-width="1.2" stroke-dasharray="3 3"/>`
      + `<circle cx="${r1(x(Sm.pH))}" cy="${r1(y(pn))}" r="5" fill="${CL.naranja}"/>`);
    $('soOut').innerHTML = g1 + leyenda([[CL.azul, t('Extracciones sucesivas de la porción elegida')], [CL.rojo, t('Una sola extracción con todo el volumen')], [CL.verde, t('Punto elegido')]])
      + g2 + leyenda([[CL.vio, t('Fracción neutra de la base')], [CL.naranja, t('pH elegido')]])
      + lectura([[t('Extraído en las n extracciones'), fmtN(redondea(eN, 1)) + ' %'], [t('Extraído en una sola con el volumen total'), fmtN(redondea(e1, 1)) + ' % (' + tot + ' mL)'], [t('Forma neutra (extraíble) a ese pH'), fmtN(redondea(pn, 1)) + ' %'], [t('pH para tener el 99 % neutro'), fmtN(redondea(Sm.pKa + Math.log10(99), 1))]])
      + `<p class="help">${esc(t('Con el mismo volumen total de disolvente, repartirlo en varias porciones extrae más que usarlo de una vez, aunque cada vez más despacio. Un alcaloide solo pasa al disolvente orgánico en forma neutra: se alcaliniza la fase acuosa hasta un pH dos unidades por encima del pKa. El modelo supone que K no depende del pH ni de la concentración y que las fases son inmiscibles; la forma neutra es la única que pasa a la fase orgánica.'))}</p>`
      + bloqueR(`K <- ${Sm.K}; v_ac <- ${Sm.vaq}; v_org <- ${Sm.vo}; n <- ${Sm.n}; pKa <- ${Sm.pKa}; pH <- ${Sm.pH}\nc(extraido_n_pct = 100 * (1 - (v_ac / (v_ac + K * v_org))^n),\n  extraido_una_pct = 100 * K * n * v_org / (K * n * v_org + v_ac),\n  neutra_pct = 100 / (1 + 10^(pKa - pH)))`);
  };
  enlaza('solvente', box, calc); calc();
}};

/* 3 · cromatografía flash */
SIM.cromatografia = {pinta(box) {
  const Sm = lab('cromatografia').sim; const D = {rf1: 0.5, rf2: 0.3, vc: 100, m: 1, c: 2};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('route')} ${esc(t('De la placa de capa fina a la columna flash'))}</h3>
    <div class="fa-ctl">${sl('cromatografia', 'rf1', Sm.rf1, 0.1, 0.9, 0.05, t('Rf del compuesto menos retenido'))}${sl('cromatografia', 'rf2', Sm.rf2, 0.1, 0.9, 0.05, t('Rf del compuesto más retenido'))}${sl('cromatografia', 'vc', Sm.vc, 20, 200, 10, t('Volumen de la columna'), 'mL')}${sl('cromatografia', 'm', Sm.m, 0.1, 5, 0.1, t('Muestra'), 'g')}${sl('cromatografia', 'c', Sm.c, 1, 10, 1, t('Carga (muestra / sílice)'), '%')}</div><div id="chOut"></div>`;
  const calc = () => {
    salida('cromatografia', 'rf1', Sm.rf1); salida('cromatografia', 'rf2', Sm.rf2); salida('cromatografia', 'vc', Sm.vc, 'mL'); salida('cromatografia', 'm', Sm.m, 'g'); salida('cromatografia', 'c', Sm.c, '%');
    const cv1 = cvDe(Sm.rf1), cv2 = cvDe(Sm.rf2), dRf = Math.abs(Sm.rf1 - Sm.rf2), dCV = Math.abs(cv2 - cv1), g = silicaG(Sm.m, Sm.c);
    const gr = grafSVG({W: 560, H: 240, xlo: 0, xhi: 1, ylo: 0, yhi: 10, nx: 5, ny: 5, xd: 1, yd: 0, xlab: 'Rf', ylab: t('Volúmenes de columna (CV = 1 / Rf)')}, (x, y) =>
      camino(q => Math.min(10, 1 / q), 0.1, 1, x, y, CL.azul, {n: 100})
      + [[Sm.rf1, cv1, CL.vio], [Sm.rf2, cv2, CL.naranja]].map(a => `<line x1="${r1(x(a[0]))}" y1="${r1(y(0))}" x2="${r1(x(a[0]))}" y2="${r1(y(a[1]))}" stroke="${a[2]}" stroke-width="1.4" stroke-dasharray="4 3"/><circle cx="${r1(x(a[0]))}" cy="${r1(y(a[1]))}" r="5" fill="${a[2]}"/>`).join(''));
    $('chOut').innerHTML = gr + leyenda([[CL.azul, 'CV = 1 / Rf'], [CL.vio, t('Compuesto 1')], [CL.naranja, t('Compuesto 2')]])
      + lectura([[t('CV de cada compuesto'), fmtN(redondea(cv1, 2)) + ' / ' + fmtN(redondea(cv2, 2))], [t('Eluyente necesario'), fmtN(redondea(cv1 * Sm.vc, 0)) + ' / ' + fmtN(redondea(cv2 * Sm.vc, 0)) + ' mL'], ['ΔRf · ΔCV', fmtN(redondea(dRf, 2)) + ' · ' + fmtN(redondea(dCV, 2))], [t('Sílice para esa carga'), fmtN(redondea(g, 0)) + ' g'], [t('Orientación'), dRf >= 0.2 ? t('ΔRf ≥ 0,2: separación fácil') : dRf >= 0.15 ? t('ΔRf entre 0,15 y 0,2: separable con poca carga') : t('ΔRf < 0,15: difícil; cambia el eluyente')]])
      + `<p class="help">${esc(t('Los CV = 1 / Rf crecen muy deprisa a Rf bajos: a Rf altos, aunque el ΔRf sea el mismo, la diferencia de CV es pequeña y los compuestos salen juntos. Por eso se ajusta el eluyente hasta que el compuesto de interés tenga un Rf bajo-medio. La carga admisible baja cuando la separación es difícil. El Rf de la placa solo predice de forma aproximada lo que ocurre en la columna, y el 0,15–0,2 es una orientación docente, no una norma.'))}</p>`
      + bloqueR(`rf1 <- ${Sm.rf1}; rf2 <- ${Sm.rf2}; volumen_columna_mL <- ${Sm.vc}; muestra_g <- ${Sm.m}; carga_pct <- ${Sm.c}\ncv <- 1 / c(rf1, rf2)\nc(cv1 = cv[1], cv2 = cv[2], delta_cv = abs(diff(cv)), eluyente_mL = cv * volumen_columna_mL,\n  silice_g = muestra_g / (carga_pct / 100))`);
  };
  enlaza('cromatografia', box, calc); calc();
}};

/* 4 · escalado de una columna */
SIM.escala = {pinta(box) {
  const Sm = lab('escala').sim; const D = {d1: 2, d2: 6, L: 20, F1: 20, m1: 1, cv: 4};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('layers')} ${esc(t('De la columna de laboratorio a la grande'))}</h3>
    <div class="fa-ctl">${sl('escala', 'd1', Sm.d1, 1, 5, 0.5, t('Diámetro de la columna de laboratorio'), 'cm')}${sl('escala', 'd2', Sm.d2, 2, 20, 1, t('Diámetro de la columna grande'), 'cm')}${sl('escala', 'L', Sm.L, 10, 40, 5, t('Longitud del lecho (las dos)'), 'cm')}${sl('escala', 'F1', Sm.F1, 5, 50, 5, t('Caudal en el laboratorio'), 'mL/min')}${sl('escala', 'm1', Sm.m1, 0.1, 5, 0.1, t('Muestra en el laboratorio'), 'g')}${sl('escala', 'cv', Sm.cv, 2, 10, 1, t('Volúmenes de columna del método'), 'CV')}</div><div id="esOut"></div>`;
  const calc = () => {
    salida('escala', 'd1', Sm.d1, 'cm'); salida('escala', 'd2', Sm.d2, 'cm'); salida('escala', 'L', Sm.L, 'cm'); salida('escala', 'F1', Sm.F1, 'mL/min'); salida('escala', 'm1', Sm.m1, 'g'); salida('escala', 'cv', Sm.cv, 'CV');
    const fac = (Sm.d2 / Sm.d1) ** 2, F2 = caudalEscala(Sm.F1, Sm.d1, Sm.d2), m2 = masaEscala(Sm.m1, Sm.d1, Sm.d2), V1 = volColumna(Sm.d1, Sm.L), V2 = volColumna(Sm.d2, Sm.L), tm = tiempoElu(Sm.cv, V1, Sm.F1);
    const fmax = caudalEscala(Sm.F1, Sm.d1, 20), mag = 10 ** Math.floor(Math.log10(fmax)), yhi = Math.ceil(fmax / mag) * mag;
    const g = grafSVG({W: 560, H: 240, xlo: 0, xhi: 20, ylo: 0, yhi, nx: 5, ny: Math.min(Math.ceil(yhi / mag), 8), yd: 0, xlab: t('Diámetro de la columna grande (cm)'), ylab: t('Caudal que mantiene la velocidad lineal (mL/min)')}, (x, y) =>
      camino(q => caudalEscala(Sm.F1, Sm.d1, q), 0, 20, x, y, CL.azul, {n: 100})
      + `<line x1="${r1(x(Sm.d2))}" y1="${r1(y(0))}" x2="${r1(x(Sm.d2))}" y2="${r1(y(F2))}" stroke="${CL.verde}" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="${r1(x(Sm.d2))}" cy="${r1(y(F2))}" r="5" fill="${CL.verde}"/>`);
    $('esOut').innerHTML = g + leyenda([[CL.azul, 'F₂ = F₁ (d₂ / d₁)²'], [CL.verde, t('Columna grande elegida')]])
      + lectura([[t('Factor de escala (d₂ / d₁)²'), fmtN(redondea(fac, 1))], [t('Caudal de la columna grande'), fmtN(redondea(F2, 0)) + ' mL/min'], [t('Muestra de la columna grande'), fmtN(redondea(m2, 1)) + ' g'], [t('Lecho: laboratorio y grande'), fmtN(redondea(V1, 0)) + ' / ' + fmtN(redondea(V2, 0)) + ' mL'], [t('Eluyente de la columna grande'), fmtN(redondea(Sm.cv * V2 / 1000, 2)) + ' L'], [t('Tiempo de elución (igual en las dos)'), fmtN(redondea(tm, 1)) + ' min']])
      + `<p class="help">${esc(t('Si se mantienen la longitud del lecho, la velocidad lineal y los volúmenes de columna, el caudal, la muestra y el disolvente crecen con la sección (d²) y el tiempo no cambia. Es un primer cálculo: en la práctica el empaquetado, la pérdida de carga, el calor, la solubilidad de la muestra y la seguridad también cambian al escalar, y el escalado real exige ensayos.'))}</p>`
      + bloqueR(`d1 <- ${Sm.d1}; d2 <- ${Sm.d2}; L <- ${Sm.L}; F1 <- ${Sm.F1}; m1 <- ${Sm.m1}; cv <- ${Sm.cv}\nfactor <- (d2 / d1)^2\nc(factor = factor, F2_mL_min = F1 * factor, m2_g = m1 * factor, V1_mL = pi * (d1 / 2)^2 * L, V2_mL = pi * (d2 / 2)^2 * L,\n  tiempo_min = cv * pi * (d1 / 2)^2 * L / F1)`);
  };
  enlaza('escala', box, calc); calc();
}};

/* 5 · destilación por arrastre con vapor */
SIM.destilacion = {pinta(box) {
  const Sm = lab('destilacion').sim; const D = {p100: 5, dh: 50, mo: 150};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('thermo')} ${esc(t('Agua y aceite esencial: ¿a qué temperatura hierve la mezcla?'))}</h3>
    <div class="fa-ctl">${sl('destilacion', 'p100', Sm.p100, 1, 20, 1, t('Presión de vapor del aceite a 100 °C'), 'kPa')}${sl('destilacion', 'dh', Sm.dh, 40, 70, 5, t('Entalpía de vaporización del aceite'), 'kJ/mol')}${sl('destilacion', 'mo', Sm.mo, 100, 300, 10, t('Masa molar del aceite'), 'g/mol')}</div><div id="deOut"></div>`;
  const calc = () => {
    salida('destilacion', 'p100', Sm.p100, 'kPa'); salida('destilacion', 'dh', Sm.dh, 'kJ/mol'); salida('destilacion', 'mo', Sm.mo, 'g/mol');
    const T = tMezcla(Sm.p100, Sm.dh), pw = pAguaKpa(T), po = pAceiteKpa(T, Sm.p100, Sm.dh), rz = razonDest(pw, po, Sm.mo);
    const g = grafSVG({W: 560, H: 240, xlo: 40, xhi: 100, ylo: 0, yhi: 120, nx: 6, ny: 6, xlab: t('Temperatura (°C)'), ylab: t('Presión de vapor (kPa)')}, (x, y) =>
      camino(() => P_ATM, 40, 100, x, y, CL.gris, {n: 2, dash: '5 4'}) + camino(q => pAguaKpa(q), 40, 100, x, y, CL.azul, {n: 100}) + camino(q => pAceiteKpa(q, Sm.p100, Sm.dh), 40, 100, x, y, CL.naranja, {n: 100})
      + camino(q => pAguaKpa(q) + pAceiteKpa(q, Sm.p100, Sm.dh), 40, 100, x, y, CL.rojo, {n: 100})
      + `<line x1="${r1(x(T))}" y1="${r1(y(0))}" x2="${r1(x(T))}" y2="${r1(y(P_ATM))}" stroke="${CL.verde}" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="${r1(x(T))}" cy="${r1(y(P_ATM))}" r="5" fill="${CL.verde}"/>`);
    $('deOut').innerHTML = g + leyenda([[CL.azul, t('Agua')], [CL.naranja, t('Aceite')], [CL.rojo, t('Suma (Dalton)')], [CL.gris, t('Presión atmosférica 101,3 kPa')], [CL.verde, t('Ebullición de la mezcla')]])
      + lectura([[t('Temperatura de ebullición de la mezcla'), fmtN(redondea(T, 1)) + ' °C'], [t('Presión del agua y del aceite'), fmtN(redondea(pw, 1)) + ' / ' + fmtN(redondea(po, 1)) + ' kPa'], [t('Aceite por gramo de agua en el destilado'), fmtN(redondea(rz, 3)) + ' g'], [t('Agua que hay que destilar por 10 g de aceite'), fmtN(redondea(10 / rz, 0)) + ' g']])
      + `<p class="help">${esc(t('La mezcla hierve cuando la suma de las presiones de vapor del agua y del aceite iguala la presión atmosférica: como el agua aporta menos que 101,3 kPa, hierve por debajo de 100 °C, lo que protege a los compuestos termolábiles. La masa de aceite arrastrada por gramo de agua depende de la presión de vapor y de la masa molar del aceite. El modelo supone líquidos totalmente inmiscibles, equilibrio en el vapor y un aceite puro de un solo componente; la presión del aceite se extrapola con Clausius–Clapeyron desde 100 °C y la del agua es la ecuación de Antoine (1–100 °C). Un aceite real es una mezcla y rinde menos.'))}</p>`
      + bloqueR(`p100 <- ${Sm.p100}; dH <- ${Sm.dh} * 1000; M_aceite <- ${Sm.mo}\nP_agua <- function(T) 0.133322 * 10^(8.07131 - 1730.63 / (233.426 + T))\nP_aceite <- function(T) p100 * exp(-dH / 8.314 * (1 / (T + 273.15) - 1 / 373.15))\nT_mezcla <- uniroot(function(T) P_agua(T) + P_aceite(T) - 101.3, c(20, 100))$root\nc(T_mezcla = T_mezcla, razon_g_g = P_aceite(T_mezcla) * M_aceite / (P_agua(T_mezcla) * 18))`);
  };
  enlaza('destilacion', box, calc); calc();
}};

/* 6 · sostenibilidad: factor E y PMI */
SIM.sostenible = {pinta(box) {
  const Sm = lab('sostenible').sim; const D = {sol: 200, ot: 200, pr: 10, rec: 80};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('leaf')} ${esc(t('Cuántos residuos genera un proceso'))}</h3>
    <div class="fa-ctl">${sl('sostenible', 'sol', Sm.sol, 10, 500, 10, t('Disolvente usado'), 'kg')}${sl('sostenible', 'ot', Sm.ot, 10, 500, 10, t('Otras entradas (planta, agua, reactivos)'), 'kg')}${sl('sostenible', 'pr', Sm.pr, 1, 50, 1, t('Producto obtenido'), 'kg')}${sl('sostenible', 'rec', Sm.rec, 0, 95, 5, t('Disolvente recuperado y reutilizado'), '%')}</div><div id="suOut"></div>`;
  const calc = () => {
    salida('sostenible', 'sol', Sm.sol, 'kg'); salida('sostenible', 'ot', Sm.ot, 'kg'); salida('sostenible', 'pr', Sm.pr, 'kg'); salida('sostenible', 'rec', Sm.rec, '%');
    const e0 = eFactorRec(Sm.sol, Sm.ot, Sm.pr, 0), e1 = eFactorRec(Sm.sol, Sm.ot, Sm.pr, Sm.rec), pm = e1 + 1, res = e1 * Sm.pr, mag = 10 ** Math.floor(Math.log10(Math.max(e0, 1))), yhi = Math.ceil(Math.max(e0, 1) * 1.1 / mag) * mag;
    const g = grafSVG({W: 560, H: 240, xlo: 0, xhi: 95, ylo: 0, yhi, nx: 5, ny: 5, yd: yhi < 10 ? 1 : 0, xlab: t('Disolvente recuperado (%)'), ylab: t('Factor E')}, (x, y) =>
      camino(q => eFactorRec(Sm.sol, Sm.ot, Sm.pr, q), 0, 95, x, y, CL.azul, {n: 40})
      + `<line x1="${r1(x(Sm.rec))}" y1="${r1(y(0))}" x2="${r1(x(Sm.rec))}" y2="${r1(y(Math.max(e1, 0)))}" stroke="${CL.verde}" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="${r1(x(Sm.rec))}" cy="${r1(y(Math.max(e1, 0)))}" r="5" fill="${CL.verde}"/>`);
    $('suOut').innerHTML = g + leyenda([[CL.azul, t('Factor E según el disolvente recuperado')], [CL.verde, t('Proceso elegido')]])
      + lectura([[t('Factor E sin recuperar'), fmtN(redondea(e0, 1))], [t('Factor E con la recuperación elegida'), fmtN(redondea(e1, 1))], ['PMI', fmtN(redondea(pm, 1))], [t('Residuos por lote'), fmtN(redondea(res, 0)) + ' kg'], [t('Reducción del factor E'), e0 > 0 ? fmtN(redondea((e0 - e1) / e0 * 100, 0)) + ' %' : '—']])
      + `<p class="help">${esc(Sm.ot < Sm.pr ? t('Aviso: el producto no puede pesar más que las demás entradas (la planta, el agua y los reactivos de los que sale). Revisa los datos.') : t('El factor E es la masa de residuos por masa de producto y el PMI es la masa de entradas por masa de producto (PMI = E + 1). Recuperar el disolvente reduce los residuos en proporción a lo recuperado, pero quedan los de las demás entradas. Estos indicadores no miden la toxicidad ni la energía ni el origen de las materias, y el agua suele excluirse en algunas definiciones del factor E: aquí se cuenta como una entrada más. Cualquier afirmación de que un proceso es sostenible necesita medirse con indicadores y compararse.'))}</p>`
      + bloqueR(`solvente_kg <- ${Sm.sol}; otras_kg <- ${Sm.ot}; producto_kg <- ${Sm.pr}; recuperado_pct <- ${Sm.rec}\nresiduos <- solvente_kg * (1 - recuperado_pct / 100) + otras_kg - producto_kg\nc(factor_E = residuos / producto_kg, PMI = (residuos + producto_kg) / producto_kg, residuos_kg = residuos)`);
  };
  enlaza('sostenible', box, calc); calc();
}};

/* ══ PORTADA, RUTA Y PROGRESO ══ */
function tarjetaLab(m, D, rec) {
  const Lb = S.labs[m.id], p = domLab(m.id, D), est = !Lb || (!Lb.pre && !Lb.exp) ? t('Sin empezar') : Lb.fase < 3 ? t('Fase {0} de 4: {1}', Lb.fase + 1, t(FASES[Lb.fase])) : hechas().includes(m.id) ? t('Completado') : t('Practicando');
  return `<button type="button" class="fa-lcard${rec ? ' fa-rec' : ''}" style="--c:${m.c}" data-lab="${m.id}"><span class="fa-lt">${ico(m.ico)}${esc(L(m.t))}</span><small>${esc(L(m.d))}</small><span class="fa-row"><span class="fa-chip">${esc(est)}</span><span class="fa-chip vio">${m.temas.join(' · ')}</span></span><span class="fa-bar" role="img" aria-label="${esc(t('Dominio mínimo de sus temas: {0} %', pct(p)))}"><span style="width:${pct(p)}%"></span></span></button>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (b && (b.classList.contains('fa-lcard') || b.classList.contains('fa-link'))) go(hubDe(b.dataset.lab)); });
function pintaInicio() {
  const D = dom(); $('inicioLabs').innerHTML = MISIONES.map(m => tarjetaLab(m, D, false)).join('');
  const n = S.log.filter(x => x.v === 'respuesta').length;
  $('inicioProj').innerHTML = n && !MODO_DEMO ? `${esc(t('Llevas {0} respuestas en este navegador.', n))} <button class="btn btn-ghost btn-sm" id="btnCont" type="button">${esc(t('Seguir mi ruta'))}</button>` : '';
  $('inicioRA').innerHTML = `<ul class="fa-ra">${RA.map(r => `<li><b>${r.id}</b> ${esc(L(r.txt))} <span class="fa-chip ${r.literal ? 'ok' : 'aviso'}">${esc(r.literal ? t('literal · {0}', r.fuente) : t('propuesta pendiente de revisión'))}</span><small>${esc(t('Cómo se comprueba aquí:'))} ${esc(L(r.medible))}</small></li>`).join('')}</ul><p class="help">${esc(L(LABS.meta.aviso))}</p>`;
}
$('btnStart').onclick = () => go(1);
document.addEventListener('click', e => { if (e.target.id === 'btnCont') go(1); });
function pintaRuta() {
  const D = dom(), sm = siguienteMision(MISIONES, D, hechas()), m = mision(sm.id), tm = m.temas.reduce((a, x) => D[x].p < D[a].p ? x : a, m.temas[0]);
  const rep = pendientesRepaso(S.cajas);
  $('rutaNext').innerHTML = `<div class="card fa-next" style="--c:${m.c}"><div class="sh-ico" style="--c:${m.c}">${ico(m.ico)}</div><div style="flex:1;min-width:220px"><p class="fa-kicker">${esc(t('Te recomendamos'))}</p><h3 style="margin:0">${esc(L(m.t))}</h3>
    <p>${esc(sm.motivo === 'pendiente_menor_dominio' ? t('Es el laboratorio pendiente con el tema que menos dominas: {0} ({1}), con un {2} % de dominio estimado.', tm, L(temaDe(tm).t), pct(D[tm].p)) : t('Has completado todos: repasa el de menor dominio, {0} ({1} %).', tm, pct(D[tm].p)))}</p></div>
    <button class="btn btn-primary" type="button" data-lab="${m.id}" id="btnIrRec">${esc(t('Ir al laboratorio'))}${ico('right')}</button></div>
    ${rep.length ? `<div class="card"><h3>${ico('refresh')} ${esc(t('Repasos que tocan hoy ({0})', rep.length))}</h3><div class="fa-row">${rep.slice(0, 8).map(k => { const [lb, pl] = k.split('.'); return `<button class="btn btn-ghost btn-sm" type="button" data-rep="${k}">${esc(L(mision(lb).t))} · ${esc(t('caja {0}', S.cajas[k].caja))}</button>`; }).join('')}</div><p class="help">${esc(t('Repaso espaciado (cajas de Leitner): lo que fallas vuelve pronto; lo que aciertas, cada vez más tarde.'))}</p></div>` : ''}`;
  $('rutaLabs').innerHTML = MISIONES.map(x => tarjetaLab(x, D, x.id === m.id)).join('');
  $('btnIrRec').onclick = () => go(hubDe(m.id));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-rep]'); if (!b) return; const [lb, pl] = b.dataset.rep.split('.'), Lb = lab(lb); if (Lb.fase < 3) Lb.fase = 3; if (!Lb.cur || Lb.cur.res) nuevoPost(lb, pl); go(hubDe(lb)); });
function pintaProgreso() {
  const D = dom(), pp = prePost(S.labs), rep = pendientesRepaso(S.cajas);
  $('progPP').innerHTML = `<h3>${ico('target')} ${esc(t('Predicción frente a práctica'))}</h3>${pp.n ? `<div class="fa-read"><div><small>${esc(t('Predicciones (pre)'))}</small><b>${pp.pre} %</b></div><div><small>${esc(t('Práctica (post)'))}</small><b>${pp.post} %</b></div><div><small>${esc(t('Ganancia normalizada'))}</small><b>${pp.g === null ? '—' : fmtN(pp.g)}</b></div></div>
    <p class="help">${esc(t('Calculado con {0} laboratorio(s) que tienen predicción y práctica. Ganancia de Hake: (post − pre) / (100 − pre). Es un indicador de tu progreso, no una nota.', pp.n))}</p>` : `<p class="empty">${esc(t('Completa la predicción y al menos un reto de práctica en un laboratorio para ver este indicador.'))}</p>`}`;
  $('progRep').innerHTML = `<h3>${ico('refresh')} ${esc(t('Repaso espaciado'))}</h3><p>${esc(rep.length ? t('Te tocan {0} repaso(s) hoy.', rep.length) : t('No te toca ningún repaso ahora.'))}</p>${rep.length ? `<button class="btn btn-primary btn-sm" type="button" data-rep="${rep[0]}">${esc(t('Empezar el primero'))}</button>` : ''}<p class="help">${esc(t('Intervalos de 1, 2, 4, 8 y 16 días según la caja.'))}</p>`;
  $('progTemas').innerHTML = `<h3>${ico('chart')} ${esc(t('Dominio estimado por tema'))}</h3>${TEMAS.map(x => barraTema(x.id, D[x.id].p, {A: '#6B4FA8', B: '#2F6E8C', C: '#A66A00'}[x.mod])).join('')}<p class="help">${esc(t('Probabilidad de dominio según tus respuestas (BKT); baja poco a poco si pasan días sin practicar (semivida de 14 días). Empieza en el 20 %.'))}</p>`;
  $('progLabs').innerHTML = `<h3>${ico('grid')} ${esc(t('Laboratorios'))}</h3><div class="fa-tw"><table><thead><tr><th>${esc(t('Laboratorio'))}</th><th>${esc(t('Fase'))}</th><th>${esc(t('Predicción'))}</th><th>${esc(t('Práctica'))}</th></tr></thead><tbody>
    ${MISIONES.map(m => { const Lb = S.labs[m.id]; return `<tr><td><button class="fa-link" type="button" data-lab="${m.id}">${esc(L(m.t))}</button></td><td>${Lb ? Math.min(4, Lb.fase + 1) + '/4' : '—'}</td><td>${Lb && Lb.pre ? (Lb.pre.ok ? '✓' : '✕') : '—'}</td><td>${Lb && Lb.post.length ? Lb.post.filter(x => x.ok).length + '/' + Lb.post.length : '—'}</td></tr>`; }).join('')}</tbody></table></div>`;
  $('progExport').innerHTML = `<h3>${ico('download')} ${esc(t('Tu registro anónimo'))}</h3><p>${esc(t('Si participas en un estudio, puedes descargar tu registro y entregarlo a tu profesorado. Es voluntario: el seudónimo {0} es aleatorio, no lleva la hora exacta y no incluye tus textos salvo que lo marques.', S.pid))}</p>
    <label class="fa-chk"><input type="checkbox" id="expTextos"> ${esc(t('Incluir mis explicaciones escritas (texto libre)'))}</label>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnExport">${esc(t('Descargar mi registro (JSON)'))}</button><button class="btn btn-ghost" type="button" id="btnDicc">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnBorrar">${ico('trash')}${esc(t('Borrar mis datos'))}</button></div>
    <p class="help">${esc(t('Para publicar resultados con estos datos hacen falta la aprobación del OEP de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.'))}</p>`;
  $('btnExport').onclick = () => { const j = registroExport($('expTextos').checked); dl(`umh8707_${S.pid}.json`, JSON.stringify(j, null, 1), 'application/json'); };
  $('btnDicc').onclick = descargaDicc;
  $('btnBorrar').onclick = async () => { if (!confirm(t('¿Borrar todo tu progreso de este navegador? No se puede deshacer.'))) return; S = nuevoS(); await guardaYa(); go(0); toast(t('Datos borrados.')); };
}
function registroExport(conTextos) {
  const r0 = (S.log[0] || {ts: Date.now()}).ts, D = dom(), pp = prePost(S.labs);
  const ev = S.log.map(e => { const o = {t: Math.round((e.ts - r0) / 1000), v: e.v}; ['lab', 'pl', 'tema', 'ok', 'pre', 'ms', 'pistas', 'conf', 'conceptos', 'quitadas'].forEach(k => { if (e[k] !== undefined) o[k] = e[k]; }); return o; });
  if (conTextos) MISIONES.forEach(m => { const x = S.labs[m.id]; if (x && x.expl && x.expl.texto) ev.push({t: null, v: 'explicacion', lab: m.id, texto: x.expl.texto}); });
  const dominio = {}; Object.keys(D).forEach(k => dominio[k] = redondea(D[k].p, 3));
  return {esquema: ESQUEMA, version: 1, app: APP, pid: S.pid, demo: MODO_DEMO || undefined, dia: new Date().toISOString().slice(0, 10), idioma: LANG, eventos: ev, resumen: {pre: pp.pre, post: pp.post, g: pp.g, n_labs: pp.n, dominio}};
}
const descargaDicc = () => dl('umh8707_diccionario.csv', csvDe(['campo', 'tipo', 'descripcion'], DICCIONARIO), 'text/csv;charset=utf-8');

/* ══ PANEL DEL PROFESORADO ══ */
let AGR = null;
function pintaProf() {
  $('profTextos').innerHTML = `<h3>${ico('doc')} ${esc(t('Textos de los laboratorios (labs.json)'))}</h3><p>${esc(t('Todos los textos docentes están en un JSON con los tres idiomas. Descárgalo, corrígelo (sin cambiar las claves ni los huecos {0}, {1}…) y vuelve a cargarlo: la app lo valida y lo guarda en este navegador.'))}</p>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnLabsDl">${ico('download')}${esc(t('Descargar labs.json'))}</button><label class="btn btn-ghost" for="labsUp">${ico('upload')}${esc(t('Cargar un labs.json corregido'))}</label><input type="file" id="labsUp" accept=".json,application/json" hidden><button class="btn btn-ghost" type="button" id="btnLabsReset">${esc(t('Volver a los textos originales'))}</button></div><p class="help" id="labsEst">${esc(LABS_PROPIO ? t('Estás usando textos cargados por el profesorado en este navegador.') : t('Estás usando los textos originales de la app.'))}</p>`;
  $('btnLabsDl').onclick = () => dl('labs.json', JSON.stringify(LABS, null, 1), 'application/json');
  $('labsUp').onchange = async e => { const f = e.target.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch { return ($('labsEst').textContent = t('El fichero no es un JSON válido.')); }
    const err = validaLabs(j); if (err.length) { $('labsEst').innerHTML = esc(t('No se ha cargado: {0} problema(s).', err.length)) + '<br><code>' + esc(err.slice(0, 8).join(' · ')) + '</code>'; return; }
    await kv('readwrite', s => s.put(j, 'labs_custom')); aplicaLabs(j); toast(t('Textos cargados y validados.')); pintaProf(); };
  $('btnLabsReset').onclick = async () => { await kv('readwrite', s => s.delete('labs_custom')); location.reload(); };
  const A = AGR;
  $('profRegistros').innerHTML = `<h3>${ico('chart')} ${esc(t('Registros del alumnado'))}</h3><p>${esc(t('Carga los ficheros JSON que el alumnado te haya entregado voluntariamente. Se analizan aquí mismo; no se envían a ningún sitio.'))}</p>
    <div class="actions"><label class="btn btn-primary" for="regUp">${ico('upload')}${esc(t('Cargar registros (JSON)'))}</label><input type="file" id="regUp" accept=".json,application/json" multiple hidden><button class="btn btn-ghost" type="button" id="btnDicc2">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnPy">${esc(t('Script de análisis (Python)'))}</button></div>
    ${A ? `<div class="fa-read"><div><small>${esc(t('Registros válidos'))}</small><b>${A.n}</b></div><div><small>${esc(t('Pre medio'))}</small><b>${A.pre ?? '—'} %</b></div><div><small>${esc(t('Post medio'))}</small><b>${A.post ?? '—'} %</b></div><div><small>${esc(t('Ganancia media (n)'))}</small><b>${A.g ?? '—'} (${A.nG})</b></div></div>${A.descartados ? `<p class="aviso">${esc(t('{0} fichero(s) descartados por no tener el formato del registro.', A.descartados))}</p>` : ''}
      <h4>${esc(t('Propuestas de mejora (las decide el profesorado)'))}</h4><ul>${A.propuestas.map(p => `<li>${esc(t({dificil: 'Revisar «{0}»: solo acierta el {1} %; puede ser confuso o necesitar más práctica.', facil: '«{0}» lo acierta el {1} %: quizá conviene subir la dificultad.', discrimina: '«{0}» discrimina poco (r = {1}): revisa si mide lo mismo que el resto.', tema: 'El tema {0} tiene un dominio medio del {1} %: refuérzalo en clase.'}[p.tipo], p.k, p.tipo === 'discrimina' ? fmtN(p.v) : pct(p.v)))}</li>`).join('') || `<li>${esc(t('Sin propuestas con los datos actuales (hacen falta al menos 3–5 estudiantes por reto).'))}</li>`}</ul>
      <div class="fa-tw"><table><thead><tr><th>${esc(t('Reto'))}</th><th>n</th><th>${esc(t('Intentos'))}</th><th>${esc(t('Dificultad (p)'))}</th><th>${esc(t('Discriminación (r)'))}</th></tr></thead><tbody>${Object.entries(A.items).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${x.n}</td><td>${x.intentos}</td><td>${x.p ?? '—'}</td><td>${x.disc ?? '—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="actions"><button class="btn btn-ghost" type="button" id="btnAgrCsv">${esc(t('Descargar la tabla (CSV)'))}</button></div>` : ''}
    <p class="help">${esc(t('La app produce el conjunto de datos y el análisis descriptivo; no produce por sí sola evidencia publicable. Para publicar: aprobación del OEP de la UMH, consentimiento informado, RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.'))}</p>`;
  $('regUp').onchange = async e => { const out = []; for (const f of e.target.files) { try { out.push(JSON.parse(await f.text())); } catch { out.push(null); } } AGR = agrega(out); pintaProf(); };
  $('btnDicc2').onclick = descargaDicc;
  $('btnPy').onclick = () => dl('umh8707_analisis.py', SCRIPT_PY, 'text/x-python');
  if ($('btnAgrCsv')) $('btnAgrCsv').onclick = () => dl('umh8707_retos.csv', csvDe(['reto', 'n', 'intentos', 'p', 'r'], Object.entries(AGR.items).map(([k, x]) => [k, x.n, x.intentos, x.p, x.disc])), 'text/csv;charset=utf-8');
}
$('btnProf').onclick = () => go(HPROF);
const SCRIPT_PY = `#!/usr/bin/env python3
"""umh8707: análisis descriptivo de los registros anónimos (solo biblioteca estándar).
Uso:  python3 umh8707_analisis.py carpeta_con_los_json  [salida.csv]
Calcula, por estudiante, el acierto en predicciones (pre) y práctica (post) y la ganancia de Hake;
por reto, la dificultad (p) y la discriminación (correlación ítem-resto). Es descriptivo: para publicar
hacen falta aprobación ética (OEP de la UMH), consentimiento informado y, idealmente, prerregistro (OSF)."""
import json, sys, pathlib, csv, statistics as st
def pearson(x, y):
    if len(x) < 3: return None
    mx, my = st.mean(x), st.mean(y); sxy = sum((a-mx)*(b-my) for a, b in zip(x, y)); sx = sum((a-mx)**2 for a in x); sy = sum((b-my)**2 for b in y)
    return round(sxy/(sx*sy)**0.5, 2) if sx and sy else None
regs = []
for f in sorted(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.').glob('*.json')):
    try:
        j = json.loads(f.read_text(encoding='utf-8'))
        if j.get('esquema') == 'umh8707-registro' and not j.get('demo'): regs.append(j)
    except Exception as e: print('descartado', f.name, e)
print('registros válidos:', len(regs))
res = [r.get('resumen', {}) for r in regs]
for k in ('pre', 'post', 'g'):
    v = [x[k] for x in res if isinstance(x.get(k), (int, float))]
    if v: print(f'{k}: media {st.mean(v):.2f}  DE {st.pstdev(v):.2f}  n {len(v)}')
est = []
for r in regs:
    m = {}
    for e in r['eventos']:
        if e.get('v') == 'respuesta': m.setdefault(e['lab'] + '.' + e['pl'], []).append(1 if e.get('ok') else 0)
    est.append(m)
claves = sorted({k for m in est for k in m}); filas = []
for k in claves:
    con = [m for m in est if k in m]; it = [st.mean(m[k]) for m in con]
    resto = [st.mean([v for kk, vv in m.items() if kk != k for v in vv]) if len(m) > 1 else None for m in con]
    par = [(a, b) for a, b in zip(it, resto) if b is not None]
    filas.append([k, len(con), round(st.mean(it), 2), pearson([a for a, _ in par], [b for _, b in par])])
out = sys.argv[2] if len(sys.argv) > 2 else 'umh8707_retos.csv'
with open(out, 'w', newline='', encoding='utf-8') as fh:
    w = csv.writer(fh, delimiter=';'); w.writerow(['reto', 'n', 'p', 'r']); w.writerows(filas)
print('tabla por reto en', out)
`;

/* ══ EJEMPLO (sin clave): un estudiante ficticio con progreso, para ver la ruta y el progreso en marcha ══ */
function estadoDemo() {
  const D = nuevoS(); D.pid = 'demo'; const ahora = Date.now(), dia = 864e5; let ts = ahora - 6 * dia;
  const plan = {rendimiento: [true, true, false, true, true], solvente: [true, true, true, false, true], cromatografia: [true, false, true, true, true], escala: [true, true, true, true, false], destilacion: [false, true, true, true, true], sostenible: [true, true, false, true, true]};
  Object.entries(plan).forEach(([id, rs]) => {
    const pre = nuevoReto(id, 'pre', hashStr('demo|' + id)), Lb = D.labs[id] = {fase: 3, pre: {resp: null, ok: rs[0], conf: 2, ts}, preResp: null, preConf: 2, exp: 4, expl: {texto: '…', conceptos: []}, cur: null, post: [], sim: {}, ultimaPl: null};
    D.hist.push({tema: pre.tema, ok: rs[0], G: adivina(pre), ts}); D.log.push({ts, v: 'respuesta', lab: id, pl: 'pre', tema: pre.tema, ok: rs[0], pre: true});
    rs.slice(1).forEach((ok, i) => { ts += 3 * 3600e3; const pl = PLANTILLAS[id][i % PLANTILLAS[id].length], r = nuevoReto(id, pl, hashStr('demo|' + id + i)); D.hist.push({tema: r.tema, ok, G: adivina(r), ts}); Lb.post.push({pl, ok, ts}); D.cajas[id + '.' + pl] = {caja: cajaNueva(D.cajas[id + '.' + pl]?.caja, ok), ts}; D.log.push({ts, v: 'respuesta', lab: id, pl, tema: r.tema, ok, pre: false}); });
  });
  D.labs.solvente = {fase: 1, pre: {resp: 0, ok: true, conf: 3, ts}, preResp: 0, preConf: 3, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null};
  return D;
}
async function entraDemo() { if (!MODO_DEMO) await guardaYa(); MODO_DEMO = true; S = estadoDemo(); $('demoBar').hidden = false; go(1); toast(t('Ejemplo de demostración, sin usar la IA')); }
async function saleDemo() { MODO_DEMO = false; S = {...nuevoS(), ...((await cargaEstado('main')) || {})}; $('demoBar').hidden = true; go(0); }
$('btnEjemplo').onclick = entraDemo; $('btnSalirDemo').onclick = saleDemo;

/* ══ textos del profesorado guardados en este navegador ══ */
let LABS_PROPIO = false;
function aplicaLabs(j) { Object.keys(LABS).forEach(k => { LABS[k] = j[k]; }); LABS_PROPIO = true; }
function pintaRefs() { $('refs').innerHTML = REFS.map(r => `<li>${esc(r.txt)}${r.doi ? ` <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">doi:${esc(r.doi)}</a>` : ''}</li>`).join(''); }

/* barra inferior: en los laboratorios, «siguiente» vuelve a la ruta */
$('navNext').onclick = () => { if (step === HPROF) return go(0); if (esHub(step)) return go(1); go(step === STEPS.length - 1 ? 0 : step + 1); };

/* ── arranque: inglés por defecto (decisión del proyecto), salvo que la persona haya elegido otro idioma o venga ?lang= ── */
(async () => {
  try { if (!localStorage.getItem(APP + '_lang')) localStorage.setItem(APP + '_lang', 'en'); } catch {}
  try { const j = await kv('readonly', s => s.get('labs_custom')); if (j && !validaLabs(j).length) aplicaLabs(j); } catch {}
  const p = await cargaEstado('main'); if (p && p.v === 1) S = {...nuevoS(), ...p};
  iniciaUI(); pintaRefs(); window.addEventListener('langchange', pintaRefs);
  const q = new URLSearchParams(location.search).get('lab'); const i = MISIONES.findIndex(m => m.id === q);
  go(i >= 0 ? H0 + i : 0);
})();
