import { revalidateTag } from "next/cache"

// El panel avisa que cambió un proyecto. La copia anterior no se borra: se sigue mostrando hasta
// que el backend entregue la nueva. Por eso puede ser público: nadie puede dejar la página vacía.
export async function POST() {
  revalidateTag("proyectos", "max")
  return new Response(null, { status: 204 })
}
