import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'INFERNO ENGINE PRO',
  description: 'Professional sports betting analysis with real edge detection',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        {children}
      </body>
    </html>
  )
}
