import { clearAuth, getToken, saveAuth } from "./auth"
import type { Rol } from "./auth"
import { API_BASE_URL } from "./config"

export interface Proyecto {
  idProyecto: number
  nombreProyecto: string
  descripcionProyecto: string
  urlImagen: string
  url: string
  disponibleProyecto?: boolean
  s3VideoKey?: string | null
  // Solo en la papelera
  eliminadoEn?: string | null
  // Solo en el panel: cambios guardados que los visitantes todavía no ven
  borrador?: Borrador | null
}

export interface Borrador extends CreateProyectoDto {
  autor: string
  guardadoEn: string
}

export interface CreateProyectoDto {
  nombreProyecto: string
  descripcionProyecto: string
  urlImagen: string
  url: string
  disponibleProyecto: boolean
}

export interface Usuario {
  idUsuario: number
  nombreUsuario: string
  correo: string
  rol: Rol
  correoVerificado: boolean
}

export type TipoHistorial = "PROYECTO" | "USUARIO"

// Una entrada del historial. Los correos solo los recibe el administrador.
export interface Entrada {
  id: number
  fecha: string
  accion: string
  tipo: TipoHistorial
  objetoNombre: string
  objetoCorreo: string | null
  autorNombre: string
  autorCorreo: string | null
  autorRol: string
  cambios: { campo: string; antes: string | null; despues: string | null }[]
}

export interface FiltroHistorial {
  tipo?: TipoHistorial
  accion: string
  texto: string
  // Días en formato AAAA-MM-DD, ambos incluidos; vacío es sin límite
  desde: string
  hasta: string
}

function inicioDelDia(dia: string, masDias = 0): string {
  const [anio, mes, numero] = dia.split("-").map(Number)
  return new Date(anio, mes - 1, numero + masDias).toISOString()
}

// La contraseña es correcta: falta el código que llegó al correo
export interface Desafio {
  desafio: string
  venceEnSegundos: number
}

export class ErrorApi extends Error {
  constructor(mensaje: string, readonly estado: number) {
    super(mensaje)
  }
}

// Convierte la respuesta de error del backend en un mensaje para el usuario.
// Entiende ProblemDetail ({ status, detail, errores }) y el formato anterior
// (texto plano o { campo: mensaje }).
async function mensajeDeError(response: Response): Promise<string> {
  if (response.status === 403) return "No tienes permiso para realizar esta acción"
  if (response.status === 413) return "El archivo es demasiado grande"
  // 503: el backend explica que no pudo enviar el correo
  if (response.status >= 500 && response.status !== 503) return "Ocurrió un error en el servidor. Intenta más tarde."

  const texto = await response.text()
  try {
    const datos = JSON.parse(texto)
    const errores = datos.errores ?? ("status" in datos ? {} : datos)
    const mensaje = Object.values(errores).join(". ") || datos.detail
    if (mensaje) return mensaje
  } catch {
    if (texto) return texto
  }
  return "No se pudo completar la operación"
}

async function peticion(ruta: string, init?: RequestInit): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${ruta}`, init)
  } catch {
    throw new Error("No se pudo conectar con el servidor. Intenta más tarde.")
  }
  if (!response.ok) throw new ErrorApi(await mensajeDeError(response), response.status)
  return response
}

// Petición con el token de la sesión. Si el token venció, vuelve al login.
async function peticionAdmin(ruta: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set("Authorization", `Bearer ${getToken()}`)

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${ruta}`, { ...init, headers })
  } catch {
    throw new Error("No se pudo conectar con el servidor. Intenta más tarde.")
  }
  if (response.status === 401) {
    clearAuth()
    window.location.href = "/login"
    throw new Error("Tu sesión expiró. Inicia sesión de nuevo.")
  }
  if (!response.ok) throw new ErrorApi(await mensajeDeError(response), response.status)
  return response
}

function json(method: string, datos: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  }
}

export async function getProyectosPublicos(init?: RequestInit): Promise<Proyecto[]> {
  return (await peticion("/proyectos/todos", init)).json()
}

