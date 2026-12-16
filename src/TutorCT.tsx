import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const api = "https://practica-ia-eta.vercel.app/api";
const auth = "https://cevmmxisojywhembphpw.supabase.co";
const unidades = ["reales", "funciones", "limites", "continuidad", "derivadas", "integrales"];
const acciones = { pista: "Pedir pista con IA", tutor: "Preguntar al tutor", correccion: "Revisar mi desarrollo" };
type Ejercicio = { index: number; consigna: string; intento: string; registrar: () => void };
type Sesion = { token: string; publica: string };
const Abrir = createContext<((ejercicio: Ejercicio) => void) | null>(null);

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
    {children}
    {ejercicio && <Consulta ejercicio={ejercicio} sesion={sesion} conectar={conectar} cerrar={() => abrir(undefined)}/>}
  </Abrir.Provider>;
}

function Consulta({ ejercicio, sesion, conectar, cerrar }: {
  ejercicio: Ejercicio; sesion?: Sesion; conectar: (s?: Sesion) => void; cerrar: () => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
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
    const body = JSON.stringify(datos);
    if (new TextEncoder().encode(body).length > 8192) throw new Error("Acortá el desarrollo antes de enviar.");
    const res = await fetch(`${api}/${accion}`, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(25000),
      headers: { Authorization: `Bearer ${cuenta.token}`, "Content-Type": "application/json", "X-Confirmar-IA": "si" },
      body
    });
    if (!dialogo.current?.open) return;
    if (res.status === 401) conectar(undefined);
    const resultado = await res.json();
    if (!res.ok) throw new Error(resultado.error || "No se pudo completar la consulta.");
    if (resultado.modo !== "gemini" || !resultado.mensaje) throw new Error("No se recibió una respuesta de Gemini.");
    responder(resultado.mensaje);
    ejercicio.registrar();
  }

  return <dialog className="panel tutor-ct no-print" ref={dialogo} onClose={cerrar} aria-labelledby="titulo-tutor">
    <h2 id="titulo-tutor">Tutor de Matemática CT</h2>
    {!sesion ? <form method="post" onSubmit={event => {
      event.preventDefault();
      const datos = new FormData(event.currentTarget);
      event.currentTarget.reset();
      void ejecutar(async () => {
        const cuenta = await ingresar(datos);
        if (dialogo.current?.open) conectar(cuenta);
      });
    }}>
      <p>Ingresá con la cuenta del tutor habilitada por tu docente. La palabra clave de práctica no da acceso a la IA.</p>
      <label>Correo del tutor<input required type="email" name="email" autoComplete="username"/></label>
      <label>Contraseña del tutor<input required type="password" name="password" autoComplete="current-password"/></label>
      <button className="primary" disabled={ocupado}>Ingresar al tutor</button>
    </form> : <>
      <div className="flex flex-wrap gap-2">{(Object.keys(acciones) as (keyof typeof acciones)[]).map(op =>
        <button key={op} type="button" disabled={ocupado} aria-pressed={op === accion}
          className={op === accion ? "primary" : ""} onClick={() => { elegir(op); responder(""); avisar(""); }}>{acciones[op]}</button>)}</div>
      <p><strong>Se enviará a Gemini · CT · {unidades[ejercicio.index]}</strong></p>
      <p>{ejercicio.consigna}</p>
      <label>Intento o desarrollo {accion !== "correccion" && "(opcional, podés borrarlo)"}
        <textarea rows={3} value={intento} disabled={ocupado} onChange={e => escribir(e.target.value)}/></label>
      {accion === "tutor" && <label>Pregunta<textarea rows={2} value={pregunta} disabled={ocupado}
        onChange={e => preguntar(e.target.value)}/></label>}
      <p>Solo ejercicios ficticios, sin datos personales. Cada envío consume una de 100 consultas diarias y puede generar gastos al proyecto. No cambia tu puntaje.</p>
      <button className="primary" disabled={ocupado || (accion === "correccion" && !intento.trim()) || (accion === "tutor" && !pregunta.trim())}
        onClick={() => void ejecutar(() => consultar(sesion))}>Confirmar y enviar a Gemini</button>
      <button disabled={ocupado} onClick={() => void ejecutar(async () => {
        conectar(undefined);
        const res = await fetch(`${auth}/auth/v1/logout?scope=local`, {
          method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
          headers: { apikey: sesion.publica, Authorization: `Bearer ${sesion.token}` }
        });
        if (!res.ok && res.status !== 401) throw new Error("Se cerró el acceso local, pero Supabase no confirmó la salida.");
      })}>Salir del tutor</button>
    </>}
    {error && <p role="alert">{error} Podés seguir usando las pistas locales.</p>}
    <div role="status">{ocupado ? "Procesando…" : mensaje && <p><strong>Gemini · </strong>{mensaje}</p>}</div>
    <button type="button" onClick={cerrar}>Volver al ejercicio</button>
  </dialog>;
}
