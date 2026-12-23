import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "@/components/ui/toaster"
import { headers } from "next/headers"
import { Familjen_Grotesk } from "next/font/google"
import "./globals.css"

const familjen = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--font-familjen",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Aarón Córdova, desarrollador fullstack",
  description:
    "Portafolio de Aarón Córdova Hernández. Desarrollo con Angular, .NET, Spring Boot y SQL Server.",
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Leer la petición hace que cada visita se genere al momento, con su propio nonce de la CSP
  const nonce = (await headers()).get("x-nonce") ?? undefined

  return (
    <html lang="es" className={familjen.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script nonce={nonce} src="/movimiento.js" suppressHydrationWarning />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
