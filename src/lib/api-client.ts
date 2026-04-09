// ─── Shared Types ─────────────────────────────────────────────────────────────

export type TagItem = {
  id: string; name: string; color: string; userId: string
  createdAt: string; updatedAt: string
}

export type TodoItem = {
  id: string; title: string; desc?: string | null
  tagId?: string | null; date: string; reminder?: string | null
  done: boolean; completedDate?: string | null; userId: string
  createdAt: string; updatedAt: string
  tag?: { id: string; name: string; color: string } | null
}

export type NoteItem = {
  id: string; title: string; desc?: string | null
  content?: string | null; tagId?: string | null; userId: string
  createdAt: string; updatedAt: string
  tag?: { id: string; name: string; color: string } | null
}

// ─── Request helper ───────────────────────────────────────────────────────────

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(path, {
    method: options.method ?? 'GET',
    headers: options.body ? { 'Content-Type': 'application/json' } : {},
    body: options.body ? JSON.stringify(options.body) : undefined,
    credentials: 'include',
  })
  const json = await res.json()
  if (!res.ok || !json.success) throw new Error(json.error ?? 'Request failed')
  return json.data as T
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  signup: (data: { name: string; email: string; password: string }) =>
    request('/api/auth/signup', { method: 'POST', body: data }),
  login: (data: { email: string; password: string }) =>
    request('/api/auth/login', { method: 'POST', body: data }),
  logout: () => request('/api/auth/logout'),
  me: () => request<{ userId: string; email: string; role: string }>('/api/auth/me'),
}

// ─── Tags ─────────────────────────────────────────────────────────────────────

export const tagsApi = {
  list: () => request<TagItem[]>('/api/tags'),
  get: (id: string) => request<TagItem>(`/api/tags/${id}`),
  create: (data: { name: string; color?: string }) =>
    request<TagItem>('/api/tags', { method: 'POST', body: data }),
  update: (id: string, data: { name?: string; color?: string }) =>
    request<TagItem>(`/api/tags/${id}`, { method: 'PATCH', body: data }),
  delete: (id: string) => request<null>(`/api/tags/${id}`, { method: 'DELETE' }),
}

// ─── Todos ────────────────────────────────────────────────────────────────────

type TodoCreate = { title: string; desc?: string; tagId?: string; date: string; reminder?: string }
type TodoUpdate = Partial<TodoCreate & { done: boolean; completedDate: string | null }>

export const todosApi = {
  list: () => request<TodoItem[]>('/api/todos'),
  get: (id: string) => request<TodoItem>(`/api/todos/${id}`),
  create: (data: TodoCreate) => request<TodoItem>('/api/todos', { method: 'POST', body: data }),
  update: (id: string, data: TodoUpdate) =>
    request<TodoItem>(`/api/todos/${id}`, { method: 'PATCH', body: data }),
  delete: (id: string) => request<null>(`/api/todos/${id}`, { method: 'DELETE' }),
}

// ─── Notes ────────────────────────────────────────────────────────────────────

type NoteCreate = { title: string; desc?: string; content?: string; tagId?: string }

export const notesApi = {
  list: () => request<NoteItem[]>('/api/notes'),
  get: (id: string) => request<NoteItem>(`/api/notes/${id}`),
  create: (data: NoteCreate) => request<NoteItem>('/api/notes', { method: 'POST', body: data }),
  update: (id: string, data: Partial<NoteCreate>) =>
    request<NoteItem>(`/api/notes/${id}`, { method: 'PATCH', body: data }),
  delete: (id: string) => request<null>(`/api/notes/${id}`, { method: 'DELETE' }),
}
