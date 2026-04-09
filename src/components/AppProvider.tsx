'use client'
import { useState, useCallback, useMemo, createContext, useContext } from 'react'
import { useTags, useTodos, useNotes } from '@/hooks/useData'
import { TagItem, TodoItem, NoteItem } from '@/lib/api-client'

// ─── Types ───────────────────────────────────────────────────────────────────

export type AppContextValue = {
  tags: TagItem[]; todos: TodoItem[]; notes: NoteItem[]
  tagsLoading: boolean; todosLoading: boolean; notesLoading: boolean
  createTag: ReturnType<typeof useTags>['create']
  updateTag: ReturnType<typeof useTags>['update']
  removeTag: ReturnType<typeof useTags>['remove']
  createTodo: ReturnType<typeof useTodos>['create']
  updateTodo: ReturnType<typeof useTodos>['update']
  toggleTodo: ReturnType<typeof useTodos>['toggle']
  removeTodo: ReturnType<typeof useTodos>['remove']
  createNote: ReturnType<typeof useNotes>['create']
  updateNote: ReturnType<typeof useNotes>['update']
  removeNote: ReturnType<typeof useNotes>['remove']
  getTag: (id?: string | null) => TagItem | null
  todayStr: string
  processedTodos: (TodoItem & { displayDate: string; carriedFrom: string | null })[]
  activeTodos: (TodoItem & { displayDate: string; carriedFrom: string | null })[]
  completedTodos: (TodoItem & { displayDate: string; carriedFrom: string | null })[]
  drawerOpen: string | null; setDrawerOpen: (v: string | null) => void
  modalOpen: string | null; setModalOpen: (v: string | null) => void
  editItem: TodoItem | TagItem | NoteItem | null; setEditItem: (v: TodoItem | TagItem | NoteItem | null) => void
  detailTask: TodoItem | null; setDetailTask: (v: TodoItem | null) => void
  newTaskDate: string | null; setNewTaskDate: (v: string | null) => void
  openNewTodo: (date?: string) => void
  openEditTodo: (todo: TodoItem) => void
  openTaskDetail: (task: TodoItem) => void
}

const AppCtx = createContext<AppContextValue | null>(null)
export const useAppCtx = () => { const c = useContext(AppCtx); if (!c) throw new Error('missing AppProvider'); return c }

// ─── Helpers ─────────────────────────────────────────────────────────────────

export const fmt = (d: Date) => d.toISOString().split('T')[0]
export const addDays = (d: Date, n: number) => { const r = new Date(d); r.setDate(r.getDate() + n); return r }
export const formatDate = (d?: string | null) => {
  if (!d) return ''
  const date = new Date(d + 'T00:00:00')
  const t = new Date(); t.setHours(0,0,0,0)
  const diff = Math.round((date.getTime() - t.getTime()) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}
export const formatDateLong = (d?: string | null) => {
  if (!d) return ''
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}
export const groupByDate = <T extends { displayDate: string }>(items: T[]) => {
  const g: Record<string, T[]> = {}
  items.forEach(t => { if (!g[t.displayDate]) g[t.displayDate] = []; g[t.displayDate].push(t) })
  return Object.entries(g).sort(([a], [b]) => a.localeCompare(b))
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { tags, loading: tagsLoading, create: createTag, update: updateTag, remove: removeTag } = useTags()
  const { todos, loading: todosLoading, create: createTodo, update: updateTodo, toggle: toggleTodo, remove: removeTodo } = useTodos()
  const { notes, loading: notesLoading, create: createNote, update: updateNote, remove: removeNote } = useNotes()

  const [drawerOpen, setDrawerOpen] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState<string | null>(null)
  const [editItem, setEditItem] = useState<TodoItem | TagItem | NoteItem | null>(null)
  const [detailTask, setDetailTask] = useState<TodoItem | null>(null)
  const [newTaskDate, setNewTaskDate] = useState<string | null>(null)

  const todayStr = fmt(new Date())

  const getTag = useCallback((id?: string | null) => tags.find(t => t.id === id) ?? null, [tags])

  const processedTodos = useMemo(() =>
    todos.map(t => !t.done && t.date < todayStr
      ? { ...t, carriedFrom: t.date, displayDate: todayStr }
      : { ...t, displayDate: t.date, carriedFrom: null }
    ), [todos, todayStr])

  const activeTodos = useMemo(() => processedTodos.filter(t => !t.done), [processedTodos])
  const completedTodos = useMemo(() => processedTodos.filter(t => t.done), [processedTodos])

  const openNewTodo = useCallback((date?: string) => {
    setEditItem(null); setNewTaskDate(date ?? null); setDetailTask(null); setDrawerOpen('todo')
  }, [])

  const openEditTodo = useCallback((todo: TodoItem) => {
    setEditItem(todo); setDetailTask(null); setDrawerOpen('todo')
  }, [])

  const openTaskDetail = useCallback((task: TodoItem) => {
    setDetailTask(task); setDrawerOpen('taskDetail')
  }, [])

  return (
    <AppCtx.Provider value={{
      tags, todos, notes, tagsLoading, todosLoading, notesLoading,
      createTag, updateTag, removeTag,
      createTodo, updateTodo, toggleTodo, removeTodo,
      createNote, updateNote, removeNote,
      getTag, todayStr, processedTodos, activeTodos, completedTodos,
      drawerOpen, setDrawerOpen, modalOpen, setModalOpen,
      editItem, setEditItem, detailTask, setDetailTask,
      newTaskDate, setNewTaskDate, openNewTodo, openEditTodo, openTaskDetail,
    }}>
      {children}
    </AppCtx.Provider>
  )
}
