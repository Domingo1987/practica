import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  validateBank, createAttempt, questionsFor, restoreAttempt, grade, isAnswered, errorGuidance,
  parseNumericAnswer, recordSubmission, summarize, learningSummary, startReinforcement, reinforcementQuestion
} from "../js/core.js";
import { emptyHistory, snapshotAttempt, upsertHistory, validateHistory, entryCounts, topicsSummary } from "../js/history.js";
import { visualHTML } from "../js/visuals.js";
import { initializeMath, reasoningHTML } from "../js/math.js";
import { buildModuleC } from "../scripts/build-module-c.js";

const bank = JSON.parse(readFileSync(new URL("../data/activities.json", import.meta.url), "utf8"));
const C = bank.modules.find(m => m.id === "C");
const correct = q => q.type === "numeric" ? String(q.answer) : q.answer;
const numberLabel = text => Number(text.replaceAll(".", "").replace(",", ".").split(" ")[0]);

test("C tiene ochenta ejercicios reproducibles, cuatro posiciones y veinte situaciones distintas por tema", () => {
  assert.equal(validateBank(bank), bank);
  assert.deepEqual(C, buildModuleC());
  assert.deepEqual(C.slotTypes, ["choice", "numeric", "choice", "choice"]);
  assert.deepEqual(C.slots.map(s => s.questions.length), [20, 20, 20, 20]);
  for (const slot of C.slots) {
    assert.equal(new Set(slot.questions.map(q => JSON.stringify(q.model))).size, 20);
    for (const q of slot.questions) {
      assert.equal(q.hints.length, 2);
      assert.ok(q.hints.every(h => h.length > 30));
      assert.ok(q.explanation.length > 200);
      assert.equal(grade(q, correct(q)), "correct");
      if (q.options) assert.equal(new Set(q.options.map(o => o.label)).size, 4);
    }
  }
});

test("las veinte variantes se sortean y restauran sin crear una quinta actividad", () => {
  for (let i = 0; i < 20; i++) {
    const attempt = createAttempt(C, () => (i + .5) / 20);
    assert.deepEqual(questionsFor(bank, attempt).map(q => q.id), C.slots.map(s => s.questions[i].id));
    attempt.index = 3;
    assert.deepEqual(restoreAttempt(bank, structuredClone(attempt)), attempt);
    attempt.index = 4;
    assert.throws(() => restoreAttempt(bank, attempt));
  }
  const samples = [0, .975, .525, .125];
  const attempt = createAttempt(C, () => samples.shift());
  assert.deepEqual(attempt.questionIds, C.slots.map((s, i) => s.questions[[0, 19, 10, 2][i]].id));
});

function enumerateRows(count, rule, used = 0, last = -1, adjacent = false, position = 0) {
  if (position === count) return rule !== "together" || adjacent ? 1 : 0;
  let total = 0;
  for (let person = 0; person < count; person++) {
    if (used & (1 << person)) continue;
    if (rule === "fixed" && ((position === 0) !== (person === 0))) continue;
    total += enumerateRows(count, rule, used | (1 << person), person,
      adjacent || (person === 0 && last === 1) || (person === 1 && last === 0), position + 1);
  }
  return total;
}

test("los ordenamientos respetan puestos fijos y parejas; los casos pequeños se enumeran sin fórmulas", () => {
  const expected = [24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 6, 24, 120, 720, 5040, 40320, 12, 48, 240, 1440, 10080, 80640];
  C.slots[0].questions.forEach((q, i) => {
    const answer = numberLabel(q.options.find(o => o.id === q.answer).label);
    assert.equal(answer, expected[i]);
    if (q.model.count <= 7) assert.equal(answer, enumerateRows(q.model.count, q.model.rule));
  });
});

function subsets(items, size, offset = 0, selected = []) {
  if (selected.length === size) return [selected];
  return items.slice(offset).flatMap((item, index) => subsets(items, size, offset + index + 1, [...selected, item]));
}

