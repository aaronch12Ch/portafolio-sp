"use client"

import { type CSSProperties, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const indice = (i: number) => ({ "--i": i }) as CSSProperties

// Marca el elemento cuando entra en pantalla; las animaciones están en globals.css
function useAlVerse<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const elemento = ref.current
    if (!elemento) return
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return
        elemento.dataset.visto = "si"
        observador.disconnect()
      },
      { threshold: 0.25 },
    )
    observador.observe(elemento)
    return () => observador.disconnect()
  }, [])
  return ref
}

/** Título cuyas letras se levantan una por una al aparecer. */
export function Titular({ texto, nivel: Nivel = "h2", className }: { texto: string; nivel?: "h2" | "h3"; className?: string }) {
  const ref = useAlVerse<HTMLHeadingElement>()
  let n = 0
  return (
    <Nivel ref={ref} className={cn("titular font-semibold", className)}>
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {texto.trim().split(/\s+/).map((palabra, p) => (
          <span key={p}>
            {p > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {[...palabra].map((letra, i) => (
                <span key={i} className="letra" style={indice(n++)}>{letra}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </Nivel>
  )
}

/** Frase con una palabra que va cambiando. Sin movimiento se lee la frase completa. */
export function PalabraRotativa({ inicio, palabras, completa }: { inicio: string; palabras: string[]; completa: string }) {
  return (
    <p className="text-3xl sm:text-4xl font-semibold leading-tight">
      {inicio} <span className="rotativa-completa text-primary">{completa}</span>
      <span aria-hidden="true" className="rotativa text-primary">
        {palabras.map((palabra, i) => (
          <span key={palabra} style={indice(i)}>{palabra}</span>
        ))}
      </span>
    </p>
  )
}

/** Banda de texto que se desplaza sin fin. Es decorativa: su contenido está en Tecnologías. */
export function Cinta({ textos }: { textos: string[] }) {
  return (
    <div aria-hidden="true" className="overflow-hidden border-y bg-background py-5 sm:py-7">
      <div className="cinta flex w-max">
        {[0, 1].map((copia) => (
          <div key={copia} className="flex shrink-0">
            {textos.map((texto, i) => (
              <span
                key={texto}
                className={cn("px-5 sm:px-8 text-4xl sm:text-6xl font-semibold whitespace-nowrap", i % 2 && "contorno")}
              >
                {texto}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Párrafo cuyas palabras se encienden a medida que se baja por la página. */
export function TextoEncendido({ texto, className }: { texto: string; className?: string }) {
  return (
    <p className={cn("encendido", className)}>
      {texto.split(" ").map((palabra, i) => (
        <span key={i} style={indice(i)}>{palabra} </span>
      ))}
    </p>
  )
}

/** Texto cuyas letras hacen una ola al pasar el ratón o al enfocarlo. */
export function Ola({ texto }: { texto: string }) {
  return (
    <>
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true" className="ola">
        {[...texto].map((letra, i) => (
          <span key={i} style={indice(i)}>{letra}</span>
        ))}
      </span>
    </>
  )
}
