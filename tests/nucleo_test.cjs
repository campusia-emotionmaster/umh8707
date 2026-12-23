/* Pruebas de la lógica pura de umh8707:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas habituales (rendimiento de extracción, coeficiente de reparto, Henderson–Hasselbalch, Rf y volúmenes de columna, escalado por la sección, ley de Dalton con Antoine y Clausius–Clapeyron, factor E y PMI). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;



/* 1 · rendimiento */
ok(cerca(N.rendPct(8, 100), 8, 1e-12) && cerca(N.masaSeca(500, 70), 150, 1e-12) && cerca(N.extractoEsp(500, 70, 8), 12, 1e-12) && cerca(N.recupComp(12, 5, 150, 0.5), 80, 1e-9) && N.rendPct(12, N.masaSeca(500, 70)) > N.rendPct(12, 500), 'rendimiento: porcentaje, masa seca, extracto esperado y recuperación del compuesto');
/* 2 · reparto */
ok(cerca(N.kReparto(10, 2), 5, 1e-12) && cerca(N.extUna(2, 100, 100), 200 / 3, 1e-9) && cerca(N.extVarias(2, 100, 50, 2), 75, 1e-9) && cerca(N.extVarias(2, 100, 50, 1), N.extUna(2, 100, 50), 1e-9) && N.extVarias(2, 100, 50, 3) > N.extUna(2, 100, 150) && cerca(N.pctNeutraBase(9, 9), 50, 1e-9) && cerca(N.pctNeutraBase(9, 10), 90.909, 1e-3) && cerca(N.pctNeutraBase(9, 7), 0.990, 1e-3), 'reparto: coeficiente, extracción única y sucesiva (dividir el disolvente extrae más) y fracción neutra');
/* 3 · cromatografía */
ok(cerca(N.rfDe(3, 8), 0.375, 1e-12) && cerca(N.cvDe(0.25), 4, 1e-12) && cerca(N.volEluyente(100, 0.25), 400, 1e-9) && cerca(N.silicaG(1, 2), 50, 1e-9) && cerca(N.cvDe(0.2) - N.cvDe(0.3), 5 - 10 / 3, 1e-9) && N.cvDe(0.2) - N.cvDe(0.3) > N.cvDe(0.7) - N.cvDe(0.8), 'cromatografía: Rf, CV, volumen de eluyente, sílice y ΔCV mayor a Rf bajos');
/* 4 · escala */
ok(cerca(N.caudalEscala(10, 2, 6), 90, 1e-9) && cerca(N.masaEscala(1, 2, 4), 4, 1e-12) && cerca(N.volColumna(2, 10), 31.4159, 1e-3) && cerca(N.tiempoElu(4, 100, 20), 20, 1e-12) && cerca(N.tiempoElu(4, N.volColumna(2, 10), 10), N.tiempoElu(4, N.volColumna(6, 10), 90), 1e-9), 'escala: caudal y muestra ∝ d², volumen del lecho y tiempo de elución invariante');
/* 5 · destilación */
ok(cerca(N.pAguaKpa(100), 101.3, 0.1) && cerca(N.pAguaKpa(25), 3.17, 0.05) && cerca(N.pAceiteKpa(100, 5, 50), 5, 1e-9) && N.pAceiteKpa(80, 5, 50) < 5 && N.tMezcla(5, 50) < 100 && N.tMezcla(5, 50) > 96 && N.tMezcla(20, 50) < N.tMezcla(5, 50) && cerca(N.pwDalton(5), 96.3, 1e-9) && cerca(N.razonDest(96.3, 5, 136), 0.3923, 1e-3) && cerca(N.aguaParaAceite(0.1, 10), 100, 1e-9) && cerca(N.masaAceiteDest(0.1, 500), 50, 1e-9), 'destilación: Antoine del agua, Clausius–Clapeyron, temperatura de la mezcla (Dalton) y razón de masas');
/* 6 · sostenible */
ok(cerca(N.eFactor(11, 1), 10, 1e-12) && cerca(N.pmiIdx(11, 1), 11, 1e-12) && cerca(N.eFactorRec(100, 100, 10, 90), 10, 1e-12) && cerca(N.eFactorRec(100, 100, 10, 0), N.eFactor(200, 10), 1e-12) && cerca(N.residuoMax(5, 10), 50, 1e-12), 'sostenible: factor E, PMI, recuperación de disolvente y residuo máximo');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
