import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "@/components/ui/toaster"
import { Suspense } from "react"
import { connection } from "next/server"
import "./globals.css"

import { Inter } from 'next/font/google'

const sfPro = Inter({ 
  subsets: ['latin'],
  variable: '--font-sf-pro',
  display: 'swap',
})

export const metadata: Metadata = {
  title: "Portfolio - Proyectos",
  description: "Portfolio profesional de proyectos",
  generator: "v0.app",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Cada visita se genera al momento para que los scripts lleven el nonce de la CSP
  await connection()

  return (
    <html lang="es" className={sfPro.variable}>
      <body className={`${sfPro.className} antialiased`}>
        <Suspense fallback={<div>Loading...</div>}>
          {children}
          <Toaster />
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}