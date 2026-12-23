"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { AdminProjectForm } from "@/components/admin-project-form"
import { CambiarContrasena } from "@/components/cambiar-contrasena"
import { AdminProjectList } from "@/components/admin-project-list"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { isAdmin, getUser } from "@/lib/auth"
import {
  getProyectosAdmin,
  createProyecto,
  updateProyecto,
  uploadVideoToProyecto,
  deleteVideoFromProyecto,
  deleteProyecto,
} from "@/lib/api"
import type { Proyecto, CreateProyectoDto } from "@/lib/api"
import { Loader2, Plus, ArrowLeft, KeyRound } from "lucide-react"

export default function AdminPage() {
  const [proyectos, setProyectos] = useState<Proyecto[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProyecto, setEditingProyecto] = useState<Proyecto | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [showContrasena, setShowContrasena] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const user = getUser()
    if (!user) {
      router.replace("/login")
      return
    }
    if (!isAdmin()) {
      toast({
        title: "Acceso denegado",
        description: "No tienes permisos para acceder a esta página",
        variant: "destructive",
      })
      router.push("/")
      return
    }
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
      loadProyectos()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  const handleCreate = (data: CreateProyectoDto & { videoFile?: File | null }) =>
    guardar(data, createProyecto, "Proyecto creado correctamente")

  const handleUpdate = async (data: CreateProyectoDto & { videoFile?: File | null }) => {
    if (!editingProyecto) return
    const id = editingProyecto.idProyecto
    await guardar(data, (datos) => updateProyecto(id, datos), "Proyecto actualizado correctamente")
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteProyecto(id)
      toast({ title: "Éxito", description: "Proyecto eliminado" })
      loadProyectos()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  const handleDeleteVideo = async (id: number) => {
    try {
      await deleteVideoFromProyecto(id)
      toast({ title: "Éxito", description: "Video eliminado" })
      loadProyectos()
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground animate-pulse">Cargando panel...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-8 md:pb-12">
        <div className="max-w-5xl mx-auto">
          
          {/* HEADER RESPONSIVO */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
                Panel Admin
              </h1>
              <p className="text-muted-foreground text-sm md:text-base">
                Gestiona y actualiza tu portafolio personal.
              </p>
            </div>

            {!showForm && !editingProyecto && !showContrasena ? (
              <div className="flex flex-col md:flex-row gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowContrasena(true)}
                  className="w-full md:w-auto rounded-xl h-12 md:h-10"
                >
                  <KeyRound className="h-4 w-4 mr-2" />
                  Cambiar contraseña
                </Button>
                <Button 
                  onClick={() => setShowForm(true)} 
                  className="w-full md:w-auto rounded-xl h-12 md:h-10 shadow-lg transition-all active:scale-95"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Nuevo Proyecto
                </Button>
              </div>
            ) : (
              <Button 
                variant="ghost" 
                onClick={() => { setShowForm(false); setEditingProyecto(null); setShowContrasena(false); }}
                className="w-fit"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver a la lista
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-10">
            {/* FORMULARIO (Se muestra arriba si está activo) */}
            {(showForm || editingProyecto) && (
              <div className="bg-card border rounded-3xl p-4 md:p-8 shadow-sm">
                <h2 className="text-xl font-bold mb-6">
                  {editingProyecto ? "Editar Proyecto" : "Datos del Nuevo Proyecto"}
                </h2>
                <AdminProjectForm
                  proyecto={editingProyecto || undefined}
                  onSubmit={editingProyecto ? handleUpdate : handleCreate}
                  onCancel={() => {
                    setShowForm(false)
                    setEditingProyecto(null)
                  }}
                />
              </div>
            )}

            {showContrasena && (
              <div className="bg-card border rounded-3xl p-4 md:p-8 shadow-sm">
                <h2 className="text-xl font-bold mb-6">Cambiar contraseña</h2>
                <CambiarContrasena />
              </div>
            )}

            {/* LISTA DE PROYECTOS */}
            {!showForm && !editingProyecto && !showContrasena && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between mb-6">
                   <h2 className="text-xl font-bold">Tus Proyectos ({proyectos.length})</h2>
                </div>
                
                {/* Asegúrate de que AdminProjectList use un grid interno */}
                <AdminProjectList
                  proyectos={proyectos}
                  onEdit={setEditingProyecto}
                  onDelete={handleDelete}
                  onDeleteVideo={handleDeleteVideo}
                />
                
                {proyectos.length === 0 && (
                  <div className="text-center py-20 border-2 border-dashed rounded-3xl text-muted-foreground">
                    No hay proyectos aún. ¡Crea el primero!
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}