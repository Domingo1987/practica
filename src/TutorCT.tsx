import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import katex from "katex";
import { tutorHTML } from "../js/math.js";
import { Fotos } from "./Fotos";

const api = "https://practica-ia-eta.vercel.app/api";
const auth = "https://cevmmxisojywhembphpw.supabase.co";
const unidades = ["reales", "funciones", "limites", "continuidad", "derivadas", "integrales"];
const acciones = { pista: "Pista", tutor: "Pregunta", correccion: "Revisar desarrollo" };
const nombres = ["Números reales", "Funciones", "Límites", "Continuidad", "Derivadas", "Integrales"];
type Ejercicio = { index: number; consigna: string; intento: string; registrar: () => void };
type Sesion = { token: string; publica: string };
const Abrir = createContext<((ejercicio: Ejercicio) => void) | null>(null);
const Acceso = createContext<{ sesion?: Sesion; conectar: (sesion?: Sesion) => void } | null>(null);

export function AyudaIA(props: Ejercicio) {
  const abrir = useContext(Abrir);
  return abrir && <button type="button" className="no-print" onClick={() => abrir(props)}>Pedir pista con IA</button>;
}

async function ingresar(datos: FormData): Promise<Sesion> {
  const res = await fetch(`${api}/config`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error("El acceso al tutor no está disponible.");
  const config = await res.json();
  if (config.proyecto !== auth || !config.publica?.startsWith("sb_publishable_") || config.modo !== "gemini") {
    throw new Error("El tutor está apagado.");
  }
  const sesion = await fetch(`${auth}/auth/v1/token?grant_type=password`, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(10000),
    headers: { apikey: config.publica, "Content-Type": "application/json" },
    body: JSON.stringify({ email: datos.get("email"), password: datos.get("password") })
  });
  if (!sesion.ok) throw new Error("No se pudo ingresar. Revisá el correo y la contraseña del tutor.");
  const usuario = await sesion.json();
  if (!usuario.access_token) throw new Error("No se pudo verificar la sesión.");
  return { token: usuario.access_token, publica: config.publica };
}

export function TutorCT({ children }: { children: ReactNode }) {
  const [sesion, conectar] = useState<Sesion>();
  const [ejercicio, abrir] = useState<Ejercicio>();
  return <Abrir.Provider value={abrir}>
    <Acceso.Provider value={{ sesion, conectar }}>{children}</Acceso.Provider>
    {ejercicio && <Consulta ejercicio={ejercicio} sesion={sesion} conectar={conectar} cerrar={() => abrir(undefined)}/>}
  </Abrir.Provider>;
}

function Entrada({ entrar, ocupado }: { entrar: (datos: FormData) => void; ocupado: boolean }) {
  return <form method="post" onSubmit={event => {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    event.currentTarget.reset();
    entrar(datos);
  }}>
    <p>Ingresá con la cuenta del tutor habilitada por tu docente. La palabra clave de práctica no da acceso a la IA.</p>
    <label>Correo del tutor<input required type="email" name="email" autoComplete="username"/></label>
    <label>Contraseña del tutor<input required type="password" name="password" autoComplete="current-password"/></label>
    <button className="primary" disabled={ocupado}>Ingresar al tutor</button>
  </form>;
}

async function salir(sesion: Sesion) {
  const res = await fetch(`${auth}/auth/v1/logout?scope=local`, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
    headers: { apikey: sesion.publica, Authorization: `Bearer ${sesion.token}` }
  });
  if (!res.ok && res.status !== 401) throw new Error("Se cerró el acceso local, pero Supabase no confirmó la salida.");
}

async function enviar(cuenta: Sesion, accion: keyof typeof acciones | "ejercicio" | "evaluacion",
  datos: Record<string, string | undefined>, desconectar: () => void): Promise<string> {
  const body = JSON.stringify(datos);
  const revision = accion === "evaluacion";
  if (new TextEncoder().encode(body).length > (revision ? 3300000 : 8192)) throw new Error("El envío es demasiado grande.");
  const res = await fetch(`${api}/${accion}`, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(revision ? 50000 : 25000),
    headers: { Authorization: `Bearer ${cuenta.token}`, "Content-Type": "application/json", "X-Confirmar-IA": "si" },
    body
  });
  if (res.status === 401) desconectar();
  if (res.status === 413) throw new Error("El envío es demasiado grande.");
  const resultado = await res.json();
  if (!res.ok) throw new Error(resultado.error?.replace(/Gemini/gi, "El tutor de IA") || "No se pudo completar la consulta.");
  if (resultado.modo !== "gemini" || !resultado.mensaje) throw new Error("No se recibió respuesta del tutor.");
  return resultado.mensaje;
}

