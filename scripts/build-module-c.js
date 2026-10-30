import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { writeModule } from "./write-module.js";

const fmt = n => new Intl.NumberFormat("es-UY", { maximumFractionDigits: 4 }).format(n);
const tex = n => String(Number(n.toFixed(4))).replace(".", "{,}");
const block = text => `\\[${text}\\]`;
const inline = text => `\\(${text}\\)`;
const guidance = (reason, question) => ({ reason, question });
const rotate = (items, n) => [...items.slice(n % items.length), ...items.slice(0, n % items.length)];
const factorial = n => Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a * b, 1);
const choose = (n, k) => k < 0 || k > n ? 0 : factorial(n) / (factorial(k) * factorial(n - k));
const table = (caption, columns, rows) => ({ kind: "table", caption, columns, rows });

const orderCases = [
  ["Foto de una muestra", 4, "all"], ["Presentación del festival", 5, "all"],
  ["Retrato de un elenco", 6, "all"], ["Saludo de un equipo", 7, "all"],
  ["Foto del taller", 8, "all"], ["Encuentro de autores", 9, "all"],
  ["Fila del concurso", 10, "all"], ["Entrega de diplomas", 11, "all"],
  ["La anfitriona en un extremo", 4, "fixed"], ["La vocera abre la fila", 5, "fixed"],
  ["Un lugar reservado", 6, "fixed"], ["El presentador cierra la fila", 7, "fixed"],
  ["Foto del club", 8, "fixed"], ["Ceremonia de apertura", 9, "fixed"],
  ["Dos colegas juntos", 4, "together"], ["Foto de un dúo invitado", 5, "together"],
  ["Compañeros de taller", 6, "together"], ["Encuentro de delegaciones", 7, "together"],
  ["La dupla de presentadores", 8, "together"], ["Retrato de una cooperativa", 9, "together"]
];
const probabilityCases = [
  [4, 2, 3, 3], [5, 3, 2, 2], [3, 4, 2, 2], [6, 4, 3, 3], [4, 5, 3, 3],
  [7, 3, 2, 2], [5, 5, 3, 3], [8, 4, 3, 3], [3, 5, 2, 2], [6, 3, 3, 3],
  [4, 2, 3, 2], [5, 3, 3, 1], [3, 4, 3, 2], [6, 4, 3, 1], [4, 5, 2, 1],
  [7, 3, 3, 2], [5, 5, 4, 2], [8, 4, 3, 0], [2, 5, 3, 3], [5, 0, 3, 3]
];
const teams = [
  ["de prensa", "fotografía", "redacción"], ["del museo", "guía", "archivo"],
  ["del festival", "sonido", "iluminación"], ["de la biblioteca", "préstamos", "catalogación"],
  ["del teatro", "vestuario", "escenografía"], ["de la cooperativa", "producción", "administración"],
  ["del centro cultural", "talleres", "recepción"], ["de la radio", "locución", "edición"],
  ["del cineclub", "proyección", "programación"], ["de la feria", "logística", "difusión"]
];
const tileCases = [
  [480, 550, 1204, 560], [430, 500, 1204, 560], [360, 420, 1500, 625], [500, 600, 1800, 600],
  [325, 440, 1400, 700], [280, 350, 1120, 800], [610, 400, 2100, 750], [450, 450, 1620, 900],
  [390, 520, 1872, 780], [420, 500, 1260, 600], [375, 480, 2200, 1000], [640, 375, 1440, 600],
  [310, 460, 1680, 800], [520, 580, 1950, 650], [240, 450, 1350, 750], [560, 425, 1760, 800],
  [470, 630, 2040, 850], [350, 350, 1470, 700], [680, 420, 2250, 900], [410, 570, 1890, 900]
];
const consumptionCases = [
  [4, 200, 224], [2, 180, 210], [3, 150, 175], [5, 210, 230], [6, 160, 180],
  [2, 125, 150], [3, 220, 245], [4, 175, 190], [5, 190, 215], [6, 240, 260],
  [2, 140, 155], [3, 185, 202.5], [4, 210, 226], [5, 155, 172.5], [6, 180, 195],
  [2, 205, 222.5], [3, 165, 187.5], [4, 230, 250], [5, 200, 217.5], [6, 215, 232.5]
];

