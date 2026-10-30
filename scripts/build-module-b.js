import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { writeModule } from "./write-module.js";

const fmt = n => new Intl.NumberFormat("es-UY", { maximumFractionDigits: 4 }).format(n);
const tex = n => String(Number(n.toFixed(4))).replace(".", "{,}");
const block = text => `\\[${text}\\]`;
const inline = text => `\\(${text}\\)`;
const close = (a, b) => Math.abs(a - b) < 1e-8;
const rotate = (items, n) => [...items.slice(n % items.length), ...items.slice(0, n % items.length)];
const value = (p, x) => p.a * x * x + p.b * x + p.c;
const equation = p => `${tex(p.a)}x^2+${tex(p.b)}x+${tex(p.c)}`;
const guidance = (reason, question) => ({ reason, question });

const valuations = [
  [2000, 30, .2, true], [1800, 10, 1.5, false], [2200, 3, 3, true], [1600, 20, .75, false],
  [2500, 15, 1, true], [1900, 4, .4, false], [2100, 8, 2, true], [1700, 35, 2.5, true],
  [2300, 6, .5, false], [2000, 25, .8, true],
  [2400, 5, 2, false], [1850, 16, .5, true], [2600, 4, 1, true], [1750, 15, 2.1, false],
  [2250, 30, .49, false], [1950, 5, 1.01, true], [2800, 2, .3, true], [1650, 18, 1.8, false],
  [2150, 12, .9, false], [2050, 22, 3, true]
];
const incomeCases = [
  [200000, 190, 250, 65, 15], [120000, 180, 220, 60, 12], [240000, 150, 200, 70, 10],
  [180000, 200, 260, 75, 10], [100000, 180, 240, 50, 12], [300000, 150, 210, 80, 15],
  [210000, 160, 240, 70, 15], [180000, 200, 250, 60, 15], [210000, 200, 250, 70, 12],
  [250000, 140, 200, 65, 10],
  [144000, 200, 240, 60, 12], [180000, 150, 200, 75, 12], [220000, 180, 240, 70, 10],
  [160000, 160, 220, 80, 10], [126000, 210, 270, 60, 10], [280000, 180, 250, 85, 12],
  [150000, 180, 250, 50, 12], [192000, 200, 260, 80, 12], [225000, 160, 240, 75, 10],
  [175000, 175, 250, 70, 10]
];
const trajectories = [
  [-.18, 1.35, 2, 1.5, 2.9, 6.75, 3.05, 3.4],
  [-.2, 1.4, 2, 2, 3, 6, 3.2, 4],
  [-.25, 1.5, 2, 3, 3.75, 5, 3.25, 3],
  [-.16, 1.28, 1.8, 5, 3.5, 7, 2.92, 2.5],
  [-.125, 1, 2, 2, 3, 7, 3.05, 4],
  [-.2, 1.2, 2.1, 1, 2.9, 5, 3.1, 3.5],
  [-.1, .8, 1.9, 4, 3, 7, 3.05, 2],
  [-.15, 1.05, 2, 4.5, 3, 6, 3.05, 3.5],
  [-.12, .96, 2.2, 1.5, 3, 7, 3.04, 5],
  [-.25, 1.75, 1.75, 5, 3, 6.5, 3.05, 2],
  [-.2, 1.6, 1.9, 2, 3, 7, 3.3, 3],
  [-.125, 1.25, 2, 5, 3.2, 8, 3.05, 6],
  [-.16, 1.12, 2.1, 4, 3.1, 6, 3.06, 3.5],
  [-.1, .9, 2, 1.5, 2.8, 7.5, 3.05, 4.5],
  [-.25, 2, 2, 5, 3.4, 7, 3.75, 5.5],
  [-.18, 1.44, 1.8, 4, 3, 7, 3.06, 2.5],
  [-.2, 1.5, 2.2, 2.5, 3.2, 6, 3.05, 4.5],
  [-.125, 1.125, 1.9, 5.5, 3.2, 8, 2.9, 4.5],
  [-.15, 1.2, 2.1, 2, 3.1, 7, 3.15, 3],
  [-.1, .8, 2.3, 4, 3.2, 7, 3, 5]
].map(([a, b, c, defenderX, defenderHeight, rimX, rimHeight, probeX]) => ({
  a, b, c, defenderX, defenderHeight, rimX, rimHeight, probeX
}));
const scatterCases = [
  ["del Arroyo", 1990, 2024, [3, 4, 5, 5, 6, 7], [4, 9, 13, 17, 22, 27]],
  ["de la Costa", 1995, 2024, [4, 6, 8, 10, 12, 14], [14, 15, 16, 16, 17, 18]],
  ["del Prado", 2000, 2024, [12, 14, 16, 18, 20, 22], [4, 5, 6, 6, 7, 8]],
  ["del Molino", 1992, 2023, [9, 10, 11, 11, 12, 13], [2, 4, 6, 8, 10, 12]],
  ["de la Estación", 1998, 2024, [4, 6, 8, 10, 12, 14], [14, 16, 18, 20, 22, 24]],
  ["de la Plaza", 2001, 2024, [14, 16, 18, 20, 22, 24], [4, 6, 8, 10, 12, 14]],
  ["del Puente", 1991, 2022, [5, 8, 10, 10, 12, 15], [8, 9, 10, 10, 11, 12]],
  ["del Parque", 1996, 2024, [8, 9, 10, 10, 11, 12], [5, 8, 10, 10, 12, 15]],
  ["del Centro", 1994, 2023, [4, 6, 8, 10, 12, 14], [4, 6, 8, 10, 12, 14]],
  ["del Lago", 2002, 2025, [5, 7, 9, 11, 13, 15], [2, 7, 12, 16, 23, 30]],
  ["de las Sierras", 1993, 2025, [4, 5, 6, 6, 7, 8], [5, 10, 14, 18, 23, 28]],
  ["del Puerto", 1997, 2025, [3, 6, 9, 11, 14, 17], [16, 17, 18, 18, 19, 20]],
  ["de los Pinos", 1999, 2025, [13, 16, 19, 21, 24, 27], [5, 6, 7, 7, 8, 9]],
  ["de la Unión", 1994, 2024, [12, 13, 14, 14, 15, 16], [3, 6, 9, 11, 14, 17]],
  ["de la Rambla", 1991, 2025, [3, 5, 7, 9, 11, 13], [15, 17, 19, 21, 23, 25]],
  ["de los Olivos", 2000, 2025, [15, 18, 21, 23, 26, 29], [3, 6, 9, 11, 14, 17]],
  ["del Horizonte", 1996, 2025, [4, 7, 10, 10, 13, 16], [8, 9, 10, 10, 11, 12]],
  ["de la Colina", 2003, 2025, [11, 12, 13, 13, 14, 15], [5, 9, 12, 14, 17, 21]],
  ["del Ceibal", 1998, 2025, [5, 7, 9, 11, 13, 15], [5, 9, 7, 13, 11, 15]],
  ["de las Piedras", 2004, 2025, [10, 12, 14, 16, 18, 20], [2, 4, 6, 8, 10, 12]]
];

