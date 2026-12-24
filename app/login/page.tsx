"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { CodigoAcceso } from "@/components/codigo-acceso"
import { login, type Desafio } from "@/lib/api"
import { Loader2, Eye, EyeOff } from "lucide-react"
import Link from "next/link"

export default function LoginPage() {
  const [correoUsuario, setCorreoUsuario] = useState("")
  const [contrasena, setContrasena] = useState("")
  const [loading, setLoading] = useState(false)
  const [desafio, setDesafio] = useState<Desafio | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!correoUsuario.trim() || !contrasena.trim()) {
      toast({
        title: "Error",
        description: "Por favor, completa todos los campos",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      setDesafio(await login(correoUsuario.trim(), contrasena))
      setContrasena("")
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error desconocido"

      toast({
        title: "Error de autenticación",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <div className="border-b bg-card px-5 py-8 sm:px-8 lg:border-r lg:border-b-0 lg:flex lg:flex-col lg:justify-between lg:p-14">
        <Link href="/" className="enlace w-fit">Volver al portafolio</Link>
        <p className="mt-8 max-w-md text-3xl font-semibold leading-tight lg:mt-0 lg:text-5xl">
          Panel del portafolio de Aarón Córdova
        </p>
      </div>
      <main className="flex items-center px-5 py-12 sm:px-8 lg:p-14">
        <div className="w-full max-w-sm">
          {desafio ? (
            <CodigoAcceso
              correo={correoUsuario.trim()}
              desafio={desafio}
              onReenviado={setDesafio}
              onVolver={() => setDesafio(null)}
            />
          ) : (
          <>
          <h1 className="text-3xl font-semibold">Iniciar sesión</h1>
          <p className="mt-2 mb-8 text-muted-foreground">Solo para administrar los proyectos.</p>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="correoUsuario">Correo electrónico</Label>
                <Input
                  id="correoUsuario"
                  type="email"
                  autoComplete="username"
                  placeholder="ejemplo@gmail.com"
                  value={correoUsuario}
                  onChange={(e) => setCorreoUsuario(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contrasena">Contraseña</Label>
                <div className="relative">
                  <Input
                    id="contrasena"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Ingresa tu contraseña"
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                    required
                    disabled={loading}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="sr-only">
                      {showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    </span>
                  </Button>
                </div>
                <Link href="/recuperar" className="enlace inline-block text-sm">¿Olvidaste tu contraseña?</Link>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Iniciando sesión...
                  </>
                ) : (
                  "Iniciar sesión"
                )}
              </Button>
            </form>
          </>
          )}
        </div>
      </main>
    </div>
  )
}