function orderingQuestion([title, count, rule], i) {
  const answer = rule === "all" ? factorial(count) : factorial(count - 1) * (rule === "together" ? 2 : 1);
  const restriction = rule === "all" ? "No hay lugares reservados ni restricciones de vecindad." :
    rule === "fixed" ? `Una persona determinada debe ocupar el ${i % 2 ? "último" : "primer"} puesto. Las demás pueden intercambiarse libremente.` :
      "Dos personas determinadas deben quedar una al lado de la otra. Pueden intercambiar sus lugares entre sí; no hay otras restricciones.";
  const distractors = rule === "all" ? [
    { id: "count", value: count, reason: "Contar personas solo indica cuántas opciones hay para el primer lugar, no cuántas filas completas se pueden formar.", question: "Después de ocupar el primer puesto, ¿cuántas personas quedan para el siguiente? ¿Cómo se combinan esas elecciones?" },
    { id: "square", value: count ** 2, reason: "Usar la misma cantidad de opciones en todos los puestos permite repetir personas y no cuenta una fila completa.", question: "¿Puede una misma persona ocupar dos puestos? ¿El número de opciones se mantiene o disminuye?" },
    { id: "partial", value: count * (count - 1), reason: "Ese producto cuenta las elecciones de los dos primeros puestos y deja sin ordenar el resto de la fila.", question: "¿Cuántos lugares todavía quedan por completar y con cuántas personas disponibles en cada paso?" }
  ] : rule === "fixed" ? [
    { id: "all", value: factorial(count), reason: "Contar todas las filas sin restricciones también incluye las que cambian de lugar a la persona con puesto reservado.", question: "Si una persona ya tiene un lugar fijo, ¿cuántas quedan realmente por ordenar?" },
    { id: "count", value: count, reason: "La cantidad total de personas no es la cantidad de maneras de ordenar a quienes pueden cambiar de puesto.", question: "¿Qué elecciones quedan libres después de respetar el lugar reservado?" },
    { id: "square", value: count ** 2, reason: "Elevar la cantidad de personas al cuadrado no tiene en cuenta ni el puesto reservado ni que no se repiten personas.", question: "¿Podés escribir un producto con la cantidad de opciones que queda en cada puesto libre?" }
  ] : [
    { id: "all", value: factorial(count), reason: "Contar todas las filas incluye casos en los que las dos personas indicadas quedan separadas.", question: "¿Cómo podrías tratar a la pareja como una sola unidad para garantizar que quede junta?" },
    { id: "blockOnly", value: factorial(count - 1), reason: "Agrupar a las dos personas ayuda, pero dentro de ese bloque todavía pueden intercambiarse.", question: "Para cada ubicación del bloque, ¿cuántos órdenes internos distintos puede tener la pareja?" },
    { id: "square", value: count ** 2, reason: "Un cuadrado no representa el ordenamiento de todas las personas sin repeticiones ni impone que la pareja quede junta.", question: "¿Cuántas unidades se ordenan al agrupar la pareja y cuántos órdenes internos admite ese bloque?" }
  ];
  const units = rule === "all" ? count : count - 1;
  const product = Array.from({ length: units }, (_, j) => units - j).join("\\cdot");
  return {
    id: `c-orden-${i + 1}`, type: "choice", title,
    model: { count, rule },
    prompt: [`Para la actividad «${title}» participan ${count} personas diferentes. Deben ocupar ${count} puestos distintos en una fila, de izquierda a derecha, y cada persona aparece una sola vez.`, restriction,
      "Dos filas son distintas si cambia quién ocupa algún puesto; las filas invertidas también cuentan como distintas. ¿Cuántas filas diferentes cumplen la consigna?"],
    options: rotate([{ id: "correct", label: fmt(answer) }, ...distractors.map(d => ({ id: d.id, label: fmt(d.value) }))], i),
    answer: "correct", errorFeedback: Object.fromEntries(distractors.map(d => [d.id, guidance(d.reason, d.question)])),
    hints: [rule === "all" ? "Elegí quién ocupa el primer puesto y pensá cuántas opciones quedan para el segundo." :
      rule === "fixed" ? "Separá la persona con puesto reservado de las personas que todavía pueden cambiar de lugar." :
        "Tratando a la pareja como un bloque, contá cuántas unidades quedan por ordenar.",
      rule === "together" ? "Después de ordenar los bloques, considerá los dos órdenes posibles dentro de la pareja." :
        "Multiplicá las opciones sucesivas: al ocupar un puesto queda una persona menos disponible."],
    explanation: `${rule === "all" ? "El orden importa y no se repiten personas. Para cada elección del primer puesto se pueden hacer todas las elecciones de los siguientes." :
      rule === "fixed" ? "El puesto reservado no tiene alternativas: ya está ocupado por una persona determinada. Solo se ordenan las personas restantes." :
        "Agrupamos a las dos personas indicadas como un bloque. Ese bloque y las otras personas forman las unidades que hay que ordenar; luego contamos sus dos órdenes internos."}${block(`${units}!=${product}=${factorial(units)}`)}${rule === "together" ? block(`2\\cdot${units}!=${answer}`) : ""}Hay ${fmt(answer)} filas posibles. Se usa el principio multiplicativo, no una suma de elecciones. Cambiar dos personas de lugar produce una fila diferente.`
  };
}

