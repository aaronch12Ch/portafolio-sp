"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { getHistorial, type Entrada, type TipoHistorial } from "@/lib/api"
import { NOMBRE_ROL, type Rol } from "@/lib/auth"
import { Loader2 } from "lucide-react"

// Qué se muestra en cada caso. El nombre del proyecto o de la persona va siempre en negritas.
function queHizo(e: Entrada) {
  const nombre = <strong className="font-semibold">{e.objetoNombre}</strong>
  switch (e.accion) {
    case "PROYECTO_CREADO": return <>creó el proyecto {nombre}</>
    case "PROYECTO_EDITADO": return <>modificó el proyecto {nombre}</>
    case "PROYECTO_A_PAPELERA": return <>envió a la papelera el proyecto {nombre}</>
    case "PROYECTO_RESTAURADO": return <>restauró el proyecto {nombre}</>
    case "PROYECTO_ELIMINADO": return <>borró para siempre el proyecto {nombre}</>
    case "VIDEO_SUBIDO": return <>subió un video a {nombre}</>
    case "VIDEO_QUITADO": return <>quitó el video de {nombre}</>
    case "USUARIO_INVITADO": return <>invitó a {nombre}</>
    case "INVITACION_REENVIADA": return <>reenvió la invitación a {nombre}</>
    case "CUENTA_ACTIVADA": return <>confirmó su correo y activó su cuenta</>
    case "PERMISO_CAMBIADO": return <>cambió el permiso de {nombre}</>
    case "CONTRASENA_CAMBIADA": return <>cambió su contraseña</>
    case "CONTRASENA_RECUPERADA": return <>recuperó su contraseña con un enlace por correo</>
    case "USUARIO_DESBLOQUEADO": return <>desbloqueó la cuenta de {nombre}</>
    case "USUARIO_ELIMINADO": return <>eliminó la cuenta de {nombre}</>
    default: return <>hizo un cambio en {nombre}</>
  }
}

const CAMPOS: Record<string, string> = {
  nombre: "Nombre",
  descripcion: "Descripción",
  enlace: "Enlace",
  imagen: "Imagen",
  visible: "Visible en la página",
  permiso: "Permiso",
}

const nombreRol = (rol: string) => NOMBRE_ROL[rol as Rol] ?? "Sin acceso"
const valor = (campo: string, v: string) => (campo === "permiso" ? nombreRol(v) : v)
const fecha = new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeStyle: "short" })

const FILTROS: { tipo?: TipoHistorial; texto: string }[] = [
  { texto: "Todo" },
  { tipo: "PROYECTO", texto: "Proyectos" },
  { tipo: "USUARIO", texto: "Usuarios" },
]

export function AdminHistorial({ rol }: { rol: Rol }) {
  const [tipo, setTipo] = useState<TipoHistorial>()
  const [entradas, setEntradas] = useState<Entrada[]>([])
  const [hayMas, setHayMas] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState("")
  // Si se cambia de filtro antes de que llegue la respuesta, la anterior se descarta
  const pedido = useRef(0)

  const cargar = useCallback(async (filtro?: TipoHistorial, antesDe?: number) => {
    const actual = ++pedido.current
    setCargando(true)
    setError("")
    if (!antesDe) {
      setEntradas([])
      setHayMas(false)
    }
    try {
      const pagina = await getHistorial(filtro, antesDe)
      if (actual !== pedido.current) return
      setEntradas((previas) => (antesDe ? [...previas, ...pagina.entradas] : pagina.entradas))
      setHayMas(pagina.hayMas)
    } catch (e) {
      if (actual === pedido.current) setError((e as Error).message)
    } finally {
      if (actual === pedido.current) setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargar(tipo)
  }, [cargar, tipo])

  const ultima = entradas[entradas.length - 1]?.id

  return (
    <div className="max-w-3xl">
      {rol === "ADMIN" && (
        <div role="group" aria-label="Qué mostrar" className="mb-6 flex flex-wrap gap-2">
          {FILTROS.map((f) => (
            <Button
              key={f.texto}
              size="sm"
              variant={tipo === f.tipo ? "default" : "outline"}
              aria-pressed={tipo === f.tipo}
              onClick={() => setTipo(f.tipo)}
            >
              {f.texto}
            </Button>
          ))}
        </div>
      )}

      {entradas.length > 0 && (
        <ul className="divide-y border-y">
          {entradas.map((e) => (
            <li key={e.id} className="py-5">
              <p className="wrap-anywhere">
                <strong className="font-semibold">{e.autorNombre}</strong> {queHizo(e)}
              </p>
              <p className="mt-1 text-sm text-muted-foreground wrap-anywhere">
                <time dateTime={e.fecha}>{fecha.format(new Date(e.fecha))}</time>
                {` · ${nombreRol(e.autorRol)}`}
                {e.autorCorreo && ` · ${e.autorCorreo}`}
              </p>
              {e.objetoCorreo && e.objetoCorreo !== e.autorCorreo && (
                <p className="mt-1 text-sm text-muted-foreground wrap-anywhere">Cuenta: {e.objetoCorreo}</p>
              )}
              {e.cambios.length > 0 && (
                <dl className="mt-3 space-y-3 text-sm">
                  {e.cambios.map((c) => (
                    <div key={c.campo}>
                      <dt className="font-medium">{CAMPOS[c.campo] ?? c.campo}</dt>
                      {c.antes !== null && (
                        <dd className="mt-1 text-muted-foreground wrap-anywhere">Antes: {valor(c.campo, c.antes)}</dd>
                      )}
                      {c.despues !== null && (
                        <dd className="mt-1 wrap-anywhere">
                          {c.antes !== null && "Ahora: "}
                          {valor(c.campo, c.despues)}
                        </dd>
                      )}
                    </div>
                  ))}
                </dl>
              )}
            </li>
          ))}
        </ul>
      )}

      {cargando && entradas.length === 0 && <p role="status" className="text-muted-foreground">Cargando…</p>}
      {!cargando && !error && entradas.length === 0 && (
        <p className="border-y py-8 text-muted-foreground">
          Todavía no hay cambios. Aquí aparecerán los que se hagan a partir de ahora.
        </p>
      )}
      {error && (
        <div role="alert" className="mt-6">
          <p className="text-destructive">{error}</p>
          <Button variant="outline" className="mt-3" onClick={() => cargar(tipo, ultima)}>Reintentar</Button>
        </div>
      )}
      {hayMas && !error && (
        <Button variant="outline" className="mt-6" disabled={cargando} onClick={() => cargar(tipo, ultima)}>
          {cargando && <Loader2 className="h-4 w-4 animate-spin" />}
          Ver más antiguos
        </Button>
      )}
    </div>
  )
}
