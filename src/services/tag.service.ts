import 'server-only'
import { prisma } from '@/lib/prisma'

export async function listTags(userId: string) {
  return prisma.tag.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  })
}

export async function getTagById(id: string, userId: string) {
  const tag = await prisma.tag.findFirst({ where: { id, userId } })
  if (!tag) throw new Error('NOT_FOUND')
  return tag
}

export async function createTag(userId: string, data: { name: string; color?: string }) {
  return prisma.tag.create({ data: { name: data.name, color: data.color ?? '#6366f1', userId } })
}

export async function updateTag(id: string, userId: string, data: { name?: string; color?: string }) {
  const existing = await prisma.tag.findFirst({ where: { id, userId } })
  if (!existing) throw new Error('NOT_FOUND')
  return prisma.tag.update({ where: { id }, data })
}

export async function deleteTag(id: string, userId: string) {
  const existing = await prisma.tag.findFirst({ where: { id, userId } })
  if (!existing) throw new Error('NOT_FOUND')
  await prisma.tag.delete({ where: { id } })
}