function probabilityQuestion([groupA, groupB, sample, required], i) {
  const [team, roleA, roleB] = teams[i % teams.length];
  const total = groupA + groupB, favorable = choose(groupA, required) * choose(groupB, sample - required);
  const possible = choose(total, sample), percentage = favorable / possible * 100;
  return {
    id: `c-probabilidad-${i + 1}`, type: "numeric", title: `Sorteo de un equipo ${team} · caso ${i + 1}`,
    model: { groupA, groupB, sample, required },
    prompt: [`Un equipo ${team} tiene ${total} integrantes. Cada persona pertenece a uno solo de los grupos de la tabla. Se sortean ${sample} personas sin reposición y todos los grupos de ese tamaño tienen la misma probabilidad; el orden de extracción no cambia el grupo elegido.`,
      `¿Cuál es la probabilidad de seleccionar exactamente ${required} ${required === 1 ? "persona" : "personas"} de ${roleA} y ${sample - required} de ${roleB}? Respondé en porcentaje y, si hace falta, redondeá a dos decimales.`],
    visual: table("Integrantes disponibles para el sorteo", ["Grupo", "Cantidad"], [[roleA, String(groupA)], [roleB, String(groupB)], ["Total", String(total)]]),
    unit: "%", decimalPlaces: 2, answer: Number(percentage.toFixed(2)),
    errorFeedback: guidance("El porcentaje debe comparar grupos favorables con todos los grupos posibles del tamaño indicado. La proporción de una categoría en el equipo no es, en general, la probabilidad de obtener la composición pedida.",
      "¿Estás contando una selección sin reposición? ¿Cuántos grupos cumplen las dos cantidades pedidas y cuántos grupos se pueden formar en total? Al final, ¿convertiste la proporción a porcentaje?"),
    hints: ["No se repiten personas y el orden no importa: se cuentan combinaciones, no filas. Para elegir k personas entre n se usa \\(\\binom{n}{k}\\).",
      "Contá las elecciones posibles dentro de cada categoría y multiplicalas. Dividí por todas las selecciones del tamaño pedido y convertí a porcentaje."],
    explanation: `El sorteo es sin reposición y el orden no importa. Los casos posibles se cuentan eligiendo ${sample} personas entre ${total}.${block(`N=\\binom{${total}}{${sample}}=${possible}`)}Para los casos favorables elegimos ${required} personas del primer grupo y ${sample - required} del segundo.${block(`F=\\binom{${groupA}}{${required}}\\binom{${groupB}}{${sample - required}}=${favorable}`)}${required > groupA || sample - required > groupB ? "No hay suficientes personas en una de las categorías para cumplir la consigna, por eso no hay casos favorables. " : ""}La probabilidad porcentual resulta:${block(`P=\\frac{${favorable}}{${possible}}\\cdot100\\%${Math.abs(percentage - Number(percentage.toFixed(2))) > 1e-8 ? "\\approx" : "="}${tex(Number(percentage.toFixed(2)))}\\%`)}Si el porcentaje no es exacto, se redondea a dos decimales. Se divide por todos los grupos equiprobables, no por el número de personas ni por una cantidad de extracciones independientes.`
  };
}

