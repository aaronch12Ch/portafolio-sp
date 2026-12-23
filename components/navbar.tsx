"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cerrarSesion } from "@/lib/api"

// Barra del panel de administración
export function Navbar() {
  const router = useRouter()

  const salir = () => {
    cerrarSesion()
    router.replace("/login")
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="contenedor flex h-16 items-center justify-between gap-4">
        <span className="font-semibold sm:text-lg whitespace-nowrap">Aarón Córdova</span>
        <div className="flex items-center gap-3 sm:gap-5">
          {/* En otra pestaña: la portada cierra la sesión de la pestaña donde se abre */}
          <Link href="/" target="_blank" rel="noopener noreferrer" className="py-2 whitespace-nowrap hover:text-primary">
            Ver sitio
          </Link>
          <Button onClick={salir} variant="outline" className="px-3 sm:px-5">Cerrar sesión</Button>
        </div>
      </div>
    </header>
  )
}
