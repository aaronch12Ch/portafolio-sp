"use client"

import { useEffect, useState } from "react"
import { ProjectCard } from "@/components/project-card"
import { Titular } from "@/components/textos-animados"
import { TECNOLOGIAS } from "@/lib/tecnologias"
import { getProyectosPublicos, type Proyecto } from "@/lib/api"

// Proyectos cuya descripción nombra la tecnología como palabra completa
function dondeSeUso(tecnologia: string, proyectos: Proyecto[]): string[] {
  const nombre = tecnologia.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const patron = new RegExp(`(^|[^\\p{L}\\p{N}])${nombre}($|[^\\p{L}\\p{N}])`, "iu")
  return proyectos.filter((p) => patron.test(p.descripcionProyecto)).map((p) => p.nombreProyecto.trim())
}

export function Trabajo({ guardados }: { guardados: Proyecto[] | null }) {
  const [proyectos, setProyectos] = useState<Proyecto[]>(guardados ?? [])
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">(guardados ? "listo" : "cargando")

  const cargar = () =>
    getProyectosPublicos().then(
      (lista) => {
        setProyectos(lista)
        setEstado("listo")
      },
      // Si ya se ven los guardados, no hace falta avisar
      () => setEstado((actual) => (actual === "listo" ? actual : "error")),
    )

  // También con guardados: trae los últimos cambios y despierta al backend
  useEffect(() => {
    cargar()
  }, [])

  return (
    <>
      <section id="proyectos" className="contenedor py-20 lg:py-28">
        <Titular texto="Proyectos" className="text-center text-6xl sm:text-8xl" />

        <div aria-live="polite" className="mt-6 text-center text-lg text-muted-foreground">
          {estado === "cargando" && "Cargando proyectos. La primera carga puede tardar un par de minutos."}
          {estado === "listo" && proyectos.length === 0 && "Aún no hay proyectos publicados."}
          {estado === "error" && (
            <>
              No se pudieron cargar los proyectos.{" "}
              <button
                type="button"
                className="enlace text-primary"
                onClick={() => {
                  setEstado("cargando")
                  cargar()
                }}
              >
                Cargar proyectos otra vez
              </button>
            </>
          )}
        </div>

        <div className="recorrido relative mt-10 space-y-16 lg:space-y-24">
          {proyectos.length > 0 && (
            <span
              aria-hidden="true"
              className="linea absolute inset-y-0 left-[9px] w-0.5 origin-top bg-primary lg:left-1/2 lg:-ml-px"
            />
          )}
          {proyectos.map((proyecto, i) => (
            <ProjectCard key={`${i}-${proyecto.nombreProyecto}`} proyecto={proyecto} invertida={i % 2 === 0} />
          ))}
        </div>
      </section>

      <section id="tecnologias" className="border-t bg-card">
        <div className="contenedor py-20 lg:py-28">
          <Titular texto="Tecnologías" className="text-center text-5xl sm:text-7xl" />
          <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(TECNOLOGIAS).map(([grupo, lista]) => (
              <div key={grupo}>
                <h3 className="text-muted-foreground">{grupo}</h3>
                <ul className="mt-4 space-y-4">
                  {lista.map((tecnologia) => {
                    const usos = dondeSeUso(tecnologia, proyectos)
                    return (
                      <li key={tecnologia}>
                        <span className="text-2xl font-semibold">{tecnologia}</span>
                        {usos.length > 0 && (
                          <span className="block text-muted-foreground">Usado en: {usos.join(", ")}</span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