test("las probabilidades coinciden con todos los subconjuntos equiprobables, incluso cero y cien por ciento", () => {
  const expected = [20, 35.71, 14.29, 16.67, 4.76, 46.67, 8.33, 25.45, 10.71, 23.81, 60, 26.79, 34.29, 30, 55.56, 52.5, 47.62, 1.82, 0, 100];
  C.slots[1].questions.forEach((q, i) => {
    const { groupA, groupB, sample, required } = q.model;
    const people = Array.from({ length: groupA + groupB }, (_, j) => ({ id: j, group: j < groupA ? "A" : "B" }));
    const groups = subsets(people, sample);
    const favorable = groups.filter(g => g.filter(p => p.group === "A").length === required);
    assert.equal(q.answer, Number((favorable.length / groups.length * 100).toFixed(2)));
    assert.equal(q.answer, expected[i]);
    assert.equal(grade(q, String(q.answer).replace(".", ",")), "correct");
  });
});

test("el porcentaje admite coma o punto pero no interpreta fracciones, exponentes, símbolos ni texto como números", () => {
  const q = C.slots[1].questions[0];
  for (const answer of ["20", "20,00", "20.000", " 20 ", "+20", "020"]) {
    assert.equal(isAnswered(q, answer), true);
    assert.equal(grade(q, answer), "correct");
  }
  for (const answer of ["0,2", ".2", ",2", "19.99", "20.01", "0", "100"]) {
    assert.equal(isAnswered(q, answer), true);
    assert.equal(grade(q, answer), "incorrect");
    assert.ok(errorGuidance(q, answer).question);
  }
  for (const answer of [undefined, null, 20, {}, "", " ", ".", "20%", "1e2", "0x14", "2/10", "20,1.2", "20abc", "NaN", "Infinity", "-1", "100,01", "1 000", "0".repeat(41)]) {
    assert.equal(isAnswered(q, answer), false);
    assert.equal(grade(q, answer), "unanswered");
    assert.throws(() => errorGuidance(q, answer), /incorrecta/);
  }
  assert.equal(parseNumericAnswer("20abc"), null);
  assert.equal(parseNumericAnswer("1,25"), 1.25);
  const rounded = C.slots[1].questions[1];
  assert.equal(grade(rounded, "35,71"), "correct");
  assert.equal(grade(rounded, "35.714285"), "incorrect");
  assert.equal(grade(rounded, "35,72"), "incorrect");
});

test("las cajas se redondean hacia arriba, con cuentas enteras para no añadir otra caja por error decimal", () => {
  const expected = [13, 10, 7, 10, 8, 7, 9, 12, 9, 10, 9, 10, 7, 11, 6, 11, 13, 6, 12, 12];
  let exact = 0;
  C.slots[2].questions.forEach((q, i) => {
    const { lengthCm, widthCm, boxCents, squareMeterCents } = q.model;
    const floorCost = lengthCm * widthCm * squareMeterCents;
    const boxCost = 10000 * boxCents;
    const answer = numberLabel(q.options.find(o => o.id === q.answer).label);
    assert.equal(answer, expected[i]);
    assert.ok(answer * boxCost >= floorCost);
    assert.ok((answer - 1) * boxCost < floorCost);
    if (floorCost % boxCost === 0) { exact++; assert.equal(answer, floorCost / boxCost); }
  });
  assert.ok(exact >= 5);
});

test("los consumos satisfacen los dos promedios, incluyendo promedios y resultados decimales", () => {
  const expected = [320, 270, 250, 330, 300, 200, 320, 250, 340, 380, 185, 255, 290, 260, 285, 257.5, 255, 330, 305, 337.5];
  C.slots[3].questions.forEach((q, i) => {
    const { months, previousMean, combinedMean } = q.model;
    const answer = numberLabel(q.options.find(o => o.id === q.answer).label);
    assert.equal(answer, expected[i]);
    assert.equal((months * previousMean + answer) / (months + 1), combinedMean);
    assert.ok(answer > previousMean);
  });
});

