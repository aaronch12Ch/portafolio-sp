// La sesión se guarda en sessionStorage: solo vive en esta pestaña y se borra al
// cerrarla. El rol se usa para mostrar u ocultar el panel; quien autoriza cada
// operación es siempre el backend.
const CLAVE_TOKEN = "token"
const CLAVE_VENCE = "vence"

interface DatosToken {
  sub?: string
  roles?: string
  iat?: number
  exp?: number
  renovacionesRestantes?: number
}

function decodeJWT(token: string): DatosToken | null {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

// Las versiones anteriores guardaban la sesión en localStorage
function borrarSesionAnterior() {
  for (const clave of ["token", "userEmail", "userRole"]) localStorage.removeItem(clave)
}

export function saveAuth(token: string) {
  const datos = decodeJWT(token)
  if (!datos?.iat || !datos.exp) throw new Error("El servidor devolvió una sesión no válida")
  borrarSesionAnterior()
  sessionStorage.setItem(CLAVE_TOKEN, token)
  // Se usa la duración y no la hora del token, por si el reloj del equipo está mal
  sessionStorage.setItem(CLAVE_VENCE, String(Date.now() + (datos.exp - datos.iat) * 1000))
}

export function clearAuth() {
  if (typeof window === "undefined") return
  borrarSesionAnterior()
  sessionStorage.removeItem(CLAVE_TOKEN)
  sessionStorage.removeItem(CLAVE_VENCE)
}

export function haySesion(): boolean {
  return typeof window !== "undefined" && sessionStorage.getItem(CLAVE_TOKEN) !== null
}

// Tiempo que le queda a la sesión de esta pestaña; 0 si no hay o ya venció
export function milisegundosRestantes(): number {
  if (typeof window === "undefined") return 0
  return Math.max(0, Number(sessionStorage.getItem(CLAVE_VENCE)) - Date.now())
}

// Devuelve null si no hay sesión o si el token ya venció
export function getToken(): string | null {
  if (typeof window === "undefined") return null
  const token = sessionStorage.getItem(CLAVE_TOKEN)
  if (!token) return null
  if (milisegundosRestantes() === 0) {
    clearAuth()
    return null
  }
  return token
}

export function getUser(): { username: string; roles: string[] } | null {
  const token = getToken()
  const datos = token && decodeJWT(token)
  if (!datos) return null
  return { username: datos.sub || "", roles: (datos.roles || "").split(",") }
}

// Veces que todavía se puede continuar la sesión. El límite lo aplica el backend.
export function renovacionesRestantes(): number {
  const token = getToken()
  return (token && decodeJWT(token)?.renovacionesRestantes) || 0
}

export type Rol = "ADMIN" | "JEFE" | "TRABAJADOR"

export const NOMBRE_ROL: Record<Rol, string> = {
  TRABAJADOR: "Trabajador",
  JEFE: "Jefe",
  ADMIN: "Administrador",
}

// Lo que el panel muestra a cada quien. El backend aplica las mismas reglas.
const PERMISOS: Record<Rol, { crear: boolean; eliminar: boolean; historial: boolean; agrega: Rol[] }> = {
  ADMIN: { crear: true, eliminar: true, historial: true, agrega: ["TRABAJADOR", "JEFE", "ADMIN"] },
  JEFE: { crear: true, eliminar: false, historial: true, agrega: ["TRABAJADOR"] },
  TRABAJADOR: { crear: false, eliminar: false, historial: false, agrega: [] },
}

// Devuelve null si la cuenta no tiene acceso al panel
export function getPermisos() {
  const roles = getUser()?.roles ?? []
  const rol = (Object.keys(PERMISOS) as Rol[]).find((r) => roles.includes(r))
  return rol ? { rol, ...PERMISOS[rol] } : null
}
