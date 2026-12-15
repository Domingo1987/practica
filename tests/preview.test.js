import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createAttempt, validateBank } from "../js/core.js";
import { blank, decode, lookup, openStore, validateProfiles } from "../src/storage.js";

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const bank = validateBank(read("../data/activities.json"));
const profiles = read("../src/perfiles.json");

test("el catálogo rechaza códigos ambiguos o programas desconocidos y omite perfiles desactivados", () => {
  validateProfiles(profiles);
  const profile = profiles[0];
  const code = ` ${profile.codigo.toLowerCase()} `;
  assert.equal(lookup(profiles, code), profile);
  assert.equal(lookup([{ ...profile, activo: false }], code), undefined);
  assert.throws(() => validateProfiles([...profiles, { ...profile, id: "nuevo", codigo: code }]));
  assert.throws(() => validateProfiles([{ ...profile, programas: ["otro"] }]));
});

test("cada perfil y materia retoma sus borradores sin pisar otra pestaña", () => {
  const map = new Map();
  const storage = { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) };
  const open = (id = "p", subject = "ct") => openStore(id, subject, bank, storage);
  const a = open(), b = open();
  a.initial.notes.interior = { text: "-1,35", hint: false, checked: false, log: [] };
  a.save(a.initial);
  assert.throws(() => b.save(b.initial), /pestaña/);
  assert.deepEqual(open().initial, a.initial);
  assert.deepEqual(open("q").initial.notes, {});
  assert.deepEqual(open("p", "ctq").initial.notes, {});
  assert.throws(() => open("q").parse(JSON.stringify(a.initial)));
  assert.throws(() => open("p", "ctq").parse(JSON.stringify(a.initial)));
});

test("el respaldo de CT conserva varias unidades y rechaza actividades de CTQ", () => {
  const data = blank("p", "ct");
  const restore = () => decode(JSON.stringify(data), "p", "ct", bank);
  data.notes.interior = { text: "-1,35", hint: false, checked: false, log: [] };
  data.notes.flujo = { text: "42", hint: true, checked: false, log: [] };
  assert.deepEqual(restore(), data);
  data.notes.mediana = data.notes.flujo;
  assert.throws(restore, /Actividad de cuaderno inválida/);
});

test("respaldos con tres módulos recuperan las variantes y rechazan contenido dañado", () => {
  const data = blank("p", "acredita");
  for (const mod of bank.modules) data.attempts[mod.id] = createAttempt(mod);
  const restore = () => decode(JSON.stringify(data), "p", "acredita", bank);
  assert.deepEqual(restore(), data);
  data.attempts.A.questionIds[0] = "no-existe";
  assert.throws(restore);
});