test("los 180 distractores y los porcentajes incorrectos orientan sin revelar la solución", () => {
  let distractors = 0;
  for (const q of C.slots.flatMap(s => s.questions)) {
    const wrong = q.type === "numeric" ? [q.answer === 0 ? "1" : "0"] : q.options.filter(o => o.id !== q.answer).map(o => o.id);
    for (const answer of wrong) {
      assert.equal(grade(q, answer), "incorrect");
      const feedback = errorGuidance(q, answer);
      assert.ok(feedback.reason.length > 30);
      assert.match(feedback.question, /¿.+\?/);
      assert.ok(!JSON.stringify(feedback).includes(q.explanation));
      if (q.type === "choice") distractors++;
    }
  }
  assert.equal(distractors, 180);
});

test("el seguimiento numérico normaliza formatos equivalentes sin cambiar la primera entrega ni regalar redondeos", () => {
  const attempt = createAttempt(C, () => .075), q = questionsFor(bank, attempt)[1];
  attempt.answers[q.id] = "35,714285";
  recordSubmission(q, attempt, true);
  const first = structuredClone(attempt.learning[q.id].submissions[0]);
  attempt.answers[q.id] = "35,71";
  recordSubmission(q, attempt, true);
  attempt.answers[q.id] = "035.7100";
  recordSubmission(q, attempt, true);
  assert.equal(attempt.learning[q.id].submissions.length, 2);
  assert.deepEqual(attempt.learning[q.id].submissions[0], first);
  assert.equal(first.outcome, "incorrect");
  assert.equal(learningSummary(questionsFor(bank, attempt), attempt).afterReview, 1);
  attempt.checked[q.id] = true;
  assert.deepEqual(restoreAttempt(bank, structuredClone(attempt)), attempt);
  delete attempt.checked[q.id];
  attempt.answers[q.id] = "35,";
  assert.deepEqual(restoreAttempt(bank, structuredClone(attempt)), attempt);
  assert.equal(grade(q, attempt.answers[q.id]), "unanswered");
  attempt.checked[q.id] = true;
  assert.throws(() => restoreAttempt(bank, attempt), /porcentaje comprobado/);
});

test("los decimales pequeños se guardan sin notación científica ni aciertos por tolerancia", () => {
  const attempt = createAttempt(C, () => 0), q = questionsFor(bank, attempt)[1];
  for (const answer of ["0,0000001", "20.000000000000000001"]) {
    attempt.answers[q.id] = answer;
    assert.equal(grade(q, answer), "incorrect");
    const record = recordSubmission(q, attempt, true);
    assert.equal(record.submissions.at(-1).outcome, "incorrect");
    assert.equal(isAnswered(q, record.submissions.at(-1).answer), true);
    assert.deepEqual(restoreAttempt(bank, structuredClone(attempt)), attempt);
  }
  const impossible = C.slots[1].questions[18];
  assert.equal(grade(impossible, "0,0000000001"), "incorrect");
  assert.equal(grade(impossible, "0,0000"), "correct");
});

