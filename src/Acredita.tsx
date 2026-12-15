import { useState } from "react";
import type { Answer, Attempt, Bank, Editor, Question } from "./model";
import { createAttempt, questionsFor, recordSubmission, grade, isAnswered, errorGuidance, markModelViewed,
  startReinforcement, reinforcementQuestion, reinforcementCandidates, summarize } from "../js/core.js";
import { emptyHistory, snapshotAttempt, upsertHistory, updateArchivedExtras } from "../js/history.js";
import { progressHTML } from "../js/history-view.js";
import { reasoningHTML } from "../js/math.js";
import { visualHTML, boxSVG } from "../js/visuals.js";

function MathText({ text }: { text: string }) {
  return <span dangerouslySetInnerHTML={{ __html: reasoningHTML(text) }}/>;
}

function Fields({ q, value, set }: { q: Question; value?: Answer; set: (a: Answer) => void }) {
  const selected = typeof value === "object" ? value : {};
  const text = typeof value === "string" ? value : "";
  switch (q.type) {
    case "select": return <fieldset><legend>{q.answerInstruction ?? "Completá los precios"}</legend>
      {q.fields.map(field => <label className="block mb-3" key={field.id}>
        <MathText text={field.label}/>
        <select value={selected[field.id] ?? ""} onChange={e => {
          const next = { ...selected };
          if (e.target.value) next[field.id] = e.target.value;
          else delete next[field.id];
          set(next);
        }}>
          <option value="">Elegí una opción</option>
          {field.options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      </label>)}
    </fieldset>;
    case "choice": return <fieldset><legend>Seleccioná una sola opción</legend>
      {q.options.map(o => <label key={o.id} className="option">
        <input type="radio" name="answer" checked={text === o.id} onChange={() => set(o.id)}/>
        {o.faces && <span dangerouslySetInnerHTML={{ __html: boxSVG(o.faces) }}/>}
        <MathText text={o.label}/>
      </label>)}
    </fieldset>;
    case "numeric": return <label>Porcentaje de 0 a 100, sin %, con punto o coma decimal.
      <input type="text" inputMode="decimal" maxLength={40} value={text} onChange={e => set(e.target.value)}/>
    </label>;
    case "open": return <label>Explicá cómo lo pensaste. Esta respuesta es de autoevaluación.
      <textarea maxLength={6000} value={text} onChange={e => set(e.target.value)}/>
    </label>;
  }
}

const labels = { correct: "Correcta", incorrect: "Para repasar", unanswered: "Sin responder", manual: "Autoevaluación" };
type Props = Editor & { bank: Bank; path: string[] };

export function Acredita({ bank, path, data, edit }: Props) {
  const mod = bank.modules.find(m => m.id === path[0]);
  const attempt = mod && data.attempts[mod.id];
  if (path[0] === "progreso") {
    return <section onClick={e => {
      if (!(e.target instanceof Element)) return;
      const action = e.target.closest("button")?.dataset.action;
      if (action === "home") location.hash = "acredita";
      if (action === "clear-history" && confirm("¿Borrar el historial de este perfil? Conservás los bloques actuales.")) {
        edit(d => { d.history = emptyHistory(); });
      }
    }} dangerouslySetInnerHTML={{ __html: progressHTML(data.history, { hasAttempt: false, status: "", error: "" }) }}/>;
  }
  if (mod && attempt) return <Block key={attempt.id} {...{ attempt, bank, edit, data }}/>;
  const resolved = new Set(data.history.entries.flatMap(entry => entry.activities)
    .filter(a => a.outcome === "correct" || a.outcome === "manual").map(a => a.questionId));
  return <>
    <h1>Elegí tu práctica</h1>
    <p>Retomá cualquier módulo o elegí un tema para empezar. El avance cuenta actividades distintas correctas o escritas en bloques finalizados.</p>
    <div className="modules">{bank.modules.map(m => {
      const current = data.attempts[m.id];
      function start(index?: number) {
        if (index === undefined || !current) {
          if (current && current.phase !== "results" && !confirm("¿Reemplazar el bloque en curso de este módulo?")) return;
          const next: Attempt = createAttempt(m);
          next.index = index ?? 0;
          edit(d => { d.attempts[m.id] = next; });
        } else {
          edit(d => {
            const a = d.attempts[m.id];
            a.index = index;
            a.activeReinforcement = null;
            a.phase = "exercise";
          });
        }
        location.hash = `acredita/${m.id}`;
      }
      return <article key={m.id} className="module-card available gap-3">
        <span className="module-letter">{m.id}</span>
        <h2>{m.title}</h2><p>{m.description}</p>
        {current && <a className="button primary w-full" href={`#acredita/${m.id}`}>{current.phase === "results" ? "Ver resultados" : "Continuar bloque"}</a>}
        <button className={current ? "" : "primary"} onClick={() => start()}>Nuevo bloque · {m.slots.length} actividades</button>
        <details className="w-full"><summary>Practicar por tema</summary>
          {m.slots.map((slot, i) => <button className="mt-2" key={i} onClick={() => start(i)}>
            {slot.title} · {slot.questions.filter(q => resolved.has(q.id)).length}/{slot.questions.length}
          </button>)}
        </details>
      </article>;
    })}</div>
    <p className="mt-6"><a href="./orientaciones.html">Orientaciones y fuente oficial</a></p>
  </>;
}

function Block({ attempt, edit, bank }: Editor & { attempt: Attempt; bank: Bank }) {
  const [error, report] = useState("");
  const questions: Question[] = questionsFor(bank, attempt);
  const parent = attempt.activeReinforcement;
  const q: Question = parent ? reinforcementQuestion(bank, attempt) : questions[attempt.index];
  const state = parent ? attempt.reinforcements[parent] : attempt;
  const value = state.answers[q.id];
  const checked = state.checked[q.id];
  const outcome = grade(q, value);
  const hints = state.hints[q.id] ?? 0;
  const log = state.learning[q.id]?.submissions;
  const guidance = checked && outcome === "incorrect" ? errorGuidance(q, value) : null;
  function update(change: (a: Attempt, s: typeof state) => void) {
    report("");
    edit(d => {
      const a = d.attempts[attempt.moduleId];
      change(a, parent ? a.reinforcements[parent] : a);
      d.history = updateArchivedExtras(bank, d.history, a);
    });
  }
  function go(index: number) {
    update(a => {
      a.phase = index === questions.length ? "review" : "exercise";
      if (a.phase === "exercise") a.index = index;
    });
    document.querySelector("main")?.focus();
  }
  function finish() {
    edit(d => {
      const a = d.attempts[attempt.moduleId];
      for (const item of questions) {
        if (isAnswered(item, a.answers[item.id])) {
          recordSubmission(item, a, true);
          a.checked[item.id] = true;
        }
      }
      a.phase = "results";
      a.completedAt ??= new Date().toISOString();
      d.history = upsertHistory(d.history, snapshotAttempt(bank, a));
    });
  }
  const back = <a href="#acredita">← Módulos</a>;
  const results = attempt.phase === "results";
  if (!parent && (results || attempt.phase === "review")) {
    const totals = summarize(questions, attempt.answers);
    return <section>
      {back}<h1>{results ? "Resultados" : "Revisá tus respuestas"}</h1>
      {results && <h2>{totals.correct} de {totals.automaticTotal} automáticas correctas</h2>}
      <p>{totals.unanswered} sin responder. Las respuestas escritas no suman al puntaje automático.</p>
      {questions.map((item, i) => {
        const answer = attempt.answers[item.id];
        const status = grade(item, answer);
        return <article className="panel mb-4" key={item.id}>
          <h3>{item.title}</h3>
          <p>{results || status === "unanswered" ? labels[status] : "Respondida"}</p>
          <button onClick={() => go(i)}>{results ? "Ver devolución y practicar" : "Revisar"}</button>
        </article>;
      })}
      {!results && <button className="primary" onClick={finish}>Finalizar bloque</button>}
      {results && <a className="button" href="#acredita/progreso">Mi progreso</a>}
    </section>;
  }
  function respond(answer?: Answer) {
    update((_, s) => {
      if (answer === undefined) delete s.answers[q.id];
      else s.answers[q.id] = answer;
      delete s.checked[q.id];
      delete s.selfChecks[q.id];
    });
  }
  return <>
    <div className="exercise-top">
      {back}
      {parent ? <button onClick={() => update(a => { a.activeReinforcement = null; })}>Volver del refuerzo</button> :
        <ol className="steps">{questions.map((item, i) => <li key={item.id}>
          <button className={isAnswered(item, attempt.answers[item.id]) ? "answered" : ""}
            aria-current={i === attempt.index ? "step" : undefined} onClick={() => go(i)}>{i + 1}</button>
        </li>)}</ol>}
    </div>
    <div className="workspace" key={q.id}>
      <article className="question-card">
        <div className="question-heading">
          <p className="eyebrow">{parent ? "Refuerzo opcional · sin puntaje" : `Módulo ${attempt.moduleId} · Actividad ${attempt.index + 1}`}</p>
          <h1>{q.title}</h1>
        </div>
        <div className="question-body">
          {q.prompt.map((p, i) => <p key={i}><MathText text={p}/></p>)}
          <div dangerouslySetInnerHTML={{ __html: visualHTML(q.visual) }}/>
        </div>
        <div className="answer-area">
          <Fields q={q} value={value} set={respond}/>
          {error && <p role="alert">{error}</p>}
          <div className="actions">
            <button className="primary" onClick={() => {
              if (!isAnswered(q, value)) return report(q.type === "numeric" ? "Ingresá un porcentaje válido entre 0 y 100." : "Completá tu respuesta.");
              update((_, s) => { recordSubmission(q, s, true); s.checked[q.id] = true; });
            }}>{q.type === "open" ? "Ver guía" : "Comprobar respuesta"}</button>
            <button onClick={() => respond()}>Borrar</button>
          </div>
          {checked && <section role="status" className="feedback">
            <h3>{labels[outcome]}</h3>
            {guidance && <>
              <p><MathText text={guidance.reason}/></p>
              {guidance.calculation && <p><MathText text={guidance.calculation}/></p>}
              <p><MathText text={guidance.question}/></p>
              <button onClick={() => update((_, s) => { delete s.checked[q.id]; })}>Volver a intentar</button>
            </>}
            {outcome === "correct" && <>
              <MathText text={q.explanation}/>
              {!parent && reinforcementCandidates(bank, attempt, q.id).length > 0 &&
                <button onClick={() => update(a => startReinforcement(bank, a, q.id))}>Practicar refuerzo</button>}
            </>}
            {q.type === "open" && <>
              {q.reflectionQuestions.map(p => <p key={p}><MathText text={p}/></p>)}
              <details onToggle={e => { if (e.currentTarget.open) update(a => markModelViewed(q, a)); }}>
                <summary>Comparar con un modelo</summary>
                <p><MathText text={q.explanation}/></p>
                <p><MathText text={q.modelAnswer}/></p>
                {q.rubric.map((line, i) => <label key={i} className="block">
                  <input type="checkbox" checked={state.selfChecks[q.id]?.[i] ?? false} onChange={e => {
                    const checks = [...(state.selfChecks[q.id] ?? q.rubric.map(() => false))];
                    checks[i] = e.target.checked;
                    update((_, s) => { s.selfChecks[q.id] = checks; });
                  }}/><MathText text={line}/>
                </label>)}
              </details>
            </>}
          </section>}
        </div>
      </article>
      <aside className="side-card">
        <h2>Pistas</h2>
        {q.hints.slice(0, hints).map(p => <p key={p}><MathText text={p}/></p>)}
        {hints < q.hints.length && <button onClick={() => update((_, s) => { s.hints[q.id] = hints + 1; })}>Ver pista {hints + 1}</button>}
        {log?.length > 0 && <p>{log.length} respuestas comprobadas · {log[0].hintsUsed} pistas antes de la primera.</p>}
      </aside>
    </div>
    {!parent && <nav className="actions">
      <button disabled={!attempt.index} onClick={() => go(attempt.index - 1)}>Anterior</button>
      <button className="primary" onClick={() => go(attempt.index + 1)}>{attempt.index === questions.length - 1 ? "Revisar bloque" : "Siguiente"}</button>
    </nav>}
  </>;
}
