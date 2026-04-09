'use client'
import { useState, useEffect, useCallback } from 'react'
import { tagsApi, todosApi, notesApi, TagItem, TodoItem, NoteItem } from '@/lib/api-client'

// ─── useAuth ──────────────────────────────────────────────────────────────────

export type AuthUser = { userId: string; email: string; role: string }

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json())
      .then(j => setUser(j.success ? j.data : null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])
  return { user, loading }
}

// ─── useTags ──────────────────────────────────────────────────────────────────

export function useTags() {
  const [tags, setTags] = useState<TagItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetch_ = useCallback(async () => {
    setLoading(true)
    try { setTags(await tagsApi.list()) } catch { /* ignore */ } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetch_() }, [fetch_])

  const create = async (d: { name: string; color?: string }) => {
    const t = await tagsApi.create(d); setTags(p => [t, ...p]); return t
  }
  const update = async (id: string, d: { name?: string; color?: string }) => {
    const t = await tagsApi.update(id, d); setTags(p => p.map(x => x.id === id ? t : x)); return t
  }
  const remove = async (id: string) => {
    await tagsApi.delete(id); setTags(p => p.filter(x => x.id !== id))
  }
  return { tags, loading, refetch: fetch_, create, update, remove }
}

// ─── useTodos ─────────────────────────────────────────────────────────────────

export function useTodos() {
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetch_ = useCallback(async () => {
    setLoading(true)
    try { setTodos(await todosApi.list()) } catch { /* ignore */ } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetch_() }, [fetch_])

  const create = async (d: Parameters<typeof todosApi.create>[0]) => {
    const t = await todosApi.create(d); setTodos(p => [...p, t]); return t
  }
  const update = async (id: string, d: Parameters<typeof todosApi.update>[1]) => {
    const t = await todosApi.update(id, d); setTodos(p => p.map(x => x.id === id ? t : x)); return t
  }
  const toggle = async (id: string, done: boolean) => {
    const today = new Date().toISOString().split('T')[0]
    return update(id, { done, completedDate: done ? today : null })
  }
  const remove = async (id: string) => {
    await todosApi.delete(id); setTodos(p => p.filter(x => x.id !== id))
  }
  return { todos, loading, refetch: fetch_, create, update, toggle, remove }
}

// ─── useNotes ─────────────────────────────────────────────────────────────────

export function useNotes() {
  const [notes, setNotes] = useState<NoteItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetch_ = useCallback(async () => {
    setLoading(true)
    try { setNotes(await notesApi.list()) } catch { /* ignore */ } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetch_() }, [fetch_])

  const create = async (d: Parameters<typeof notesApi.create>[0]) => {
    const n = await notesApi.create(d); setNotes(p => [n, ...p]); return n
  }
  const update = async (id: string, d: Parameters<typeof notesApi.update>[1]) => {
    const n = await notesApi.update(id, d); setNotes(p => p.map(x => x.id === id ? n : x)); return n
  }
  const remove = async (id: string) => {
    await notesApi.delete(id); setNotes(p => p.filter(x => x.id !== id))
  }
  return { notes, loading, refetch: fetch_, create, update, remove }
}
