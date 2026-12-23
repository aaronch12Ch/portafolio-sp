"use client"

import type React from "react"
import { useCallback, useEffect, useState } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { cambiarRol, eliminarUsuario, getUsuarios, invitarUsuario, reenviarInvitacion, type Usuario } from "@/lib/api"
import { getUser, type Rol } from "@/lib/auth"
import { Loader2, Mail, Trash2 } from "lucide-react"

const ROLES: Record<Rol, { nombre: string; puede: string }> = {
  TRABAJADOR: { nombre: "Trabajador", puede: "Solo modifica proyectos que ya existen." },
  JEFE: { nombre: "Jefe", puede: "Crea y modifica proyectos, y agrega trabajadores." },
  ADMIN: { nombre: "Administrador", puede: "Todo: proyectos, usuarios y permisos." },
}

interface AdminUsuariosProps {
  rol: Rol
  agrega: Rol[]
}

export function AdminUsuarios({ rol, agrega }: AdminUsuariosProps) {
  const [usuarios, setUsuarios] = useState<Usuario[] | null>(null)
  const [nombre, setNombre] = useState("")
  const [correo, setCorreo] = useState("")
  const [nuevoRol, setNuevoRol] = useState<Rol>("TRABAJADOR")
  const [error, setError] = useState("")
  const [ocupado, setOcupado] = useState(false)
  const [porEliminar, setPorEliminar] = useState<Usuario | null>(null)
  const { toast } = useToast()
  const esAdmin = rol === "ADMIN"
  const propio = getUser()?.username

  const cargar = useCallback(async () => {
    try {
      setUsuarios(await getUsuarios())
    } catch (e) {
      setUsuarios((previos) => previos ?? [])
      toast({ title: "Error", description: (e as Error).message, variant: "destructive" })
    }
  }, [toast])

  useEffect(() => {
    cargar()
  }, [cargar])

  // Ejecuta un cambio sobre la lista, avisa del resultado y la vuelve a pedir
  const aplicar = async (accion: () => Promise<void>, exito: string) => {
    setOcupado(true)
    try {
      await accion()
      toast({ title: "Listo", description: exito })
    } catch (e) {
      toast({ title: "Error", description: (e as Error).message, variant: "destructive" })
    }
    await cargar()
    setOcupado(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setOcupado(true)
    try {
      await invitarUsuario({ nombreUsuario: nombre.trim(), correo: correo.trim(), rol: nuevoRol })
      toast({ title: "Invitación enviada", description: `${correo.trim()} debe confirmar su correo en 48 horas.` })
      setNombre("")
      setCorreo("")
      setNuevoRol("TRABAJADOR")
      await cargar()
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo enviar la invitación")
    } finally {
      setOcupado(false)
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <section>
        <h2 className="text-xl font-semibold">{esAdmin ? "Agregar usuario" : "Agregar trabajador"}</h2>
        <p className="mt-2 text-muted-foreground">Le llegará un correo para confirmar que es suyo y elegir su contraseña.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="nombreUsuario">Nombre</Label>
            <Input
              id="nombreUsuario"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              maxLength={100}
              autoComplete="off"
              required
              disabled={ocupado}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="correoNuevo">Correo</Label>
            <Input
              id="correoNuevo"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              maxLength={255}
              autoComplete="off"
              required
              disabled={ocupado}
            />
          </div>
          {agrega.length > 1 ? (
            <fieldset disabled={ocupado} className="space-y-2">
              <legend className="mb-2 text-sm font-medium">Permiso</legend>
              {agrega.map((r) => (
                <label
                  key={r}
                  className="flex cursor-pointer gap-3 rounded-md border p-3 has-checked:border-primary has-focus-visible:ring-2 has-focus-visible:ring-ring"
                >
                  <input
                    type="radio"
                    name="rol"
                    value={r}
                    checked={nuevoRol === r}
                    onChange={() => setNuevoRol(r)}
                    className="mt-1 h-4 w-4 shrink-0 accent-primary"
                  />
                  <span>
                    <span className="block font-medium">{ROLES[r].nombre}</span>
                    <span className="block text-sm text-muted-foreground">{ROLES[r].puede}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          ) : (
            <p className="text-sm text-muted-foreground">{ROLES.TRABAJADOR.puede}</p>
          )}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={ocupado}>
            {ocupado ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Enviar invitación
          </Button>
        </form>
      </section>

      <section>
        <h2 className="text-xl font-semibold">{esAdmin ? "Personas con acceso" : "Trabajadores"}</h2>
        {!usuarios ? (
          <p role="status" className="mt-6 text-muted-foreground">Cargando…</p>
        ) : usuarios.length === 0 ? (
          <p className="mt-6 border-y py-8 text-muted-foreground">Aún no hay nadie.</p>
        ) : (
          <ul className="mt-6 divide-y border-y">
            {usuarios.map((u) => {
              const esPropio = u.correo === propio
              return (
                <li key={u.idUsuario} className="py-5">
                  <p className="font-medium wrap-anywhere">
                    {u.nombreUsuario}
                    {esPropio && <span className="font-normal text-muted-foreground"> (tú)</span>}
                  </p>
                  <p className="text-muted-foreground wrap-anywhere">{u.correo}</p>
                  {!u.correoVerificado && <p className="mt-1 text-sm text-primary">Falta que confirme su correo</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {esAdmin && !esPropio ? (
                      <select
                        aria-label={`Permiso de ${u.nombreUsuario}`}
                        value={u.rol}
                        disabled={ocupado}
                        onChange={(e) => {
                          const elegido = e.target.value as Rol
                          aplicar(
                            () => cambiarRol(u.idUsuario, elegido),
                            `${u.nombreUsuario} ahora es ${ROLES[elegido].nombre.toLowerCase()}.`,
                          )
                        }}
                        className="h-9 rounded-md border bg-card px-3 text-sm"
                      >
                        {/* Cuentas antiguas sin acceso al panel */}
                        {!ROLES[u.rol] && <option value={u.rol}>Sin acceso</option>}
                        {agrega.map((r) => <option key={r} value={r}>{ROLES[r].nombre}</option>)}
                      </select>
                    ) : (
                      <span className="text-sm">{ROLES[u.rol]?.nombre}</span>
                    )}
                    {!u.correoVerificado && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={ocupado}
                        onClick={() => aplicar(() => reenviarInvitacion(u.idUsuario), "Invitación enviada otra vez.")}
                      >
                        <Mail className="h-4 w-4" />
                        Reenviar invitación
                      </Button>
                    )}
                    {esAdmin && !esPropio && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={ocupado}
                        className="text-destructive hover:text-destructive"
                        onClick={() => setPorEliminar(u)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Eliminar
                      </Button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <AlertDialog open={porEliminar !== null} onOpenChange={() => setPorEliminar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar a {porEliminar?.nombreUsuario}?</AlertDialogTitle>
            <AlertDialogDescription>
              Pierde el acceso al instante, aunque tenga la sesión abierta. Los proyectos no cambian.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const u = porEliminar
                if (u) aplicar(() => eliminarUsuario(u.idUsuario), `${u.nombreUsuario} ya no tiene acceso.`)
              }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
