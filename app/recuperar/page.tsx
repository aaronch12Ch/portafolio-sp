"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ElegirContrasena, useEnlace } from "@/components/elegir-contrasena"
import { pedirRecuperacion } from "@/lib/api"
import { Loader2 } from "lucide-react"

// Sin enlace pide el correo; desde el correo (/recuperar#enlace) deja elegir la contraseña
export default function RecuperarPage() {
  const { enlace, quitarEnlace } = useEnlace()
  const [lista, setLista] = useState(false)
  const [correo, setCorreo] = useState("")
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState("")
  const [enviando, setEnviando] = useState(false)

  const pedir = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setEnviando(true)
    try {
      await pedirRecuperacion(correo.trim())
      setEnviado(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo pedir el enlace")
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-5 py-12">
      {lista ? (
        <>
          <h1 className="text-3xl font-semibold">Contraseña cambiada</h1>
          <p className="mt-2 mb-8 text-muted-foreground">
            Cerramos las sesiones que tenías abiertas. Al entrar te enviaremos un código a tu correo.
          </p>
          <Button asChild><Link href="/login">Iniciar sesión</Link></Button>
        </>
      ) : enlace ? (
        <>
          <h1 className="text-3xl font-semibold">Elige una contraseña nueva</h1>
          <p className="mt-2 mb-8 text-muted-foreground">Reemplaza a la que usabas para entrar al panel.</p>
          <ElegirContrasena
            enlace={enlace}
            boton="Guardar contraseña"
            onLista={() => {
              quitarEnlace()
              setLista(true)
            }}
          />
          <Button type="button" variant="ghost" className="mt-4" onClick={quitarEnlace}>Pedir otro enlace</Button>
        </>
      ) : enviado ? (
        <>
          <h1 className="text-3xl font-semibold">Revisa tu correo</h1>
          <p className="mt-2 text-muted-foreground">
            Si <span className="break-all text-foreground">{correo.trim()}</span> tiene una cuenta activa, recibirá un
            enlace que vale 30 minutos.
          </p>
          <p className="mt-4 mb-8 text-sm text-muted-foreground">
            ¿No llega? Mira en la carpeta de spam. Se envían como máximo 3 enlaces por hora y solo sirve el último.
          </p>
          <Button type="button" variant="outline" onClick={() => setEnviado(false)}>Usar otro correo</Button>
          <Button asChild variant="ghost" className="mt-2"><Link href="/login">Volver a iniciar sesión</Link></Button>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-semibold">Recupera tu contraseña</h1>
          <p className="mt-2 mb-8 text-muted-foreground">Te enviaremos un enlace para elegir una nueva.</p>
          <form onSubmit={pedir} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="correo">Correo electrónico</Label>
              <Input
                id="correo"
                type="email"
                autoComplete="username"
                placeholder="ejemplo@gmail.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                maxLength={255}
                required
                disabled={enviando}
              />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={enviando || enlace === null}>
              {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
              Enviar enlace
            </Button>
          </form>
          <Button asChild variant="ghost" className="mt-4"><Link href="/login">Volver a iniciar sesión</Link></Button>
        </>
      )}
    </main>
  )
}
