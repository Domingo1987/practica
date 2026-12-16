import { useState } from "react";
import { courses, evaluate, recommend, summary } from "./ct.js";
import { decode, limit } from "./storage.js";
import type { Editor, Note, Progress } from "./model";
import { Explore, Pad } from "./Explore";
import { Notebook } from "./Notebook";
import { AyudaIA, PracticaIA, TutorCT } from "./TutorCT";

type Notes = Progress["notes"];
type Step = typeof courses[number]["extra"][number];
const modes = [
  ["aprender", "Aprender"], ["guiada", "Paso a paso"], ["practicar", "Practicar"],
  ["desafio", "Desafiarme"], ["prueba", "Evaluarme"], ["ia", "Práctica con IA"]
];
const link = (index: number, mode: string, round = 0) => `#ct/${index+1}/${mode}/${round}`;
const empty = (): Note => ({ text: "", checked: false, hint: false, log: [] });

function Dashboard({ notes, alias }: { notes: Notes; alias: string }) {
  const next = recommend(notes);
  const week = new Date();
  week.setHours(0,0,0,0);
  week.setDate(week.getDate() - (week.getDay()+6)%7);
  const tasks = courses.flatMap(c => c.tasks);
  const recent = tasks.filter(t => notes[t.id]?.log.some(e => new Date(e.date) >= week)).length;
  const last = courses.flatMap((c, index) => [
    ...c.tasks.map(t => ({ ...t, href: link(index,"practicar") })),
    ...c.extra.map(t => ({ ...t, href: link(index,t.mode,t.round) }))
  ].flatMap(t => {
    const entry = notes[t.id]?.log.at(-1);
    return entry ? [{ date: entry.date, title: t.title, href: t.href }] : [];
  })).sort((a,b) => b.date.localeCompare(a.date))[0];
  return <>
    <section className="ct-cover">
      <p className="eyebrow">Matemática CT · 3.º EMS</p>
      <h1>Hola, {alias}</h1>
      <h2>{courses[next.index].unit}</h2>
      <p>{next.reason}</p>
      <a className="button primary" href={link(next.index,next.mode,next.round)}>Empezar ahora →</a>
      {last && <p className="mt-4"><a href={last.href}>Retomar: {last.title}</a></p>}
    </section>
    <div className="actions">
      <strong>Meta semanal · {recent} de 3 actividades distintas del cuaderno intentadas desde el lunes</strong>
      <a href="#ct/docente">Panel docente</a>
    </div>
    <h2>Mis unidades</h2>
    <p>El avance cuenta actividades correctas o comparadas con un modelo. Los pasos, desafíos y pruebas se registran aparte.</p>
    <div className="ct-grid">{courses.map((c,i) => {
      const stats = summary(notes,i);
      const done = stats.correct + stats.manual;
      return <article className="panel" key={c.page}>
        <p className="eyebrow">Unidad {i+1} · {done}/{c.tasks.length}</p>
        <h3>{c.unit}</h3>
        <progress className="w-full" aria-label={c.unit} value={done} max={c.tasks.length}/>
        <p>{stats.correct} correctas · {stats.manual} comparadas · {stats.wrong} para revisar</p>
        <a className="button" href={link(i,"aprender")}>Aprender</a>{" "}
        <a className="button" href={link(i,"practicar")}>Practicar</a>
      </article>;
    })}</div>
  </>;
}

