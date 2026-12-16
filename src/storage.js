import { restoreAttempt, isISODate } from "../js/core.js";
import { emptyHistory, validateHistory } from "../js/history.js";
import { subjects } from "../js/subjects.js";
import { extraIDs } from "./ct.js";

const normalize = text => text.trim().toLocaleUpperCase("es");
const sessionKey = "matematica:v1:sesion";
export const limit = 4 * 1024 * 1024;
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);

export function validateProfiles(list) {
  const ids = new Set(), codes = new Set();
  for (const p of list) {
    if (!/^[a-z0-9-]+$/.test(p.id) || !p.alias.trim() || !normalize(p.codigo) ||
        ids.has(p.id) || codes.has(normalize(p.codigo)) || typeof p.activo !== "boolean" ||
        !Array.isArray(p.programas) || !p.programas.length || new Set(p.programas).size !== p.programas.length ||
        p.programas.some(id => id !== "acredita" && !Object.hasOwn(subjects, id))) {
      throw new Error("Revisá perfiles: identificador, código o programas inválidos o duplicados.");
    }
    ids.add(p.id);
    codes.add(normalize(p.codigo));
  }
}

export function lookup(list, code) {
  return list.find(p => p.activo && normalize(p.codigo) === normalize(code));
}

export function resume(list) {
  const id = sessionStorage.getItem(sessionKey);
  const profile = list.find(p => p.activo && p.id === id);
  if (!profile && id !== null) sessionStorage.removeItem(sessionKey);
  return profile;
}

export function session(id) {
  if (id) sessionStorage.setItem(sessionKey, id);
  else sessionStorage.removeItem(sessionKey);
}

export function blank(profile, program) {
  return { version: 1, profile, program, attempts: {}, history: emptyHistory(), notes: {} };
}

export function decode(text, profile, program, bank) {
  if (new Blob([text]).size > limit) throw new Error("El archivo supera los 4 MB.");
  const data = JSON.parse(text);
  if (!object(data) || data.version !== 1 || data.profile !== profile || data.program !== program ||
      !object(data.attempts) || !object(data.notes)) throw new Error("Respaldo incompatible con este perfil o programa.");
  validateHistory(data.history);
  if (program === "acredita") {
    if (Object.keys(data.notes).length) throw new Error("El respaldo incluye otras materias.");
    for (const [id, attempt] of Object.entries(data.attempts)) {
      if (restoreAttempt(bank, attempt).moduleId !== id) throw new Error("Módulo incompatible.");
      const entry = data.history.entries.find(e => e.id === attempt.id);
      if (entry && (entry.moduleId !== id || entry.activities.length !== attempt.questionIds.length ||
          entry.activities.some((a, i) => a.questionId !== attempt.questionIds[i]))) {
        throw new Error("El historial no coincide con el bloque.");
      }
    }
  } else {
    if (Object.keys(data.attempts).length || data.history.entries.length) throw new Error("El respaldo incluye bloques ajenos.");
    for (const [id, item] of Object.entries(data.notes)) {
      const known = subjects[program].units.some(unit => unit.tasks.some(t => t.id === id)) ||
        (program === "ct" && extraIDs.has(id));
      if (!known || !object(item) ||
          typeof item.text !== "string" || item.text.length > 6000 || typeof item.hint !== "boolean" ||
          typeof item.checked !== "boolean" || !Array.isArray(item.log) ||
          item.log.some(s => !object(s) || !isISODate(s.date) || typeof s.text !== "string" ||
            !s.text.trim() || s.text.length > 6000 || typeof s.hint !== "boolean") ||
          (item.checked && item.log.at(-1)?.text !== item.text)) throw new Error("Actividad de cuaderno inválida.");
    }
  }
  return data;
}

// Un documento por programa: el reemplazo es una sola escritura, incluso al importar.
export function openStore(profile, program, bank, storage = localStorage) {
  const key = `matematica:v1:${profile}:${program}:progreso`;
  let previous = storage.getItem(key);
  const parse = text => decode(text, profile, program, bank);
  return {
    initial: previous === null ? blank(profile, program) : parse(previous),
    parse,
    save(data) {
      const next = JSON.stringify(data);
      if (previous !== storage.getItem(key)) throw new Error("Otra pestaña cambió el progreso. Exportá tus cambios antes de recargar.");
      if (new Blob([next]).size > limit) throw new Error("El progreso supera los 4 MB. No se guardó.");
      storage.setItem(key, next);
      previous = next;
    }
  };
}