function tilesQuestion([lengthCm, widthCm, boxCents, squareMeterCents], i) {
  const area = lengthCm * widthCm / 10000, coverage = boxCents / squareMeterCents;
  const needed = Math.ceil(lengthCm * widthCm * squareMeterCents / (10000 * boxCents));
  const counts = [needed, needed - 1, needed + 1, needed + 2];
  return {
    id: `c-baldosas-${i + 1}`, type: "choice", title: `Compra de baldosas · ambiente ${i + 1}`,
    model: { lengthCm, widthCm, boxCents, squareMeterCents },
    prompt: [`Un ambiente rectangular mide ${fmt(lengthCm / 100)} m por ${fmt(widthCm / 100)} m. Se quiere cubrir todo su piso con las baldosas de esta oferta.`,
      "Se venden solo cajas cerradas. Para este cálculo por superficie, suponé que se aprovechan los recortes y no hay desperdicio adicional ni reserva. Los precios indicados son exactos y corresponden al mismo producto. ¿Cuál es la cantidad mínima de cajas que se necesita comprar?"],
    visual: table("Oferta de baldosas", ["Concepto", "Precio en USD"], [["Caja cerrada", fmt(boxCents / 100)], ["Metro cuadrado", fmt(squareMeterCents / 100)]]),
    options: rotate(counts.map((n, j) => ({ id: String(j), label: `${n} cajas` })), i), answer: "0",
    errorFeedback: Object.fromEntries(counts.slice(1).map((n, j) => [String(j + 1), guidance(
      n < needed ? "Con esa cantidad de cajas no se alcanza a cubrir toda la superficie del piso. No se puede redondear hacia abajo cuando falta material." :
        "La consigna pide el mínimo de cajas y no agrega reserva por desperdicio. Comprar material de más no responde al mínimo solicitado.",
      n < needed ? "¿Qué superficie cubre una caja según los dos precios? Al multiplicarla por las cajas elegidas, ¿se cubre todo el piso?" :
        "¿Qué pasa si comprás una caja menos que tu elección? Compará la superficie que cubre esa cantidad con el área del ambiente."
    )])),
    hints: ["Calculá el área rectangular. El cociente entre USD por caja y USD por metro cuadrado indica cuántos metros cuadrados cubre una caja.",
      "Dividí el área a cubrir por la cobertura de una caja. Si el cociente no es entero necesitás la caja completa siguiente; si es entero, no agregues otra."],
    explanation: `El área del piso se obtiene multiplicando sus dos medidas.${block(`A=${tex(lengthCm / 100)}\\cdot${tex(widthCm / 100)}=${tex(area)}\\ \\mathrm{m}^2`)}La cobertura de una caja se deduce de los precios del mismo producto.${block(`C=\\frac{${tex(boxCents / 100)}}{${tex(squareMeterCents / 100)}}=${tex(coverage)}\\ \\mathrm{m}^2/\\mathrm{caja}`)}${block(`\\frac{A}{C}=\\frac{${tex(area)}}{${tex(coverage)}}\\approx${tex(area / coverage)}`)}Como solo se venden cajas enteras, se necesitan ${needed} cajas. Se comprueba que ${needed - 1} cajas cubren ${fmt((needed - 1) * coverage)} m², menos que el piso, y ${needed} cubren ${fmt(needed * coverage)} m², suficiente. No se añade una caja si el cociente ya es entero. La conclusión supone el aprovechamiento de recortes indicado, sin una reserva extra de obra.`
  };
}

