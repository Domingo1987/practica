import { useRef } from "react";
import { subjects, matchesAnswer } from "../js/subjects.js";
import { Formula } from "./Explore";
import { AyudaIA } from "./TutorCT";
import type { Editor, Subject, Note } from "./model";

export function Notebook({ data, edit, id, progress, index, selectUnit }: Editor & {
  id: Subject; progress: boolean; index: number; selectUnit: (index: number) => void;
}) {
  const picker = useRef<HTMLSelectElement>(null);
  const subject = subjects[id];
  const unit = subject.units[index];
  const counts = subject.units.map(part => part.tasks.filter(task => {
    const item = data.notes[task.id];
    return item?.checked && matchesAnswer(task, item.text) !== false;
  }).length);
  return <section className="lesson mx-auto max-w-3xl">
    {(id !== "ct" || progress) && <label className="unit-picker">Elegí una unidad
      <select ref={picker} value={index} onChange={e => selectUnit(e.target.selectedIndex)}>
        {subject.units.map((part, i) => <option key={part.page} value={i}>
          {i + 1}. {part.unit} · {counts[i]}/{part.tasks.length}
        </option>)}
      </select>
    </label>}
    {(id !== "ct" || progress) && <><p className="eyebrow">3.º EMS · Unidad {index + 1} · {subject.hours} horas semanales</p>
    <h1>{unit.unit}</h1>
    </>}
    {!progress && <>
      <p>{unit.intro}</p>
      <a href={`./docs/${encodeURIComponent(subject.pdf)}#page=${unit.page}`} target="_blank" rel="noopener">Programa de {subject.name} (PDF)</a>
    </>}
    <p className="tally" role="status">{counts[index]} de {unit.tasks.length} actividades resueltas o comparadas</p>
    <progress className="w-full" value={counts[index]} max={unit.tasks.length} aria-label="Avance de la unidad"/>
    {unit.tasks.map((task, i) => {
      const key = task.id;
      const note: Note = data.notes[key] ?? { text: "", hint: false, checked: false, log: [] };
      const update = (values: Partial<Note>) => edit(d => { d.notes[key] = { ...note, ...values }; });
      const result = matchesAnswer(task, note.text);
      const heading = <h3>{i + 1}. {task.title}</h3>;
      if (progress) return <article className="panel mt-4" key={key}>
        {heading}
        {!note.log.length && "Todavía sin comprobaciones."}
        {note.log.map((entry, j) => {
          const correct = matchesAnswer(task, entry.text);
          return <p key={j}>{new Date(entry.date).toLocaleString("es-UY")} · {correct === null ? "Autoevaluación" : correct ? "Correcta" : "Para revisar"} · {entry.hint ? "Con pista" : "Sin pista"}</p>;
        })}
      </article>;
      return <form key={key} className="mt-5" onSubmit={event => {
        event.preventDefault();
        if (!note.text.trim()) return;
        const entry = { date: new Date().toISOString(), text: note.text, hint: note.hint };
        update({ checked: true, log: note.log.at(-1)?.text === note.text ? note.log : [...note.log, entry] });
      }}>
        {heading}
        {key === "cota" && <svg viewBox="0 0 360 58" role="img" aria-label="Desde menos dos incluido hasta cuatro excluido">
          <path d="M10 20H350" stroke="currentColor"/>
          <path d="M90 20H270" stroke="var(--green)" strokeWidth="5"/>
          {Array.from({ length: 11 }, (_, j) => <text key={j} x={30 + j * 30} y="47" fontSize="13" textAnchor="middle">{j - 5}</text>)}
          <circle cx="90" cy="20" r="6" fill="var(--green)"/>
          <circle cx="270" cy="20" r="6" fill="white" stroke="var(--green)" strokeWidth="3"/>
        </svg>}
        {id === "ct" && result === null ? <>
          <p>{task.prompt}</p>
          <Formula value={note.text} change={text => update({text, checked:false})}/>
        </> : <label>{task.prompt}
          {result === null ? <textarea rows={4} maxLength={6000} value={note.text} onChange={e => update({ text: e.target.value, checked: false })}/> :
            <input maxLength={100} value={note.text} onChange={e => update({ text: e.target.value, checked: false })}/>}
        </label>}
        {note.hint ? <p>Pista: {task.hint}</p> : <button type="button" onClick={() => update({ hint: true })}>Necesito una pista</button>}
        {id === "ct" && <AyudaIA index={index} consigna={`${task.title}. ${task.prompt}`}
          intento={note.text} registrar={() => update({ hint: true })}/>}
        <button className="primary" disabled={!note.text.trim()}>{result === null ? "Comparar con un modelo" : "Comprobar"}</button>
        <div role="status">{note.checked && (result === false ? `Revisá tu respuesta. ${task.hint}` :
          `${result === null ? "Autoevaluación: compará tu razonamiento." : "¡Bien!"} ${task.model}`)}</div>
      </form>;
    })}
    {(id !== "ct" || progress) && index + 1 < subject.units.length && <button onClick={() => {
      selectUnit(index + 1);
      picker.current?.focus();
    }}>Unidad siguiente →</button>}
  </section>;
}
