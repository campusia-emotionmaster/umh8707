/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, rendPct, masaSeca, extractoEsp, recupComp,   kReparto, quedaFr, extUna, extVarias, pctNeutraBase,   rfDe, cvDe, volEluyente, silicaG,   caudalEscala, masaEscala, volColumna, tiempoElu,   P_ATM, pAguaKpa, pAceiteKpa, tMezcla, pwDalton, razonDest, masaAceiteDest, aguaParaAceite,   eFactor, pmiIdx, eFactorRec, residuoMax, };', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), '6 laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');


/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
const cerca = (a, b, t) => Math.abs(a - b) <= t;
const OPC4 = r => r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4;
/* 1 · rendimiento */
ok(bucle(150, sd => { const r = gen('rendimiento', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'It is higher on a dry-weight basis' && d.yd > d.ext && cerca(d.dry, 100 - d.hum, 1e-9); }), 'rendimiento: el rendimiento sobre masa seca es mayor que sobre masa fresca');
ok(bucle(200, sd => { const r = gen('rendimiento', 'rend', sd), d = r.data; return cerca(r.ok, 100 * d.ext / d.dry, 1e-9) && cerca(r.ok, d.y, 1e-9) && r.ok >= 2 && r.ok <= 20; }) && bucle(200, sd => { const r = gen('rendimiento', 'seca', sd), d = r.data; return cerca(r.ok, d.fr * (1 - d.hum / 100), 1e-9) && r.ok > 0 && r.ok < d.fr; }), 'rendimiento: rendimiento de extracción y masa seca');
ok(bucle(200, sd => { const r = gen('rendimiento', 'extracto', sd), d = r.data; return cerca(r.ok, d.dry * d.y / 100, 1e-9) && cerca(d.dry, X.masaSeca(d.fr, d.hum), 1e-9) && r.ok < d.dry; }) && bucle(200, sd => { const r = gen('rendimiento', 'recup', sd), d = r.data; return cerca(r.ok, 100 * d.gE / d.gP, 1e-9) && r.ok >= 50 && r.ok <= 100 && cerca(r.ok, d.rec, 1.1) && d.ext < d.dry; }), 'rendimiento: extracto esperado y recuperación del compuesto (ida y vuelta con la recuperación de partida)');
/* 2 · solvente */
ok(bucle(150, sd => { const r = gen('solvente', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'The three extractions with a third of the volume each' && d.e3 > d.e1 && d.e1 > 0 && d.e3 < 100; }), 'solvente: tres extracciones con un tercio del volumen extraen más que una con todo');
ok(bucle(200, sd => { const r = gen('solvente', 'kdist', sd), d = r.data; return cerca(r.ok, d.K, 1e-9) && cerca(d.co / d.ca, d.K, 1e-9); }) && bucle(200, sd => { const r = gen('solvente', 'una', sd), d = r.data; return cerca(r.ok, 100 * d.K * d.vo / (d.K * d.vo + d.vaq), 1e-9) && r.ok > 0 && r.ok < 100 && cerca(r.ok, X.extVarias(d.K, d.vaq, d.vo, 1), 1e-9); }), 'solvente: coeficiente de reparto y extracción única (coincide con una extracción de la fórmula sucesiva)');
ok(bucle(200, sd => { const r = gen('solvente', 'varias', sd), d = r.data; return cerca(r.ok, 100 * (1 - (d.vaq / (d.vaq + d.K * d.vo)) ** d.n), 1e-9) && r.ok > X.extUna(d.K, d.vaq, d.vo) && cerca(d.q, 1 - r.ok / 100, 1e-9); }) && bucle(200, sd => { const r = gen('solvente', 'neutra', sd), d = r.data; return cerca(r.ok, 100 / (1 + 10 ** (d.pKa - d.pH)), 1e-9) && r.ok > 9 && r.ok < 99.1; }), 'solvente: extracciones sucesivas y fracción neutra de una base');
/* 3 · cromatografía */
ok(bucle(150, sd => { const r = gen('cromatografia', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'The Rf falls and the CV needed increase' && cerca(X.cvDe(d.rf) * d.rf, 1, 1e-12); }), 'cromatografía: con un eluyente menos polar baja el Rf y suben los CV');
ok(bucle(200, sd => { const r = gen('cromatografia', 'rf', sd), d = r.data; return cerca(r.ok * d.fr, d.d, 1e-9) && r.ok > 0 && r.ok < 1; }) && bucle(200, sd => { const r = gen('cromatografia', 'cv', sd), d = r.data; return cerca(r.ok * d.rf, 1, 1e-9) && r.ok >= 2 && r.ok <= 10; }), 'cromatografía: Rf y volúmenes de columna');
ok(bucle(200, sd => { const r = gen('cromatografia', 'vol', sd), d = r.data; return cerca(r.ok * d.rf, d.vc, 1e-9) && r.ok >= 100; }) && bucle(200, sd => { const r = gen('cromatografia', 'silice', sd), d = r.data; return cerca(r.ok * d.c / 100, d.m, 1e-9) && r.ok >= 10; }), 'cromatografía: volumen de eluyente y gramos de sílice');
/* 4 · escala */
ok(bucle(150, sd => { const r = gen('escala', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'It is multiplied by 4' && cerca(X.caudalEscala(d.F1, d.d1, 2 * d.d1), 4 * d.F1, 1e-9); }), 'escala: con el doble de diámetro el caudal se multiplica por 4');
ok(bucle(200, sd => { const r = gen('escala', 'caudal', sd), d = r.data; return cerca(r.ok, d.F1 * d.k ** 2, 1e-9) && cerca(d.d2, d.d1 * d.k, 1e-9) && r.ok > d.F1; }) && bucle(200, sd => { const r = gen('escala', 'masa', sd), d = r.data; return cerca(r.ok, d.m1 * d.k ** 2, 1e-9) && r.ok > d.m1; }), 'escala: caudal y muestra proporcionales a d²');
ok(bucle(200, sd => { const r = gen('escala', 'volcol', sd), d = r.data; return cerca(r.ok, Math.PI * d.d * d.d / 4 * d.L, 1e-9) && r.ok > 30; }) && bucle(200, sd => { const r = gen('escala', 'tiempo', sd), d = r.data; return cerca(r.ok * d.F, d.cv * d.V, 1e-9) && r.ok >= 1; }), 'escala: volumen del lecho y tiempo de elución');
/* 5 · destilación */
ok(bucle(150, sd => { const r = gen('destilacion', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'Below 100 °C' && d.pw < 101.3 && cerca(d.pw + d.po, 101.3, 1e-9); }), 'destilación: el agua aporta menos que la presión atmosférica, así que la mezcla hierve por debajo de 100 °C');
ok(bucle(60, sd => { const p100 = [1, 5, 10, 20][sd % 4], dh = [40, 50, 60, 70][Math.floor(sd / 4) % 4], T = X.tMezcla(p100, dh); return T < 100 && T > 60 && cerca(X.pAguaKpa(T) + X.pAceiteKpa(T, p100, dh), 101.3, 1e-6); }), 'destilación: la temperatura de la mezcla cumple Dalton (suma de presiones = 101,3 kPa) y es inferior a 100 °C');
ok(bucle(200, sd => { const r = gen('destilacion', 'pw', sd), d = r.data; return cerca(r.ok + d.po, 101.3, 1e-9); }) && bucle(200, sd => { const r = gen('destilacion', 'razon', sd), d = r.data; return cerca(r.ok, d.po * d.mo / ((101.3 - d.po) * 18), 1e-9) && r.ok > 0.1 && r.ok < 2.2; }), 'destilación: presión del agua (Dalton) y razón de masas aceite/agua');
ok(bucle(200, sd => { const r = gen('destilacion', 'masa', sd), d = r.data; return cerca(r.ok, d.rz * d.ag, 1e-9); }) && bucle(200, sd => { const r = gen('destilacion', 'agua', sd), d = r.data; return cerca(r.ok * d.rz, d.ac, 1e-9) && r.ok >= 20; }), 'destilación: aceite en el destilado y agua necesaria (ida y vuelta)');
/* 6 · sostenible */
ok(bucle(150, sd => { const r = gen('sostenible', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'It falls, but it does not reach zero' && d.e1 < d.e0 && d.e1 > 0; }), 'sostenible: recuperar el disolvente baja el factor E sin anularlo');
ok(bucle(200, sd => { const r = gen('sostenible', 'efactor', sd), d = r.data; return cerca(r.ok, d.E, 1e-9) && cerca(r.ok + 1, d.ent / d.pr, 1e-9); }) && bucle(200, sd => { const r = gen('sostenible', 'pmi', sd), d = r.data; return cerca(r.ok, d.P, 1e-9) && cerca(r.ok, X.eFactor(d.ent, d.pr) + 1, 1e-9); }), 'sostenible: factor E y PMI (PMI = E + 1)');
ok(bucle(200, sd => { const r = gen('sostenible', 'recupera', sd), d = r.data; return cerca(r.ok, (d.sol * (1 - d.rec / 100) + d.ot - d.pr) / d.pr, 1e-9) && r.ok > 0 && r.ok < X.eFactor(d.sol + d.ot, d.pr); }) && bucle(200, sd => { const r = gen('sostenible', 'objetivo', sd), d = r.data; return cerca(r.ok / d.pr, d.E, 1e-9); }), 'sostenible: factor E con recuperación de disolvente y residuos máximos');
ok(Object.keys(X.PLANTILLAS).every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(X.MISIONES.every(m => X.TEMA_PL[m.id].pre && m.temas.every(t => X.TEMAS.some(x => x.id === t))) && X.TEMAS.every(t => t.ra.every(a => X.RA.some(r => r.id === a))), 'currículo coherente: misiones, temas y objetivos existen');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('rendimiento', {}, null, ahora); ok(e1.pl === 'rend' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'rendimiento.rend': {caja: 3, ts: ahora}, 'rendimiento.seca': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('rendimiento', caj, 'seca', ahora).pl !== 'proy', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('rendimiento', {'rendimiento.rend': {caja: 2, ts: ahora}, 'rendimiento.seca': {caja: 2, ts: ahora}, 'rendimiento.extracto': {caja: 2, ts: ahora}, 'rendimiento.recup': {caja: 2, ts: ahora}, 'rendimiento.recup': {caja: 1, ts: ahora - 3 * 864e5}}, 'rend', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'rendimiento.seca', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({rendimiento: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, solvente: {pre: {ok: true}, post: [{ok: true}]}, sostenible: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8707-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'rendimiento', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['rend', 1], ['seca', 1], ['extracto', 0]]), reg('b', [['rend', 1], ['seca', 0], ['extracto', 0]]), reg('c', [['rend', 0], ['seca', 0], ['extracto', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['rendimiento.extracto'].p === 0 && ag.items['rendimiento.rend'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'rendimiento.extracto') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.rendimiento.retos.rend.enun.pt = ''; copia.solvente.retos.kdist.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('rend.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
