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
        role: true,
        createdAt: true,
        _count: { select: { todos: true, notes: true } },
        todos: {
          select: { done: true, completedDate: true, date: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    })

    const result = users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      totalTodos: u.todos.length,
      completedTodos: u.todos.filter(t => t.done).length,
      pendingTodos: u.todos.filter(t => !t.done).length,
      notesCount: u._count.notes,
    }))

    return NextResponse.json(successResponse(result))
  } catch {
    return NextResponse.json(errorResponse('Failed to fetch users'), { status: 500 })
  }
}