function valuationQuestion([price, minutes, distance, garage], i) {
  const center = minutes > 15 ? 0 : minutes >= 5 ? 10000 : 20000;
  const beach = distance > 2 ? 0 : distance > 1 ? 5000 : distance >= .5 ? 10000 : 15000;
  const parking = garage ? 35000 : 0, extra = center + beach + parking;
  const rows = [
    ["Tiempo al centro", "Más de 15 min", 0], ["Tiempo al centro", "De 5 a 15 min, inclusive", 10000], ["Tiempo al centro", "Menos de 5 min", 20000],
    ["Distancia a la playa", "Más de 2 km", 0], ["Distancia a la playa", "Más de 1 y hasta 2 km", 5000],
    ["Distancia a la playa", "De 0,5 a 1 km, inclusive", 10000], ["Distancia a la playa", "Menos de 0,5 km", 15000],
    ["Garaje", "No incluye", 0], ["Garaje", "Sí incluye", 35000]
  ].map(([criterion, condition, amount]) => ({ criterion, condition, amount }));
  return {
    id: `b-tasacion-${i + 1}`, type: "choice", title: `Tasación de una vivienda · caso ${i + 1}`,
    model: { price, minutes, distance, garage },
    prompt: [`Una vivienda se tasa con un valor base de ${fmt(price)} USD por metro cuadrado y los adicionales fijos de esta tabla. Está a ${fmt(minutes)} minutos del centro y a ${fmt(distance)} km de la playa; ${garage ? "incluye" : "no incluye"} garaje.`,
      `Si la superficie es ${inline("x")} metros cuadrados, ¿qué expresión representa su tasación total en USD? Los adicionales se aplican una sola vez.`],
    visual: { kind: "adjustments", caption: "Adicionales fijos de la tasación", rows },
    options: rotate([
      { id: "linear", label: inline(`${price}x+${extra}`) },
      { id: "inside", label: inline(`${price}(x+${extra})`) },
      { id: "sum", label: inline(`${price}+x+${extra}`) },
      { id: "square", label: inline(`${price}x^2+${extra}`) }
    ], i), answer: "linear",
    errorFeedback: {
      inside: guidance("Esta expresión multiplica también los adicionales por el precio por metro cuadrado. Pero la tabla los expresa como importes fijos.", "¿Qué parte depende de la superficie y qué parte se suma una sola vez? ¿Son compatibles las unidades dentro del paréntesis?"),
      sum: guidance("La opción suma un precio por metro cuadrado y una superficie como si fueran cantidades de la misma unidad.", "¿Qué operación transforma USD por metro cuadrado y metros cuadrados en un importe en USD?"),
      square: guidance("La variable ya representa una superficie. Elevarla al cuadrado cambia el significado del dato, como si fuera la longitud de un lado.", "¿x mide una longitud o un área? ¿El precio base se cobra por x o por el cuadrado de x?")
    },
    hints: ["Seleccioná una sola condición de cada criterio de la tabla.", "Separá el importe variable por superficie de los adicionales que no dependen de x."],
    explanation: `Según las condiciones de esta vivienda, los adicionales son ${fmt(center)}, ${fmt(beach)} y ${fmt(parking)} USD.${block(`C=${center}+${beach}+${parking}=${extra}`)}El valor por superficie se obtiene multiplicando el precio por metro cuadrado por el área.${block(`V(x)=${price}x+${extra}`)}El primer término tiene unidades de USD; los adicionales también. No corresponde volver a multiplicar los importes fijos ni elevar al cuadrado un área ya dada.`
  };
}

