"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ElegirContrasena, useEnlace } from "@/components/elegir-contrasena"

// Llega desde el enlace del correo: /activar#invitación
export default function ActivarPage() {
  const { enlace, quitarEnlace } = useEnlace()
  const [lista, setLista] = useState(false)

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-5 py-12">
      {lista ? (
        <>
          <h1 className="text-3xl font-semibold">Correo confirmado</h1>
          <p className="mt-2 mb-8 text-muted-foreground">
            Tu cuenta está lista. Al entrar te enviaremos un código a tu correo.
          </p>
          <Button asChild><Link href="/login">Iniciar sesión</Link></Button>
        </>
      ) : enlace === "" ? (
        <>
          <h1 className="text-3xl font-semibold">Falta la invitación</h1>
          <p className="mt-2 text-muted-foreground">Abre el enlace completo que llegó a tu correo.</p>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-semibold">Confirma tu correo</h1>
          <p className="mt-2 mb-8 text-muted-foreground">Elige la contraseña con la que entrarás al panel.</p>
          <ElegirContrasena
            enlace={enlace}
            boton="Confirmar y guardar"
            onLista={() => {
              quitarEnlace()
              setLista(true)
            }}
          />
        </>
      )}
    </main>
  )
}
