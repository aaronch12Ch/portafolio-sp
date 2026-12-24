"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { BorradorPendiente } from "@/components/borrador-pendiente"
import { Pencil, Trash2, VideoOff } from "lucide-react"
import type { Proyecto } from "@/lib/api"

interface AdminProjectListProps {
  proyectos: Proyecto[]
  puedeEliminar: boolean
  onEdit: (proyecto: Proyecto) => void
  onDelete: (id: number) => Promise<void>
  onDeleteVideo: (id: number) => Promise<void>
  onPublicarBorrador: (id: number) => Promise<void>
  onDescartarBorrador: (id: number) => Promise<void>
}

export function AdminProjectList({
  proyectos,
  puedeEliminar,
  onEdit,
  onDelete,
  onDeleteVideo,
  onPublicarBorrador,
  onDescartarBorrador,
}: AdminProjectListProps) {
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [deleteVideoId, setDeleteVideoId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  const cerrarDialogo = () => {
    setDeleteId(null)
    setDeleteVideoId(null)
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      if (deleteId !== null) await onDelete(deleteId)
      else if (deleteVideoId !== null) await onDeleteVideo(deleteVideoId)
      cerrarDialogo()
    } finally {
      setDeleting(false)
    }
  }

  if (proyectos.length === 0) {
    return <p className="border-y py-12 text-lg text-muted-foreground">Aún no hay proyectos.</p>
  }

  return (
    <>
      <ul className="divide-y border-y">
        {proyectos.map((proyecto) => (
          <li key={proyecto.idProyecto} className="flex flex-col gap-5 py-6 sm:flex-row">
            <img
              src={proyecto.urlImagen || "/placeholder.svg"}
              alt=""
              loading="lazy"
              className="aspect-[16/10] w-full shrink-0 self-start rounded-md bg-white object-contain sm:w-48"
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-semibold">{proyecto.nombreProyecto}</h2>
              {proyecto.disponibleProyecto === false && (
                <p className="mt-1 font-medium text-destructive">Oculto en el portafolio</p>
              )}
              <p className="mt-2 line-clamp-2 text-muted-foreground">{proyecto.descripcionProyecto}</p>
              <a
                href={proyecto.url}
                target="_blank"
                rel="noopener noreferrer"
                className="enlace mt-2 block w-fit max-w-full truncate text-primary"
              >
                {proyecto.url}
              </a>
              {proyecto.borrador && (
                <BorradorPendiente
                  proyecto={proyecto}
                  borrador={proyecto.borrador}
                  onPublicar={onPublicarBorrador}
                  onDescartar={onDescartarBorrador}
                />
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => onEdit(proyecto)}>
                  <Pencil className="h-4 w-4" />
                  Editar
                </Button>
                {proyecto.s3VideoKey && (
                  <Button size="sm" variant="outline" onClick={() => setDeleteVideoId(proyecto.idProyecto)}>
                    <VideoOff className="h-4 w-4" />
                    Eliminar video
                  </Button>
                )}
                {puedeEliminar && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeleteId(proyecto.idProyecto)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Eliminar proyecto
                  </Button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <AlertDialog open={deleteId !== null || deleteVideoId !== null} onOpenChange={cerrarDialogo}>
        <AlertDialogContent >
          <AlertDialogHeader>
            <AlertDialogTitle>{deleteVideoId !== null ? "¿Eliminar el video?" : "¿Enviar el proyecto a la papelera?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteVideoId !== null
                ? "El video se borra para siempre. El proyecto se conserva."
                : "Deja de verse en tu portafolio. Puedes restaurarlo desde la papelera cuando quieras."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Eliminando..." : deleteVideoId !== null ? "Eliminar video" : "Enviar a la papelera"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}