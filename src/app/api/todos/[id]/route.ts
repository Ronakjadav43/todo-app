import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getTodoById, updateTodo, deleteTodo } from '@/services/todo.service'
import { getSession } from '@/lib/session'
import { successResponse, errorResponse } from '@/lib/validations'

type Params = { params: Promise<{ id: string }> }

const UpdateSchema = z.object({
  title: z.string().min(1).trim().optional(),
  desc: z.string().optional(),
  tagId: z.string().optional(),
  date: z.string().optional(),
  reminder: z.string().optional(),
  done: z.boolean().optional(),
  completedDate: z.string().nullable().optional(),
})

async function requireSession() {
  const session = await getSession()
  if (!session) throw new Error('UNAUTHORIZED')
  return session
}

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await requireSession()
    const { id } = await params
    const todo = await getTodoById(id, session.userId)
    return NextResponse.json(successResponse(todo))
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'NOT_FOUND') return NextResponse.json(errorResponse('Not found'), { status: 404 })
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession()
    const { id } = await params
    const body = await request.json()
    const parsed = UpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        errorResponse('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>),
        { status: 400 }
      )
    }
    const todo = await updateTodo(id, session.userId, parsed.data as Parameters<typeof updateTodo>[2])
    return NextResponse.json(successResponse(todo, 'Todo updated'))
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'NOT_FOUND') return NextResponse.json(errorResponse('Not found'), { status: 404 })
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await requireSession()
    const { id } = await params
    await deleteTodo(id, session.userId)
    return NextResponse.json(successResponse(null, 'Todo deleted'))
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'NOT_FOUND') return NextResponse.json(errorResponse('Not found'), { status: 404 })
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
  }
}
