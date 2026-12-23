import { Titular } from "@/components/textos-animados"
import { Button } from "@/components/ui/button"
import type { Proyecto } from "@/lib/api"
import { getVideoUrl } from "@/lib/config"
import { cn } from "@/lib/utils"

// Algunos proyectos internos no tienen sitio público y su enlace es solo una imagen
const esImagen = (url: string) => /\.(jpe?g|png|webp|gif|svg|avif)(\?.*)?$/i.test(url)

export function ProjectCard({ proyecto, principal = false }: { proyecto: Proyecto; principal?: boolean }) {
  const { nombreProyecto, descripcionProyecto, urlImagen, url, s3VideoKey } = proyecto

  return (
    <article
      className={cn(
        "grid items-center gap-6",
        principal ? "lg:grid-cols-[1.7fr_1fr] lg:gap-12" : "md:grid-cols-[1fr_1.3fr] md:gap-10 lg:gap-16",
      )}
    >
      <img
        src={urlImagen || "/placeholder.svg"}
        alt=""
        loading="lazy"
        className="aparece h-auto max-h-[34rem] w-full rounded-lg bg-muted object-cover"
      />
      <div>
        <Titular
          nivel="h3"
          texto={nombreProyecto}
          className={cn("leading-tight", principal ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl")}
        />
        <p className="mt-4 max-w-[62ch] leading-relaxed text-muted-foreground">{descripcionProyecto}</p>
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
