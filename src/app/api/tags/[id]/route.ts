import { NextRequest, NextResponse } from 'next/server'
import { TagUpdateSchema, successResponse, errorResponse } from '@/lib/validations'
import { getTagById, updateTag, deleteTag } from '@/services/tag.service'
import { getSession } from '@/lib/session'

type Params = { params: Promise<{ id: string }> }

async function requireSession() {
  const session = await getSession()
  if (!session) throw new Error('UNAUTHORIZED')
  return session
}

// GET /api/tags/:id
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await requireSession()
    const { id } = await params
    const tag = await getTagById(id, session.userId)
    return NextResponse.json(successResponse(tag))
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'NOT_FOUND') return NextResponse.json(errorResponse('Tag not found'), { status: 404 })
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
  }
}

// PATCH /api/tags/:id
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession()
    const { id } = await params
    const body = await request.json()
    const parsed = TagUpdateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        errorResponse('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>),
        { status: 400 }
      )
    }

    const tag = await updateTag(id, session.userId, parsed.data)
    return NextResponse.json(successResponse(tag, 'Tag updated'))
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'NOT_FOUND') return NextResponse.json(errorResponse('Tag not found'), { status: 404 })
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
  }
}

// DELETE /api/tags/:id
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await requireSession()
    const { id } = await params
    await deleteTag(id, session.userId)
    return NextResponse.json(successResponse(null, 'Tag deleted'))
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'NOT_FOUND') return NextResponse.json(errorResponse('Tag not found'), { status: 404 })
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
  }
}
