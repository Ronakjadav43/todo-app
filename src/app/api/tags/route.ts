import { NextRequest, NextResponse } from 'next/server'
import { TagSchema, successResponse, errorResponse } from '@/lib/validations'
import { listTags, createTag } from '@/services/tag.service'
import { getSession } from '@/lib/session'

async function requireSession() {
  const session = await getSession()
  if (!session) throw new Error('UNAUTHORIZED')
  return session
}

// GET /api/tags
export async function GET() {
  try {
    const session = await requireSession()
    const tags = await listTags(session.userId)
    return NextResponse.json(successResponse(tags))
  } catch {
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
  }
}

// POST /api/tags
export async function POST(request: NextRequest) {
  try {
    const session = await requireSession()
    const body = await request.json()
    const parsed = TagSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        errorResponse('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>),
        { status: 400 }
      )
    }

    const tag = await createTag(session.userId, parsed.data)
    return NextResponse.json(successResponse(tag, 'Tag created'), { status: 201 })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : ''
    if (msg === 'UNAUTHORIZED') return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })
    return NextResponse.json(errorResponse('Failed to create tag'), { status: 500 })
  }
}