test("C puntúa sobre cuatro, sus diecinueve refuerzos son alcanzables y el historial mixto conserva A y B", () => {
  for (let i = 0; i < 19; i++) {
    const attempt = createAttempt(C, () => 0), q = questionsFor(bank, attempt)[1];
    attempt.answers[q.id] = "0,2"; recordSubmission(q, attempt, true);
    for (const item of questionsFor(bank, attempt)) {
      attempt.answers[item.id] = correct(item); recordSubmission(item, attempt, true);
    }
    assert.equal(learningSummary(questionsFor(bank, attempt), attempt).afterReview, 1);
    const practice = startReinforcement(bank, attempt, q.id, () => (i + .5) / 19);
    const variant = reinforcementQuestion(bank, attempt);
    assert.equal(variant.id, C.slots[1].questions[i + 1].id);
    practice.answers[variant.id] = correct(variant);
    recordSubmission(variant, practice, true);
    practice.checked[variant.id] = true;
    assert.equal(attempt.questionIds.length, 4);
    assert.deepEqual(summarize(questionsFor(bank, attempt), attempt.answers), { correct: 4, incorrect: 0, unanswered: 0, manual: 0, automaticTotal: 4 });
    assert.deepEqual(restoreAttempt(bank, structuredClone(attempt)), attempt);
    attempt.phase = "results"; attempt.completedAt = new Date().toISOString();
    assert.equal(entryCounts(snapshotAttempt(bank, attempt)).reinforcementCorrect, 1);
  }
  let history = emptyHistory();
  for (const module of bank.modules) {
    const attempt = createAttempt(module, () => 0);
    for (const q of questionsFor(bank, attempt)) {
      attempt.answers[q.id] = q.type === "select" ? Object.fromEntries(q.fields.map(f => [f.id, f.answer])) :
        q.type === "open" ? "Mi justificación." : correct(q);
      recordSubmission(q, attempt);
    }
    attempt.phase = "results"; attempt.completedAt = new Date().toISOString();
    const entry = snapshotAttempt(bank, attempt);
    if (module.id === "A") delete entry.slotTypes;
    history = upsertHistory(history, entry);
  }
  assert.equal(validateHistory(history).entries.length, 3);
  assert.deepEqual(history.entries.map(e => e.activities.length), [6, 5, 4]);
  assert.deepEqual(history.entries.map(e => entryCounts(e).automaticTotal), [5, 5, 4]);
  assert.equal(topicsSummary(history).length, 14);
});

test("las fórmulas y tablas de C son accesibles, locales y no incluyen soluciones anticipadas", async () => {
  const errors = [];
  await initializeMath((message, error) => errors.push([message, error]));
  function visit(value) {
    if (typeof value === "string" && /\\[\[(]/.test(value)) assert.doesNotMatch(reasoningHTML(value), /math-error|math-unavailable/);
    else if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === "object") Object.values(value).forEach(visit);
  }
  visit(C);
  assert.equal(errors.length, 0);
  for (const q of C.slots.flatMap(s => s.questions)) {
    if (!q.visual) continue;
    const html = visualHTML(q.visual);
    assert.match(html, /<table/);
    assert.match(html, /<caption/);
    assert.match(html, /scope="row"/);
    assert.doesNotMatch(html, /https?:|NaN|Infinity|<script/);
    assert.ok(!html.includes(q.explanation));
  }
  const malicious = visualHTML({ kind: "table", caption: "<img onerror=alert(1)>", columns: ["<script>"], rows: [["<svg>"]] });
  assert.doesNotMatch(malicious, /<img|<script|<svg/);
  assert.match(malicious, /&lt;script&gt;/);
});

test("se rechazan porcentajes, tablas, tipos y progresos numéricos incompatibles", () => {
  for (const mutate of [
    b => { b.modules[2].slots[1].questions[0].answer = "20"; },
    b => { b.modules[2].slots[1].questions[0].answer = 100.01; },
    b => { b.modules[2].slots[1].questions[0].answer = 20.001; },
    b => { b.modules[2].slots[1].questions[0].unit = "kWh"; },
    b => { b.modules[2].slots[1].questions[0].decimalPlaces = 0; },
    b => { delete b.modules[2].slots[1].questions[0].errorFeedback; },
    b => { b.modules[2].slotTypes[1] = "open"; },
    b => { b.modules[2].slots[1].questions[0].visual.rows[0].pop(); },
    b => { b.modules[2].slots[1].questions[0].visual.rows[0][1] = 4; },
    b => { b.modules[2].slots[1].questions[0].visual.columns = []; }
  ]) {
    const copy = structuredClone(bank); mutate(copy);
    assert.throws(() => validateBank(copy));
  }
  for (const answer of [20, {}, "0".repeat(41)]) {
    const attempt = createAttempt(C, () => 0);
    attempt.answers[attempt.questionIds[1]] = answer;
    assert.throws(() => restoreAttempt(bank, attempt), /numérica guardada/);
  }
});
