"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { cerrarSesion, renovarSesion } from "@/lib/api"
import { haySesion, milisegundosRestantes, renovacionesRestantes } from "@/lib/auth"

// La sesión dura 10:30 (lo decide el backend): el aviso sale en el minuto 9:00
const AVISO_MS = 90_000

const reloj = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

export function VigilarSesion() {
  const [restante, setRestante] = useState(Infinity)
  const [renovando, setRenovando] = useState(false)
  const [error, setError] = useState("")
  // Sin renovaciones, el aviso se puede quitar para guardar los cambios a tiempo
  const [avisoVisto, setAvisoVisto] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const salir = useCallback(
    (title: string, description: string) => {
      cerrarSesion()
      toast({ title, description })
      router.replace("/login")
    },
    [router, toast],
  )

  useEffect(() => {
    // Se compara con la hora y no se cuentan segundos: los navegadores frenan
    // los temporizadores de las pestañas que no se ven.
    const revisar = () => {
      const ms = milisegundosRestantes()
      setRestante(ms)
      if (ms > 0) return
      clearInterval(intervalo)
      document.removeEventListener("visibilitychange", revisar)
      // Sin token, la cerró otra acción (salir o cambiar la contraseña)
      if (haySesion()) salir("Sesión cerrada", "Pasó el tiempo para continuar. Inicia sesión de nuevo.")
    }
    const intervalo = setInterval(revisar, 1000)
    document.addEventListener("visibilitychange", revisar)
    return () => {
      clearInterval(intervalo)
      document.removeEventListener("visibilitychange", revisar)
    }
  }, [salir])

  const continuar = async () => {
    setError("")
    setRenovando(true)
    try {
      await renovarSesion()
      setRestante(milisegundosRestantes())
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo continuar la sesión")
    } finally {
      setRenovando(false)
    }
  }

  if (restante <= 0 || restante > AVISO_MS) return null

  const renovaciones = renovacionesRestantes()
  if (renovaciones === 0 && avisoVisto) {
    return (
      <p className="fixed inset-x-0 bottom-0 z-50 bg-foreground px-5 py-3 text-center text-background">
        Tu sesión se cierra en <span className="font-semibold tabular-nums">{reloj(restante)}</span>
      </p>
    )
  }

  return (
    <AlertDialog open>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {renovaciones ? "¿Quieres continuar tu sesión?" : "Tu sesión está por terminar"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {renovaciones
              ? `Si no eliges continuar, se cerrará y perderás lo que no hayas guardado. Puedes continuar ${renovaciones === 1 ? "1 vez" : `${renovaciones} veces`} más.`
              : "Ya la continuaste 2 veces. Guarda tus cambios ahora y después inicia sesión de nuevo."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <p className="text-center sm:text-left">
          Se cierra en <span className="text-3xl font-semibold tabular-nums">{reloj(restante)}</span>
        </p>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter>
          <Button variant="outline" onClick={() => salir("Sesión cerrada", "Cerraste tu sesión.")}>
            Cerrar sesión
          </Button>
          {renovaciones ? (
            <Button onClick={continuar} disabled={renovando}>
              {renovando ? "Renovando…" : "Continuar sesión"}
            </Button>
          ) : (
            <Button onClick={() => setAvisoVisto(true)}>Volver a mis cambios</Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
