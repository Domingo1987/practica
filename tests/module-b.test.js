import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  validateBank, createAttempt, questionsFor, restoreAttempt, grade, isAnswered, errorGuidance,
  recordSubmission, summarize, learningSummary, startReinforcement, reinforcementQuestion
} from "../js/core.js";
import { emptyHistory, snapshotAttempt, upsertHistory, validateHistory, entryCounts, topicsSummary } from "../js/history.js";
import { buildModuleB } from "../scripts/build-module-b.js";
import { visualHTML } from "../js/visuals.js";
import { initializeMath, reasoningHTML } from "../js/math.js";

const bank = JSON.parse(readFileSync(new URL("../data/activities.json", import.meta.url), "utf8"));
const B = bank.modules.find(m => m.id === "B");
const correct = q => q.type === "select" ? Object.fromEntries(q.fields.map(f => [f.id, f.answer])) : q.answer;
const f = (p, x) => p.a * x * x + p.b * x + p.c;
const almost = (a, b) => Math.abs(a - b) < 1e-8;
const combinations = fields => fields.reduce((answers, field) => answers.flatMap(answer => field.options.map(o => ({ ...answer, [field.id]: o.id }))), [{}]);

test("B tiene cien ejercicios propios en cinco posiciones y el JSON coincide con el autor reproducible", () => {
  assert.equal(validateBank(bank), bank);
  assert.equal(B.status, "ready");
  assert.deepEqual(B.slotTypes, ["choice", "choice", "select", "select", "choice"]);
  assert.deepEqual(B.slots.map(s => s.questions.length), [20, 20, 20, 20, 20]);
  assert.deepEqual(B, buildModuleB());
  assert.equal(bank.modules[0].slots.flatMap(s => s.questions).length, 60);
  assert.equal(bank.modules[2].status, "ready");
});

test("las veinte variantes de cada posición de B son seleccionables sin rellenar una sexta", () => {
  for (let i = 0; i < 20; i++) {
    const attempt = createAttempt(B, () => (i + .5) / 20);
    assert.equal(attempt.questionIds.length, 5);
    assert.deepEqual(questionsFor(bank, attempt).map(q => q.id), B.slots.map(s => s.questions[i].id));
    attempt.index = 4;
    assert.deepEqual(restoreAttempt(bank, structuredClone(attempt)), attempt);
    attempt.index = 5;
    assert.throws(() => restoreAttempt(bank, attempt));
  }
});

test("cada posición ofrece veinte situaciones distintas con dos pistas y una solución desarrollada", () => {
  for (const slot of B.slots) {
    const situations = slot.questions.map(q => JSON.stringify([q.prompt, q.fields?.map(f => f.label)]));
    assert.equal(new Set(situations).size, 20);
    for (const q of slot.questions) {
      assert.equal(q.hints.length, 2);
      assert.ok(q.hints.every(hint => hint.trim().length > 20));
      assert.ok(q.explanation.length > 200);
      assert.equal(grade(q, correct(q)), "correct");
    }
  }
});

test("las diecinueve alternativas de refuerzo de B son alcanzables sin cambiar el bloque", () => {
  B.slots.forEach((slot, position) => {
    const alternatives = [];
    for (let i = 0; i < 19; i++) {
      const attempt = createAttempt(B, () => 0), q = slot.questions[0];
      const ids = [...attempt.questionIds];
      attempt.answers[q.id] = q.type === "select" ?
        Object.fromEntries(q.fields.map(field => [field.id, field.options.find(o => o.id !== field.answer).id])) :
        q.options.find(o => o.id !== q.answer).id;
      recordSubmission(q, attempt, true);
      attempt.answers[q.id] = correct(q);
      recordSubmission(q, attempt, true);
      attempt.checked[q.id] = true;
      startReinforcement(bank, attempt, q.id, () => (i + .5) / 19);
      const variant = reinforcementQuestion(bank, attempt);
      alternatives.push(variant.id);
      assert.equal(variant.id, slot.questions[i + 1].id);
      assert.deepEqual(attempt.questionIds, ids);
      assert.equal(attempt.questionIds[position], q.id);
      assert.deepEqual(restoreAttempt(bank, structuredClone(attempt)), attempt);
    }
    assert.equal(new Set(alternatives).size, 19);
  });
});

