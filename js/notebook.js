import { escapeHTML as e } from "./visuals.js";
import { subjects, matchesAnswer } from "./subjects.js";

function readPage(key, warn) {
  try {
    const raw = localStorage.getItem(key);
    const answers = raw === null ? {} : JSON.parse(raw);
    if (!answers || typeof answers !== "object" || Array.isArray(answers) ||
        Object.values(answers).some(item => typeof item?.text !== "string" || typeof item.checked !== "boolean")) {
      throw new Error("Formato de cuaderno inválido.");
    }
    return { answers, writable: true };
  } catch (error) {
    warn("No pudimos leer el cuaderno. Para no sobrescribirlo, tus cambios solo durarán esta sesión.", error);
    return { answers: {}, writable: false };
  }
}

function numberLine() {
  return `<svg viewBox="0 0 360 58" role="img" aria-label="Intervalo de menos dos incluido a cuatro excluido">
    <path d="M10 20H350" stroke="currentColor"/>
    <path d="M90 20H270" stroke="var(--green)" stroke-width="5"/>
    ${Array.from({ length: 11 }, (_, i) => `<text x="${30 + i * 30}" y="47" font-size="13" text-anchor="middle">${i - 5}</text>`).join("")}
    <circle cx="90" cy="20" r="6" fill="var(--green)"/>
    <circle cx="270" cy="20" r="6" fill="white" stroke="var(--green)" stroke-width="3"/>
  </svg>`;
}

export function mount(root, profile, warn) {
  const pages = new Map();
  root.innerHTML = `<p class="eyebrow">Mi cuaderno · 3.º EMS</p>
    <h1>Hola, <em>${e(profile.title)}</em></h1>
    <nav aria-label="Materias"></nav>
    <label class="unit-picker">Elegí una unidad<select></select></label>
    <section class="lesson"></section>`;
  const nav = root.querySelector("nav");
  const picker = root.querySelector(".unit-picker select");
  const lesson = root.querySelector(".lesson");

  function open(id, index) {
    const subject = subjects[id];
    const key = `matematica-cuaderno-v1:${profile.id}:${id}`;
    if (!pages.has(key)) pages.set(key, readPage(key, warn));
    const page = pages.get(key);
    page.index = index ?? page.index ?? 0;
    const unit = subject.units[page.index];
    picker.replaceChildren(...subject.units.map((_, i) => new Option("", String(i))));
    picker.selectedIndex = page.index;
    picker.onchange = () => open(id, picker.selectedIndex);
    for (const button of nav.children) button.setAttribute("aria-pressed", String(button.value === id));
    lesson.innerHTML = `<p class="eyebrow">Unidad ${page.index + 1} · ${subject.hours} horas semanales</p>
      <h2>${e(unit.unit)}</h2>
      <p>${e(unit.intro)}</p>
      <a href="./docs/${encodeURIComponent(subject.pdf)}#page=${unit.page}" target="_blank" rel="noopener">Programa de ${e(subject.name)} (PDF)</a>
      <p class="tally" role="status"></p>`;
    const tally = lesson.querySelector(".tally");
    function progress() {
      subject.units.forEach((part, i) => {
        const count = part.tasks.filter(task => {
          const item = page.answers[task.id];
          return item?.checked && matchesAnswer(task, item.text) !== false;
        }).length;
        picker.options[i].textContent = `${i + 1}. ${part.unit} · ${count}/${part.tasks.length}`;
        if (i === page.index) tally.textContent = `${count} de ${part.tasks.length} actividades resueltas o comparadas`;
      });
    }
    function save() {
      progress();
      if (!page.writable) return;
      try {
        localStorage.setItem(key, JSON.stringify(page.answers));
      } catch (error) {
        warn("No se pudo guardar el cuaderno en este navegador. Conservá esta pestaña abierta.", error);
      }
    }
    unit.tasks.forEach((task, index) => {
      const item = page.answers[task.id] ??= { text: "", checked: false };
      const manual = !task.accepts && !task.interval;
      const form = document.createElement("form");
      form.innerHTML = `<h3>${index + 1}. ${e(task.title)}</h3>
        ${task.id === "cota" ? numberLine() : ""}
        <label for="work-${index}">${e(task.prompt)}</label>
        ${manual ? `<textarea id="work-${index}" rows="4" required></textarea>` : `<input id="work-${index}" type="text" required>`}
        <details><summary>Necesito una pista</summary>${e(task.hint)}</details>
        <button class="primary">${manual ? "Comparar con un modelo" : "Comprobar"}</button>
        <div role="status"></div>`;
      const field = form.querySelector("input, textarea");
      const result = form.querySelector('[role="status"]');
      field.value = item.text;
      function feedback() {
        if (!item.checked) { result.textContent = ""; return; }
        const correct = matchesAnswer(task, item.text);
        if (correct === false) result.textContent = `Revisá tu respuesta. ${task.hint}`;
        else result.textContent = `${manual ? "Autoevaluación: compará tu razonamiento con este modelo." : "¡Bien!"} ${task.model}`;
      }
      field.oninput = () => {
        field.setCustomValidity("");
        item.text = field.value;
        item.checked = false;
        feedback();
        save();
      };
      form.onsubmit = event => {
        event.preventDefault();
        if (!field.value.trim()) {
          field.setCustomValidity("Escribí tu respuesta antes de continuar.");
          field.reportValidity();
          return;
        }
        item.text = field.value;
        item.checked = true;
        feedback();
        save();
      };
      feedback();
      lesson.append(form);
    });
    if (page.index + 1 < subject.units.length) {
      const next = document.createElement("button");
      next.textContent = "Unidad siguiente →";
      next.onclick = () => {
        open(id, page.index + 1);
        picker.focus();
      };
      lesson.append(next);
    }
    progress();
  }
  for (const id of profile.subjects) {
    const button = document.createElement("button");
    button.value = id;
    button.textContent = subjects[id].name;
    button.onclick = () => open(id);
    nav.append(button);
  }
  open(profile.subjects[0]);
  root.focus();
}
