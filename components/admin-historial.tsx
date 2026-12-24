"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getHistorial, type Entrada, type FiltroHistorial, type TipoHistorial } from "@/lib/api"
import { NOMBRE_ROL, type Rol } from "@/lib/auth"
import { Loader2 } from "lucide-react"

// Qué se muestra en cada caso. El nombre del proyecto o de la persona va siempre en negritas.
function queHizo(e: Entrada) {
  const nombre = <strong className="font-semibold">{e.objetoNombre}</strong>
  switch (e.accion) {
    case "PROYECTO_CREADO": return <>creó el proyecto {nombre}</>
    case "PROYECTO_EDITADO": return <>modificó el proyecto {nombre}</>
    case "BORRADOR_GUARDADO": return <>guardó un borrador de {nombre}, sin publicarlo</>
    case "BORRADOR_PUBLICADO": return <>publicó el borrador de {nombre}</>
    case "BORRADOR_DESCARTADO": return <>descartó el borrador de {nombre}</>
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

const ACCIONES: { valor: string; tipo: TipoHistorial; texto: string }[] = [
  { valor: "PROYECTO_CREADO", tipo: "PROYECTO", texto: "Proyecto creado" },
  { valor: "PROYECTO_EDITADO", tipo: "PROYECTO", texto: "Proyecto modificado" },
  { valor: "BORRADOR_GUARDADO", tipo: "PROYECTO", texto: "Borrador guardado" },
  { valor: "BORRADOR_PUBLICADO", tipo: "PROYECTO", texto: "Borrador publicado" },
  { valor: "BORRADOR_DESCARTADO", tipo: "PROYECTO", texto: "Borrador descartado" },
  { valor: "PROYECTO_A_PAPELERA", tipo: "PROYECTO", texto: "Proyecto enviado a la papelera" },
  { valor: "PROYECTO_RESTAURADO", tipo: "PROYECTO", texto: "Proyecto restaurado" },
  { valor: "PROYECTO_ELIMINADO", tipo: "PROYECTO", texto: "Proyecto borrado para siempre" },
  { valor: "VIDEO_SUBIDO", tipo: "PROYECTO", texto: "Video subido" },
  { valor: "VIDEO_QUITADO", tipo: "PROYECTO", texto: "Video quitado" },
  { valor: "USUARIO_INVITADO", tipo: "USUARIO", texto: "Persona invitada" },
  { valor: "INVITACION_REENVIADA", tipo: "USUARIO", texto: "Invitación reenviada" },
  { valor: "CUENTA_ACTIVADA", tipo: "USUARIO", texto: "Cuenta activada" },
  { valor: "PERMISO_CAMBIADO", tipo: "USUARIO", texto: "Permiso cambiado" },
  { valor: "CONTRASENA_CAMBIADA", tipo: "USUARIO", texto: "Contraseña cambiada" },
  { valor: "CONTRASENA_RECUPERADA", tipo: "USUARIO", texto: "Contraseña recuperada" },
  { valor: "USUARIO_DESBLOQUEADO", tipo: "USUARIO", texto: "Cuenta desbloqueada" },
  { valor: "USUARIO_ELIMINADO", tipo: "USUARIO", texto: "Cuenta eliminada" },
]

const SIN_FILTROS: FiltroHistorial = { accion: "", texto: "", desde: "", hasta: "" }

export function AdminHistorial({ rol }: { rol: Rol }) {
  // Lo que se ve en los campos y lo que se le pide al backend, que espera a que se deje de escribir
  const [filtro, setFiltro] = useState(SIN_FILTROS)
  const [aplicado, setAplicado] = useState(SIN_FILTROS)
  const [entradas, setEntradas] = useState<Entrada[]>([])
  const [hayMas, setHayMas] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState("")
  const esAdmin = rol === "ADMIN"
  const hayFiltros = Object.values(filtro).some(Boolean)
  const acciones = ACCIONES.filter((a) => (esAdmin ? !filtro.tipo || a.tipo === filtro.tipo : a.tipo === "PROYECTO"))
  const fechasAlReves = !!filtro.desde && !!filtro.hasta && filtro.desde > filtro.hasta
  // Si se cambia de filtro antes de que llegue la respuesta, la anterior se descarta
  const pedido = useRef(0)
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined)

  const cargar = useCallback(async (pedida: FiltroHistorial, antesDe?: number) => {
    const actual = ++pedido.current
    setCargando(true)
    setError("")
    try {
      const pagina = await getHistorial(pedida, antesDe)
      if (actual !== pedido.current) return
      setEntradas((previas) => (antesDe ? [...previas, ...pagina.entradas] : pagina.entradas))
      setHayMas(pagina.hayMas)
    } catch (e) {
      if (actual !== pedido.current) return
      setError((e as Error).message)
      // Lo que se veía era de otro filtro
      if (!antesDe) setEntradas([])
    } finally {
      if (actual === pedido.current) setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargar(aplicado)
  }, [cargar, aplicado])

  const cambiar = (cambios: Partial<FiltroHistorial>) => {
    const nuevo = { ...filtro, ...cambios }
    setFiltro(nuevo)
    clearTimeout(espera.current)
    const alReves = nuevo.desde && nuevo.hasta && nuevo.desde > nuevo.hasta
    if (alReves) return
    if ("texto" in cambios && cambios.texto) espera.current = setTimeout(() => setAplicado(nuevo), 350)
    else setAplicado(nuevo)
  }

  useEffect(() => () => clearTimeout(espera.current), [])

  const ultima = entradas[entradas.length - 1]?.id

  return (
    <div className="max-w-3xl">
      {esAdmin && (
        <div role="group" aria-label="Qué mostrar" className="mb-6 flex flex-wrap gap-2">
          {FILTROS.map((f) => (
            <Button
              key={f.texto}
              size="sm"
              variant={filtro.tipo === f.tipo ? "default" : "outline"}
              aria-pressed={filtro.tipo === f.tipo}
              onClick={() => cambiar({ tipo: f.tipo, accion: "" })}
            >
              {f.texto}
            </Button>
          ))}
        </div>
      )}

      <div role="search" className="mb-8 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="buscarHistorial">Buscar</Label>
          <Input
            id="buscarHistorial"
            type="search"
            value={filtro.texto}
            maxLength={100}
            autoComplete="off"
            placeholder={esAdmin ? "Proyecto, persona o correo" : "Proyecto o persona"}
            onChange={(e) => cambiar({ texto: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="accionHistorial">Qué pasó</Label>
          <select
            id="accionHistorial"
            value={filtro.accion}
            onChange={(e) => cambiar({ accion: e.target.value })}
            className="h-11 w-full rounded-md border bg-card px-3 text-base"
          >
            <option value="">Cualquier cambio</option>
            {acciones.map((a) => <option key={a.valor} value={a.valor}>{a.texto}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="desdeHistorial">Desde</Label>
          <Input
            id="desdeHistorial"
            type="date"
            min="2000-01-01"
            max="2999-12-31"
            value={filtro.desde}
            onChange={(e) => cambiar({ desde: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="hastaHistorial">Hasta</Label>
          <Input
            id="hastaHistorial"
            type="date"
            min="2000-01-01"
            max="2999-12-31"
            value={filtro.hasta}
            aria-invalid={fechasAlReves}
            aria-describedby={fechasAlReves ? "errorFechas" : undefined}
            onChange={(e) => cambiar({ hasta: e.target.value })}
          />
        </div>
        {fechasAlReves && (
          <p id="errorFechas" role="alert" className="text-sm text-destructive sm:col-span-2">
            La fecha "Hasta" debe ser igual o posterior a "Desde".
          </p>
        )}
        {hayFiltros && (
          <Button variant="outline" size="sm" className="justify-self-start" onClick={() => cambiar({ ...SIN_FILTROS, tipo: undefined })}>
            Quitar filtros
          </Button>
        )}
      </div>

      {entradas.length > 0 && (
        <ul aria-busy={cargando} className="divide-y border-y aria-busy:opacity-60">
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
          {hayFiltros
            ? "Ningún cambio coincide con estos filtros."
            : "Todavía no hay cambios. Aquí aparecerán los que se hagan a partir de ahora."}
        </p>
      )}
      {error && (
        <div role="alert" className="mt-6">
          <p className="text-destructive">{error}</p>
          <Button variant="outline" className="mt-3" onClick={() => cargar(aplicado, ultima)}>Reintentar</Button>
        </div>
      )}
      {hayMas && !error && (
        <Button variant="outline" className="mt-6" disabled={cargando} onClick={() => cargar(aplicado, ultima)}>
          {cargando && <Loader2 className="h-4 w-4 animate-spin" />}
          Ver más antiguos
        </Button>
      )}
    </div>
  )
}
