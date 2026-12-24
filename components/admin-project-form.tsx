"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { guardadoPor } from "@/components/borrador-pendiente"
import { CampoImagen, type OrigenImagen } from "@/components/campo-imagen"
import { VideoDisplay } from "@/components/VideoDisplay"
import { Loader2, Upload, X } from "lucide-react"
import { subirImagen, type Proyecto, type CreateProyectoDto } from "@/lib/api"
import { esImagenPropia } from "@/lib/config"

interface AdminProjectFormProps {
  proyecto?: Proyecto
  onSubmit: (data: CreateProyectoDto & { videoFile?: File | null }, borrador: boolean) => Promise<void>
  onCancel?: () => void
}

export function AdminProjectForm({ proyecto, onSubmit, onCancel }: AdminProjectFormProps) {
  const [loading, setLoading] = useState(false)
  // Si hay un borrador, se sigue editando desde ahí
  const inicial = proyecto?.borrador ?? proyecto
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [formData, setFormData] = useState<CreateProyectoDto>({
    nombreProyecto: inicial?.nombreProyecto || "",
    descripcionProyecto: inicial?.descripcionProyecto || "",
    urlImagen: inicial?.urlImagen || "",
    url: inicial?.url || "",
    disponibleProyecto: inicial?.disponibleProyecto ?? true,
  })
  const [imageUrlError, setImageUrlError] = useState("")
  const [imagen, setImagen] = useState<File | null>(null)
  const [origenImagen, setOrigenImagen] = useState<OrigenImagen>(
    inicial && esImagenPropia(inicial.urlImagen) ? "archivo" : "enlace",
  )

  // El video no espera: se publica al subirlo. En un proyecto oculto nadie lo ve todavía.
  const videoImpideBorrador = !!videoFile && !!proyecto && proyecto.disponibleProyecto !== false

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const boton = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const borrador = boton?.value === "borrador"

    if (formData.urlImagen.startsWith("data:")) {
      setImageUrlError("Por favor ingresa una URL HTTP/HTTPS válida, no datos base64")
      return
    }

    setImageUrlError("")
    setLoading(true)
    try {
      let urlImagen = formData.urlImagen
      if (origenImagen === "archivo" && imagen) {
        try {
          urlImagen = await subirImagen(imagen)
        } catch (error) {
          setImageUrlError((error as Error).message)
          return
        }
        // Ya está subida: si falla lo que sigue, al reintentar no se sube otra vez
        setFormData((previos) => ({ ...previos, urlImagen }))
        setImagen(null)
      }
      // Enviar datos del proyecto + archivo de video (si existe)
      await onSubmit({
        ...formData,
        urlImagen,
        videoFile: videoFile,
      }, borrador)
    } finally {
      setLoading(false)
    }
  }

  const handleImageUrlChange = (value: string) => {
    setFormData({ ...formData, urlImagen: value })
    if (value.startsWith("data:")) {
      setImageUrlError("No se permiten datos base64. Usa una URL HTTP/HTTPS")
    } else {
      setImageUrlError("")
    }
  }

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setVideoFile(file)
  }

  const handleRemoveVideo = () => {
    setVideoFile(null)
    // Limpiar el input file
    const input = document.getElementById("videoFile") as HTMLInputElement
    if (input) input.value = ""
  }

  const handleDisponibleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, disponibleProyecto: e.target.checked })
  }

  return (
        <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
          {proyecto?.borrador && (
            <div className="rounded-md border border-primary/50 p-4">
              <p className="font-medium text-primary">Estás editando un borrador</p>
              <p className="mt-1 text-sm text-muted-foreground">Los visitantes no ven estos cambios.</p>
              <p className="mt-1 text-sm text-muted-foreground wrap-anywhere">{guardadoPor(proyecto.borrador)}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="nombreProyecto">Título</Label>
            <Input
              id="nombreProyecto"
              value={formData.nombreProyecto}
              onChange={(e) => setFormData({ ...formData, nombreProyecto: e.target.value })}
              required
              disabled={loading}
              placeholder="Nombre del proyecto"
              maxLength={255}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcionProyecto">Descripción</Label>
            <Textarea
              id="descripcionProyecto"
              value={formData.descripcionProyecto}
              onChange={(e) => setFormData({ ...formData, descripcionProyecto: e.target.value })}
              required
              disabled={loading}
              placeholder="Describe el proyecto"
              rows={4}
              maxLength={500}
            />
            <p className="text-sm text-muted-foreground text-right">
              {formData.descripcionProyecto.length}/500
            </p>
          </div>

          <CampoImagen
            origen={origenImagen}
            url={formData.urlImagen}
            archivo={imagen}
            error={imageUrlError}
            disabled={loading}
            onOrigen={setOrigenImagen}
            onUrl={handleImageUrlChange}
            onArchivo={setImagen}
            onError={setImageUrlError}
          />

          <div className="space-y-2">
            <Label htmlFor="url">Enlace del Proyecto</Label>
            <Input
              id="url"
              type="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              required
              disabled={loading}
              placeholder="https://proyecto.com"
              maxLength={255}
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <Input
              id="disponibleProyecto"
              type="checkbox"
              checked={formData.disponibleProyecto}
              onChange={handleDisponibleChange}
              disabled={loading}
              className="h-5 w-5 accent-primary"
            />
            <Label htmlFor="disponibleProyecto">Visible en el portafolio</Label>
          </div>

          {/* Video actual (si existe en modo edición) */}
          {proyecto?.s3VideoKey && (
            <div className="space-y-2">
              <Label>Video actual</Label>
              <VideoDisplay s3VideoKey={proyecto.s3VideoKey} />
              <p className="text-sm text-muted-foreground">
                Si subes un nuevo video, este reemplazará al actual automáticamente.
              </p>
            </div>
          )}

          {/* Subir nuevo video */}
          <div className="space-y-2">
            <Label htmlFor="videoFile">
              {proyecto ? "Cambiar video (opcional)" : "Subir video (opcional)"}
            </Label>

            {!videoFile ? (
              <div className="flex items-center gap-2">
                <Input
                  id="videoFile"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileChange}
                  disabled={loading}
                  className="flex-1"
                />
                <Upload className="h-5 w-5 text-muted-foreground" />
              </div>
            ) : (
              <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                <div className="flex-1">
                  <p className="text-sm font-medium">{videoFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRemoveVideo}
                  disabled={loading}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            <p className="text-sm text-muted-foreground">
              Formatos soportados: MP4, WebM, AVI. Máximo recomendado: 100MB
            </p>
          </div>

          {videoImpideBorrador && (
            <p role="status" className="text-sm text-muted-foreground">
              Un video se publica al momento, así que no se puede guardar en un borrador. Quítalo para guardar el borrador.
            </p>
          )}
          <div className="flex flex-col gap-3 pt-4 sm:flex-row">
            <Button type="submit" disabled={loading} className="sm:flex-1">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : proyecto ? (
                "Publicar cambios"
              ) : (
                "Crear proyecto"
              )}
            </Button>
            <Button type="submit" value="borrador" variant="outline" disabled={loading || videoImpideBorrador}>
              Guardar borrador
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
                Cancelar
              </Button>
            )}
          </div>
        </form>
  )
}