test("los adicionales corresponden a las condiciones y a una función lineal, no a un área al cuadrado", () => {
  const extras = [
    50000, 15000, 55000, 10000, 55000, 35000, 50000, 35000, 20000, 45000,
    15000, 45000, 65000, 10000, 15000, 50000, 70000, 5000, 20000, 35000
  ];
  B.slots[0].questions.forEach((q, i) => {
    const { price, minutes, distance, garage } = q.model;
    const center = minutes < 5 ? 20000 : minutes <= 15 ? 10000 : 0;
    const beach = distance < .5 ? 15000 : distance <= 1 ? 10000 : distance <= 2 ? 5000 : 0;
    const extra = center + beach + (garage ? 35000 : 0);
    assert.equal(extra, extras[i]);
    assert.equal(q.answer, "linear");
    assert.ok(q.options.find(o => o.id === q.answer).label.includes(`${price}x+${extra}`));
    assert.equal(q.visual.rows.length, 9);
    for (const area of [10, 50, 120]) {
      const target = price * area + extra;
      assert.notEqual(price * (area + extra), target);
      assert.notEqual(price + area + extra, target);
      assert.notEqual(price * area ** 2 + extra, target);
    }
  });
});

test("las conclusiones de ingresos usan ambos extremos y respetan las igualdades en los límites", () => {
  const expected = [
    [185250, 243750, "sometimes"], [129600, 158400, "always"], [105000, 140000, "never"],
    [150000, 195000, "sometimes"], [108000, 144000, "always"], [180000, 252000, "never"],
    [168000, 252000, "sometimes"], [180000, 225000, "always"], [168000, 210000, "sometimes"], [91000, 130000, "never"],
    [144000, 172800, "always"], [135000, 180000, "sometimes"], [126000, 168000, "never"],
    [128000, 176000, "sometimes"], [126000, 162000, "always"], [183600, 255000, "never"],
    [108000, 150000, "sometimes"], [192000, 249600, "always"], [120000, 180000, "never"],
    [122500, 175000, "sometimes"]
  ];
  B.slots[1].questions.forEach((q, i) => {
    const p = q.model, minimum = p.low * p.rate * p.years, maximum = p.high * p.rate * p.years;
    const classification = minimum >= p.investment ? "always" : maximum >= p.investment ? "sometimes" : "never";
    assert.deepEqual([minimum, maximum, classification], expected[i]);
    assert.equal(q.answer, classification);
    assert.ok(p.low < p.high && p.high <= 365 && p.years > 1);
    assert.ok(p.high * p.rate < p.investment, "el distractor de un solo año debe ser falso");
  });
});

test("las cuatro afirmaciones se corrigen con alturas y unidades, no con las selecciones de las capturas", () => {
  const keys = [
    ["true", "false", "false", "true"], ["false", "true", "true", "false"],
    ["true", "false", "true", "true"], ["false", "true", "true", "true"],
    ["true", "false", "false", "false"], ["false", "true", "true", "true"],
    ["true", "false", "false", "true"], ["false", "true", "false", "false"],
    ["true", "false", "true", "true"], ["false", "true", "false", "true"],
    ["true", "false", "true", "false"], ["false", "true", "false", "true"],
    ["true", "false", "true", "true"], ["false", "true", "false", "false"],
    ["true", "false", "true", "true"], ["false", "true", "true", "true"],
    ["true", "false", "false", "false"], ["false", "true", "true", "true"],
    ["true", "false", "true", "true"], ["false", "true", "true", "false"]
  ];
  B.slots[2].questions.forEach((q, i) => {
    const p = q.visual, c = q.model;
    const computed = [
      Math.round((f(p, p.defenderX) - p.defenderHeight) * 100) === c.clearanceCm,
      almost(c.rimHeight, p.rimHeight), almost(f(p, p.rimX), p.rimHeight), almost(c.difference, p.rimHeight - p.c)
    ].map(String);
    assert.deepEqual(computed, keys[i]);
    assert.deepEqual(q.fields.map(field => field.answer), computed);
    assert.equal(q.fields.length, 4);
  });
  const originalModel = B.slots[2].questions[0].visual;
  assert.ok(almost(f(originalModel, 1.5), 3.62));
  assert.ok(almost(f(originalModel, 6.75), 2.91125));
  assert.ok(!almost(f(originalModel, 6.75), 3.05));
});

