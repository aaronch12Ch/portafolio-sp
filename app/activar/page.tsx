"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { activarCuenta } from "@/lib/api"
import { Loader2 } from "lucide-react"

const MINIMO = 12

// Llega desde el enlace del correo: /activar#invitación
export default function ActivarPage() {
  const [invitacion, setInvitacion] = useState<string | null>(null)
  const [contrasena, setContrasena] = useState("")
  const [repetida, setRepetida] = useState("")
  const [error, setError] = useState("")
  const [guardando, setGuardando] = useState(false)
  const [lista, setLista] = useState(false)

  useEffect(() => {
    const leer = () => setInvitacion(window.location.hash.slice(1))
    leer()
    window.addEventListener("hashchange", leer)
    return () => window.removeEventListener("hashchange", leer)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (contrasena.length < MINIMO) return setError(`La contraseña debe tener al menos ${MINIMO} caracteres`)
    if (contrasena !== repetida) return setError("Las contraseñas no coinciden")
    setError("")
    setGuardando(true)
    try {
      await activarCuenta(invitacion || "", contrasena)
      // Ya no sirve: se quita de la barra de direcciones y del historial
      window.history.replaceState(null, "", "/activar")
      setLista(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo activar la cuenta")
      setGuardando(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-5 py-12">
      {lista ? (
        <>
          <h1 className="text-3xl font-semibold">Correo confirmado</h1>
          <p className="mt-2 mb-8 text-muted-foreground">
            Tu cuenta está lista. Al entrar te enviaremos un código a tu correo.
          </p>
          <Button asChild><Link href="/login">Iniciar sesión</Link></Button>
        </>
      ) : invitacion === "" ? (
        <>
          <h1 className="text-3xl font-semibold">Falta la invitación</h1>
          <p className="mt-2 text-muted-foreground">Abre el enlace completo que llegó a tu correo.</p>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-semibold">Confirma tu correo</h1>
          <p className="mt-2 mb-8 text-muted-foreground">Elige la contraseña con la que entrarás al panel.</p>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="contrasena">Contraseña</Label>
              <Input
                id="contrasena"
                type="password"
                autoComplete="new-password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                maxLength={72}
                required
                disabled={guardando}
              />
              <p className="text-sm text-muted-foreground">Al menos {MINIMO} caracteres.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="repetida">Repite la contraseña</Label>
              <Input
                id="repetida"
                type="password"
                autoComplete="new-password"
                value={repetida}
                onChange={(e) => setRepetida(e.target.value)}
                maxLength={72}
                required
                disabled={guardando}
              />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={guardando || !invitacion}>
              {guardando && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirmar y guardar
            </Button>
          </form>
        </>
      )}
    </main>
  )
}
