// La sesión se guarda en sessionStorage: solo vive en esta pestaña y se borra al
// cerrarla. El rol se usa para mostrar u ocultar el panel; quien autoriza cada
// operación es siempre el backend.
const CLAVE_TOKEN = "token"

interface DatosToken {
  sub?: string
  roles?: string
  exp?: number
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
  if (!decodeJWT(token)) throw new Error("El servidor devolvió una sesión no válida")
  borrarSesionAnterior()
  sessionStorage.setItem(CLAVE_TOKEN, token)
}

export function clearAuth() {
  if (typeof window === "undefined") return
  borrarSesionAnterior()
  sessionStorage.removeItem(CLAVE_TOKEN)
}

// Devuelve null si no hay sesión o si el token ya venció
export function getToken(): string | null {
  if (typeof window === "undefined") return null
  const token = sessionStorage.getItem(CLAVE_TOKEN)
  if (!token) return null
  const datos = decodeJWT(token)
  if (!datos?.exp || datos.exp * 1000 <= Date.now()) {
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

export function isAdmin(): boolean {
  const roles = getUser()?.roles ?? []
  return roles.includes("ADMIN") || roles.includes("JEFE")
}