// Para el servidor de la web: usa la copia guardada aunque el backend esté dormido, y pasados
// 5 minutos la renueva sin hacer esperar a nadie. Solo si no hay copia espera al backend, y poco:
// con null, el navegador carga los proyectos por su cuenta.
export async function getProyectosGuardados(): Promise<Proyecto[] | null> {
  try {
    return await getProyectosPublicos({ next: { revalidate: 300, tags: ["proyectos"] }, signal: AbortSignal.timeout(3000) })
  } catch {
    return null
  }
}

// Primer paso del login. Se llama desde el navegador para que el backend vea la IP real del visitante:
// el bloqueo por intentos fallidos se aplica por IP.
export async function login(correoUsuario: string, contrasena: string): Promise<Desafio> {
  return (await peticion("/auth/login", json("POST", { correoUsuario, contrasena }))).json()
}

// Segundo paso: con el código correcto empieza la sesión
export async function verificarCodigo(desafio: string, codigo: string): Promise<void> {
  const { token } = await (await peticion("/auth/login/verificar", json("POST", { desafio, codigo }))).json()
  saveAuth(token)
}

export async function reenviarCodigo(desafio: string): Promise<Desafio> {
  return (await peticion("/auth/login/reenviar", json("POST", { desafio }))).json()
}

// Responde igual exista o no la cuenta: el enlace solo llega al correo
export async function pedirRecuperacion(correo: string): Promise<void> {
  await peticion("/auth/recuperar", json("POST", { correo }))
}

// Guarda la contraseña elegida con el enlace de una invitación o de una recuperación
export async function elegirContrasena(invitacion: string, contrasena: string): Promise<void> {
  await peticion("/auth/activar", json("POST", { invitacion, contrasena }))
}

export async function getUsuarios(): Promise<Usuario[]> {
  return (await peticionAdmin("/admin/usuarios")).json()
}

export async function invitarUsuario(datos: { nombreUsuario: string; correo: string; rol: Rol }): Promise<void> {
  await peticionAdmin("/admin/usuarios", json("POST", datos))
}

export async function reenviarInvitacion(idUsuario: number): Promise<void> {
  await peticionAdmin(`/admin/usuarios/${idUsuario}/invitacion`, { method: "POST" })
}

export async function cambiarRol(idUsuario: number, rol: Rol): Promise<void> {
  await peticionAdmin(`/admin/usuarios/${idUsuario}/rol`, json("PUT", { rol }))
}

export async function eliminarUsuario(idUsuario: number): Promise<void> {
  await peticionAdmin(`/admin/usuarios/${idUsuario}`, { method: "DELETE" })
}

// De lo más reciente a lo más antiguo; con antesDe sigue desde la última entrada recibida
export async function getHistorial(
  filtro: FiltroHistorial,
  antesDe?: number,
): Promise<{ entradas: Entrada[]; hayMas: boolean }> {
  const filtros = new URLSearchParams()
  if (filtro.tipo) filtros.set("tipo", filtro.tipo)
  if (filtro.accion) filtros.set("accion", filtro.accion)
  if (filtro.texto.trim()) filtros.set("texto", filtro.texto.trim())
  // Los días son los de quien mira: el backend recibe el momento exacto en que empiezan y terminan
  if (filtro.desde) filtros.set("desde", inicioDelDia(filtro.desde))
  if (filtro.hasta) filtros.set("hasta", inicioDelDia(filtro.hasta, 1))
  if (antesDe) filtros.set("antesDe", String(antesDe))
  return (await peticionAdmin(`/admin/historial?${filtros}`)).json()
}

// Pide un token nuevo para la misma sesión. El backend vuelve a comprobar la cuenta.
export async function renovarSesion(): Promise<void> {
  const { token } = await (await peticionAdmin("/auth/renovar", { method: "POST" })).json()
  saveAuth(token)
}

