import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DataHub — Secure Full-Stack App',
  description: 'Full-stack Next.js application with Supabase, Prisma, JWT authentication and CRUD operations.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