test("vértice y monotonía distinguen antes, durante y después, incluso en igualdad exacta", () => {
  const expected = [
    ["after", "rising"], ["after", "falling"], ["at", "peak"], ["before", "rising"], ["after", "peak"],
    ["after", "falling"], ["at", "rising"], ["before", "peak"], ["after", "falling"], ["before", "rising"],
    ["after", "rising"], ["at", "falling"], ["before", "peak"], ["after", "peak"], ["before", "falling"],
    ["at", "rising"], ["after", "falling"], ["before", "peak"], ["after", "rising"], ["at", "falling"]
  ];
  B.slots[3].questions.forEach((q, i) => {
    const p = q.visual, vertex = -p.b / (2 * p.a);
    assert.ok(p.a < 0 && vertex > 0 && vertex < p.rimX);
    const relative = almost(vertex, p.defenderX) ? "at" : vertex < p.defenderX ? "before" : "after";
    const motion = almost(p.probeX, vertex) ? "peak" : p.probeX < vertex ? "rising" : "falling";
    assert.deepEqual([relative, motion], expected[i]);
    assert.deepEqual(q.fields.map(field => field.answer), expected[i]);
    assert.ok(f(p, vertex) >= f(p, p.probeX));
  });
  assert.ok(almost(-1.35 / (2 * -.18), 3.75));
  assert.equal(B.slots[3].questions[0].fields[0].answer, "after");
});

test("promedios y dispersión se calculan con todos los partidos de cada ventana, no con puntos extremos", () => {
  const expected = [
    "up-up", "up-down", "down-down", "down-up", "up-same", "down-same", "same-down", "same-up", "same-same", "up-up",
    "up-up", "up-down", "down-down", "down-up", "up-same", "down-same", "same-down", "same-up", "same-same", "down-same"
  ];
  const ranges = [
    [6, 25], [12, 6], [12, 6], [6, 12], [12, 12], [12, 12], [12, 6], [6, 12], [12, 12], [12, 30],
    [6, 25], [16, 6], [16, 6], [6, 16], [12, 12], [16, 16], [14, 6], [6, 18], [12, 12], [12, 12]
  ];
  const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
  const sign = n => almost(n, 0) ? "same" : n > 0 ? "up" : "down";
  B.slots[4].questions.forEach((q, i) => {
    const v = q.visual, samples = v.periods.map(p => v.groups.filter(g => g.year >= p.from && g.year <= p.to).flatMap(g => g.values));
    assert.deepEqual(samples.map(s => s.length), [18, 18]);
    const means = samples.map(mean), r = samples.map(s => Math.max(...s) - Math.min(...s));
    const variance = samples.map((s, j) => mean(s.map(n => (n - means[j]) ** 2)));
    assert.deepEqual(r, ranges[i]);
    const answer = `${sign(means[1] - means[0])}-${sign(r[1] - r[0])}`;
    assert.equal(answer, expected[i]);
    assert.equal(q.answer, answer);
    assert.equal(sign(variance[1] - variance[0]), sign(r[1] - r[0]), "la lectura visual no debe contradecir la amplitud");
    assert.equal(q.options.filter(o => o.id === answer).length, 1);
  });
});

test("los 460 conjuntos incorrectos de menús dan orientación sin la solución completa; los parciales no se corrigen", () => {
  let wrong = 0;
  for (const q of B.slots.slice(2, 4).flatMap(s => s.questions)) {
    assert.equal(grade(q, correct(q)), "correct");
    const partial = correct(q);
    delete partial[q.fields[0].id];
    assert.equal(isAnswered(q, partial), false);
    assert.equal(grade(q, partial), "unanswered");
    for (const answer of combinations(q.fields)) {
      if (grade(q, answer) === "correct") continue;
      const guidance = errorGuidance(q, answer);
      assert.ok(guidance.reason && guidance.question);
      assert.ok(!JSON.stringify(guidance).includes(q.explanation));
      assert.doesNotMatch(JSON.stringify(guidance), /Respuesta esperada|Respuestas verificadas|NaN/);
      wrong++;
    }
  }
  assert.equal(wrong, 460);
});

test("los 180 distractores de opción múltiple tienen devolución propia sin mostrar la explicación", () => {
  let count = 0;
  for (const q of B.slots.filter(s => s.questions[0].type === "choice").flatMap(s => s.questions)) {
    for (const option of q.options.filter(o => o.id !== q.answer)) {
      const feedback = errorGuidance(q, option.id);
      assert.match(feedback.question, /¿.+\?/);
      assert.ok(!JSON.stringify(feedback).includes(q.explanation));
      count++;
    }
  }
  assert.equal(count, 180);
});

