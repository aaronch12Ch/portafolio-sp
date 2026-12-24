// En local se puede apuntar al backend de la máquina con un archivo .env.local:
// NEXT_PUBLIC_API_URL=http://localhost:9595/api
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://portafolio-1-q45o.onrender.com/api"

export const VIDEO_BASE_URL = "https://portafoliovideo.s3.us-east-1.amazonaws.com"

export function getVideoUrl(s3VideoKey: string): string {
  return `${VIDEO_BASE_URL}/${s3VideoKey.split("/").map(encodeURIComponent).join("/")}`
}

// Subida desde el panel, no un enlace a otro sitio
export function esImagenPropia(url: string): boolean {
  return url.startsWith(`${VIDEO_BASE_URL}/imagenes/`)
}
