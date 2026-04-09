import 'server-only'
import { prisma } from '@/lib/prisma'

type TodoInput = {
  title: string
  desc?: string
  tagId?: string
  date: string
  reminder?: string
  done?: boolean
  completedDate?: string
}

export async function listTodos(userId: string) {
  return prisma.todo.findMany({
    where: { userId },
    include: { tag: { select: { id: true, name: true, color: true } } },
    orderBy: { date: 'asc' },
  })
}

export async function getTodoById(id: string, userId: string) {
  const todo = await prisma.todo.findFirst({
    where: { id, userId },
    include: { tag: { select: { id: true, name: true, color: true } } },
  })
  if (!todo) throw new Error('NOT_FOUND')
  return todo
}

export async function createTodo(userId: string, data: TodoInput) {
  return prisma.todo.create({
    data: {
      title: data.title,
      desc: data.desc,
      tagId: data.tagId || null,
      date: data.date,
      reminder: data.reminder,
      done: data.done ?? false,
      userId,
    },
    include: { tag: { select: { id: true, name: true, color: true } } },
  })
}

export async function updateTodo(id: string, userId: string, data: Partial<TodoInput>) {
  const existing = await prisma.todo.findFirst({ where: { id, userId } })
  if (!existing) throw new Error('NOT_FOUND')
  return prisma.todo.update({
    where: { id },
    data: {
      ...data,
      tagId: data.tagId === '' ? null : data.tagId,
    },
    include: { tag: { select: { id: true, name: true, color: true } } },
  })
}

export async function deleteTodo(id: string, userId: string) {
  const existing = await prisma.todo.findFirst({ where: { id, userId } })
  if (!existing) throw new Error('NOT_FOUND')
  await prisma.todo.delete({ where: { id } })
}