test("B conserva cinco puntos, cuatro campos siguen siendo una actividad y los refuerzos son independientes", () => {
  const attempt = createAttempt(B, () => 0), qs = questionsFor(bank, attempt), q = qs[2];
  attempt.answers[q.id] = correct(q);
  attempt.answers[q.id][q.fields[0].id] = q.fields[0].options.find(o => o.id !== q.fields[0].answer).id;
  recordSubmission(q, attempt, true);
  for (const item of qs) { attempt.answers[item.id] = correct(item); recordSubmission(item, attempt, true); }
  assert.deepEqual(summarize(qs, attempt.answers), { correct: 5, incorrect: 0, unanswered: 0, manual: 0, automaticTotal: 5 });
  assert.equal(learningSummary(qs, attempt).afterReview, 1);
  const practice = startReinforcement(bank, attempt, q.id, () => .99), variant = reinforcementQuestion(bank, attempt);
  assert.notEqual(q.id, variant.id);
  practice.answers[variant.id] = correct(variant);
  recordSubmission(variant, practice, true);
  practice.checked[variant.id] = true;
  assert.equal(attempt.questionIds.length, 5);
  assert.deepEqual(restoreAttempt(bank, JSON.parse(JSON.stringify(attempt))), attempt);
  attempt.phase = "results"; attempt.completedAt = new Date().toISOString();
  const entry = snapshotAttempt(bank, attempt);
  assert.equal(entry.activities.length, 5);
  assert.equal(entryCounts(entry).correct, 5);
  assert.equal(entryCounts(entry).reinforcementCorrect, 1);
});

test("el historial mixto admite B de cinco y el formato histórico de A sin esquema explícito", () => {
  let history = emptyHistory();
  for (const module of [bank.modules[0], B]) {
    const attempt = createAttempt(module, () => 0);
    for (const q of questionsFor(bank, attempt)) {
      attempt.answers[q.id] = q.type === "open" ? "Mi argumento." : correct(q);
      recordSubmission(q, attempt);
    }
    attempt.phase = "results";
    const entry = snapshotAttempt(bank, attempt);
    if (module.id === "A") delete entry.slotTypes;
    history = upsertHistory(history, entry);
  }
  assert.equal(validateHistory(history).entries.length, 2);
  assert.deepEqual(history.entries.map(e => e.activities.length), [6, 5]);
  assert.equal(topicsSummary(history).length, 10);
  delete history.entries[1].slotTypes;
  assert.throws(() => validateHistory(history));
});

test("todas las fórmulas de B son válidas y sus ilustraciones son locales y accesibles", async () => {
  const errors = [];
  await initializeMath((message, error) => errors.push([message, error]));
  function visit(value) {
    if (typeof value === "string" && /\\[\[(]/.test(value)) {
      const html = reasoningHTML(value);
      assert.doesNotMatch(html, /math-error|math-unavailable/);
    } else if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === "object") Object.values(value).forEach(visit);
  }
  visit(B);
  assert.equal(errors.length, 0);
  for (const q of B.slots.flatMap(s => s.questions)) {
    const html = visualHTML(q.visual);
    if (!q.visual) {
      assert.ok(q.id.startsWith("b-ingresos-"));
      assert.equal(html, "");
      continue;
    }
    assert.match(html, q.visual.kind === "adjustments" ? /<table/ : /role="img"/);
    assert.doesNotMatch(html, /https?:|NaN|Infinity/);
    if (q.visual.kind === "scatter") assert.match(html, /Ver datos de los períodos comparados/);
  }
});

test("se rechazan esquemas, gráficos y devoluciones incompletos de B explícitamente", () => {
  for (const mutate of [
    b => { b.modules[1].slotTypes.pop(); }, b => { b.modules[1].slots.pop(); },
    b => { b.modules[1].slots[2].questions[0].fields.pop(); b.modules[1].slots[2].questions[0].fields[0].answer = "otra"; },
    b => { delete b.modules[1].slots[2].questions[0].fields[0].errorFeedback.false; },
    b => { b.modules[1].slots[2].questions[0].visual.a = 0; },
    b => { b.modules[1].slots[0].questions[0].visual.rows[0].amount = "cero"; },
    b => { b.modules[1].slots[4].questions[0].visual.groups[0].values = []; }
  ]) {
    const copy = structuredClone(bank); mutate(copy);
    assert.throws(() => validateBank(copy));
  }
});
