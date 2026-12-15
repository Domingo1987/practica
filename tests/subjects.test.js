import test from "node:test";
import assert from "node:assert/strict";
import { subjects, matchesAnswer } from "../js/subjects.js";

const check = (id, text) => matchesAnswer(subjects.ct.units[0].tasks.find(task => task.id === id), text);

test("las unidades de una materia no comparten identificadores de progreso", () => {
  for (const subject of Object.values(subjects)) {
    const ids = new Set();
    for (const unit of subject.units) {
      for (const task of unit.tasks) {
        assert.ok(!ids.has(task.id), `Respuesta compartida: ${task.id}`);
        ids.add(task.id);
        assert.ok(task.prompt && task.hint && task.model, task.id);
      }
      assert.ok(unit.tasks.some(task => matchesAnswer(task, "texto") === null), unit.unit);
    }
  }
});

test("las nuevas actividades distinguen decimales con signo, operaciones y demostraciones", () => {
  const find = (subject, id) => subject.units.flatMap(unit => unit.tasks).find(task => task.id === id);
  assert.equal(matchesAnswer(find(subjects.ct, "asintota"), "−1,5"), true);
  assert.equal(matchesAnswer(find(subjects.ct, "asintota"), "1.5"), false);
  assert.equal(matchesAnswer(find(subjects.ctq, "det3"), String(3 * 8 - 2)), true);
  assert.equal(matchesAnswer(find(subjects.ctq, "mediana"), "5"), null);
});

test("las respuestas admiten distintas soluciones y respetan los extremos", () => {
  for (const text of ["−1,35", "-1.31"]) assert.equal(check("interior", text), true);
  for (const text of ["-1,4", "-1.3", "-1.35abc"]) assert.equal(check("interior", text), false);
  assert.equal(check("cota", "4"), false);
  assert.equal(check("cota", "4,01"), true);
  assert.equal(check("supremo", "4"), true);
  assert.equal(check("maximo", "Mi justificación"), null);
});

test("los intervalos admiten ambas notaciones sin confundir extremos abiertos y cerrados", () => {
  for (const text of ["[−2; 4[", "[-2,4)", "[ -2 ; 4 )"]) assert.equal(check("intervalo", text), true);
  for (const text of ["(-2;4)", "[-2;4]"]) assert.equal(check("intervalo", text), false);
  assert.equal(check("distancia", "[-1;5]"), true);
});
