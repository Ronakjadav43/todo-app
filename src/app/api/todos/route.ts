import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { listTodos, createTodo } from '@/services/todo.service'
import { getSession } from '@/lib/session'
import { successResponse, errorResponse } from '@/lib/validations'

const TodoSchema = z.object({
  title: z.string().min(1, 'Title required').trim(),
  desc: z.string().optional(),
  tagId: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'),
  reminder: z.string().optional(),
  done: z.boolean().optional(),
  completedDate: z.string().optional(),
})

async function requireSession(request: NextRequest) {
  const session = await getSession()
  if (!session) throw new Error('UNAUTHORIZED')
  return session
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request)
    const todos = await listTodos(session.userId)
    return NextResponse.json(successResponse(todos))
  } catch {
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request)
    const body = await request.json()
    const parsed = TodoSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        errorResponse('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>),
        { status: 400 }
      )
    }
    const todo = await createTodo(session.userId, parsed.data)
    return NextResponse.json(successResponse(todo, 'Todo created'), { status: 201 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'UNAUTHORIZED') return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
    return NextResponse.json(errorResponse('Failed to create todo'), { status: 500 })
  }
}
