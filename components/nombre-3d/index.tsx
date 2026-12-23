"use client"

import { useEffect, useRef, useState } from "react"
import { useMovimiento } from "@/lib/movimiento"
import { cn } from "@/lib/utils"

// El título es texto normal; las letras 3D lo cubren cuando están listas.
// Sin WebGL, sin JavaScript o para un lector de pantalla queda el texto.
export function Nombre3D() {
  const lienzo = useRef<HTMLDivElement>(null)
  const [listo, setListo] = useState(false)
  const movimiento = useMovimiento()

  useEffect(() => {
    let desmontado = false
    let limpiar = () => {}
    import("./escena")
      .then(({ crearEscena }) => {
        if (desmontado || !lienzo.current) return
        limpiar = crearEscena(lienzo.current, movimiento)
        setListo(true)
      })
      .catch(() => {})
    return () => {
      desmontado = true
      limpiar()
    }
  }, [movimiento])

  return (
    <div className="relative aspect-[1.75] max-w-[42rem]">
      <h1
        className={cn(
          "absolute inset-0 flex flex-col justify-center text-[clamp(3.5rem,17cqw,8rem)] lg:text-[clamp(4rem,9cqw,8rem)] font-bold leading-[0.95]",
          listo && "opacity-0",
        )}
      >
        <span>Aarón </span>
        <span>Córdova</span>
      </h1>
      {/* 40 % más grande que el hueco: deja sitio al giro */}
      <div ref={lienzo} aria-hidden="true" className="pointer-events-none absolute left-[-20%] top-[-20%] h-[140%] w-[140%]" />
    </div>
  )
}
