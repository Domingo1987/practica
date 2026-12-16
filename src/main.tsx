import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import profiles from "./perfiles.json";
import { lookup, resume, session, validateProfiles, openStore, limit, blank } from "./storage";
import { isProgram, loadBank, type Bank, type Profile, type Program, type Progress } from "./model";
import { subjects } from "../js/subjects.js";
import { initializeMath } from "../js/math.js";
import { Notebook } from "./Notebook";
import { CT } from "./CTWorkspace";
import { Acredita } from "./Acredita";
import "../styles.css";
import "../vendor/katex/katex.min.css";
import "./theme.css";

function App() {
  const [profile, setProfile] = useState<Profile>();
  const [error, report] = useState("");
  const [route, navigate] = useState(location.hash);
  const [units, setUnits] = useState<Record<string, number>>({});
  useEffect(() => {
    function restore() {
      try { setProfile(resume(profiles)); }
      catch (err) { setProfile(undefined); report(`No se pudo recuperar la sesión: ${err}`); }
    }
    restore();
    const change = () => { navigate(location.hash); document.querySelector("main")?.focus(); };
    const back = (ev: PageTransitionEvent) => { if (ev.persisted) restore(); };
    window.addEventListener("hashchange", change);
    window.addEventListener("pageshow", back);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("pageshow", back);
    };
  }, []);
  function identify(next?: Profile) {
    report("");
    try { session(next?.id); }
    catch (err) {
      if (!next) return report(`No se pudo cerrar la sesión: ${err}`);
      report("Sesión temporal: al recargar, volvé a ingresar.");
    }
    location.hash = "";
    setUnits({});
    setProfile(next);
  }
  const [requested, ...path] = route.slice(1).split("/");
  const programs = profile?.programas.filter(isProgram) ?? [];
  const id = programs.find(p => p === requested) ?? programs[0];
  return <>
    <header className="site-header">
      <a className="brand" href="#"><span className="brand-icon">m<span>+</span></span>
        <span>Matemática<span className="brand-small">EN PRÁCTICA · LAB</span></span></a>
      {profile && <div className="flex gap-3 flex-wrap items-center">
        <a className="button" href={`#${id}/progreso`}>Mi progreso</a>
        <button onClick={() => identify()}>Cerrar sesión</button>
      </div>}
    </header>
    <main tabIndex={-1} className={id && id !== "acredita" ? "personal" : ""}>
      {error && <p role="alert">{error}</p>}
      {!profile ? <form className="access-card" onSubmit={event => {
        event.preventDefault();
        const found = lookup(profiles, new FormData(event.currentTarget).get("code"));
        if (found) identify(found);
        else report("Palabra clave inválida o perfil desactivado.");
      }}>
        <p className="eyebrow">Tu espacio de práctica</p>
        <h1>¿Qué vas a aprender hoy?</h1>
        <label>Palabra clave<input required name="code" type="password" autoComplete="current-password" /></label>
        <p className="field-note">El progreso queda en este navegador. Podés exportarlo desde Mi progreso.</p>
        <button className="primary">Ingresar</button>
      </form> : <>
        <p className="eyebrow">Espacio de {profile.alias}</p>
        <nav className="flex flex-wrap gap-3 mb-6" aria-label="Programas">
          {programs.map(p => <a className={`button ${id === p ? "primary" : ""}`} key={p} href={`#${p}`}>
            {p === "acredita" ? "Acredita EMS" : subjects[p].name}
          </a>)}
        </nav>
        <Workspace key={`${profile.id}:${id}`} profile={profile} id={id}
          index={units[id] ?? 0} selectUnit={index => setUnits(previous => ({ ...previous, [id]: index }))}
          path={requested === "progreso" ? ["progreso"] : requested === id ? path : []}/>
      </>}
    </main>
    <footer className="site-footer">Prof. Domingo Pérez · Práctica independiente, sin calificación oficial.</footer>
  </>;
}

function Workspace({ profile, id, path, index, selectUnit }: {
  profile: Profile; id: Program; path: string[]; index: number; selectUnit: (index: number) => void;
}) {
  const [bank, setBank] = useState<Bank>();
  const [data, setData] = useState<Progress>();
  const [store, setStore] = useState<ReturnType<typeof openStore>>();
  const [warning, warn] = useState("");
  const [message, notify] = useState("");
  useEffect(() => {
    let active = true;
    async function start() {
      const catalog = id === "acredita" ? await loadBank() : { modules: [] };
      if (id === "acredita") await initializeMath((msg: string) => { if (active) warn(msg); });
      if (!active) return;
      setBank(catalog);
      try {
        const connection = openStore(profile.id, id, catalog);
        setStore(connection);
        setData(connection.initial);
      } catch (err) {
        warn(`No se pudo leer el progreso. Solo se conserva en memoria: ${err}`);
        setData({ ...blank(profile.id, id), program: id });
      }
    }
    start().catch(err => { if (active) warn(`No se pudo abrir el programa: ${err}`); });
    return () => { active = false; };
  }, [id, profile]);
  if (!data || !bank) return <p role="status">{warning || "Preparando materiales…"}</p>;
  const editor = { data, edit(change: (draft: Progress) => void) {
    const next = structuredClone(data);
    change(next);
    setData(next);
    notify("");
    try { store?.save(next); }
    catch (err) { warn(`Cambios sin guardar. Exportá antes de salir o cambiar de materia. ${err}`); }
  }};
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
    link.download = `${profile.id}-${id}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  const progress = path[0] === "progreso";
  return <>
    {warning && <p role="alert">{warning}</p>}
    {(progress || warning) && <section className="panel mb-6">
      <h2>Respaldo de este programa</h2>
      <div className="flex flex-wrap items-center gap-4">
        <button onClick={download}>Exportar JSON</button>
        {store && <label>Importar JSON
          <input type="file" accept="application/json,.json" onChange={async event => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            try {
              if (file.size > limit) throw new Error("Máximo 4 MB.");
              const next = store.parse(await file.text());
              if (!event.target.isConnected || !confirm(`¿Reemplazar el avance de ${profile.alias} en ${id.toUpperCase()}?`)) return;
              store.save(next);
              setData(next);
              notify("Respaldo restaurado.");
            } catch (err) { notify(`No se importó el respaldo: ${err}`); }
          }}/>
        </label>}
      </div>
      <p role="status">{message}</p>
      <a href={`#${id}`}>Volver a practicar</a>
      {id === "ct" && <> · <a href="#ct/docente">Panel docente e informe</a></>}
    </section>}
    {id === "acredita" ? <Acredita {...editor} bank={bank} path={path}/> :
      id === "ct" && !progress ? <CT {...editor} path={path} alias={profile.alias}/> :
      <Notebook {...editor} id={id} progress={progress} index={index} selectUnit={selectUnit}/>}
  </>;
}

const root = createRoot(document.getElementById("app")!);
try {
  validateProfiles(profiles);
  root.render(<App/>);
} catch (err) { root.render(<p role="alert">{String(err)}</p>); }
