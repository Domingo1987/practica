import test from "node:test";
import assert from "node:assert/strict";
import { subjects, matchesAnswer } from "../js/subjects.js";

const check = (id, text) => matchesAnswer(subjects.ct.tasks.find(task => task.id === id), text);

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