function Report({ data }: {data: Progress}) {
  const [file, setFile] = useState<Progress>();
  const [error, report] = useState("");
  const notes = (file ?? data).notes;
  const next = recommend(notes);
  return <section className="ct-report">
    <h1>Panel docente · CT</h1>
    <p>{file ? "Respaldo externo" : "Datos de este navegador"} · {data.profile}. Informe orientativo, no es una calificación verificada.</p>
    <div className="panel actions no-print">
      <label>Leer respaldo CT sin reemplazar el avance
        <input type="file" accept=".json" onChange={async event => {
          const chosen = event.target.files?.[0];
          event.target.value = "";
          if (!chosen) return;
          try {
            if (chosen.size > limit) throw new Error("Máximo 4 MB.");
            setFile(decode(await chosen.text(), data.profile, "ct", { modules: [] }));
            report("");
          } catch (err) { report(`No se abrió el archivo: ${err}`); }
        }}/>
      </label>
      {file && <button onClick={() => {setFile(undefined);report("");}}>Volver a datos locales</button>}
      <button onClick={() => window.print()}>Imprimir / Guardar PDF</button>
    </div>
    {error && <p role="alert">{error}</p>}
    <p>Para la próxima clase · {courses[next.index].unit}: {next.reason}</p>
    {courses.map((course,i) => {
      const s = summary(notes,i);
      const rows = [...course.tasks, ...course.extra].filter(t => notes[t.id]?.log.length);
      const test = course.extra.filter(t => t.mode === "prueba");
      return <article className="panel mb-4" key={i}>
        <h3>{i+1}. {course.unit}</h3>
        <p>Cuaderno · {s.attempts} intentos · {s.correct} correctas ({s.direct} de primera sin pista, {s.help} de primera con pista, {s.retry} tras revisar) · {s.wrong} para repasar · {s.manual} autoevaluaciones.</p>
        <p>Simulacro · {test.every(t => notes[t.id]?.checked) ? `${test.filter(t => evaluate(t,notes[t.id].text)).length}/${test.length} pasos correctos` : "Sin entregar"}</p>
        {rows.length > 0 && <details>
          <summary>Ver procedimientos, respuestas y dificultades</summary>
          {rows.map(t => <div key={t.id}>
            <strong>{"mode" in t ? `${t.mode} · ${t.prompt} ` : ""}{t.title}</strong>
            {notes[t.id].log.map((entry,j) => {
              const ok = evaluate(t,entry.text);
              return <p key={j}>{new Date(entry.date).toLocaleString("es-UY")} · {ok === null ? "Autoevaluación" : ok ? "Correcta" : "Revisar"}
                {entry.hint && " · Con pista"} · {entry.text}</p>;
            })}
          </div>)}
        </details>}
      </article>;
    })}
  </section>;
}

function submit(note: Note) {
  const { text, hint } = note;
  if (note.log.at(-1)?.text !== text) note.log.push({ text, hint, date: new Date().toISOString() });
  note.checked = true;
}

