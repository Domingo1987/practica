import { escapeHTML } from "./visuals.js";

let katex;
let reportError = (message, error) => console.error(message, error);

export async function initializeMath(onError = reportError) {
  reportError = onError;
  try {
    katex = (await import("../vendor/katex/katex.mjs")).default;
    return true;
  } catch (error) {
    reportError("No se pudo cargar el formato matemático. Podés seguir practicando: las fórmulas se muestran como texto LaTeX.", error);
    return false;
  }
}

export function reasoningHTML(text) {
  const pattern = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g;
  return renderMath(text, pattern, katex, reportError);
}

export function tutorHTML(text, renderer) {
  const pattern = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]|(?<!\\)\$\$([\s\S]+?)\$\$|(?<![\\$])\$(?![\s$])((?:\\\$|[^$\n])+?)(?<![\\\s])\$(?![$\d])/g;
  // Separar las fórmulas antes de interpretar los asteriscos y saltos de Markdown.
  const formulas = [];
  const plain = text.replaceAll("\0", "").replace(pattern, formula => {
    formulas.push(renderMath(formula, pattern, renderer));
    return `\0${formulas.length - 1}\0`;
  });
  const inline = value => escapeHTML(value).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const blocks = [];
  let list = "";
  let previousText = -1;
  for (const [index, line] of plain.split(/\r?\n/).entries()) {
    const item = line.match(/^\s*(?:([-*+])|(\d{1,4})[.)])\s+(.+)/);
    const type = item ? (item[1] ? "ul" : "ol") : "";
    if (list !== type) {
      if (list) blocks.push(`</${list}>`);
      if (type) blocks.push(type === "ol" ? `<ol start="${Number(item[2])}">` : "<ul>");
      list = type;
    }
    if (item) {
      previousText = -1;
      blocks.push(`<li>${inline(item[3])}</li>`);
      continue;
    }
    const title = line.trim().match(/^(?:#{1,6}\s+(.+)|\*\*(.+?)\*\*)$/);
    if (title) {
      previousText = -1;
      const label = title[1] ?? title[2];
      const score = /^(?:total|nota(?: orientativa)?|puntaje final)\s*:\s*\d/i.test(label);
      blocks.push(`<h4${score ? ' class="tutor-total"' : ""}>${inline(label)}</h4>`);
    } else if (line.trim()) {
      if (previousText >= 0) blocks.push(index === previousText + 1 ? "\n" : "\n\n");
      previousText = index;
      blocks.push(inline(line));
    }
  }
  if (list) blocks.push(`</${list}>`);
  return blocks.join("").replace(/\0(\d+)\0/g, (_, i) => formulas[i]);
}

function renderMath(text, pattern, katex, notify = null) {
  let html = "";
  let previous = 0;
  for (const match of text.matchAll(pattern)) {
    html += escapeHTML(text.slice(previous, match.index));
    const formula = match[1] ?? match[2] ?? match[3] ?? match[4];
    const displayMode = match[2] !== undefined || match[3] !== undefined;
    if (!katex) {
      html += `<code class="math-unavailable">${escapeHTML(match[0])}</code>`;
    } else {
      try {
        const rendered = katex.renderToString(formula, {
          displayMode, output: "htmlAndMathml", trust: false, strict: "error",
          throwOnError: true, maxExpand: 1000, maxSize: 20
        });
        html += `<span class="${displayMode ? "math-block" : "math-inline"}">${rendered}</span>`;
      } catch (error) {
        if (!(error instanceof katex.ParseError)) throw error;
        notify?.("Hay una fórmula inválida en el banco. Se muestra su texto para poder corregirla.", error);
        html += `<span class="math-error" role="alert">Fórmula inválida: ${escapeHTML(formula)}</span>`;
      }
    }
    previous = match.index + match[0].length;
  }
  return html + escapeHTML(text.slice(previous));
}
