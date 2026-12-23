"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { cambiarContrasena } from "@/lib/api"
import { clearAuth } from "@/lib/auth"
import { Loader2 } from "lucide-react"

const MINIMO = 12

export function CambiarContrasena() {
  const [actual, setActual] = useState("")
  const [nueva, setNueva] = useState("")
  const [repetida, setRepetida] = useState("")
  const [error, setError] = useState("")
  const [guardando, setGuardando] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (nueva.length < MINIMO) return setError(`La contraseña nueva debe tener al menos ${MINIMO} caracteres`)
    if (nueva !== repetida) return setError("Las contraseñas nuevas no coinciden")
    if (nueva === actual) return setError("La contraseña nueva debe ser distinta de la actual")

    setError("")
    setGuardando(true)
    try {
      await cambiarContrasena(actual, nueva)
      // El backend cierra todas las sesiones al cambiarla
      clearAuth()
      toast({ title: "Contraseña cambiada", description: "Inicia sesión con la contraseña nueva" })
      router.push("/login")
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar la contraseña")
      setGuardando(false)
    }
  }

  const campo = (
    id: string,
    etiqueta: string,
    valor: string,
    cambiar: (valor: string) => void,
    autoComplete: string,
  ) => (
    <div className="space-y-2">
      <Label htmlFor={id}>{etiqueta}</Label>
      <Input
        id={id}
        type="password"
        autoComplete={autoComplete}
        value={valor}
        onChange={(e) => cambiar(e.target.value)}
        maxLength={72}
        required
        disabled={guardando}
      />
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-6">
      {campo("contrasenaActual", "Contraseña actual", actual, setActual, "current-password")}
      {campo("contrasenaNueva", "Contraseña nueva", nueva, setNueva, "new-password")}
      {campo("contrasenaRepetida", "Repite la contraseña nueva", repetida, setRepetida, "new-password")}
      <p className="text-sm text-muted-foreground">
        Usa al menos {MINIMO} caracteres. Al cambiarla se cerrarán todas las sesiones abiertas.
      </p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={guardando}>
        {guardando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
        {guardando ? "Guardando..." : "Cambiar contraseña"}
      </Button>
    </form>
  )
}