export function PracticaIA({ index }: { index: number }) {
  const acceso = useContext(Acceso);
  const [consigna, proponer] = useState("");
  const [fotos, cambiar] = useState<string[]>([]);
  const [revision, revisar] = useState("");
  const [error, avisar] = useState("");
  const [ocupado, esperar] = useState(false);
  if (!acceso) return null;
  const { sesion, conectar } = acceso;
  function limpiar() {
    cambiar([]);
    revisar("");
    proponer("");
  }
  function desconectar() {
    limpiar();
    conectar(undefined);
  }
  async function ejecutar(tarea: () => Promise<void>) {
    esperar(true);
    avisar("");
    try {
      await tarea();
    } catch (err) {
      avisar(err instanceof Error && err.constructor === Error ? err.message : "No se pudo completar la operación. Revisá la conexión.");
    } finally {
      esperar(false);
    }
  }
  const datos = { programa: "ct", unidad: unidades[index] };
  return <section className="panel practica-ia no-print">
    <p className="eyebrow">Práctica con IA · {nombres[index]}</p>
    <h2>Resolvé en papel y revisá tu trabajo</h2>
    <p>Recibí un ejercicio y subí hasta cuatro fotos para una devolución con nota orientativa sobre 10.
      Es una práctica aparte: no modifica tu progreso ni el simulacro.</p>
    {!sesion ? <Entrada ocupado={ocupado} entrar={datos => void ejecutar(async () => conectar(await ingresar(datos)))}/> : <>
      <p>Generar y revisar consumen una consulta cada uno de tus 100 cupos diarios y pueden generar gastos al proyecto.
        La consigna, las fotos y la devolución se pierden al salir de esta práctica.</p>
      <button className="primary" disabled={ocupado} onClick={() => {
        if (!confirm(`${consigna ? "Se reemplazará el trabajo actual. " : ""}¿Enviar la unidad ${nombres[index]} al tutor para generar un ejercicio?`)) return;
        void ejecutar(async () => {
          const nuevo = await enviar(sesion, "ejercicio", datos, desconectar);
          limpiar();
          proponer(nuevo);
        });
      }}>{consigna ? "Nuevo ejercicio" : "Generar ejercicio"}</button>
      <button disabled={ocupado} onClick={() => void ejecutar(async () => { desconectar(); await salir(sesion); })}>Salir del tutor</button>
      {consigna && <>
        <div className="tutor-consigna">
          <h3>1. Tu ejercicio</h3>
          <div className="tutor-texto" dangerouslySetInnerHTML={{ __html: tutorHTML(consigna, katex) }}/>
        </div>
        <h3>2. Fotos de tu resolución</h3>
        <p>Mostrá solo la hoja, sin caras, nombres, firmas ni datos personales. Revisá el orden y que los pasos se lean.
          No guardamos las fotos en tu progreso ni en la base de datos.</p>
        <Fotos fotos={fotos} ocupado={ocupado} cambiar={lista => { cambiar(lista); revisar(""); }} ejecutar={ejecutar}/>
        <button className="primary" disabled={ocupado || !fotos.length} onClick={() => {
          if (!confirm(`¿Enviar al tutor de IA la consigna y ${fotos.length} foto(s) en el orden mostrado? Confirmo que no contienen datos personales.`)) return;
          void ejecutar(async () => {
            const paginas = Object.fromEntries(fotos.map((foto, i) => [`foto${i+1}`, foto.split(",")[1]]));
            revisar(await enviar(sesion, "evaluacion", { ...datos, consigna, ...paginas }, desconectar));
          });
        }}>Enviar a revisión ({fotos.length}/4)</button>
        {revision && <div className="tutor-respuesta" role="status">
          <h3>3. Devolución orientativa · sin valor oficial</h3>
          <div className="tutor-texto" dangerouslySetInnerHTML={{ __html: tutorHTML(revision, katex) }}/>
          <p>La IA puede interpretar mal la escritura. Contrastá la devolución con tu docente.</p>
        </div>}
      </>}
    </>}
    {ocupado && <p role="status">Procesando…</p>}
    {error && <p role="alert">{error}</p>}
  </section>;
}

