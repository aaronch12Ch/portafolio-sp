"use client"

import { useCallback, useEffect, useState } from "react"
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
import { useToast } from "@/hooks/use-toast"
import { eliminarParaSiempre, getPapelera, restaurarProyecto, type Proyecto } from "@/lib/api"
import { RotateCcw, Trash2 } from "lucide-react"

const fecha = new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeStyle: "short" })

export function AdminPapelera({ onRestaurado }: { onRestaurado: () => void }) {
  const [proyectos, setProyectos] = useState<Proyecto[] | null>(null)
  const [error, setError] = useState("")
  const [ocupado, setOcupado] = useState(false)
  const [porBorrar, setPorBorrar] = useState<Proyecto | null>(null)
  const { toast } = useToast()

  const cargar = useCallback(async () => {
    try {
      setProyectos(await getPapelera())
      setError("")
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  // Ejecuta la acción, avisa del resultado y vuelve a pedir la lista
  const aplicar = async (accion: () => Promise<void>, exito: string) => {
    setOcupado(true)
    try {
      await accion()
      toast({ title: "Listo", description: exito })
    } catch (e) {
      toast({ title: "Error", description: (e as Error).message, variant: "destructive" })
    }
    await cargar()
    setOcupado(false)
  }

  const restaurar = (p: Proyecto) =>
    aplicar(
      async () => {
        await restaurarProyecto(p.idProyecto)
        onRestaurado()
      },
      p.disponibleProyecto === false
        ? `${p.nombreProyecto} volvió a tu lista. Sigue oculto en el portafolio.`
        : `${p.nombreProyecto} volvió a tu portafolio.`,
    )

  if (error) {
    return (
      <div role="alert">
        <p className="text-destructive">{error}</p>
        <Button variant="outline" className="mt-3" onClick={cargar}>Reintentar</Button>
      </div>
    )
  }
  if (!proyectos) return <p role="status" className="text-muted-foreground">Cargando…</p>
  if (proyectos.length === 0) {
    return <p className="border-y py-12 text-lg text-muted-foreground">La papelera está vacía.</p>
  }

  return (
    <>
      <p className="mb-6 max-w-2xl text-muted-foreground">
        Estos proyectos no se ven en tu portafolio. Se quedan aquí hasta que los restaures o los borres.
      </p>
      <ul className="divide-y border-y">
        {proyectos.map((p) => (
          <li key={p.idProyecto} className="flex flex-col gap-5 py-6 sm:flex-row">
            <img
              src={p.urlImagen || "/placeholder.svg"}
              alt=""
              loading="lazy"
              className="aspect-[16/10] w-full shrink-0 self-start rounded-md bg-white object-contain sm:w-48"
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-semibold wrap-anywhere">{p.nombreProyecto}</h2>
              {p.eliminadoEn && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Eliminado el <time dateTime={p.eliminadoEn}>{fecha.format(new Date(p.eliminadoEn))}</time>
                </p>
              )}
              <p className="mt-2 line-clamp-2 text-muted-foreground wrap-anywhere">{p.descripcionProyecto}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" disabled={ocupado} onClick={() => restaurar(p)}>
                  <RotateCcw className="h-4 w-4" />
                  Restaurar
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={ocupado}
                  className="text-destructive hover:text-destructive"
                  onClick={() => setPorBorrar(p)}
                >
                  <Trash2 className="h-4 w-4" />
                  Borrar para siempre
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <AlertDialog open={porBorrar !== null} onOpenChange={() => setPorBorrar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Borrar {porBorrar?.nombreProyecto.trim()} para siempre?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borran sus datos{porBorrar?.s3VideoKey ? " y su video" : ""}. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const p = porBorrar
                if (p) aplicar(() => eliminarParaSiempre(p.idProyecto), `${p.nombreProyecto} se borró para siempre.`)
              }}
            >
              Borrar para siempre
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
