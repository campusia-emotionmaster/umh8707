# umh8707 · Productos naturales y sostenibilidad en I+D

Laboratorios interactivos de **Productos naturales y sostenibilidad en I+D** (UMH 8707, obligatoria, 6 ECTS, impartida en inglés), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8707/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=<id>` (id: `rendimiento`, `solvente`, `cromatografia`, `escala`, `destilacion` o `sostenible`).

> *English summary.* Six interactive labs supporting Natural products and sustainability in R&D (extraction yield and mass balance; partition between phases and successive extractions; flash chromatography with Rf, column volumes and loading; scale-up of a column; steam distillation with Dalton's law; sustainability with the E-factor and PMI). Each follows predict → experiment → explain → practise. All data are simulated; challenges are generated and marked by code; each simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official sources is a proposal pending review by the teaching staff. The app does not replace the classes or the laboratory part, does not prepare the written test and does not design or assess any real process.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| Rendimiento | Pasar de la planta al extracto | Rendimiento sobre masa fresca y seca, extracto esperado y recuperación del compuesto |
| Reparto | Elegir cómo extraer con un disolvente | Coeficiente de reparto, extracción única y sucesiva y fracción neutra de un alcaloide según el pH |
| Cromatografía | Pasar de la placa a la columna flash | Rf, volúmenes de columna, volumen de eluyente y gramos de sílice |
| Escalado | Pasar de la columna de laboratorio a la grande | Caudal y muestra proporcionales a d², volumen del lecho y tiempo de elución |
| Destilación | Entender la destilación por arrastre con vapor | Ley de Dalton, temperatura de ebullición de la mezcla y razón de masas aceite/agua |
| Sostenible | Medir la sostenibilidad de un proceso | Factor E, PMI, efecto de recuperar el disolvente y residuos máximos |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

El resultado de aprendizaje de la ficha UMH (RA 3), su descripción y los objetivos formativos, los contenidos, los resultados esperados y la evaluación del programa de la Università del Piemonte Orientale (FA0533, en italiano) son los **literales de las fuentes** (las traducciones son del equipo) (asignatura 8707, validada el sin validar (ficha UMH «validada N»; programa UPO 2026/27)). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** de forma parcial el resultado de aprendizaje de la ficha UMH (estrategias para aumentar la sostenibilidad), su descripción (técnicas de purificación, elección de técnica y paso del laboratorio a la industria) y los objetivos del programa UPO, solo en su parte de cálculo y razonamiento que se puede practicar sin un caso real.
- **No cubre** la clasificación de los metabolitos primarios y secundarios y su biosíntesis, los grupos funcionales y los receptores TRP, el fitocomplejo, los disolventes eutécticos (NADES), las técnicas modernas de extracción (ASE, microondas, ultrasonidos, CO₂ supercrítico, electroporación, enzimas), el secado, el spray drying ni la evaporación, y **no sustituye las clases ni la parte de laboratorio** (asistencia mínima del 75 %); **no prepara la prueba escrita** (3 preguntas abiertas y 20 de opción múltiple); cada estudiante la prepara con las diapositivas y los libros del programa (Trease y Evans; Cannell; Janes y Glavac).
- **No hay** datos de productos ni de procesos reales: los ejemplos son ficticios. El rendimiento, el reparto, la cromatografía flash, el escalado, la ley de Dalton con Antoine y Clausius–Clapeyron, y el factor E y el PMI son **modelos docentes con hipótesis simplificadoras**; la carga y la regla de ΔRf son orientaciones, no normas. La app no diseña ni escala ningún proceso real.
- **Aviso sobre las fuentes:** la ficha UMH solo contiene la descripción y un resultado de aprendizaje (RA 3), sin objetivos, unidades, horas ni evaluación, y figura como no validada. En el programa UPO, la prueba escrita indica que cada pregunta de opción múltiple vale «3 punti» y, a la vez, que la respuesta correcta da 0,6 puntos (3 × 6 + 20 × 0,6 = 30): es una inconsistencia del programa que no se corrige aquí; el programa está en italiano.

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen. El tutor no da por válida ninguna decisión real.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con datos simulados: sirven para razonar y practicar el cálculo, no para diseñar, escalar ni evaluar un proceso real.
- El reparto supone K constante, fases inmiscibles y que solo la forma neutra pasa a la orgánica; el escalado supone misma longitud de lecho, velocidad lineal y volúmenes de columna; la destilación supone líquidos inmiscibles, aceite de un solo componente y la ecuación de Antoine del agua (1–100 °C); el factor E y el PMI no miden toxicidad ni energía.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (rendimiento y balance de masa, reparto y extracciones sucesivas, fracción neutra, Rf y volúmenes de columna, escalado, ley de Dalton con Antoine y Clausius–Clapeyron, factor E y PMI, generación y corrección de retos, dominio, agregación y validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Sheldon (2007) doi:10.1039/B713736M · Sheldon (2017) doi:10.1039/C6GC02157C · Chemat et al. (2012) doi:10.3390/ijms13078615 · Chemat et al. (2019) doi:10.1016/j.trac.2019.05.037 · Still et al. (1978) doi:10.1021/jo00408a041 · Choi et al. (2011) doi:10.1104/pp.111.178426 · Trease y Evans; Cannell; Janes y Glavac (libros del programa UPO, sin DOI) · Kestin et al. (2025) doi:10.1038/s41598-025-97652-6 · Roediger y Karpicke (2006) · Cepeda et al. (2006) · Dunlosky et al. (2013) · Corbett y Anderson (1995) · Hake (1998).

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)) y Federica Pollastro ([0000-0002-0949-2799](https://orcid.org/0000-0002-0949-2799), responsable de la asignatura, Università del Piemonte Orientale). Afiliación de quien no lleva otra indicada: Universidad Miguel Hernández de Elche. Federica Pollastro (ORCID 0000-0002-0949-2799, afiliación UPO en ORCID, confianza media: el registro de profesorado indica dos registros posibles y este es el activo) figura como responsable y única docente de la asignatura en el programa UPO y se incluye como coautora: conviene que confirme su ORCID y su conformidad para publicar bajo MIT. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25584074.svg)](https://doi.org/10.5281/zenodo.25584074)

Borrás Rocher, F. y Pollastro, F. (2026). *umh8707: interactive labs for natural products and sustainability in R&D (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. El DOI 10.5281/zenodo.25584074 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25584075. Los metadatos de cita están en `CITATION.cff`.