function incomeQuestion([investment, low, high, rate, years], i) {
  const min = low * rate * years, max = high * rate * years;
  const answer = min >= investment ? "always" : max < investment ? "never" : "sometimes";
  const options = [
    { id: "always", label: "Se recupera con certeza en el plazo: incluso con la ocupación mínima los ingresos alcanzan al menos el capital inicial." },
    { id: "sometimes", label: "Puede recuperarse, pero no se puede asegurar: algunas ocupaciones del intervalo no alcanzan y otras sí." },
    { id: "never", label: "No se recupera en ese plazo: ni siquiera la ocupación máxima produce ingresos suficientes." },
    { id: "oneYear", label: "Se recupera en un solo año: la recaudación máxima anual supera el capital inicial." }
  ];
  const reasons = {
    always: guidance("Para afirmar certeza no basta con un escenario favorable. Hay que comprobar el extremo menos favorable de la ocupación.", "¿Qué ingresos se obtienen con el mínimo de días durante todo el plazo y cómo se comparan con el capital?"),
    sometimes: guidance("Que exista un intervalo de ocupación no implica automáticamente que la conclusión sea incierta. Ambos extremos podrían quedar del mismo lado de la inversión.", "¿El mínimo y el máximo quedan a lados distintos del capital, o los dos permiten la misma conclusión?"),
    never: guidance("Para descartar la recuperación hay que comprobar incluso el escenario de mayor ocupación. Un resultado bajo en un caso no basta.", "¿Cuánto se recaudaría con el máximo de días en todos los años? ¿Alcanza el capital o queda por debajo?"),
    oneYear: guidance("La opción cambia el plazo de la comparación. Los ingresos anuales no son los ingresos acumulados durante varios años.", "¿Multiplicaste por los años cuando correspondía? ¿Un solo año de ocupación máxima alcanza realmente la inversión?")
  };
  return {
    id: `b-ingresos-${i + 1}`, type: "choice", title: `Ingresos de un alquiler · caso ${i + 1}`,
    model: { investment, low, high, rate, years },
    prompt: [`Se compra una vivienda por ${fmt(investment)} USD. Se estima alquilarla entre ${low} y ${high} días cada año, a ${rate} USD por día.`,
      `En este modelo simplificado se ignoran otros costos, ingresos e intereses. ¿Qué conclusión es correcta sobre recuperar el capital en ${years} años? Recuperarlo significa alcanzar al menos la cantidad inicial, no necesariamente superarla.`],
    options: rotate(options, i + 2), answer,
    errorFeedback: Object.fromEntries(options.filter(o => o.id !== answer).map(o => [o.id, reasons[o.id]])),
    hints: ["Calculá los ingresos acumulados tanto con la ocupación mínima como con la máxima.", "Compará ambos extremos con la inversión; no confundas «puede ocurrir» con «ocurre en todos los casos»."],
    explanation: `Los ingresos del plazo se obtienen como días por año, por tarifa diaria, por años.${block(`I_{\\min}=${low}\\cdot${rate}\\cdot${years}=${min}`)}${block(`I_{\\max}=${high}\\cdot${rate}\\cdot${years}=${max}`)}El capital inicial es ${fmt(investment)} USD. ${answer === "always" ? "Incluso el mínimo alcanza o supera el capital, así que todos los escenarios del intervalo permiten recuperarlo." : answer === "never" ? "Ni siquiera el máximo alcanza el capital, así que no se recupera en el plazo bajo estas hipótesis." : "El mínimo es inferior al capital y el máximo lo alcanza o supera. Por eso la recuperación es posible, pero no está asegurada."} Esta conclusión depende del modelo sin costos adicionales, no es una recomendación de inversión.`
  };
}

