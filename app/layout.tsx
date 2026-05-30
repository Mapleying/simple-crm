import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Simple CRM',
  description: 'Lightweight CRM for small teams',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
