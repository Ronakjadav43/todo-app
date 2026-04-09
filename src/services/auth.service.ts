import 'server-only'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { SignupInput, LoginInput } from '@/lib/validations'

export type SafeUser = {
  id: string
  email: string
  name: string
  role: string
  createdAt: Date
}

export async function createUser(input: SignupInput): Promise<SafeUser> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })
  if (existing) throw new Error('EMAIL_TAKEN')

  const hashedPassword = await bcrypt.hash(input.password, 12)

  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      password: hashedPassword,
    },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  })
  return user
}

export async function verifyUser(input: LoginInput): Promise<SafeUser> {
  const user = await prisma.user.findUnique({ where: { email: input.email } })
  if (!user) throw new Error('INVALID_CREDENTIALS')

  const valid = await bcrypt.compare(input.password, user.password)
  if (!valid) throw new Error('INVALID_CREDENTIALS')

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  }
}

export async function getUserById(id: string): Promise<SafeUser | null> {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  })
}
