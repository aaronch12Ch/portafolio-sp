"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { VigilarSesion } from "@/components/vigilar-sesion"
import { Navbar } from "@/components/navbar"
import { AdminProjectForm } from "@/components/admin-project-form"
import { CambiarContrasena } from "@/components/cambiar-contrasena"
import { AdminProjectList } from "@/components/admin-project-list"
import { AdminHistorial } from "@/components/admin-historial"
import { AdminPapelera } from "@/components/admin-papelera"
import { AdminUsuarios } from "@/components/admin-usuarios"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { getPermisos, getUser } from "@/lib/auth"
import {
  actualizarCopia,
  getProyectosAdmin,
  createProyecto,
  crearBorrador,
  descartarBorrador,
  guardarBorrador,
  publicarBorrador,
  updateProyecto,
  uploadVideoToProyecto,
  deleteVideoFromProyecto,
  deleteProyecto,
} from "@/lib/api"
import type { Proyecto, CreateProyectoDto } from "@/lib/api"
import { Loader2, Plus, ArrowLeft, History, Trash2, Users } from "lucide-react"

export default function AdminPage() {
  const [proyectos, setProyectos] = useState<Proyecto[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProyecto, setEditingProyecto] = useState<Proyecto | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [showContrasena, setShowContrasena] = useState(false)
  const [showUsuarios, setShowUsuarios] = useState(false)
  const [showHistorial, setShowHistorial] = useState(false)
  const [showPapelera, setShowPapelera] = useState(false)
  const [permisos, setPermisos] = useState<ReturnType<typeof getPermisos>>(null)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const user = getUser()
    if (!user) {
      router.replace("/login")
      return
    }
    const actuales = getPermisos()
    if (!actuales) {
      toast({
        title: "Acceso denegado",
        description: "No tienes permisos para acceder a esta página",
        variant: "destructive",
      })
      router.push("/")
      return
    }
    setPermisos(actuales)
    loadProyectos()
  }, [router, toast])

  const loadProyectos = async () => {
    try {
      setProyectos(await getProyectosAdmin())
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const trasCambio = () => {
    loadProyectos()
    actualizarCopia()
  }

  // El proyecto y su video se guardan por separado. Si solo falla el video, el
  // proyecto ya está guardado: se avisa sin repetir el formulario (evita duplicados).
  const guardar = async (
    { videoFile, ...datos }: CreateProyectoDto & { videoFile?: File | null },
    guardarDatos: (datos: CreateProyectoDto) => Promise<Proyecto>,
    mensajeExito: string,
  ) => {
    try {
      const guardado = await guardarDatos(datos)
      let errorVideo = ""
      if (videoFile) {
        try {
          await uploadVideoToProyecto(guardado.idProyecto, videoFile)
        } catch (error: any) {
          errorVideo = error.message
        }
      }
      if (errorVideo) {
        toast({
          title: "Proyecto guardado, pero el video no se subió",
          description: errorVideo,
          variant: "destructive",
        })
      } else {
        toast({ title: "Éxito", description: mensajeExito })
      }
      setShowForm(false)
      setEditingProyecto(null)
      trasCambio()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  const handleCreate = (data: CreateProyectoDto & { videoFile?: File | null }, borrador: boolean) =>
    borrador
      ? guardar(data, crearBorrador, "Borrador guardado. Nadie lo ve hasta que lo publiques.")
      : guardar(data, createProyecto, "Proyecto creado correctamente")

  const handleUpdate = async (data: CreateProyectoDto & { videoFile?: File | null }, borrador: boolean) => {
    if (!editingProyecto) return
    const id = editingProyecto.idProyecto
    await (borrador
      ? guardar(data, (datos) => guardarBorrador(id, datos), "Borrador guardado. Los visitantes no ven estos cambios todavía.")
      : guardar(data, (datos) => updateProyecto(id, datos), "Cambios publicados"))
  }

  const conBorrador = async (accion: () => Promise<void>, exito: string) => {
    try {
      await accion()
      toast({ title: "Éxito", description: exito })
      trasCambio()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteProyecto(id)
      toast({ title: "Éxito", description: "Proyecto enviado a la papelera" })
      trasCambio()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  const handleDeleteVideo = async (id: number) => {
    try {
      await deleteVideoFromProyecto(id)
      toast({ title: "Éxito", description: "Video eliminado" })
      trasCambio()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gap-3 text-lg text-muted-foreground" role="status">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        Cargando tus proyectos
      </div>
    )
  }

  const ocultos = proyectos.filter((p) => p.disponibleProyecto === false).length
  const enLista = !showForm && !editingProyecto && !showContrasena && !showUsuarios && !showHistorial && !showPapelera
  const volver = () => {
    setShowForm(false)
    setEditingProyecto(null)
    setShowContrasena(false)
    setShowUsuarios(false)
    setShowHistorial(false)
    setShowPapelera(false)
  }
  const titulo = showContrasena
    ? "Cambiar contraseña"
    : showUsuarios
      ? permisos?.rol === "ADMIN" ? "Usuarios" : "Trabajadores"
      : showHistorial
        ? "Historial"
        : showPapelera
          ? "Papelera"
          : editingProyecto
            ? "Editar proyecto"
            : showForm
              ? "Nuevo proyecto"
              : "Proyectos"

  return (
    <div className="min-h-screen pb-20">
      <VigilarSesion />
      <Navbar />

      <main className="mx-auto w-full max-w-5xl px-5 sm:px-8 py-10 md:py-14">
        {!enLista && (
          <Button variant="ghost" onClick={volver} className="-ml-3 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Volver a la lista
          </Button>
        )}

        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold">{titulo}</h1>
            {enLista && (
              <p className="mt-2 text-muted-foreground">
                {proyectos.length === 1 ? "1 proyecto" : `${proyectos.length} proyectos`}
                {ocultos > 0 && `, ${ocultos === 1 ? "1 oculto" : `${ocultos} ocultos`}`}
              </p>
            )}
          </div>
          {enLista && (
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button variant="outline" onClick={() => setShowContrasena(true)}>Cambiar contraseña</Button>
              {!!permisos?.agrega.length && (
                <Button variant="outline" onClick={() => setShowUsuarios(true)}>
                  <Users className="h-4 w-4" />
                  {permisos.rol === "ADMIN" ? "Usuarios" : "Trabajadores"}
                </Button>
              )}
              {permisos?.historial && (
                <Button variant="outline" onClick={() => setShowHistorial(true)}>
                  <History className="h-4 w-4" />
                  Historial
                </Button>
              )}
              {permisos?.eliminar && (
                <Button variant="outline" onClick={() => setShowPapelera(true)}>
                  <Trash2 className="h-4 w-4" />
                  Papelera
                </Button>
              )}
              {permisos?.crear && (
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4" />
                  Nuevo proyecto
                </Button>
              )}
            </div>
          )}
        </div>

        {showContrasena && <CambiarContrasena />}
        {showUsuarios && permisos && <AdminUsuarios rol={permisos.rol} agrega={permisos.agrega} />}
        {showHistorial && permisos && <AdminHistorial rol={permisos.rol} />}
        {showPapelera && permisos?.eliminar && <AdminPapelera onRestaurado={trasCambio} />}
        {(showForm || editingProyecto) && (
          <AdminProjectForm
            proyecto={editingProyecto || undefined}
            onSubmit={editingProyecto ? handleUpdate : handleCreate}
            onCancel={volver}
          />
        )}
        {enLista && (
          <AdminProjectList
            proyectos={proyectos}
            puedeEliminar={!!permisos?.eliminar}
            onEdit={setEditingProyecto}
            onDelete={handleDelete}
            onDeleteVideo={handleDeleteVideo}
            onPublicarBorrador={(id) => conBorrador(() => publicarBorrador(id), "Borrador publicado")}
            onDescartarBorrador={(id) => conBorrador(() => descartarBorrador(id), "Borrador descartado")}
          />
        )}
      </main>
    </div>
  )
}
