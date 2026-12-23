"use client"

import { useEffect } from "react"
import { clearAuth } from "@/lib/auth"

export function AutoLogout() {
  useEffect(() => {
    clearAuth()
  }, [])

  return null
}
