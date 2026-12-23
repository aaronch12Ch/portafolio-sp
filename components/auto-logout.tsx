"use client"

import { useEffect } from "react"
import { cerrarSesion } from "@/lib/api"

export function AutoLogout() {
  useEffect(() => {
    cerrarSesion()
  }, [])

  return null
}
