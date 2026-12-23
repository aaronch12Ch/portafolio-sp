import { NextResponse, type NextRequest } from "next/server"
import { crearCsp } from "@/lib/csp"

// Next lee el nonce de la cabecera de la petición y lo pone en sus propios scripts
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64")
  const csp = crearCsp(nonce)

  const headers = new Headers(request.headers)
  headers.set("Content-Security-Policy", csp)
  headers.set("x-nonce", nonce) // para el script propio de app/layout.tsx

  const response = NextResponse.next({ request: { headers } })
  response.headers.set("Content-Security-Policy", csp)
  return response
}

export const config = {
  // Los archivos estáticos no necesitan CSP
  matcher: ["/((?!_next/static|_next/image|_vercel|favicon.ico).*)"],
}
