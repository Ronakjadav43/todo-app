import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import { AppProvider } from '@/components/AppProvider'
import { prisma } from '@/lib/prisma'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { name: true, email: true },
  })

  return (
    <div className="app" suppressHydrationWarning>
      <Sidebar name={user?.name ?? session.email} email={session.email} />
      <main className="main">
        <AppProvider>
          {children}
        </AppProvider>
      </main>
    </div>
  )
}
