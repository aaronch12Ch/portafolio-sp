import { Titular } from "@/components/textos-animados"
import { Button } from "@/components/ui/button"
import type { Proyecto } from "@/lib/api"
import { getVideoUrl } from "@/lib/config"
import { cn } from "@/lib/utils"

// Algunos proyectos internos no tienen sitio público y su enlace es solo una imagen
const esImagen = (url: string) => /\.(jpe?g|png|webp|gif|svg|avif)(\?.*)?$/i.test(url)

/** Un proyecto sobre la línea central: tarjeta a un lado e imagen al otro. */
export function ProjectCard({ proyecto, invertida }: { proyecto: Proyecto; invertida: boolean }) {
  const { nombreProyecto, descripcionProyecto, urlImagen, url, s3VideoKey } = proyecto

  return (
    <article className="relative grid items-center gap-5 pl-9 lg:grid-cols-2 lg:gap-28 lg:pl-0">
      <span
        aria-hidden="true"
        className="nodo absolute top-2 left-0 h-5 w-5 rounded-full border-4 border-background bg-primary ring-2 ring-primary lg:top-1/2 lg:left-1/2 lg:-mt-2.5 lg:-ml-2.5"
      />
      <img
        src={urlImagen || "/placeholder.svg"}
        alt=""
        loading="lazy"
        className={cn("aparece max-h-[24rem] w-full rounded-lg bg-muted object-cover", invertida && "lg:order-2")}
      />
      <div className={cn("tarjeta rounded-lg border bg-card p-6 sm:p-8", invertida ? "desde-izquierda" : "desde-derecha")}>
        <Titular nivel="h3" texto={nombreProyecto} className="text-2xl leading-tight sm:text-3xl" />
        <p className="mt-4 leading-relaxed text-muted-foreground">{descripcionProyecto}</p>
        <div className="mt-6 flex flex-wrap gap-3 empty:hidden">
          {!esImagen(url) && (
            <Button asChild variant="outline">
              <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir proyecto: ${nombreProyecto}`}>
                Abrir proyecto
              </a>
            </Button>
          )}
          {s3VideoKey && (
            <Button asChild>
              <a
                href={getVideoUrl(s3VideoKey)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ver video: ${nombreProyecto}`}
              >
                Ver video
              </a>
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
