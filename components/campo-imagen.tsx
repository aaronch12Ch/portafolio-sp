"use client"

import type React from "react"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { leerComoUrl, prepararImagen } from "@/lib/imagen"
import { Loader2 } from "lucide-react"

export type OrigenImagen = "enlace" | "archivo"

interface CampoImagenProps {
  origen: OrigenImagen
  url: string
  archivo: File | null
  error: string
  disabled: boolean
  onOrigen: (origen: OrigenImagen) => void
  onUrl: (url: string) => void
  onArchivo: (archivo: File | null) => void
  onError: (error: string) => void
}

// La imagen del proyecto: el enlace a una que ya está en internet o un archivo propio.
// El archivo se sube al guardar, no al elegirlo.
export function CampoImagen({
  origen, url, archivo, error, disabled, onOrigen, onUrl, onArchivo, onError,
}: CampoImagenProps) {
  const [preparando, setPreparando] = useState(false)
  const [vistaArchivo, setVistaArchivo] = useState("")
  const [vistaUrl, setVistaUrl] = useState(url)
  // Si se elige otra imagen antes de terminar con la primera, vale la última
  const eleccion = useRef(0)

  const elegir = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const campo = e.target
    const elegido = campo.files?.[0]
    campo.setCustomValidity("")
    const actual = ++eleccion.current
    onArchivo(null)
    setVistaArchivo("")
    onError("")
    if (!elegido) return
    // Impide guardar el proyecto con la imagen anterior mientras se prepara esta
    campo.setCustomValidity("Espera a que termine de prepararse la imagen.")
    setPreparando(true)
    try {
      const lista = await prepararImagen(elegido)
      const vista = await leerComoUrl(lista)
      if (actual !== eleccion.current) return
      onArchivo(lista)
      setVistaArchivo(vista)
    } catch (err) {
      if (actual !== eleccion.current) return
      campo.value = ""
      onError((err as Error).message)
    } finally {
      if (actual === eleccion.current) {
        campo.setCustomValidity("")
        setPreparando(false)
      }
    }
  }

  const cambiarOrigen = (nuevo: OrigenImagen) => {
    if (nuevo === origen) return
    // El selector de archivos se vacía al ocultarse
    eleccion.current++
    setPreparando(false)
    setVistaArchivo("")
    onArchivo(null)
    onError("")
    setVistaUrl(url)
    onOrigen(nuevo)
  }

  const vista = archivo ? vistaArchivo : origen === "archivo" ? url : vistaUrl

  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="mb-2 text-sm font-medium">Imagen</legend>
      <div className="flex flex-wrap gap-2">
        {([["enlace", "Usar un enlace"], ["archivo", "Subir un archivo"]] as const).map(([valor, texto]) => (
          <Button
            key={valor}
            type="button"
            size="sm"
            variant={origen === valor ? "default" : "outline"}
            aria-pressed={origen === valor}
            onClick={() => cambiarOrigen(valor)}
          >
            {texto}
          </Button>
        ))}
      </div>

      {origen === "enlace" ? (
        <div className="space-y-2">
          <Label htmlFor="urlImagen">Enlace de la imagen</Label>
          <Input
            id="urlImagen"
            type="url"
            value={url}
            onChange={(e) => onUrl(e.target.value)}
            onBlur={() => setVistaUrl(url)}
            required
            placeholder="https://ejemplo.com/imagen.jpg"
            maxLength={255}
            aria-invalid={!!error}
            aria-describedby="ayudaImagen"
          />
          <p id="ayudaImagen" className="text-sm text-muted-foreground">Debe comenzar con http:// o https://</p>
        </div>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="archivoImagen">{url ? "Cambiar la imagen" : "Elige una imagen"}</Label>
          <Input
            id="archivoImagen"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            onChange={elegir}
            required={!url}
            aria-invalid={!!error}
            aria-describedby="ayudaImagen"
          />
          <p id="ayudaImagen" className="text-sm text-muted-foreground">
            JPG, PNG, WebP, GIF o AVIF, de hasta 5 MB. Se sube al guardar.
          </p>
        </div>
      )}

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {preparando && (
        <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Preparando la imagen…
        </p>
      )}
      {!preparando && /^(https?:|data:image\/)/i.test(vista) && (
        <img
          src={vista}
          alt="Vista previa de la imagen"
          className="aspect-[16/10] w-full max-w-xs rounded-md bg-white object-contain"
        />
      )}
    </fieldset>
  )
}
