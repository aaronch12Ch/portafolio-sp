"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { ErrorApi, reenviarCodigo, verificarCodigo, type Desafio } from "@/lib/api"
import { Loader2 } from "lucide-react"

interface CodigoAccesoProps {
  correo: string
  desafio: Desafio
  onReenviado: (desafio: Desafio) => void
  onVolver: () => void
}

// Segundo paso del login: el código que llegó al correo
export function CodigoAcceso({ correo, desafio, onReenviado, onVolver }: CodigoAccesoProps) {
  const [codigo, setCodigo] = useState("")
  const [error, setError] = useState("")
  const [ocupado, setOcupado] = useState(false)
  const { toast } = useToast()

  const intentar = async (accion: () => Promise<void>) => {
    setError("")
    setOcupado(true)
    try {
      await accion()
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : "No se pudo completar la operación"
      // 410: el código venció o se agotó; hay que volver a escribir la contraseña
      if (e instanceof ErrorApi && e.estado === 410) {
        toast({ title: "Vuelve a empezar", description: mensaje, variant: "destructive" })
        onVolver()
        return
      }
      setError(mensaje)
      setCodigo("")
      setOcupado(false)
    }
  }

  const entrar = (e: React.FormEvent) => {
    e.preventDefault()
    intentar(async () => {
      await verificarCodigo(desafio.desafio, codigo)
      window.location.href = "/admin"
    })
  }

  const reenviar = () =>
    intentar(async () => {
      onReenviado(await reenviarCodigo(desafio.desafio))
      setCodigo("")
      setOcupado(false)
      toast({ title: "Código enviado", description: "El anterior ya no sirve. Usa el del último correo." })
    })

  return (
    <>
      <h1 className="text-3xl font-semibold">Revisa tu correo</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Enviamos un código de 6 números a <span className="break-all text-foreground">{correo}</span>. Vale{" "}
        {Math.round(desafio.venceEnSegundos / 60)} minutos.
      </p>
      <form onSubmit={entrar} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="codigo">Código</Label>
          <Input
            id="codigo"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            title="6 números"
            autoFocus
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
            required
            disabled={ocupado}
            aria-invalid={!!error}
            aria-describedby={error ? "codigo-error" : undefined}
            className="h-14 text-center text-2xl font-semibold tracking-[0.4em] tabular-nums md:text-2xl"
          />
          {error && <p id="codigo-error" role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={ocupado || codigo.length < 6}>
          {ocupado && <Loader2 className="h-4 w-4 animate-spin" />}
          Entrar
        </Button>
        <div className="flex flex-wrap justify-between gap-2">
          <Button type="button" variant="ghost" onClick={onVolver} disabled={ocupado}>Usar otra cuenta</Button>
          <Button type="button" variant="ghost" onClick={reenviar} disabled={ocupado}>Enviar otro código</Button>
        </div>
        <p className="text-sm text-muted-foreground">¿No llega? Mira en la carpeta de spam.</p>
      </form>
    </>
  )
}
