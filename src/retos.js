/* ══ Retos de los 6 laboratorios de umh8707: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];


/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {rendimiento: ['rend', 'seca', 'extracto', 'recup'], solvente: ['kdist', 'una', 'varias', 'neutra'], cromatografia: ['rf', 'cv', 'vol', 'silice'],
  escala: ['caudal', 'masa', 'volcol', 'tiempo'], destilacion: ['pw', 'razon', 'masa', 'agua'], sostenible: ['efactor', 'pmi', 'recupera', 'objetivo']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {rendimiento: _tm('A1', PLANTILLAS.rendimiento), solvente: _tm('A2', PLANTILLAS.solvente), cromatografia: _tm('A3', PLANTILLAS.cromatografia), escala: _tm('B1', PLANTILLAS.escala), destilacion: _tm('B2', PLANTILLAS.destilacion), sostenible: _tm('B3', PLANTILLAS.sostenible)};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);
/* notación científica con coma o punto según el idioma */
const _sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cient = x => { const [m, e] = Number(x).toExponential(2).split('e'), ms = String(+m), ex = _sup(+e); return {es: `${ms.replace('.', ',')}·10${ex}`, en: `${ms}×10${ex}`, pt: `${ms.replace('.', ',')}·10${ex}`}; };


/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const R2 = x => Math.round(x * 100) / 100;
const GEN = {
  /* ── 1 · rendimiento ── */
  rendimiento: (() => {
    const O = LABS.rendimiento.op;
    return {
      pre: r => { const hum = elige(r, [60, 70, 75, 80]), ext = elige(r, [4, 5, 6, 8, 10]), dry = 100 * (1 - hum / 100), yd = ext / dry * 100;
        return {tipo: 'om', ...om(r, O.mayor, [O.menor, O.igual, O.dep]), a: [hum, ext], solA: [hum, ext, nfr(dry, 1), nfr(yd, 1)], clave: [O.mayor], numeros: [hum], data: {hum, ext, dry, yd}}; },
      rend: r => { const dry = elige(r, [50, 100, 200, 500]), y = elige(r, [2, 4, 5, 8, 10, 15, 20]), ext = dry * y / 100, x = rendPct(ext, dry);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: '%', a: [dry, num2(ext)], solA: [dry, num2(ext), nfr(x, 1)], numeros: [x], data: {dry, ext, y}}; },
      seca: r => { const fr = elige(r, [200, 400, 500, 1000]), hum = elige(r, [60, 70, 75, 80, 85]), x = masaSeca(fr, hum);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'g', a: [fr, hum], solA: [fr, hum, nfr(x, 1)], numeros: [x], data: {fr, hum}}; },
      extracto: r => { const fr = elige(r, [500, 1000, 2000]), hum = elige(r, [70, 75, 80]), y = elige(r, [5, 8, 10, 12]), dry = masaSeca(fr, hum), x = extractoEsp(fr, hum, y);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'g', a: [fr, hum, y], solA: [fr, hum, y, nfr(dry, 1), nfr(x, 1)], numeros: [x], data: {fr, hum, y, dry}}; },
      recup: r => { const dry = elige(r, [100, 200, 500]), pv = elige(r, [1, 2, 3]), rec = elige(r, [60, 70, 80, 90, 95]), pur = elige(r, [5, 10, 20, 25, 40]), gP = dry * pv / 100, ext = R2(gP * rec / 100 / pur * 100), gE = ext * pur / 100, x = recupComp(ext, pur, dry, pv);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '%', a: [num2(ext), pur, dry, num2(pv)], solA: [num2(ext), pur, dry, num2(pv), num2(gE), num2(gP), nfr(x, 1)], numeros: [x], data: {dry, pv, rec, pur, ext, gE, gP}}; }
    };
  })(),

  /* ── 2 · solvente ── */
  solvente: (() => {
    const O = LABS.solvente.op;
    return {
      pre: r => { const K = elige(r, [1, 2, 3, 5]), vaq = elige(r, [50, 100, 200]), vo = elige(r, [10, 20, 25, 30]), e1 = extUna(K, vaq, 3 * vo), e3 = extVarias(K, vaq, vo, 3);
        return {tipo: 'om', ...om(r, O.tres, [O.una, O.igual, O.dep]), a: [K, vaq, vo, 3 * vo], solA: [K, vaq, vo, 3 * vo, nfr(e1, 1), nfr(e3, 1)], clave: [O.tres], numeros: [K], data: {K, vaq, vo, e1, e3}}; },
      kdist: r => { const ca = elige(r, [0.5, 1, 2, 5]), K = elige(r, [0.5, 2, 4, 5, 8, 10]), co = K * ca, x = kReparto(co, ca);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: '', a: [num2(co), num2(ca)], solA: [num2(co), num2(ca), num2(x)], numeros: [x], data: {co, ca, K}}; },
      una: r => { const K = elige(r, [1, 2, 3, 5, 10]), vaq = elige(r, [50, 100, 200]), vo = elige(r, [25, 50, 100]), x = extUna(K, vaq, vo);
        return {tipo: 'num', ok: x, tolAbs: 0.3, unidad: '%', a: [K, vaq, vo], solA: [K, vaq, vo, nfr(x, 1)], numeros: [x], data: {K, vaq, vo}}; },
      varias: r => { const K = elige(r, [1, 2, 3, 5]), vaq = elige(r, [100, 200]), vo = elige(r, [25, 50]), n = elige(r, [2, 3, 4]), q = quedaFr(K, vaq, vo) ** n, x = extVarias(K, vaq, vo, n);
        return {tipo: 'num', ok: x, tolAbs: 0.3, unidad: '%', a: [K, vaq, vo, n], solA: [K, vaq, vo, n, num2(q), nfr(x, 1)], numeros: [x], data: {K, vaq, vo, n, q}}; },
      neutra: r => { const pKa = elige(r, [7, 8, 9, 10]), dd = elige(r, [-1, 0, 1, 2]), pH = pKa + dd, x = pctNeutraBase(pKa, pH);
        return {tipo: 'num', ok: x, tolAbs: 0.3, unidad: '%', a: [pKa, pH], solA: [pKa, pH, nfr(x, 1)], numeros: [x], data: {pKa, pH, dd}}; }
    };
  })(),

  /* ── 3 · cromatografía flash ── */
  cromatografia: (() => {
    const O = LABS.cromatografia.op;
    return {
      pre: r => { const rf = elige(r, [0.3, 0.4, 0.5, 0.6]);
        return {tipo: 'om', ...om(r, O.baja, [O.sube, O.ambos, O.igual]), a: [num2(rf)], solA: [num2(rf), nfr(1 / rf, 1)], clave: [O.baja], numeros: [rf], data: {rf}}; },
      rf: r => { const fr = elige(r, [4, 8]), rf = elige(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75]), d = rf * fr, x = rfDe(d, fr);
        return {tipo: 'num', ok: x, tolAbs: 0.01, unidad: '', a: [num2(d), fr], solA: [num2(d), fr, num2(x)], numeros: [x], data: {d, fr, rf}}; },
      cv: r => { const rf = elige(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5]), x = cvDe(rf);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'CV', a: [num2(rf)], solA: [num2(rf), nfr(x, 2)], numeros: [x], data: {rf}}; },
      vol: r => { const vc = elige(r, [50, 100, 150, 200]), rf = elige(r, [0.2, 0.25, 0.4, 0.5]), x = volEluyente(vc, rf);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'mL', a: [vc, num2(rf)], solA: [vc, num2(rf), nfr(1 / rf, 1), nfr(x, 0)], numeros: [x], data: {vc, rf}}; },
      silice: r => { const m = elige(r, [0.5, 1, 2, 5]), c = elige(r, [1, 2, 4, 5]), x = silicaG(m, c);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'g', a: [num2(m), c], solA: [num2(m), c, nfr(x, 0)], numeros: [x], data: {m, c}}; }
    };
  })(),

  /* ── 4 · escala ── */
  escala: (() => {
    const O = LABS.escala.op;
    return {
      pre: r => { const d1 = elige(r, [1, 2, 3, 4]), F1 = elige(r, [10, 20, 25, 40]);
        return {tipo: 'om', ...om(r, O.x4, [O.x2, O.x8, O.igual]), a: [d1, F1, 2 * d1], solA: [d1, F1, 2 * d1, 4 * F1], clave: [O.x4], numeros: [d1], data: {d1, F1}}; },
      caudal: r => { const d1 = elige(r, [2, 3, 4, 5]), k = elige(r, [2, 3, 4]), F1 = elige(r, [10, 20, 30, 40]), d2 = d1 * k, x = caudalEscala(F1, d1, d2);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'mL/min', a: [d1, F1, d2], solA: [d1, F1, d2, nfr(x, 1)], numeros: [x], data: {d1, d2, F1, k}}; },
      masa: r => { const d1 = elige(r, [1, 2, 3]), k = elige(r, [2, 3, 4]), m1 = elige(r, [0.1, 0.5, 1, 2]), d2 = d1 * k, x = masaEscala(m1, d1, d2);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'g', a: [d1, num2(m1), d2], solA: [d1, num2(m1), d2, nfr(x, 2)], numeros: [x], data: {d1, d2, m1, k}}; },
      volcol: r => { const d = elige(r, [2, 3, 4, 5, 6]), L = elige(r, [10, 15, 20, 25]), x = volColumna(d, L);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'mL', a: [d, L], solA: [d, L, nfr(x, 1)], numeros: [x], data: {d, L}}; },
      tiempo: r => { const cv = elige(r, [2, 3, 4, 5, 10]), V = elige(r, [50, 100, 150, 200]), F = elige(r, [10, 20, 25, 50]), x = tiempoElu(cv, V, F);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'min', a: [cv, V, F], solA: [cv, V, F, nfr(x, 1)], numeros: [x], data: {cv, V, F}}; }
    };
  })(),

  /* ── 5 · destilación ── */
  destilacion: (() => {
    const O = LABS.destilacion.op;
    return {
      pre: r => { const po = elige(r, [2, 5, 10, 20]), pw = pwDalton(po);
        return {tipo: 'om', ...om(r, O.bajo, [O.cien, O.sobre, O.aceite]), a: [po], solA: [po, num2(pw)], clave: [O.bajo], numeros: [po], data: {po, pw}}; },
      pw: r => { const po = elige(r, [2, 5, 10, 20, 30]), x = pwDalton(po);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: 'kPa', a: [po], solA: [po, num2(x)], numeros: [x], data: {po}}; },
      razon: r => { const po = elige(r, [2, 5, 10, 20]), mo = elige(r, [136, 152, 154]), pw = pwDalton(po), x = razonDest(pw, po, mo);
        return {tipo: 'num', ok: x, tolRel: 0.03, unidad: 'g/g', a: [num2(pw), po, mo], solA: [num2(pw), po, mo, num2(x)], numeros: [x], data: {po, mo, pw}}; },
      masa: r => { const rz = elige(r, [0.05, 0.1, 0.15, 0.2, 0.25]), ag = elige(r, [200, 500, 1000]), x = masaAceiteDest(rz, ag);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'g', a: [num2(rz), ag], solA: [num2(rz), ag, nfr(x, 1)], numeros: [x], data: {rz, ag}}; },
      agua: r => { const rz = elige(r, [0.05, 0.1, 0.15, 0.2, 0.25]), ac = elige(r, [5, 10, 20, 25, 50]), x = aguaParaAceite(rz, ac);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'g', a: [num2(rz), ac], solA: [num2(rz), ac, nfr(x, 1)], numeros: [x], data: {rz, ac}}; }
    };
  })(),

  /* ── 6 · sostenible ── */
  sostenible: (() => {
    const O = LABS.sostenible.op;
    return {
      pre: r => { const sol = elige(r, [100, 200, 300, 500]), ot = elige(r, [100, 200, 500]), pr = elige(r, [5, 10, 20]), rec = elige(r, [50, 80, 90]), e0 = eFactor(sol + ot, pr), e1 = eFactorRec(sol, ot, pr, rec);
        return {tipo: 'om', ...om(r, O.baja, [O.cero, O.igual, O.sube]), a: [sol, ot, pr, rec], solA: [sol, ot, pr, rec, nfr(e0, 1), nfr(e1, 1)], clave: [O.baja], numeros: [sol], data: {sol, ot, pr, rec, e0, e1}}; },
      efactor: r => { const pr = elige(r, [1, 2, 5, 10]), E = elige(r, [5, 10, 20, 50]), ent = pr * (E + 1), x = eFactor(ent, pr);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: '', a: [ent, pr], solA: [ent, pr, nfr(x, 1)], numeros: [x], data: {ent, pr, E}}; },
      pmi: r => { const pr = elige(r, [1, 2, 5, 10]), P = elige(r, [10, 20, 40, 60, 100]), ent = pr * P, x = pmiIdx(ent, pr);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: '', a: [ent, pr], solA: [ent, pr, nfr(x, 1)], numeros: [x], data: {ent, pr, P}}; },
      recupera: r => { const sol = elige(r, [100, 200, 300, 500]), ot = elige(r, [100, 200, 500]), pr = elige(r, [5, 10, 20]), rec = elige(r, [50, 80, 90, 95]), x = eFactorRec(sol, ot, pr, rec);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: '', a: [sol, ot, pr, rec], solA: [sol, ot, pr, rec, nfr(x, 2)], numeros: [x], data: {sol, ot, pr, rec}}; },
      objetivo: r => { const pr = elige(r, [2, 5, 10, 20]), E = elige(r, [5, 10, 20, 30]), x = residuoMax(pr, E);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'kg', a: [pr, E], solA: [pr, E, x], numeros: [x], data: {pr, E}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8707-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8707-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8707)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (rendimiento, solvente, cromatografia, escala, destilacion, sostenible)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, A3, B1, B2, B3)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
