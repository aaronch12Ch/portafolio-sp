"use client"

import { useEffect, useRef } from "react"
import { useMovimiento } from "@/lib/movimiento"

const ALCANCE = 150 // distancia máxima entre dos puntos unidos
const ALCANCE_PUNTERO = 210
const AREA_POR_PUNTO = 13_000
const MAXIMO = 120

type Punto = { x: number; y: number; vx: number; vy: number; r: number }

/** Fondo fijo de puntos que flotan y se unen con líneas, también con el puntero. */
export function Constelacion() {
  const ref = useRef<HTMLCanvasElement>(null)
  const movimiento = useMovimiento()

  useEffect(() => {
    const lienzo = ref.current
    const ctx = lienzo?.getContext("2d")
    if (!lienzo || !ctx) return

    let ancho = 0
    let alto = 0
    let cuadro = 0
    let antes = 0
    let puntos: Punto[] = []
    let puntero: { x: number; y: number } | null = null

    const linea = (a: { x: number; y: number }, b: { x: number; y: number }, color: string, fuerza: number) => {
      ctx.strokeStyle = `rgba(${color},${fuerza})`
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }

    const pintar = () => {
      ctx.clearRect(0, 0, ancho, alto)
      puntos.forEach((a, i) => {
        for (let j = i + 1; j < puntos.length; j++) {
          const d = Math.hypot(a.x - puntos[j].x, a.y - puntos[j].y)
          if (d < ALCANCE) linea(a, puntos[j], "168,172,184", (1 - d / ALCANCE) * 0.55)
        }
        if (puntero) {
          const d = Math.hypot(a.x - puntero.x, a.y - puntero.y)
          if (d < ALCANCE_PUNTERO) linea(a, puntero, "107,155,255", 1 - d / ALCANCE_PUNTERO)
        }
      })
      ctx.fillStyle = "rgba(200,205,218,0.75)"
      for (const p of puntos) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const avanzar = (ahora: number) => {
      // Tope de 50 ms: al volver a la pestaña los puntos no dan un salto
      const dt = Math.min(ahora - antes, 50) / 1000
      antes = ahora
      for (const p of puntos) {
        p.x += p.vx * dt
        p.y += p.vy * dt
        if (p.x < 0 || p.x > ancho) p.vx = Math.abs(p.vx) * (p.x < 0 ? 1 : -1)
        if (p.y < 0 || p.y > alto) p.vy = Math.abs(p.vy) * (p.y < 0 ? 1 : -1)
      }
      pintar()
      cuadro = requestAnimationFrame(avanzar)
    }

    const ajustar = () => {
      const { clientWidth, clientHeight } = lienzo
      const escala = Math.min(devicePixelRatio, 2)
      // Conserva los puntos y los reparte en el nuevo tamaño
      for (const p of puntos) {
        p.x *= clientWidth / ancho
        p.y *= clientHeight / alto
      }
      ancho = clientWidth
      alto = clientHeight
      lienzo.width = ancho * escala
      lienzo.height = alto * escala
      ctx.scale(escala, escala)
      const cuantos = Math.min(MAXIMO, Math.round((ancho * alto) / AREA_POR_PUNTO))
      puntos.length = Math.min(puntos.length, cuantos)
      while (puntos.length < cuantos) {
        const angulo = Math.random() * Math.PI * 2
        const rapidez = 14 + Math.random() * 22
        puntos.push({
          x: Math.random() * ancho,
          y: Math.random() * alto,
          vx: Math.cos(angulo) * rapidez,
          vy: Math.sin(angulo) * rapidez,
          r: 1.2 + Math.random() * 1.3,
        })
      }
      pintar()
    }

    const alMover = (e: PointerEvent) => {
      puntero = { x: e.clientX, y: e.clientY }
    }
    const alSalir = () => {
      puntero = null
    }

    const tamano = new ResizeObserver(ajustar)
    tamano.observe(lienzo)
    if (movimiento) {
      cuadro = requestAnimationFrame(avanzar)
      addEventListener("pointermove", alMover, { passive: true })
      document.documentElement.addEventListener("pointerleave", alSalir)
    }
    return () => {
      cancelAnimationFrame(cuadro)
      tamano.disconnect()
      removeEventListener("pointermove", alMover)
      document.documentElement.removeEventListener("pointerleave", alSalir)
    }
  }, [movimiento])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full" />
}
