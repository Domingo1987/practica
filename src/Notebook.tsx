import { subjects, matchesAnswer } from "../js/subjects.js";
import type { Editor, Subject, Note } from "./model";

export function Notebook({ data, edit, id, progress }: Editor & { id: Subject; progress: boolean }) {
  const subject = subjects[id];
  const count = subject.tasks.filter(task => {
    const item = data.notes[task.id];
    return item?.checked && matchesAnswer(task, item.text) !== false;
  }).length;
  return <section className="lesson mx-auto max-w-3xl">
    <p className="eyebrow">3.º EMS · Unidad 1 · {subject.hours} horas semanales</p>
    <h1>{subject.unit}</h1>
    {!progress && <>
      <p>{subject.intro}</p>
      <a href={`./docs/${encodeURIComponent(subject.pdf)}#page=${subject.page}`} target="_blank" rel="noopener">Programa de {subject.name} (PDF)</a>
    </>}
    <p className="tally" role="status">{count} de {subject.tasks.length} actividades resueltas o comparadas</p>
    <progress className="w-full" value={count} max={subject.tasks.length} aria-label="Avance de la unidad"/>
    {subject.tasks.map((task, i) => {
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
        <label>{task.prompt}
          {result === null ? <textarea rows={4} maxLength={6000} value={note.text} onChange={e => update({ text: e.target.value, checked: false })}/> :
            <input maxLength={100} value={note.text} onChange={e => update({ text: e.target.value, checked: false })}/>}
        </label>
        {note.hint ? <p>Pista: {task.hint}</p> : <button type="button" onClick={() => update({ hint: true })}>Necesito una pista</button>}
        <button className="primary" disabled={!note.text.trim()}>{result === null ? "Comparar con un modelo" : "Comprobar"}</button>
        <div role="status">{note.checked && (result === false ? `Revisá tu respuesta. ${task.hint}` :
          `${result === null ? "Autoevaluación: compará tu razonamiento." : "¡Bien!"} ${task.model}`)}</div>
      </form>;
    })}
  </section>;
}
