import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { listNotes, createNote } from '@/services/note.service'
import { getSession } from '@/lib/session'
import { successResponse, errorResponse } from '@/lib/validations'

const NoteSchema = z.object({
  title: z.string().min(1, 'Title required').trim(),
  desc: z.string().optional(),
  content: z.string().optional(),
  tagId: z.string().optional(),
})

async function requireSession() {
  const session = await getSession()
  if (!session) throw new Error('UNAUTHORIZED')
  return session
}

export async function GET() {
  try {
    const session = await requireSession()
    const notes = await listNotes(session.userId)
    return NextResponse.json(successResponse(notes))
  } catch {
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession()
    const body = await request.json()
    const parsed = NoteSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        errorResponse('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>),
        { status: 400 }
      )
    }
    const note = await createNote(session.userId, parsed.data)
    return NextResponse.json(successResponse(note, 'Note created'), { status: 201 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'UNAUTHORIZED') return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
    return NextResponse.json(errorResponse('Failed to create note'), { status: 500 })
  }
}
