"use client"

import { useEffect, useState } from "react"
import { ProjectCard } from "@/components/project-card"
import { getProyectosPublicos, type Proyecto } from "@/lib/api"

const TECNOLOGIAS = {
  Frontend: ["Angular", "React", "Next.js", "TypeScript", "Tailwind CSS"],
  Backend: [".NET", "Spring Boot", "Node.js"],
  Datos: ["SQL Server", "PostgreSQL"],
  Entrega: ["Docker", "AWS", "Git"],
}

// Proyectos cuya descripción nombra la tecnología como palabra completa
function dondeSeUso(tecnologia: string, proyectos: Proyecto[]): string[] {
  const nombre = tecnologia.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const patron = new RegExp(`(^|[^\\p{L}\\p{N}])${nombre}($|[^\\p{L}\\p{N}])`, "iu")
  return proyectos.filter((p) => patron.test(p.descripcionProyecto)).map((p) => p.nombreProyecto.trim())
}

export function Trabajo() {
  const [proyectos, setProyectos] = useState<Proyecto[]>([])
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando")

  const cargar = () =>
    getProyectosPublicos().then(
      (lista) => {
        setProyectos(lista)
        setEstado("listo")
      },
      () => setEstado("error"),
    )

  useEffect(() => {
    cargar()
  }, [])

  return (
    <>
      <section id="proyectos" className="contenedor py-20 lg:py-28">
        <h2 className="text-4xl sm:text-5xl font-semibold">Proyectos</h2>

        <div aria-live="polite" className="mt-6 text-lg text-muted-foreground">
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

        <div className="mt-10 space-y-20 lg:space-y-28">
          {proyectos.map((proyecto, i) => (
            <ProjectCard key={`${i}-${proyecto.nombreProyecto}`} proyecto={proyecto} principal={i === 0} />
          ))}
        </div>
      </section>

      <section id="tecnologias" className="bg-secondary">
        <div className="contenedor py-20 lg:py-28">
          <h2 className="text-4xl sm:text-5xl font-semibold">Tecnologías</h2>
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
