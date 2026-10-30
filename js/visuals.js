export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const number = value => new Intl.NumberFormat("es-UY", { maximumFractionDigits: 2 }).format(value);

export function boxSVG(faces) {
  const [left, right] = faces.map(escapeHTML);
  return `<svg viewBox="0 0 180 155" role="img" aria-label="Caja armada: caras ${left} y ${right} juntas">
    <g stroke="#687c63" stroke-width="1.4" stroke-linejoin="round">
      <path d="M18 85 90 12 90 102Z" fill="#e8ecdc"/><path d="m90 12 72 73-72 17Z" fill="#d3ddc4"/>
      <path d="m18 85 72 17v43l-72-25Z" fill="#fafaf1"/><path d="m90 102 72-17v35l-72 25Z" fill="#e3e9d8"/>
    </g><g font-family="Segoe UI, sans-serif" font-size="22" fill="#35513b" text-anchor="middle"><text x="66" y="77">${left}</text><text x="114" y="77">${right}</text></g>
  </svg>`;
}

function netSVG(v) {
  const symbols = v.symbols.map(escapeHTML);
  const dimensions = v.dimensions ? `<g font-size="12" fill="#40553f" text-anchor="middle">
    <text x="215" y="370">Base: ${number(v.base)} cm</text>
    <text x="215" y="388">Pared: ${number(v.wall)} cm · Altura de triángulo: ${number(v.height)} cm</text>
  </g>` : "";
  return `<svg viewBox="0 0 430 ${v.dimensions ? 405 : 365}" role="img" aria-label="Desarrollo de caja: arriba ${symbols[0]}, derecha ${symbols[1]}, abajo ${symbols[2]}, izquierda ${symbols[3]}.">
    <path d="M160 127V96L215 18 270 96V127H301L397 182 301 237H270V268L215 346 160 268V237H129L33 182 129 127Z" fill="#e7ebd9" stroke="#73816a" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M160 127H270V237H160Z" fill="#f8f9ee"/>
    <path d="M160 96H270M160 127H270M160 237H270M160 268H270M129 127V237M160 127V237M270 127V237M301 127V237" fill="none" stroke="#849277" stroke-dasharray="5 4" stroke-width="1.2"/>
    <g font-family="Segoe UI, sans-serif" font-size="23" fill="#35513b" text-anchor="middle"><text x="215" y="78">${symbols[0]}</text><text x="337" y="190">${symbols[1]}</text><text x="215" y="300">${symbols[2]}</text><text x="94" y="190">${symbols[3]}</text></g>
    ${dimensions}
  </svg>`;
}

function chartSVG(v) {
  const colors = ["#216347", "#ba6638"];
  const maximum = Math.max(...v.series.flatMap(s => [s.intercept, s.intercept + s.slope * 5]));
  const minimum = Math.min(0, ...v.series.flatMap(s => [s.intercept, s.intercept + s.slope * 5]));
  const step = Math.max(1, Math.ceil((maximum - minimum) / 5 / 10) * 10);
  const ymax = minimum + step * 5;
  const x = n => 62 + n * 86;
  const y = n => 235 - (n - minimum) / (ymax - minimum) * 200;
  const grid = Array.from({ length: 6 }, (_, i) => {
    const value = minimum + i * step;
    return `<path d="M62 ${y(value)}H492" stroke="#d8dfd1"/><text x="50" y="${y(value) + 4}" text-anchor="end">${number(value)}</text>
      <path d="M${x(i)} 35V235" stroke="#e1e6da"/><text x="${x(i)}" y="258" text-anchor="middle">${i}</text>`;
  }).join("");
  const series = v.series.map((s, i) => {
    const equation = `y = ${number(s.slope)}x ${s.intercept < 0 ? "−" : "+"} ${number(Math.abs(s.intercept))}`;
    return `<path d="M${x(0)} ${y(s.intercept)} L${x(5)} ${y(s.intercept + s.slope * 5)}" fill="none" stroke="${colors[i]}" stroke-width="2.5"/>
      ${Array.from({ length: 6 }, (_, n) => `<circle cx="${x(n)}" cy="${y(s.intercept + s.slope * n)}" r="4" fill="${colors[i]}"/>`).join("")}
      <circle cx="68" cy="${300 + i * 24}" r="4" fill="${colors[i]}"/>
      <text x="80" y="${304 + i * 24}" fill="${colors[i]}">${escapeHTML(s.label)}: ${equation}</text>`;
  }).join("");
  return `<svg viewBox="0 0 550 345" role="img" aria-label="${escapeHTML(v.unit)} según años desde ${v.baseYear}">
    <g font-family="Segoe UI, sans-serif" font-size="12" fill="#51624d">${grid}
      <path d="M62 35V235H492" fill="none" stroke="#819077"/>
      <text x="62" y="18">${escapeHTML(v.unit)}</text>
      <text x="492" y="282" text-anchor="end">x: años desde ${v.baseYear}</text>${series}
    </g></svg>`;
}

