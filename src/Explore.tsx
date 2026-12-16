import { useRef, useState } from "react";
import katex from "katex";

export function Formula({ value, change }: { value: string; change: (text: string) => void }) {
  const input = useRef<HTMLTextAreaElement>(null);
  function insert(symbol: string) {
    const el = input.current!;
    const start = el.selectionStart;
    const next = value.slice(0, start) + symbol + value.slice(el.selectionEnd);
    if (next.length > 6000) return;
    change(next);
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(start + symbol.length, start + symbol.length));
  }
  return <>
    <div className="symbols">{["−", "²", "√", "≤", "≥", "∞", "∈", "∪", "∫", "→", "π", "Δ"].map(s =>
      <button key={s} type="button" onClick={() => insert(s)}>{s}</button>)}</div>
    <textarea ref={input} rows={4} maxLength={6000} value={value} aria-label="Tu desarrollo"
      onChange={e => change(e.target.value)}/>
  </>;
}

function Pad() {
  const [latex, write] = useState("x^2 + 1");
  let preview = "";
  try {
    preview = katex.renderToString(latex, { trust: false, maxSize: 8, maxExpand: 100, strict: "error" });
  } catch (err) {
    if (!(err instanceof katex.ParseError)) throw err;
  }
  return <details className="panel">
    <summary>Editor de fórmulas · borrador temporal</summary>
    <p>Escribí en LaTeX o agregá una plantilla. La vista previa no corrige la expresión.</p>
    {["\\frac{a}{b}", "\\sqrt{x}", "\\lim_{x\\to a}", "\\int_a^b", "x^{n}"].map(s =>
      <button key={s} onClick={() => write(latex + s)}>{s}</button>)}
    <input aria-label="Fórmula LaTeX" value={latex} maxLength={240} onChange={e => write(e.target.value)}/>
    {preview ? <div className="formula" dangerouslySetInnerHTML={{ __html: preview }}/> : <p>Revisá la sintaxis de la fórmula.</p>}
  </details>;
}

const labels = ["Radio del intervalo", "Traslación horizontal", "Valor de x cerca de 2", "Valor de k", "Punto de tangencia", "Cantidad de rectángulos"];
const questions = [
  "¿Qué ocurre con los extremos si duplicás el radio? Los círculos vacíos quedan fuera.",
  "¿Hacia dónde se mueve el vértice de y = (x − a)² cuando aumenta a?",
  "Acercate a 2 por ambos lados. ¿Hace falta que exista f(2) para tener límite?",
  "¿Para qué k se unen los tramos x + k (x < 1) y 2x (x ≥ 1)?",
  "Compará la pendiente de la tangente a y = x² a ambos lados del origen.",
  "Estimá el área bajo y = x² en [0; 2] con alturas tomadas a la izquierda. ¿Por qué falta área?"
];
const ranges = [[1, 4, 1, 2], [-2, 2, .5, 1], [1, 3, .01, 1.5], [-2, 3, .5, 0], [-2, 2, .5, 1], [1, 40, 1, 5]];

export function Explore({ index }: { index: number }) {
  const [min, max, step, initial] = ranges[index];
  const [a, set] = useState(initial);
  const x = (t: number) => 180 + 36*t;
  const y = (t: number) => 158 - 22*t;
  const point = (u: number, v: number, open = false) =>
    <circle cx={x(u)} cy={y(v)} r="5" fill={open ? "white" : "#ad4324"} stroke="#ad4324" strokeWidth="2"/>;
  const line = (u: number, v: number, end: number, height: number) =>
    <line x1={x(u)} y1={y(v)} x2={x(end)} y2={y(height)} stroke="#ad4324" strokeWidth="2.5"/>;
  const parabola = (offset = 0) => <path d={`M${x(offset-3)} ${y(9)} Q${x(offset)} ${y(-9)} ${x(offset+3)} ${y(9)}`}
    stroke="#43358d" strokeWidth="3" fill="none"/>;
  const area = (2/a)**3 * (a-1)*a*(2*a-1)/6;
  const output = [
    `Intervalo (−${a}; ${a}) · longitud ${2*a}`,
    `Vértice (${a}; 0) · f(0) = ${a*a}`,
    a === 2 ? "f(2) no está definida. El límite es 4." : `f(x) = (x² − 4)/(x − 2) = ${(a+2).toFixed(2)}`,
    `Límite izquierdo: ${1+a} · derecho: 2 · ${a === 1 ? "Continua" : "Hay un salto"}`,
    `Punto (${a}; ${a*a}) · pendiente ${2*a}`,
    `Área estimada: ${area.toFixed(3)} · exacta: 8/3 ≈ 2,667`
  ][index];
  return <section className="panel plot">
    <h3>Probá en el gráfico</h3><p>{questions[index]}</p>
    <svg viewBox="0 0 360 218" role="img" aria-label={output}>
      <path d="M0 158H360 M180 0V218" stroke="#aaa6c2"/>
      {[-4,-3,-2,-1,0,1,2,3,4].map(n => <text key={n} x={x(n)} y="176" textAnchor="middle">{n}</text>)}
      {[1,2,3,4,5,6].map(n => <text key={n} x="166" y={y(n)}>{n}</text>)}
      {index === 0 && <>{line(-a,0,a,0)}{point(-a,0,true)}{point(a,0,true)}</>}
      {index === 1 && <>{parabola(a)}{point(a,0)}</>}
      {index === 2 && <>{line(-5,-3,5,7)}{point(2,4,true)}{a !== 2 && point(a,a+2)}</>}
      {index === 3 && <>{line(-5,a-5,1,a+1)}{line(1,2,4,8)}{point(1,1+a,true)}{point(1,2)}</>}
      {index === 4 && <>{parabola()}{line(-5,-10*a-a*a,5,10*a-a*a)}{point(a,a*a)}</>}
      {index === 5 && <>{Array.from({length:a}, (_, i) => {
        const t = 2*i/a;
        return <rect key={i} x={x(t)} y={y(t*t)} width={72/a} height={22*t*t} fill="#a3dacc" stroke="#287c70" strokeWidth=".6"/>;
      })}{parabola()}</>}
    </svg>
    <label>{labels[index]}: {a}<input type="range" min={min} max={max} step={step} value={a} onChange={e => set(e.target.valueAsNumber)}/></label>
    <output>{output}</output>
  </section>;
}

export { Pad };
