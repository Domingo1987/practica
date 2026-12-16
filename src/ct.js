import { subjects, matchesAnswer } from "../js/subjects.js";

export function checkNumber(text, answer) {
  const value = text.trim().replace("−", "-").replace(",", ".");
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*\d+)?$/.test(value)) return false;
  const [a, b = 1] = value.split("/").map(Number);
  return Number.isFinite(a) && Number.isFinite(b) && b > 0 && a / b === answer;
}

const lessons = [
  {
    theory: "El supremo es la menor cota superior. Para ser máximo también debe pertenecer al conjunto. Un entorno de centro c y radio r recoge los puntos cuya distancia a c es menor que r.",
    example: "|x − 5| < 2 equivale a −2 < x − 5 < 2. Sumando 5 resulta (3; 7). El supremo es 7 pero no hay máximo.",
    generate: (a, b) => ({
      prompt: `Estudiá |x − ${a}| < ${b}.`,
      steps: [
        ["¿Cuál es el centro?", a, "Buscá qué x anula el interior de las barras.", `La distancia se mide desde ${a}.`],
        ["¿Cuál es el ínfimo?", a-b, "Desde el centro retrocedé un radio.", `${a} − ${b} = ${a-b}.`],
        ["¿Cuál es el supremo?", a+b, "Avanzá un radio. Una cota puede quedar fuera.", `El intervalo es (${a-b}; ${a+b}). El extremo derecho no es máximo.`]
      ]
    })
  },
  {
    theory: "Componer funciones es aplicar una a la salida de otra. En g ∘ f se calcula primero f. Para invertir una composición deshacé las operaciones en orden contrario.",
    example: "Si f(x) = x + 3 y g(x) = x², entonces g(f(2)) = 5² = 25. Cambiar el orden da f(g(2)) = 7.",
    generate: (a, b) => ({
      prompt: `Sean f(x) = x + ${b} y g(x) = x². Trabajá con x = ${a}.`,
      steps: [
        [`Calculá f(${a}).`, a+b, "Sustituí la entrada antes de elevar.", `${a} + ${b} = ${a+b}.`],
        [`Calculá g(f(${a})).`, (a+b)**2, "Elevá al cuadrado toda la salida de f.", `(${a} + ${b})² = ${(a+b)**2}.`],
        [`Invertí el orden: ¿cuánto vale f(g(${a}))?`, a*a+b, "Elevá solo la entrada al cuadrado y luego sumá.", `${a}² + ${b} = ${a*a+b}.`]
      ]
    })
  },
  {
    theory: "Para hallar un límite se estudian valores cercanos, no necesariamente el valor en el punto. Si aparece 0/0, buscá un factor común que puedas cancelar fuera del punto.",
    example: "Al acercarse x a 4, (x² − 16)/(x − 4) se reduce a x + 4 para x ≠ 4. El límite es 8 aunque falte el punto (4; 8).",
    generate: a => ({
      prompt: `Estudiá (x² − ${a*a})/(x − ${a}) cuando x tiende a ${a}.`,
      steps: [
        ["¿Cuánto da el numerador al sustituir?", 0, "Calculá el cuadrado antes de restar.", "También se anula el denominador: 0/0 no determina el límite."],
        [`En (x − ${a})(x + k), ¿cuánto vale k para recuperar el numerador?`, a, "Usá la diferencia de cuadrados.", `El otro factor es x + ${a}.`],
        ["¿Cuál es el límite?", 2*a, "Cancelá el factor común solo para x distinto del punto.", `Cerca del punto queda x + ${a}, que tiende a ${2*a}.`]
      ]
    })
  },
  {
    theory: "En un empalme tienen que coincidir el límite izquierdo, el derecho y el valor asignado. Si solo falla el valor, se puede reparar cambiando un punto. Si hay salto, eso no alcanza.",
    example: "Para x < 2 usá x + k y para x ≥ 2, 3x. Igualá 2 + k = 6: con k = 4 los dos tramos se unen.",
    generate: (a, b) => ({
      prompt: `f(x) = x + k si x < ${a}; f(x) = ${b}x si x ≥ ${a}.`,
      steps: [
        [`¿Cuánto vale f(${a})?`, a*b, "La igualdad pertenece al segundo tramo.", `${b} · ${a} = ${a*b}.`],
        ["Si k = 0, ¿cuál es el límite izquierdo?", a, "Desde la izquierda usá x + 0.", `El límite es ${a}.`],
        ["¿Qué k hace continua a f?", a*b-a, "Igualá el límite izquierdo al valor del segundo tramo.", `${a} + k = ${a*b}, así que k = ${a*b-a}.`]
      ]
    })
  },
  {
    theory: "La tangente en x = a pasa por (a; f(a)) con pendiente f′(a). En la ecuación y = mx + b se obtiene b = f(a) − ma.",
    example: "Para f(x) = x² + 1 en x = 2, la altura es 5 y la pendiente es 4. Así, 5 = 4 · 2 + b y la tangente es y = 4x − 3.",
    generate: (a, b) => ({
      prompt: `Buscá la tangente a f(x) = x² + ${b} en x = ${a}.`,
      steps: [
        ["¿Cuál es la altura del punto?", a*a+b, "Evaluá f, no su derivada.", `f(${a}) = ${a*a+b}.`],
        ["¿Cuál es la pendiente?", 2*a, "Una constante tiene derivada nula.", `f′(x) = 2x, de modo que m = ${2*a}.`],
        ["En y = mx + b, ¿cuánto vale b?", b-a*a, "Restá m por la abscisa a la altura.", `b = ${a*a+b} − ${2*a} · ${a} = ${b-a*a}.`]
      ]
    })
  },
  {
    theory: "La integral definida suma aportes con signo. La de una recta positiva se puede calcular como área de un trapecio: ancho por el promedio de las dos alturas.",
    example: "Para f(x) = 2x + 1 entre 0 y 3, las alturas son 1 y 7. El área es 3 · (1 + 7)/2 = 12. Una primitiva es x² + x y da la misma diferencia.",
    generate: (a, b) => ({
      prompt: `Integrá f(x) = 2x + ${b} entre 0 y ${a}.`,
      steps: [
        ["¿Cuál es la altura inicial?", b, "Evaluá en el extremo izquierdo.", `f(0) = ${b}.`],
        ["¿Cuál es la altura final?", 2*a+b, "Duplicá el extremo derecho y sumá la constante.", `f(${a}) = ${2*a+b}.`],
        ["¿Cuánto vale la integral definida?", a*(a+b), "Multiplicá el promedio de las alturas por el ancho.", `La primitiva x² + ${b}x aumenta en ${a}² + ${b} · ${a} = ${a*(a+b)}.`]
      ]
    })
  }
];

