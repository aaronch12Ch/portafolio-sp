import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "@/components/ui/toaster"
import { connection } from "next/server"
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
  // Cada visita se genera al momento para que los scripts lleven el nonce de la CSP
  await connection()

  return (
    <html lang="es" className={familjen.variable} data-scroll-behavior="smooth">
      <body className="font-sans antialiased">
        {children}
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
