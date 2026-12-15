const acredita = { id: "acredita", title: "Acredita EMS" };
const profiles = {
  MARIA: acredita,
  GUSTAVO: acredita,
  CAROLINA: {
    id: "carolina", title: "Carolina", subjects: ["ct", "ctq"],
    view: () => import("./notebook.js")
  }
};
export const ACCESS_KEYWORDS = Object.keys(profiles);
export const ACCESS_STORAGE_KEY = "matematica-acceso-v1";

const normalize = keyword => keyword.trim().toLocaleUpperCase("es");

export function profileFor(value) {
  const key = typeof value === "string" ? normalize(value) : "";
  return ACCESS_KEYWORDS.includes(key) ? profiles[key] : null;
}

export function isAccessKeyword(value) {
  return Boolean(profileFor(value));
}

export function sessionProfile(storage) {
  const keyword = storage.getItem(ACCESS_STORAGE_KEY);
  const profile = profileFor(keyword);
  if (!profile && keyword !== null) storage.removeItem(ACCESS_STORAGE_KEY);
  return profile;
}

export function readAccessSession(storage) {
  return Boolean(sessionProfile(storage));
}

export function openAccessSession(storage, keyword) {
  if (!isAccessKeyword(keyword)) throw new Error("La palabra clave no está habilitada.");
  storage.setItem(ACCESS_STORAGE_KEY, normalize(keyword));
}

export function closeAccessSession(storage) {
  storage.removeItem(ACCESS_STORAGE_KEY);
}