function consumptionQuestion([months, previousMean, combinedMean], i) {
  const last = (months + 1) * combinedMean - months * previousMean;
  const delta = combinedMean - previousMean;
  const options = [
    { id: "correct", label: `${fmt(last)} kWh` }, { id: "mean", label: `${fmt(combinedMean)} kWh` },
    { id: "increase", label: `${fmt(delta)} kWh` }, { id: "tooMany", label: `${fmt(last + delta)} kWh` }
  ];
  return {
    id: `c-consumo-${i + 1}`, type: "choice", title: `Un mes que cambia el promedio · caso ${i + 1}`,
    model: { months, previousMean, combinedMean },
    prompt: [`Una vivienda tuvo un consumo promedio de ${fmt(previousMean)} kWh por mes durante los primeros ${months} meses. En el mes ${months + 1} se comenzó a usar un equipo eléctrico y el consumo aumentó.`,
      `Al incluir ese nuevo mes, el promedio de los primeros ${months + 1} meses fue ${fmt(combinedMean)} kWh mensuales. ¿Cuál fue el consumo total de la vivienda en el mes ${months + 1}? No se pide solamente el consumo del equipo nuevo.`],
    visual: table("Promedios de consumo", ["Período", "Meses incluidos", "Promedio mensual"], [
      ["Antes del nuevo equipo", String(months), `${fmt(previousMean)} kWh`],
      ["Incluyendo el nuevo mes", String(months + 1), `${fmt(combinedMean)} kWh`]
    ]),
    options: rotate(options, i), answer: "correct",
    errorFeedback: {
      mean: guidance("El promedio del período completo reparte su consumo entre todos los meses. No es el consumo particular del último mes.", "¿Qué total representa cada promedio al multiplicarlo por la cantidad de meses que incluye?"),
      increase: guidance("Restar promedios mide cuánto cambió el promedio mensual, no cuánta electricidad se consumió en el último mes.", "¿Podés obtener los dos consumos acumulados antes de restar? ¿Cuál es la unidad del resultado pedido?"),
      tooMany: guidance("El cambio del promedio se reparte entre todos los meses del período nuevo. Hay que usar exactamente la cantidad de meses indicada, sin agregar otro incremento.", "¿Cuántos meses incluye cada promedio? ¿La diferencia entre los dos totales coincide con tu elección?")
    },
    hints: ["Promedio por cantidad de meses da consumo acumulado: usá la cantidad correspondiente a cada período.",
      "El total del período largo incluye todo el período anterior y un mes nuevo. Restá los consumos acumulados, no los promedios."],
    explanation: `El promedio es la suma de consumos dividida por la cantidad de meses. Por eso reconstruimos ambos totales.${block(`T_{${months}}=${months}\\cdot${tex(previousMean)}=${tex(months * previousMean)}\\ \\mathrm{kWh}`)}${block(`T_{${months + 1}}=${months + 1}\\cdot${tex(combinedMean)}=${tex((months + 1) * combinedMean)}\\ \\mathrm{kWh}`)}El consumo del nuevo mes es la diferencia.${block(`x=T_{${months + 1}}-T_{${months}}=${tex(last)}\\ \\mathrm{kWh}`)}Verificamos el promedio:${block(`\\frac{${tex(months * previousMean)}+${tex(last)}}{${months + 1}}=${tex(combinedMean)}`)}El resultado es el consumo total de la vivienda en ese mes. No permite atribuir todo el aumento únicamente al equipo sin otros datos.`
  };
}

export function buildModuleC() {
  return {
    id: "C", title: "Contar, estimar y planificar",
    description: "Filas, sorteos, compras de baldosas y consumos. Elegí cómo contar y comprobá qué dicen los promedios.",
    status: "ready", slotTypes: ["choice", "numeric", "choice", "choice"],
    slots: [
      { title: "Ordenamientos y principio multiplicativo", questions: orderCases.map(orderingQuestion) },
      { title: "Probabilidad sin reposición", questions: probabilityCases.map(probabilityQuestion) },
      { title: "Superficie y cajas completas", questions: tileCases.map(tilesQuestion) },
      { title: "Reconstruir un dato desde promedios", questions: consumptionCases.map(consumptionQuestion) }
    ]
  };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await writeModule(buildModuleC());