function adjustmentsHTML(v) {
  return `<figure class="visual"><div class="table-scroll" tabindex="0" role="region" aria-label="${escapeHTML(v.caption)}">
    <table class="data-table"><caption>${escapeHTML(v.caption)}</caption><thead><tr><th scope="col">Criterio</th><th scope="col">Condición</th><th scope="col">Adicional (USD)</th></tr></thead>
    <tbody>${v.rows.map(row => `<tr><th scope="row">${escapeHTML(row.criterion)}</th><td>${escapeHTML(row.condition)}</td><td>${number(row.amount)}</td></tr>`).join("")}</tbody></table>
    </div><figcaption>Importes fijos que se suman al valor por superficie, no porcentajes.</figcaption></figure>`;
}

function trajectorySVG(v) {
  const value = x => v.a * x * x + v.b * x + v.c;
  const vertex = -v.b / (2 * v.a);
  const maximum = Math.ceil(Math.max(value(vertex), v.defenderHeight, v.rimHeight) + .5);
  const x = n => 60 + 420 * n / (v.rimX + .5);
  const y = n => 280 - 230 * n / maximum;
  const path = Array.from({ length: 81 }, (_, i) => {
    const n = i * v.rimX / 80;
    return `${i ? "L" : "M"}${x(n).toFixed(2)} ${y(value(n)).toFixed(2)}`;
  }).join(" ");
  const ticks = [...new Set([0, v.defenderX, v.rimX, ...(v.probeX === undefined ? [] : [v.probeX])])];
  return `<svg viewBox="0 0 560 345" role="img" aria-label="Trayectoria cuadrática. Defensor a ${number(v.defenderX)} m y altura ${number(v.defenderHeight)} m; aro a ${number(v.rimX)} m y altura ${number(v.rimHeight)} m.">
    <g font-family="Segoe UI, sans-serif" font-size="12" fill="#51624d">
      ${Array.from({ length: maximum + 1 }, (_, n) => `<path d="M60 ${y(n)}H500" stroke="#dce3d9"/><text x="48" y="${y(n) + 4}" text-anchor="end">${n}</text>`).join("")}
      <path d="M60 35V280H500" fill="none" stroke="#819077"/>
      <path d="${path}" fill="none" stroke="#216347" stroke-width="2.5"/>
      <circle cx="${x(0)}" cy="${y(v.c)}" r="6" fill="#ba6638"/>
      <path d="M${x(v.defenderX)} 280V${y(v.defenderHeight)}m-10 0h20" fill="none" stroke="#ba6638" stroke-width="2.5"/>
      <text x="${x(v.defenderX)}" y="${y(v.defenderHeight) - 12}" text-anchor="middle">Defensor</text>
      <ellipse cx="${x(v.rimX)}" cy="${y(v.rimHeight)}" rx="12" ry="4" fill="none" stroke="#ba6638" stroke-width="2"/>
      <path d="M${x(v.rimX) + 14} ${y(v.rimHeight) - 34}v39" stroke="#51624d" stroke-width="3"/>
      <text x="${x(v.rimX)}" y="${y(v.rimHeight) - 45}" text-anchor="middle">Aro: ${number(v.rimHeight)} m</text>
      ${ticks.map(n => `<path d="M${x(n)} 280v5" stroke="#819077"/><text x="${x(n)}" y="303" text-anchor="middle">${number(n)}</text>`).join("")}
      <text x="60" y="20">Altura (m)</text><text x="500" y="332" text-anchor="end">Distancia horizontal (m)</text>
    </g></svg>`;
}