// Los parámetros dependen del número de variante para poder reconstruir los respaldos.
export const courses = subjects.ct.units.map((unit, index) => {
  const lesson = lessons[index];
  const rounds = Array.from({ length: 12 }, (_, i) => {
    const { prompt, steps } = lesson.generate(i + 2, 2 + (i * 3 + 1) % 5);
    const mode = i < 6 ? "guiada" : i < 9 ? "desafio" : "prueba";
    return { mode, prompt, steps: steps.map(([title, answer, hint, model], j) => ({
      id: `ct1-${unit.tasks[0].id}-${i}-${j}`, title: String(title), answer: Number(answer),
      hint: String(hint), model: String(model), prompt, mode, round: i
    })) };
  });
  return { ...unit, ...lesson, rounds, extra: rounds.flatMap(r => r.steps) };
});

export const extraIDs = new Set(courses.flatMap(c => c.extra.map(t => t.id)));

export function evaluate(task, text) {
  return "answer" in task ? checkNumber(text, task.answer) : matchesAnswer(task, text);
}

export function summary(notes, index) {
  const course = courses[index];
  const stats = { correct: 0, manual: 0, retry: 0, help: 0, wrong: 0, attempts: 0, direct: 0 };
  for (const task of course.tasks) {
    const note = notes[task.id];
    if (!note?.log.length) continue;
    stats.attempts += note.log.length;
    if (!note.checked) continue;
    const result = evaluate(task, note.text);
    if (result === null) stats.manual++;
    else if (!result) stats.wrong++;
    else {
      stats.correct++;
      if (note.log.length > 1) stats.retry++;
      else if (note.log[0].hint) stats.help++;
      else stats.direct++;
    }
  }
  return stats;
}

export function recommend(notes) {
  for (const [index, course] of courses.entries()) {
    const wrong = t => notes[t.id]?.checked && evaluate(t, notes[t.id].text) === false;
    const error = course.tasks.find(wrong);
    if (error) return { index, reason: `Conviene revisar: ${error.title}`, mode: "practicar", round: 0 };
    const step = course.extra.find(wrong);
    if (step) return { index, reason: `Conviene revisar: ${step.title}`, mode: step.mode === "prueba" ? "guiada" : step.mode,
      round: step.mode === "prueba" ? 0 : step.round };
  }
  for (const [index, course] of courses.entries()) {
    const pending = course.tasks.find(t => !notes[t.id]?.checked);
    if (pending) return { index, reason: `Próxima actividad: ${pending.title}`, mode: notes[pending.id] ? "practicar" : "aprender", round: 0 };
  }
  return { index: 0, reason: "Probá resolver sin pistas.", mode: "desafio", round: 6 };
}
