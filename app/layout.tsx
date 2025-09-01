import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'DuckInfra - Decentralized AI Infrastructure',
  description: 'Decentralized AI Infrastructure for DuckChain x AWS Hackathon',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
