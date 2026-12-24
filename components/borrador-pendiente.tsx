"use client"

import { useState } from "react"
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
import { Button } from "@/components/ui/button"
import type { Borrador, Proyecto } from "@/lib/api"

const fecha = new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeStyle: "short" })

export const guardadoPor = (b: Borrador) => `Guardado por ${b.autor} el ${fecha.format(new Date(b.guardadoEn))}`

const siNo = (v?: boolean) => (v === false ? "No" : "Sí")

// Lo que cambiará para los visitantes al publicar
function diferencias(p: Proyecto, b: Borrador) {
  return [
    { campo: "Título", antes: p.nombreProyecto, ahora: b.nombreProyecto },
    { campo: "Descripción", antes: p.descripcionProyecto, ahora: b.descripcionProyecto },
    { campo: "Imagen", antes: p.urlImagen, ahora: b.urlImagen },
    { campo: "Enlace", antes: p.url, ahora: b.url },
    { campo: "Visible en el portafolio", antes: siNo(p.disponibleProyecto), ahora: siNo(b.disponibleProyecto) },
  ].filter((d) => d.antes !== d.ahora)
}

interface BorradorPendienteProps {
  proyecto: Proyecto
  borrador: Borrador
  onPublicar: (id: number) => Promise<void>
  onDescartar: (id: number) => Promise<void>
}

export function BorradorPendiente({ proyecto, borrador, onPublicar, onDescartar }: BorradorPendienteProps) {
  const [dialogo, setDialogo] = useState<"publicar" | "descartar" | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const publicar = dialogo === "publicar"

  const confirmar = async () => {
    setOcupado(true)
    await (publicar ? onPublicar : onDescartar)(proyecto.idProyecto)
    setOcupado(false)
  }

  return (
    <div className="mt-4 rounded-md border border-primary/50 p-4">
      <p className="font-medium text-primary">Tiene un borrador sin publicar</p>
      <p className="mt-1 text-sm text-muted-foreground wrap-anywhere">{guardadoPor(borrador)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" disabled={ocupado} onClick={() => setDialogo("publicar")}>Publicar borrador</Button>
        <Button size="sm" variant="ghost" disabled={ocupado} onClick={() => setDialogo("descartar")}>Descartar</Button>
      </div>

      <AlertDialog open={dialogo !== null} onOpenChange={() => setDialogo(null)}>
        <AlertDialogContent className="max-h-[85dvh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>{publicar ? "¿Publicar el borrador?" : "¿Descartar el borrador?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {publicar
                ? "Los visitantes verán estos cambios:"
                : "Se pierden los cambios sin publicar. Lo que ven los visitantes no cambia."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {publicar && (
            <dl className="space-y-3 text-sm">
              {diferencias(proyecto, borrador).map((d) => (
                <div key={d.campo}>
                  <dt className="font-medium">{d.campo}</dt>
                  <dd className="mt-1 text-muted-foreground wrap-anywhere">Antes: {d.antes}</dd>
                  <dd className="mt-1 wrap-anywhere">Ahora: {d.ahora}</dd>
                </div>
              ))}
            </dl>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmar}
              className={publicar ? undefined : "bg-destructive text-destructive-foreground hover:bg-destructive/90"}
            >
              {publicar ? "Publicar" : "Descartar borrador"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
