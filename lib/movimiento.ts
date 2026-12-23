import { useSyncExternalStore } from "react"

// El movimiento está activo si <html> tiene data-movimiento="si". Al cargar lo decide
// public/movimiento.js, que usa esta misma clave.
const CLAVE = "movimiento"

const leer = () => document.documentElement.dataset.movimiento === "si"

function suscribir(avisar: () => void) {
  addEventListener(CLAVE, avisar)
  return () => removeEventListener(CLAVE, avisar)
}

export function useMovimiento(): boolean {
  return useSyncExternalStore(suscribir, leer, () => false)
}

export function cambiarMovimiento() {
  const nuevo = leer() ? "no" : "si"
  document.documentElement.dataset.movimiento = nuevo
  try {
    localStorage.setItem(CLAVE, nuevo)
  } catch {
    // Sin almacenamiento, la elección dura hasta recargar
  }
  dispatchEvent(new Event(CLAVE))
}