function trajectoryPrompt(p) {
  return [
    `Un lanzamiento se representa por ${inline(`f(x)=${equation(p)}`)}, donde x es la distancia horizontal desde el lanzamiento, en metros, e y = f(x) es la altura del centro de la pelota.`,
    `El defensor está a ${fmt(p.defenderX)} m y sus manos alcanzan ${fmt(p.defenderHeight)} m. El aro se ubica a ${fmt(p.rimX)} m y a una altura de ${fmt(p.rimHeight)} m. Usá el modelo puntual indicado, sin deducir efectos del tamaño de la pelota.`
  ];
}

const booleanOptions = [{ id: "true", label: "Verdadero" }, { id: "false", label: "Falso" }];
function menuField(id, label, options, answer, reason, question) {
  return { id, label, options, answer, errorFeedback: Object.fromEntries(options.filter(o => o.id !== answer).map(o => [o.id, guidance(reason, question)])) };
}

function statementsQuestion(p, i) {
  const { probeX, ...curve } = p;
  const yDef = value(p, p.defenderX), clearance = yDef - p.defenderHeight;
  const claims = {
    clearanceCm: Math.round(clearance * 100) + (i % 2 ? 20 : 0),
    rimHeight: i % 2 ? p.rimHeight : p.rimX,
    difference: Number((p.rimHeight - p.c + (i % 3 === 1 ? .25 : 0)).toFixed(4))
  };
  const answers = [claims.clearanceCm === Math.round(clearance * 100), close(claims.rimHeight, p.rimHeight),
    close(value(p, p.rimX), p.rimHeight), close(claims.difference, p.rimHeight - p.c)].map(String);
  const truth = answers.map(a => a === "true" ? "verdadera" : "falsa");
  return {
    id: `b-afirmaciones-${i + 1}`, type: "select", selectMode: "statements", title: `Comprobar una trayectoria · caso ${i + 1}`,
    model: claims, prompt: [...trajectoryPrompt(p), "Indicá Verdadero o Falso en cada afirmación. En la primera, redondeá la separación vertical al centímetro más cercano."],
    visual: { kind: "trajectory", ...curve }, answerInstruction: "Completá las cuatro afirmaciones",
    fields: [
      menuField("clearance", `1. En la posición del defensor, el centro de la pelota pasa ${claims.clearanceCm} cm por encima de sus manos, redondeando al centímetro.`, booleanOptions, answers[0],
        "La separación se mide verticalmente entre el valor del modelo y las manos; no es la distancia horizontal al defensor.",
        "Afirmación 1: ¿qué obtenés al sustituir la distancia del defensor en f(x), restar la altura de sus manos y convertir metros a centímetros?"),
      menuField("rimHeight", `2. La altura del aro sobre el suelo es ${fmt(claims.rimHeight)} m.`, booleanOptions, answers[1],
        "La abscisa del aro indica su distancia horizontal, no su altura sobre el suelo.",
        "Afirmación 2: ¿qué dato corresponde a x y cuál a y en la ubicación del aro?"),
      menuField("rimPoint", "3. Al llegar a la distancia horizontal del aro, el modelo sitúa el centro de la pelota exactamente a la altura del aro.", booleanOptions, answers[2],
        "La altura inicial y el punto más alto no determinan por sí solos la altura al llegar al aro.",
        "Afirmación 3: ¿qué valor resulta al sustituir la distancia del aro en la función y compararlo con su altura indicada?"),
      menuField("difference", `4. El aro está ${fmt(claims.difference)} m por encima de la altura inicial del centro de la pelota.`, booleanOptions, answers[3],
        "Una altura sobre el suelo y una diferencia entre alturas no representan lo mismo.",
        "Afirmación 4: ¿cuál es la altura inicial f(0)? ¿Qué resta permite compararla con la altura del aro?")
    ],
    errorFeedback: guidance("Alguna selección necesita revisión. Contrastá los datos y las unidades; no mostramos la combinación correcta.", "Revisá las ideas siguientes y volvé a comprobar el conjunto:"),
    hints: ["Para hallar una altura, sustituí una distancia horizontal en la función. Conservá las unidades.", "Una separación vertical se obtiene restando alturas. Un metro equivale a cien centímetros."],
    explanation: `En la posición del defensor:${block(`f(${tex(p.defenderX)})=${tex(p.a)}\\cdot${tex(p.defenderX)}^2+${tex(p.b)}\\cdot${tex(p.defenderX)}+${tex(p.c)}=${tex(yDef)}`)}La separación es ${inline(`${tex(yDef)}-${tex(p.defenderHeight)}=${tex(clearance)}`)} m, aproximadamente ${Math.round(clearance * 100)} cm. La primera afirmación es ${truth[0]}. La altura real del aro es ${fmt(p.rimHeight)} m, no su abscisa; la segunda es ${truth[1]}.${block(`f(${tex(p.rimX)})=${tex(value(p, p.rimX))}`)}Comparado con ${fmt(p.rimHeight)} m, esto hace ${truth[2]} la tercera afirmación. La diferencia entre aro y lanzamiento es:${block(`${tex(p.rimHeight)}-${tex(p.c)}=${tex(p.rimHeight - p.c)}`)}Por eso la cuarta es ${truth[3]}. Coincidir con un punto del modelo no demuestra por sí solo un enceste físico sin tocar el aro.`
  };
}

