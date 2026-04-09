import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getNoteById, updateNote, deleteNote } from '@/services/note.service'
import { getSession } from '@/lib/session'
import { successResponse, errorResponse } from '@/lib/validations'

type Params = { params: Promise<{ id: string }> }

const UpdateSchema = z.object({
  title: z.string().min(1).trim().optional(),
  desc: z.string().optional(),
  content: z.string().optional(),
  tagId: z.string().optional(),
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
    const note = await getNoteById(id, session.userId)
    return NextResponse.json(successResponse(note))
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
    const note = await updateNote(id, session.userId, parsed.data)
    return NextResponse.json(successResponse(note, 'Note updated'))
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
    await deleteNote(id, session.userId)
    return NextResponse.json(successResponse(null, 'Note deleted'))
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'NOT_FOUND') return NextResponse.json(errorResponse('Not found'), { status: 404 })
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
  }
}
