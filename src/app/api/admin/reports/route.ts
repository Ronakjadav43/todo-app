import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/validations'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
    if (session.role !== 'admin') return NextResponse.json(errorResponse('Forbidden'), { status: 403 })

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        todos: {
          select: {
            id: true,
            title: true,
            done: true,
            date: true,
            completedDate: true,
            tagId: true,
            tag: { select: { id: true, name: true, color: true } },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    })

    // Aggregate stats per user
    const stats = users.map(u => {
      const total = u.todos.length
      const completed = u.todos.filter(t => t.done).length
      const pending = total - completed
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0
      return {
        userId: u.id,
        name: u.name,
        email: u.email,
        total,
        completed,
        pending,
        rate,
      }
    })

    return NextResponse.json(successResponse(stats))
  } catch {
    return NextResponse.json(errorResponse('Failed to fetch reports'), { status: 500 })
  }
}
