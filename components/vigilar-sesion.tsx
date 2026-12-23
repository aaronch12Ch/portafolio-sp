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
import { haySesion, milisegundosRestantes } from "@/lib/auth"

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
  // El backend no alarga una sesión de más de 8 horas
  const [enElLimite, setEnElLimite] = useState(false)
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
      const ms = milisegundosRestantes()
      setRestante(ms)
      setEnElLimite(ms <= AVISO_MS)
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo continuar la sesión")
    } finally {
      setRenovando(false)
    }
  }

  return (
    <AlertDialog open={restante > 0 && restante <= AVISO_MS}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{enElLimite ? "Tu sesión está por terminar" : "¿Quieres continuar tu sesión?"}</AlertDialogTitle>
          <AlertDialogDescription>
            {enElLimite
              ? "Llegó al máximo de 8 horas. Guarda tus cambios e inicia sesión de nuevo."
              : "Si no eliges continuar, se cerrará y perderás lo que no hayas guardado."}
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
          {!enElLimite && (
            <Button onClick={continuar} disabled={renovando}>
              {renovando ? "Renovando…" : "Continuar sesión"}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
