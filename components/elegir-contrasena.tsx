"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { elegirContrasena } from "@/lib/api"
import { Loader2 } from "lucide-react"

const MINIMO = 12

// Lo que va tras el "#" en los enlaces del correo. Es null hasta leerlo en el navegador.
export function useEnlace() {
  const [enlace, setEnlace] = useState<string | null>(null)

  useEffect(() => {
    const leer = () => setEnlace(window.location.hash.slice(1))
    leer()
    window.addEventListener("hashchange", leer)
    return () => window.removeEventListener("hashchange", leer)
  }, [])

  // Ya no sirve: se quita de la barra de direcciones y del historial
  const quitarEnlace = () => {
    window.history.replaceState(null, "", window.location.pathname)
    setEnlace("")
  }

  return { enlace, quitarEnlace }
}

interface ElegirContrasenaProps {
  enlace: string | null
  boton: string
  onLista: () => void
}

// Formulario de la invitación y de la recuperación
export function ElegirContrasena({ enlace, boton, onLista }: ElegirContrasenaProps) {
  const [contrasena, setContrasena] = useState("")
  const [repetida, setRepetida] = useState("")
  const [error, setError] = useState("")
  const [guardando, setGuardando] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (contrasena.length < MINIMO) return setError(`La contraseña debe tener al menos ${MINIMO} caracteres`)
    if (contrasena !== repetida) return setError("Las contraseñas no coinciden")
    setError("")
    setGuardando(true)
    try {
      await elegirContrasena(enlace || "", contrasena)
      onLista()
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar la contraseña")
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="contrasena">Contraseña nueva</Label>
        <Input
          id="contrasena"
          type="password"
          autoComplete="new-password"
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
          maxLength={72}
          required
          disabled={guardando}
          aria-describedby="contrasena-ayuda"
        />
        <p id="contrasena-ayuda" className="text-sm text-muted-foreground">Al menos {MINIMO} caracteres.</p>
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
      <Button type="submit" className="w-full" disabled={guardando || !enlace}>
        {guardando && <Loader2 className="h-4 w-4 animate-spin" />}
        {boton}
      </Button>
    </form>
  )
}