// Borra la sesión de la pestaña y la anula en el servidor. No espera la respuesta:
// si falla, el token vence solo en unos minutos.
export function cerrarSesion(): void {
  const token = getToken()
  clearAuth()
  if (!token) return
  fetch(`${API_BASE_URL}/auth/salir`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    keepalive: true,
  }).catch(() => {})
}

export async function cambiarContrasena(contrasenaActual: string, contrasenaNueva: string): Promise<void> {
  await peticionAdmin("/auth/contrasena", json("PUT", { contrasenaActual, contrasenaNueva }))
}

// Tras guardar un cambio: renueva la copia de la portada ahora que el backend está despierto.
// Si falla, se renueva sola con las visitas.
export async function actualizarCopia(): Promise<void> {
  try {
    await fetch("/api/copia", { method: "POST" })
    // Pedir la portada hace que el servidor traiga la copia nueva
    await fetch("/", { cache: "no-store" })
  } catch {
    // El cambio ya está guardado; no hay nada que avisar
  }
}

export async function getProyectosAdmin(): Promise<Proyecto[]> {
  return (await peticionAdmin("/proyectos/admin")).json()
}

export async function createProyecto(proyecto: CreateProyectoDto): Promise<Proyecto> {
  return (await peticionAdmin("/proyectos/admin", json("POST", proyecto))).json()
}

// Proyecto nuevo que nadie ve hasta publicar su borrador
export async function crearBorrador(proyecto: CreateProyectoDto): Promise<Proyecto> {
  return (await peticionAdmin("/proyectos/admin?borrador=true", json("POST", proyecto))).json()
}

export async function guardarBorrador(idProyecto: number, proyecto: CreateProyectoDto): Promise<Proyecto> {
  return (await peticionAdmin(`/proyectos/admin/${idProyecto}/borrador`, json("PUT", proyecto))).json()
}

export async function publicarBorrador(idProyecto: number): Promise<void> {
  await peticionAdmin(`/proyectos/admin/${idProyecto}/borrador/publicar`, { method: "POST" })
}

export async function descartarBorrador(idProyecto: number): Promise<void> {
  await peticionAdmin(`/proyectos/admin/${idProyecto}/borrador`, { method: "DELETE" })
}

export async function updateProyecto(idProyecto: number, proyecto: CreateProyectoDto): Promise<Proyecto> {
  return (await peticionAdmin(`/proyectos/admin/${idProyecto}`, json("PUT", proyecto))).json()
}

// Guarda la imagen en AWS y devuelve su dirección, que se usa como la de cualquier otra imagen
export async function subirImagen(imagen: File): Promise<string> {
  const body = new FormData()
  body.append("imagen", imagen)
  return (await (await peticionAdmin("/proyectos/admin/imagen", { method: "POST", body })).json()).url
}

export async function uploadVideoToProyecto(idProyecto: number, videoFile: File): Promise<Proyecto> {
  const body = new FormData()
  body.append("video", videoFile)
  return (await peticionAdmin(`/proyectos/admin/${idProyecto}/video`, { method: "POST", body })).json()
}

export async function deleteVideoFromProyecto(idProyecto: number): Promise<Proyecto> {
  return (await peticionAdmin(`/proyectos/admin/${idProyecto}/video`, { method: "DELETE" })).json()
}

// Lo envía a la papelera
export async function deleteProyecto(idProyecto: number): Promise<void> {
  await peticionAdmin(`/proyectos/admin/${idProyecto}`, { method: "DELETE" })
}

export async function getPapelera(): Promise<Proyecto[]> {
  return (await peticionAdmin("/proyectos/admin/papelera")).json()
}

export async function restaurarProyecto(idProyecto: number): Promise<void> {
  await peticionAdmin(`/proyectos/admin/papelera/${idProyecto}/restaurar`, { method: "POST" })
}

export async function eliminarParaSiempre(idProyecto: number): Promise<void> {
  await peticionAdmin(`/proyectos/admin/papelera/${idProyecto}`, { method: "DELETE" })
}
