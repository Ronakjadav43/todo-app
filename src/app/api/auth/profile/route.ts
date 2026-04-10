import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/validations'

const ProfileSchema = z.object({
  name: z.string().min(1, 'Name required').trim(),
  email: z.string().email('Invalid email').trim().optional(),
})

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })

    const body = await request.json()
    const parsed = ProfileSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        errorResponse('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>),
        { status: 400 }
      )
    }

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: { name: parsed.data.name },
      select: { id: true, name: true, email: true, role: true },
    })

    return NextResponse.json(successResponse(updated, 'Profile updated'))
  } catch {
    return NextResponse.json(errorResponse('Failed to update profile'), { status: 500 })
  }
}

export async function GET() {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json(errorResponse('Unauthorized'), { status: 401 })

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, name: true, email: true, role: true },
    })
    if (!user) return NextResponse.json(errorResponse('User not found'), { status: 404 })

    return NextResponse.json(successResponse(user))
  } catch {
    return NextResponse.json(errorResponse('Failed to fetch profile'), { status: 500 })
  }
}
