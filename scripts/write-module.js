import { readFile, writeFile } from "node:fs/promises";
import { validateBank } from "../js/core.js";

export async function writeModule(module) {
  const path = new URL("../data/activities.json", import.meta.url);
  const text = await readFile(path, "utf8"), bank = JSON.parse(text);
  validateBank({ ...bank, modules: bank.modules.map(m => m.id === module.id ? module : m) });
  const matches = [...text.matchAll(/"id"\s*:\s*("(?:[^"\\]|\\.)*")/g)]
    .filter(match => JSON.parse(match[1]) === module.id);
  if (matches.length !== 1) throw new Error(`No se pudo localizar un único módulo ${module.id} para reemplazar.`);
  const start = text.lastIndexOf("{", matches[0].index);
  let depth = 0, quoted = false, escaped = false, end = -1;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === '"') quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) { end = i + 1; break; }
  }
  if (end < 0 || JSON.parse(text.slice(start, end)).id !== module.id) throw new Error(`El objeto del módulo ${module.id} no pudo delimitarse.`);
  const content = JSON.stringify(module, null, 2).replaceAll("\n", "\n    ");
  const result = text.slice(0, start) + content + text.slice(end);
  validateBank(JSON.parse(result));
  await writeFile(path, result);
  const count = module.slots.reduce((total, slot) => total + slot.questions.length, 0);
  console.log(`Módulo ${module.id} generado: ${count} ejercicios, ${module.slots.length} posiciones. Los otros módulos no se modificaron.`);
}