function vertexQuestion(p, i) {
  const vertex = -p.b / (2 * p.a);
  const first = close(vertex, p.defenderX) ? "at" : vertex < p.defenderX ? "before" : "after";
  const second = close(p.probeX, vertex) ? "peak" : p.probeX < vertex ? "rising" : "falling";
  const relation = { before: "antes de", at: "justo al", after: "después de" };
  const motion = { rising: "subiendo", peak: "en su punto más alto", falling: "bajando" };
  return {
    id: `b-vertice-${i + 1}`, type: "select", selectMode: "completion", title: `Ubicar el máximo · caso ${i + 1}`,
    prompt: [...trajectoryPrompt(p), "Completá las dos frases según la trayectoria, no según la cercanía visual de la pelota al aro."],
    visual: { kind: "trajectory", ...p }, answerInstruction: "Completá las dos frases",
    fields: [
      menuField("relative", "1. La pelota alcanza su altura máxima ... pasar sobre la posición del defensor.",
        Object.entries(relation).map(([id, label]) => ({ id, label })), first,
        "Pasar por encima de una persona y alcanzar la altura máxima son sucesos distintos; hay que comparar sus posiciones horizontales.",
        `Frase 1: ¿cuál es la abscisa del vértice y cómo se compara con los ${fmt(p.defenderX)} m del defensor?`),
      menuField("motion", `2. A ${fmt(p.probeX)} m de distancia horizontal, la pelota se encuentra ...`,
        Object.entries(motion).map(([id, label]) => ({ id, label })), second,
        "Una altura grande no indica por sí sola si la trayectoria sube o baja. Importa a qué lado del vértice está el punto.",
        `Frase 2: ¿los ${fmt(p.probeX)} m quedan antes, en o después de la abscisa del máximo? ¿Cómo cambia la parábola a cada lado?`)
    ],
    errorFeedback: guidance("Las dos selecciones deben corresponder al mismo modelo. Revisá la posición del máximo antes de decidir.", "Preguntas para corregir sin consultar la solución:"),
    hints: ["La parábola abre hacia abajo porque el coeficiente cuadrático es negativo.", "La abscisa del vértice se obtiene con \\(x_v=-\\frac{b}{2a}\\). Comparala con cada distancia preguntada."],
    explanation: `Para esta parábola, la posición del máximo es:${block(`x_v=-\\frac{${tex(p.b)}}{2\\cdot(${tex(p.a)})}=${tex(vertex)}`)}La altura máxima es ${inline(`f(${tex(vertex)})=${tex(value(p, vertex))}`)} m. Al comparar ${fmt(vertex)} m con ${fmt(p.defenderX)} m, el máximo se alcanza ${relation[first]} pasar por la vertical del defensor. A ${fmt(p.probeX)} m, la pelota está ${motion[second]}. Como la parábola abre hacia abajo, crece a la izquierda del vértice y decrece a su derecha.`
  };
}