function scatterHTML(v) {
  const years = v.groups.map(g => g.year), first = Math.min(...years), last = Math.max(...years);
  const max = Math.max(10, Math.ceil(Math.max(...v.groups.flatMap(g => g.values)) / 5) * 5);
  const x = year => 60 + (year - first) / Math.max(1, last - first) * 455;
  const y = value => 255 - value / max * 210;
  const ticks = [...new Set([first, ...years.filter(year => year % 5 === 0), last])].sort((a, b) => a - b);
  const svg = `<svg viewBox="0 0 570 325" role="img" aria-label="Dispersión de ${escapeHTML(v.unit)} entre ${first} y ${last}. Los datos de los períodos comparados están disponibles en la tabla desplegable.">
    <g font-family="Segoe UI, sans-serif" font-size="12" fill="#51624d">
      ${v.periods.map(p => `<rect x="${x(p.from) - 4}" y="40" width="${x(p.to) - x(p.from) + 8}" height="215" fill="#e8efe2"/>`).join("")}
      ${Array.from({ length: max / 5 + 1 }, (_, i) => `<path d="M60 ${y(i * 5)}H520" stroke="#dce3d9"/><text x="48" y="${y(i * 5) + 4}" text-anchor="end">${i * 5}</text>`).join("")}
      <path d="M60 40V255H520" fill="none" stroke="#819077"/>
      ${v.groups.map(g => g.values.map(value => `<circle cx="${x(g.year)}" cy="${y(value)}" r="2.8" fill="none" stroke="#4366ae" stroke-opacity=".5" stroke-width="1.4"/>`).join("")).join("")}
      ${ticks.map(year => `<text x="${x(year)}" y="278" text-anchor="middle">${year}</text>`).join("")}
      <text x="60" y="22">${escapeHTML(v.unit)}</text><text x="520" y="307" text-anchor="end">Año</text>
    </g></svg>`;
  return `<figure class="visual">${svg}<figcaption>Cada círculo representa un partido. Las coincidencias se ven más oscuras. Las franjas señalan los períodos que se comparan.</figcaption></figure>
    <details class="graph-data"><summary>Ver datos de los períodos comparados</summary><div class="table-scroll" tabindex="0" role="region" aria-label="Datos de partidos por año">
      <table class="data-table"><caption>Valores por partido, sin promediar</caption><thead><tr><th scope="col">Período</th><th scope="col">Año</th><th scope="col">${escapeHTML(v.unit)}</th></tr></thead>
      <tbody>${v.periods.map(p => v.groups.filter(g => g.year >= p.from && g.year <= p.to).map(g => `<tr><td>${p.from}–${p.to}</td><th scope="row">${g.year}</th><td>${g.values.map(number).join(" · ")}</td></tr>`).join("")).join("")}</tbody></table></div></details>`;
}

export function visualHTML(visual) {
  if (!visual) return "";
  if (visual.kind === "table") return `<figure class="visual"><div class="table-scroll" tabindex="0" role="region" aria-label="${escapeHTML(visual.caption)}">
    <table class="data-table"><caption>${escapeHTML(visual.caption)}</caption><thead><tr>${visual.columns.map(c => `<th scope="col">${escapeHTML(c)}</th>`).join("")}</tr></thead>
    <tbody>${visual.rows.map(row => `<tr><th scope="row">${escapeHTML(row[0])}</th>${row.slice(1).map(cell => `<td>${escapeHTML(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></figure>`;
  if (visual.kind === "adjustments") return adjustmentsHTML(visual);
  if (visual.kind === "scatter") return scatterHTML(visual);
  if (visual.kind === "trajectory") return `<figure class="visual">${trajectorySVG(visual)}<figcaption>Modelo puntual: representa el centro de la pelota, no su tamaño ni una simulación física completa.</figcaption></figure>`;
  const svg = visual.kind === "net" ? netSVG(visual) : chartSVG(visual);
  const caption = visual.kind === "net" ? "Ilustración esquemática propia. Las medidas no están a escala." :
    visual.series.map(s => `${s.label}: y = ${number(s.slope)}x ${s.intercept < 0 ? "−" : "+"} ${number(Math.abs(s.intercept))}`).join(" · ");
  return `<figure class="visual">${svg}<figcaption>${escapeHTML(caption)}</figcaption></figure>`;
}
