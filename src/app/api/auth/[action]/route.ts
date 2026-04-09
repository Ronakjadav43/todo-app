import { NextRequest, NextResponse } from 'next/server'
import { SignupSchema, LoginSchema, successResponse, errorResponse } from '@/lib/validations'
import { createUser, verifyUser } from '@/services/auth.service'
import { createSession, deleteSession, getSession } from '@/lib/session'

// POST /api/auth/signup
export async function POST(request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params

  if (action === 'signup') {
    try {
      const body = await request.json()
      const parsed = SignupSchema.safeParse(body)

      if (!parsed.success) {
        return NextResponse.json(
          errorResponse('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>),
          { status: 400 }
        )
      }

      const user = await createUser(parsed.data)
      await createSession(user.id, user.email, user.role)

      return NextResponse.json(successResponse(user, 'Account created successfully'), { status: 201 })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error'
      if (msg === 'EMAIL_TAKEN') {
        return NextResponse.json(errorResponse('Email is already in use'), { status: 409 })
      }
      return NextResponse.json(errorResponse('Failed to create account'), { status: 500 })
    }
  }

  if (action === 'login') {
    try {
      const body = await request.json()
      const parsed = LoginSchema.safeParse(body)

      if (!parsed.success) {
        return NextResponse.json(
          errorResponse('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>),
          { status: 400 }
        )
      }

      const user = await verifyUser(parsed.data)
      await createSession(user.id, user.email, user.role)

      return NextResponse.json(successResponse(user, 'Logged in successfully'))
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error'
      if (msg === 'INVALID_CREDENTIALS') {
        return NextResponse.json(errorResponse('Invalid email or password'), { status: 401 })
      }
      return NextResponse.json(errorResponse('Login failed'), { status: 500 })
    }
  }

  if (action === 'logout') {
    await deleteSession()
    return NextResponse.json(successResponse(null, 'Logged out successfully'))
  }

  if (action === 'me') {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(errorResponse('Not authenticated'), { status: 401 })
    }
    return NextResponse.json(successResponse({ userId: session.userId, email: session.email, role: session.role }))
  }

  return NextResponse.json(errorResponse('Unknown action'), { status: 404 })
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params

  if (action === 'me') {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(errorResponse('Not authenticated'), { status: 401 })
    }
    return NextResponse.json(successResponse({ userId: session.userId, email: session.email, role: session.role }))
  }

  if (action === 'logout') {
    await deleteSession()
    return NextResponse.json(successResponse(null, 'Logged out successfully'))
  }

  return NextResponse.json(errorResponse('Unknown action'), { status: 404 })
}
