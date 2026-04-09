import 'server-only'
import { prisma } from '@/lib/prisma'

type NoteInput = {
  title: string
  desc?: string
  content?: string
  tagId?: string
}

export async function listNotes(userId: string) {
  return prisma.note.findMany({
    where: { userId },
    include: { tag: { select: { id: true, name: true, color: true } } },
    orderBy: { updatedAt: 'desc' },
  })
}

export async function getNoteById(id: string, userId: string) {
  const note = await prisma.note.findFirst({
    where: { id, userId },
    include: { tag: { select: { id: true, name: true, color: true } } },
  })
  if (!note) throw new Error('NOT_FOUND')
  return note
}

export async function createNote(userId: string, data: NoteInput) {
  return prisma.note.create({
    data: {
      title: data.title,
      desc: data.desc,
      content: data.content,
      tagId: data.tagId || null,
      userId,
    },
    include: { tag: { select: { id: true, name: true, color: true } } },
  })
}

export async function updateNote(id: string, userId: string, data: Partial<NoteInput>) {
  const existing = await prisma.note.findFirst({ where: { id, userId } })
  if (!existing) throw new Error('NOT_FOUND')
  return prisma.note.update({
    where: { id },
    data: {
      ...data,
      tagId: data.tagId === '' ? null : data.tagId,
    },
    include: { tag: { select: { id: true, name: true, color: true } } },
  })
}

export async function deleteNote(id: string, userId: string) {
  const existing = await prisma.note.findFirst({ where: { id, userId } })
  if (!existing) throw new Error('NOT_FOUND')
  await prisma.note.delete({ where: { id } })
}
