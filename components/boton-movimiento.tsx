"use client"

import { Pause, Play } from "lucide-react"
import { cambiarMovimiento, useMovimiento } from "@/lib/movimiento"

export function BotonMovimiento() {
  const activo = useMovimiento()
  const texto = activo ? "Pausar movimiento" : "Activar movimiento"
  return (
    <button
      type="button"
      aria-label={texto}
      onClick={cambiarMovimiento}
      className="fixed right-4 bottom-4 z-30 flex h-11 items-center min-w-11 justify-center gap-2 rounded-md border border-input bg-background sm:px-4 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {activo ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      <span className="hidden sm:inline">{texto}</span>
    </button>
  )
}