function Training({ data, edit, index, mode, round }: Editor & {index:number; mode:string; round:number}) {
  const variants = courses[index].rounds.filter(r => r.mode === mode);
  const practice = variants.find(r => r.steps[0].round === round) ?? variants[0];
  const exam = mode === "prueba";
  const guided = mode === "guiada";
  const selected = exam ? variants : [practice];
  const steps = selected.flatMap(r => r.steps);
  const done = steps.every(s => data.notes[s.id]?.checked);
  const right = (s: Step) => data.notes[s.id]?.checked && evaluate(s, data.notes[s.id].text);
  const correct = steps.filter(right).length;
  function update(step: Step, change: (n: Note) => void) {
    edit(d => change(d.notes[step.id] ??= empty()));
  }
  return <>
    <p>{exam ? "Simulacro de 3 problemas. Completá los 9 pasos antes de entregar. No hay pistas durante la prueba." :
      guided ? "Comprobá cada paso para desbloquear el siguiente." : "Resolvé los tres pasos sin pistas. Comprobá cuando quieras."} Aceptamos números o fracciones como −3/2.</p>
    {!exam && <div className="flex gap-2 flex-wrap mb-4">{variants.map((r,i) =>
      <a key={i} className={`button ${practice === r ? "primary" : ""}`} href={link(index,mode,r.steps[0].round)}>
        Variante {i+1}{r.steps.every(right) && " ✓"}
      </a>)}</div>}
    {selected.map((r,k) => <article key={r.prompt} className="panel mb-4">
      <h3>{exam && `${k+1}. `}{r.prompt}</h3>
      {r.steps.map((s,j) => {
        const n = data.notes[s.id] ?? empty();
        if (guided && !r.steps.slice(0,j).every(right)) return null;
        return <form className="ct-step" key={s.id} onSubmit={e => {
          e.preventDefault();
          if (!exam && n.text.trim()) update(s,submit);
        }}>
          <label>{j+1}. {s.title}
            <input maxLength={64} value={n.text} onChange={e => update(s,note => {
              note.text = e.target.value;
              note.checked = false;
            })}/>
          </label>
          {guided && !n.hint && !right(s) && <button type="button" onClick={() => update(s,note => {note.hint = true;})}>Ver pista</button>}
          {guided && n.hint && <p>{s.hint}</p>}
          {guided && !right(s) && <AyudaIA index={index} consigna={`${r.prompt} Paso ${j+1}: ${s.title}`}
            intento={n.text} registrar={() => update(s, note => { note.hint = true; })}/>}
          {!exam && <button className="primary" disabled={!n.text.trim()}>Comprobar paso</button>}
          <div role="status">{n.checked && (!exam || done) && (right(s) ? `¡Bien! ${s.model}` :
            exam ? `Revisá: ${s.model}` : guided ? `Revisá este paso. ${s.hint}` : "Todavía no. Revisá el cálculo o volvé a Paso a paso.")}</div>
        </form>;
      })}
    </article>)}
    {exam && !done && <button className="primary" disabled={!steps.every(s => data.notes[s.id]?.text.trim())}
      onClick={() => edit(d => steps.forEach(s => submit(d.notes[s.id])))}>Entregar simulacro</button>}
    {done && <p className="panel" role="status">Resultado: {correct}/{steps.length} pasos correctos.{" "}
      {correct < steps.length ? <a href={link(index,"guiada")}>Repasar con ayuda</a> :
        <a href={link(index,guided ? "desafio" : "practicar")}>{guided ? "Probar sin ayuda" : "Volver al cuaderno"}</a>}</p>}
  </>;
}

export function CT({ path, alias, ...editor }: Editor & { path: string[]; alias: string }) {
  const [page, mode, round] = path;
  const index = Number(page)-1;
  const course = courses[index];
  if (!course && page !== "docente") return <Dashboard notes={editor.data.notes} alias={alias}/>;
  return <TutorCT><section className="ct-room">
    <p className="no-print"><a href="#ct">← Mi escritorio</a> · <a href="#ct/docente">Panel docente</a></p>
    {page === "docente" ? <Report data={editor.data}/> : <>
      <label className="unit-picker">Elegí una unidad
        <select value={index} onChange={e => {location.hash = link(e.target.selectedIndex,mode);}}>
          {courses.map((c,i) => <option key={i} value={i}>{i+1}. {c.unit}</option>)}
        </select>
      </label>
      <h1>{course.unit}</h1>
      <nav aria-label="Modalidades">{modes.map(([key,label]) =>
        <a key={key} className={`button ${key===mode?"primary":""}`} href={link(index,key)}>{label}</a>)}</nav>
      {mode !== "ia" && <Pad/>}
      {mode === "ia" ? <PracticaIA key={index} index={index}/> :
        mode === "practicar" ? <Notebook {...editor} id="ct" progress={false} index={index} selectUnit={i => {location.hash=link(i,mode);}}/> :
        ["guiada","desafio","prueba"].includes(mode) ?
          <Training {...editor} index={index} mode={mode} round={Number(round)}/> :
          <div className="ct-grid">
            <article className="panel">
              <p className="eyebrow">Idea clave</p><p>{course.intro}</p><p>{course.theory}</p>
              <h3>Ejemplo resuelto</h3><p>{course.example}</p>
              <a className="button primary" href={link(index,"guiada")}>Resolver paso a paso →</a>
            </article>
            <Explore key={index} index={index}/>
          </div>}
    </>}
  </section></TutorCT>;
}
