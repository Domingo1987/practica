import test from "node:test";
import assert from "node:assert/strict";
import { profileFor, sessionProfile, ACCESS_STORAGE_KEY, isAccessKeyword, readAccessSession, openAccessSession, closeAccessSession } from "../js/access.js";

function memoryStorage() {
  const items = new Map();
  return {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
    removeItem: key => items.delete(key)
  };
}

test("las palabras configuradas admiten espacios externos y diferencias de mayúsculas, no coincidencias parciales", () => {
  for (const value of ["MARIA", "maria", " Maria ", "gustavo", "GUSTAVO"]) assert.equal(isAccessKeyword(value), true);
  for (const value of ["", " ", "MAR", "MARÍA", "MARIA GUSTAVO", "OTRA", undefined, null, 0, {}, ["MARIA"]]) {
    assert.equal(isAccessKeyword(value), false);
  }
});

test("la sesión recupera el espacio correcto al cambiar de Acredita a un cuaderno", () => {
  const storage = memoryStorage();
  openAccessSession(storage, "gustavo");
  const original = sessionProfile(storage);
  assert.equal(original, profileFor("maria"));
  closeAccessSession(storage);
  openAccessSession(storage, " Carolina ");
  assert.notEqual(sessionProfile(storage), original);
  assert.equal(sessionProfile(storage), profileFor("CAROLINA"));
});

test("la sesión no existe por defecto, se conserva en su almacenamiento y se elimina al salir", () => {
  const storage = memoryStorage();
  storage.setItem("matematica-practica-v1", "progreso anterior");
  storage.setItem("matematica-historial-v1", "historial anterior");
  assert.equal(readAccessSession(storage), false);
  openAccessSession(storage, " maria ");
  assert.equal(storage.getItem(ACCESS_STORAGE_KEY), "MARIA");
  assert.equal(readAccessSession(storage), true);
  closeAccessSession(storage);
  assert.equal(readAccessSession(storage), false);
  assert.equal(storage.getItem("matematica-practica-v1"), "progreso anterior");
  assert.equal(storage.getItem("matematica-historial-v1"), "historial anterior");
});

test("no se abre una sesión con una palabra inválida y se rechazan sesiones que ya no están habilitadas", () => {
  const storage = memoryStorage();
  assert.throws(() => openAccessSession(storage, "OTRA"), /no está habilitada/);
  assert.equal(readAccessSession(storage), false);
  storage.setItem(ACCESS_STORAGE_KEY, "ELIMINADA");
  assert.equal(readAccessSession(storage), false);
  assert.equal(storage.getItem(ACCESS_STORAGE_KEY), null);
});

test("dos pestañas con almacenes independientes no comparten la sesión de acceso", () => {
  const first = memoryStorage(), second = memoryStorage();
  openAccessSession(first, "GUSTAVO");
  assert.equal(readAccessSession(first), true);
  assert.equal(readAccessSession(second), false);
});

test("los errores del almacenamiento se propagan para que la interfaz no anuncie una persistencia o cierre inexistentes", () => {
  const fail = () => { throw new Error("Almacenamiento bloqueado"); };
  assert.throws(() => readAccessSession({ getItem: fail }), /bloqueado/);
  assert.throws(() => openAccessSession({ setItem: fail }, "MARIA"), /bloqueado/);
  assert.throws(() => closeAccessSession({ removeItem: fail }), /bloqueado/);
});