function Consulta({ ejercicio, sesion, conectar, cerrar }: {
  ejercicio: Ejercicio; sesion?: Sesion; conectar: (s?: Sesion) => void; cerrar: () => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const respuesta = useRef<HTMLDivElement>(null);
  const [accion, elegir] = useState<keyof typeof acciones>("pista");
  const [intento, escribir] = useState(ejercicio.intento);
  const [pregunta, preguntar] = useState("");
  const [mensaje, responder] = useState("");
  const [error, avisar] = useState("");
  const [ocupado, esperar] = useState(false);
  useEffect(() => {
    dialogo.current?.showModal();
    window.addEventListener("hashchange", cerrar);
    return () => window.removeEventListener("hashchange", cerrar);
  }, [cerrar]);
  useEffect(() => {
    if (mensaje) respuesta.current?.scrollIntoView({ block: "nearest" });
  }, [mensaje]);

  async function ejecutar(tarea: () => Promise<void>) {
    esperar(true);
    avisar("");
    responder("");
    try {
      await tarea();
    } catch (err) {
      avisar(err instanceof Error && err.constructor === Error ? err.message : "No se pudo conectar con el tutor.");
    } finally {
      esperar(false);
    }
  }

  async function consultar(cuenta: Sesion) {
    const datos = {
      programa: "ct", unidad: unidades[ejercicio.index], consigna: ejercicio.consigna,
      intento: intento.trim() || undefined, pregunta: accion === "tutor" ? pregunta.trim() : undefined
    };
    const mensaje = await enviar(cuenta, accion, datos, () => conectar(undefined));
    if (!dialogo.current?.open) return;
    responder(mensaje);
    ejercicio.registrar();
  }

  return <dialog className="panel tutor-ct no-print" ref={dialogo} onClose={cerrar} aria-labelledby="titulo-tutor">
    <p className="eyebrow">Matemática CT · {nombres[ejercicio.index]}</p>
    <h2 id="titulo-tutor">Tutor de IA</h2>
    {!sesion ? <Entrada ocupado={ocupado} entrar={datos => {
      void ejecutar(async () => {
        const cuenta = await ingresar(datos);
        if (dialogo.current?.open) conectar(cuenta);
      });
    }}/> : <>
      <div className="flex flex-wrap gap-2">{(Object.keys(acciones) as (keyof typeof acciones)[]).map(op =>
        <button key={op} type="button" disabled={ocupado} aria-pressed={op === accion}
          className={op === accion ? "primary" : ""} onClick={() => { elegir(op); responder(""); avisar(""); }}>{acciones[op]}</button>)}</div>
      <div className="tutor-consigna">
        <strong>Consigna que se enviará</strong>
        <p>{ejercicio.consigna}</p>
      </div>
      <label>Intento o desarrollo {accion !== "correccion" && "(opcional, podés borrarlo)"}
        <textarea rows={3} value={intento} disabled={ocupado} onChange={e => escribir(e.target.value)}/></label>
      {accion === "tutor" && <label>Pregunta<textarea rows={2} value={pregunta} disabled={ocupado}
        onChange={e => preguntar(e.target.value)}/></label>}
      <p className="tutor-aviso">Usá ejercicios ficticios, sin datos personales. Cada envío a la IA usa una de 100 consultas diarias y puede generar gastos al proyecto. No cambia tu puntaje.</p>
      <div className="flex flex-wrap gap-2">
      <button className="primary" disabled={ocupado || (accion === "correccion" && !intento.trim()) || (accion === "tutor" && !pregunta.trim())}
        onClick={() => void ejecutar(() => consultar(sesion))}>Confirmar y enviar al tutor</button>
      <button disabled={ocupado} onClick={() => void ejecutar(async () => {
        conectar(undefined);
        await salir(sesion);
      })}>Salir del tutor</button>
      </div>
    </>}
    {error && <p role="alert">{error} Podés seguir usando las pistas locales.</p>}
    <div role="status" ref={respuesta}>{ocupado ? "Procesando…" : mensaje && <div className="tutor-respuesta">
      <strong>Respuesta del tutor</strong>
      <div className="tutor-texto" dangerouslySetInnerHTML={{ __html: tutorHTML(mensaje, katex) }}/>
    </div>}</div>
    <button className="mt-4" type="button" onClick={cerrar}>Volver al ejercicio</button>
  </dialog>;
}
