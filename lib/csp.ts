import { API_BASE_URL, VIDEO_BASE_URL } from "./config"

// Política de contenido: qué puede cargar y ejecutar el navegador en el sitio.
// Solo se ejecutan los scripts que llevan el nonce de esa respuesta.
export function crearCsp(nonce: string): string {
  const desarrollo = process.env.NODE_ENV === "development"
  const api = new URL(API_BASE_URL).origin

  const directivas = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${desarrollo ? " 'unsafe-eval'" : ""}`,
    // framer-motion y Radix ponen estilos en línea
    "style-src 'self' 'unsafe-inline'",
    // Las imágenes de los proyectos pueden venir de cualquier sitio https
    "img-src 'self' data: https:",
    `media-src ${VIDEO_BASE_URL}`,
    `connect-src 'self' ${api}${desarrollo ? " ws:" : ""}`,
    "font-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ]
  // Con una API local en http no se puede forzar https
  if (api.startsWith("https:")) directivas.push("upgrade-insecure-requests")
  return directivas.join("; ")
}