const mean = values => values.reduce((sum, n) => sum + n, 0) / values.length;
const range = values => Math.max(...values) - Math.min(...values);
const direction = n => close(n, 0) ? "same" : n > 0 ? "up" : "down";
const opposite = key => key === "up" ? "down" : "up";
const meanWords = { up: "mayor", down: "menor", same: "igual" };
const rangeWords = { up: "mayor", down: "menor", same: "igual" };

function scatterQuestion([club, start, end, early, late], i) {
  const groups = Array.from({ length: end - start + 1 }, (_, j) => {
    const year = start + j;
    const offset = year <= start + 2 ? [0, 1, -1][j] : year >= end - 2 ? [0, 1, -1][year - end + 2] : 0;
    const ratio = (year - start - 2) / (end - start - 4);
    return { year, values: early.map((v, k) => Math.round(year <= start + 2 ? v : year >= end - 2 ? late[k] : v + ratio * (late[k] - v)) + offset) };
  });
  const periods = [{ from: start, to: start + 2 }, { from: end - 2, to: end }];
  const samples = periods.map(p => groups.filter(g => g.year >= p.from && g.year <= p.to).flatMap(g => g.values));
  const means = samples.map(mean), ranges = samples.map(range);
  const md = direction(means[1] - means[0]), rd = direction(ranges[1] - ranges[0]);
  const combinations = [[md, rd], [opposite(md), rd], [md, opposite(rd)], [opposite(md), opposite(rd)]];
  const options = combinations.map(([m, r]) => ({ id: `${m}-${r}`, label: `En el período reciente, el promedio es ${meanWords[m]} y la dispersión medida por el rango es ${rangeWords[r]} que en el primer período.` }));
  const answer = `${md}-${rd}`;
  return {
    id: `b-dispersion-${i + 1}`, type: "choice", title: `Triples por partido: club ${club}`,
    prompt: [`El gráfico contiene datos ficticios del club ${club}, entre ${start} y ${end}. Cada punto es la cantidad de triples en un partido.`,
      `Compará ${start}–${start + 2} con ${end - 2}–${end}. Considerá todos los partidos de cada período. Para medir dispersión usá el rango: máximo menos mínimo, no el rango de los promedios anuales. ¿Qué afirmación es correcta?`],
    visual: { kind: "scatter", unit: "Triples por partido", groups, periods },
    options: rotate(options, i), answer,
    errorFeedback: Object.fromEntries(combinations.filter(([m, r]) => `${m}-${r}` !== answer).map(([m, r]) => [`${m}-${r}`, guidance(
      m !== md && r !== rd ? "La elección necesita revisar tanto el nivel promedio como la amplitud de los valores. Un partido extremo no representa por sí solo al período." :
        m !== md ? "La opción puede confundir un punto extremo o un año aislado con el promedio de todos los partidos del período." :
          "La opción confunde el nivel de los valores con su dispersión. Un promedio alto no implica por sí solo un rango más grande.",
      m !== md && r !== rd ? "¿Qué promedio obtenés con todos los partidos de cada período? ¿Cuál es el mínimo y el máximo de cada conjunto?" :
        m !== md ? "¿Estás usando todos los partidos para sumar y dividir por su cantidad, o solo los que llaman la atención?" :
          "¿Cuánto vale máximo menos mínimo en cada período? ¿Comparaste rangos y no solamente alturas en el gráfico?"
    )])),
    hints: ["Cada período reúne tres años: incluí todos sus partidos, aunque algunos puntos se superpongan.", "Compará por separado el promedio y el rango. La tabla desplegable contiene los valores necesarios."],
    explanation: `En el primer período hay ${samples[0].length} partidos y en el segundo ${samples[1].length}.${block(`\\bar{x}_1=\\frac{${samples[0].reduce((a, b) => a + b, 0)}}{${samples[0].length}}\\approx${tex(means[0])}`)}${block(`\\bar{x}_2=\\frac{${samples[1].reduce((a, b) => a + b, 0)}}{${samples[1].length}}\\approx${tex(means[1])}`)}Los rangos son:${block(`R_1=${Math.max(...samples[0])}-${Math.min(...samples[0])}=${ranges[0]}`)}${block(`R_2=${Math.max(...samples[1])}-${Math.min(...samples[1])}=${ranges[1]}`)}En el período reciente el promedio es ${meanWords[md]} y el rango es ${rangeWords[rd]}. La conclusión describe estos partidos ficticios, no una regla general sobre el deporte.`
  };
}

export function buildModuleB() {
  return {
    id: "B", title: "Modelos para decidir y comparar",
    description: "Tasaciones, ingresos, trayectorias y datos de partidos. Modelizá situaciones y revisá conclusiones.",
    status: "ready", slotTypes: ["choice", "choice", "select", "select", "choice"],
    slots: [
      { title: "Modelizar una tasación", questions: valuations.map(valuationQuestion) },
      { title: "Ingresos e incertidumbre", questions: incomeCases.map(incomeQuestion) },
      { title: "Afirmaciones y función cuadrática", questions: trajectories.map(statementsQuestion) },
      { title: "Vértice y crecimiento", questions: trajectories.map(vertexQuestion) },
      { title: "Promedio y dispersión", questions: scatterCases.map(scatterQuestion) }
    ]
  };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await writeModule(buildModuleB());
