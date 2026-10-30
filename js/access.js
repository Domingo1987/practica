export const ACCESS_KEYWORDS = ["MARIA", "GUSTAVO"];
export const ACCESS_STORAGE_KEY = "matematica-acceso-v1";

const normalize = keyword => keyword.trim().toLocaleUpperCase("es");

export function isAccessKeyword(value) {
  return typeof value === "string" && value.trim().length > 0 &&
    ACCESS_KEYWORDS.some(keyword => normalize(keyword) === normalize(value));
}

export function readAccessSession(storage) {
  const keyword = storage.getItem(ACCESS_STORAGE_KEY);
  if (keyword === null) return false;
  if (isAccessKeyword(keyword)) return true;
  storage.removeItem(ACCESS_STORAGE_KEY);
  return false;
}

export function openAccessSession(storage, keyword) {
  if (!isAccessKeyword(keyword)) throw new Error("La palabra clave no está habilitada.");
  storage.setItem(ACCESS_STORAGE_KEY, normalize(keyword));
}

export function closeAccessSession(storage) {
  storage.removeItem(ACCESS_STORAGE_KEY);
}
