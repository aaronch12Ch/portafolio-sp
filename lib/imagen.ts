const LADO_MAXIMO = 1600
const PESO_MAXIMO = 5 * 1024 * 1024 // El mismo límite del backend

// Deja la imagen lista para subirla: la reduce si es muy grande y, al volver a dibujarla,
// quita los datos ocultos de la foto (como la ubicación GPS), porque el archivo será público.
export async function prepararImagen(archivo: File): Promise<File> {
  let lista = archivo
  // Un GIF perdería la animación
  if (archivo.type !== "image/gif") {
    let imagen: ImageBitmap
    try {
      imagen = await createImageBitmap(archivo)
    } catch {
      throw new Error("No se pudo abrir la imagen. Usa JPG, PNG, WebP, GIF o AVIF.")
    }
    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height))
    const lienzo = document.createElement("canvas")
    lienzo.width = Math.max(1, Math.round(imagen.width * escala))
    lienzo.height = Math.max(1, Math.round(imagen.height * escala))
    lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
    imagen.close()
    // Si el navegador no sabe crear WebP, entrega PNG
    const datos = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/webp", 0.88))
    if (!datos) throw new Error("No se pudo preparar la imagen. Prueba con otra.")
    lista = new File([datos], "imagen", { type: datos.type })
  }
  if (lista.size > PESO_MAXIMO) throw new Error("La imagen no puede superar 5 MB.")
  return lista
}

export function leerComoUrl(archivo: File): Promise<string> {
  return new Promise((listo, fallo) => {
    const lector = new FileReader()
    lector.onload = () => listo(lector.result as string)
    lector.onerror = () => fallo(new Error("No se pudo leer la imagen."))
    lector.readAsDataURL(archivo)
  })
}
