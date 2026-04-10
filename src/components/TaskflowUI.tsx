'use client'
import { useAppCtx } from '@/components/AppProvider'
import { TodoItem, TagItem, NoteItem } from '@/lib/api-client'
import { useState } from 'react'

// ─── SVG Icon helper ─────────────────────────────────────────────────────────

type IconName = 'check'|'plus'|'x'|'edit'|'trash'|'bell'|'chevDown'|'chevRight'|'arrowLeft'|'search'|'mail'|'tag'

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const icons: Record<IconName, React.ReactNode> = {
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
    chevDown: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>,
    chevRight: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
    arrowLeft: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    mail: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    tag: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
  }
  return <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icons[name]}</span>
}

// ─── Tag Badge ────────────────────────────────────────────────────────────────

export function TagBadge({ tag }: { tag?: { id: string; name: string; color: string } | null }) {
  if (!tag) return null
  return (
    <span className="tag-badge" style={{ background: tag.color + '15', color: tag.color }}>
      <span className="tag-dot" style={{ background: tag.color }} />
      {tag.name}
    </span>
  )
}

// ─── Task Checkbox ────────────────────────────────────────────────────────────

export function Checkbox({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <div className={`task-checkbox ${checked ? 'checked' : ''}`} onClick={e => { e.stopPropagation(); onChange() }}>
      {checked && <Icon name="check" size={12} />}
    </div>
  )
}

// ─── Toggle switch ────────────────────────────────────────────────────────────

export function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={`toggle ${value ? 'on' : ''}`} onClick={() => onChange(!value)}>
      <div className="toggle-knob" />
    </div>
  )
}

// ─── Carried badge ────────────────────────────────────────────────────────────

export function CarriedBadge({ from }: { from: string }) {
  return <span className="carried-badge">Carried from {formatDate(from)}</span>
}

// ─── Task Item ────────────────────────────────────────────────────────────────

export function TaskItem({ task, showDate = false }: { task: TodoItem & { displayDate: string; carriedFrom: string | null }; showDate?: boolean }) {
  const { getTag, toggleTodo, removeTodo, openEditTodo, openTaskDetail } = useAppCtx()
  const tag = getTag(task.tagId)

  return (
    <div className={`task-item anim-in ${task.done ? 'done' : ''}`} onClick={() => openTaskDetail(task)}>
      <Checkbox checked={task.done} onChange={() => toggleTodo(task.id, !task.done)} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="task-title">{task.title}</div>
        {task.desc && <div className="task-desc">{task.desc}</div>}
        <div className="task-meta">
          {tag && <TagBadge tag={tag} />}
          {task.carriedFrom && <CarriedBadge from={task.carriedFrom} />}
          {task.reminder && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
              <Icon name="bell" size={11} /> {task.reminder.split('T')[1] || 'Reminder set'}
            </span>
          )}
          {showDate && task.completedDate && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Completed {formatDate(task.completedDate)}</span>}
        </div>
      </div>
      <div className="task-actions">
        <button className="btn-icon" onClick={e => { e.stopPropagation(); openEditTodo(task) }}><Icon name="edit" size={15} /></button>
        <button className="btn-icon" onClick={e => { e.stopPropagation(); removeTodo(task.id) }}><Icon name="trash" size={15} /></button>
      </div>
    </div>
  )
}

// ─── Date Thread ──────────────────────────────────────────────────────────────

export function DateThread({ date, tasks, defaultOpen = false }: { date: string; tasks: (TodoItem & { displayDate: string; carriedFrom: string | null })[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="date-thread">
      <div className="date-thread-header" onClick={() => setOpen(p => !p)}>
        <span className={`date-thread-chevron ${open ? 'open' : ''}`}><Icon name="chevDown" size={16} /></span>
        <span className="date-thread-label">{formatDate(date)}</span>
        <span className="date-thread-count">{tasks.length}</span>
      </div>
      {open && <div style={{ paddingLeft: 8 }}>{tasks.map(t => <TaskItem key={t.id} task={t} />)}</div>}
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

export function EmptyState({ icon = '📋', title, desc }: { icon?: string; title: string; desc?: string }) {
  return (
    <div className="empty-state">
      <div style={{ fontSize: 36, marginBottom: 16, opacity: 0.5 }}>{icon}</div>
      <h3>{title}</h3>
      {desc && <p>{desc}</p>}
    </div>
  )
}

// ─── Reminder Presets ─────────────────────────────────────────────────────────

type ReminderPreset = '10min' | '30min' | '1hr' | '1day' | 'custom' | ''

function calcReminderFromPreset(preset: ReminderPreset, taskDate: string): string {
  if (!preset || preset === 'custom') return ''
  // Use task date at 09:00 as the reference time
  const base = new Date(`${taskDate}T09:00:00`)
  const offsets: Record<string, number> = {
    '10min': -10 * 60 * 1000,
    '30min': -30 * 60 * 1000,
    '1hr': -60 * 60 * 1000,
    '1day': -24 * 60 * 60 * 1000,
  }
  const result = new Date(base.getTime() + offsets[preset])
  // Format as datetime-local string YYYY-MM-DDTHH:mm
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${result.getFullYear()}-${pad(result.getMonth()+1)}-${pad(result.getDate())}T${pad(result.getHours())}:${pad(result.getMinutes())}`
}

const PRESET_LABELS: { value: ReminderPreset; label: string }[] = [
  { value: '', label: 'None' },
  { value: '10min', label: '10 min before' },
  { value: '30min', label: '30 min before' },
  { value: '1hr', label: '1 hr before' },
  { value: '1day', label: '1 day before' },
  { value: 'custom', label: 'Custom…' },
]

// ─── Todo Drawer ──────────────────────────────────────────────────────────────

export function TodoDrawer() {
  const { tags, editItem, drawerOpen, newTaskDate, todayStr, setDrawerOpen, setEditItem, setNewTaskDate, createTodo, updateTodo } = useAppCtx()
  if (drawerOpen !== 'todo') return null
  const todo = editItem && 'title' in editItem && 'date' in editItem ? editItem as TodoItem : null

  const FormInner = () => {
    const [form, setForm] = useState({
      title: todo?.title ?? '', desc: todo?.desc ?? '',
      tagId: todo?.tagId ?? '', date: todo?.date ?? newTaskDate ?? todayStr,
      reminder: todo?.reminder ?? '',
    })

    // Detect preset from existing reminder
    const detectPreset = (reminder: string, date: string): ReminderPreset => {
      if (!reminder) return ''
      const offsets: Record<string, number> = {
        '10min': -10 * 60 * 1000,
        '30min': -30 * 60 * 1000,
        '1hr': -60 * 60 * 1000,
        '1day': -24 * 60 * 60 * 1000,
      }
      const base = new Date(`${date}T09:00:00`).getTime()
      const rem = new Date(reminder.includes('T') ? reminder : `${reminder}T00:00:00`).getTime()
      const diff = rem - base
      for (const [key, val] of Object.entries(offsets)) {
        if (diff === val) return key as ReminderPreset
      }
      return 'custom'
    }

    const [preset, setPreset] = useState<ReminderPreset>(() => detectPreset(form.reminder, form.date))

    const handlePresetChange = (p: ReminderPreset) => {
      setPreset(p)
      if (p === '' ) setForm(f => ({ ...f, reminder: '' }))
      else if (p !== 'custom') setForm(f => ({ ...f, reminder: calcReminderFromPreset(p, f.date) }))
    }

    const close = () => { setDrawerOpen(null); setEditItem(null); setNewTaskDate(null) }
    const save = async () => {
      if (!form.title.trim()) return
      if (todo) await updateTodo(todo.id, form)
      else await createTodo({ ...form, date: form.date || todayStr })
      close()
    }

    return (
      <>
        <div className="overlay" onClick={close} />
        <div className="drawer">
          <div className="drawer-header">
            <h3>{todo ? 'Edit Task' : 'New Task'}</h3>
            <button className="btn-icon" onClick={close}><Icon name="x" size={18} /></button>
          </div>
          <div className="drawer-body">
            <div className="form-group"><div className="form-label">Title</div>
              <input className="form-input" placeholder="What needs to be done?" autoFocus value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="form-group"><div className="form-label">Description</div>
              <textarea className="form-input" placeholder="Optional details…" value={form.desc ?? ''} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} /></div>
            <div className="form-group"><div className="form-label">Tag</div>
              <select className="form-input" value={form.tagId} onChange={e => setForm(f => ({ ...f, tagId: e.target.value }))}>
                <option value="">No Tag</option>
                {tags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select></div>
            <div className="form-group"><div className="form-label">Date</div>
              <input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>

            {/* Reminder with presets */}
            <div className="form-group">
              <div className="form-label">Reminder</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {PRESET_LABELS.map(p => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => handlePresetChange(p.value)}
                    style={{
                      padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500, cursor: 'pointer',
                      fontFamily: 'inherit', transition: 'all .15s',
                      background: preset === p.value ? 'var(--accent)' : 'var(--bg-hover)',
                      color: preset === p.value ? '#fff' : 'var(--text-secondary)',
                      border: preset === p.value ? '1px solid var(--accent)' : '1px solid var(--border)',
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {preset === 'custom' && (
                <input
                  type="datetime-local"
                  className="form-input"
                  value={form.reminder}
                  onChange={e => setForm(f => ({ ...f, reminder: e.target.value }))}
                />
              )}
              {preset !== '' && preset !== 'custom' && form.reminder && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  Reminder set for: {new Date(form.reminder + ':00').toLocaleString()}
                </div>
              )}
            </div>
          </div>
          <div className="drawer-footer">
            <button className="btn btn-ghost" onClick={close}>Cancel</button>
            <button className="btn btn-primary" disabled={!form.title.trim()} onClick={save}>{todo ? 'Save Changes' : 'Create Task'}</button>
          </div>
        </div>
      </>
    )
  }
  return <FormInner />
}

// ─── Task Detail Drawer ───────────────────────────────────────────────────────

export function TaskDetailDrawer() {
  const { drawerOpen, detailTask, processedTodos, getTag, setDrawerOpen, setDetailTask, toggleTodo, removeTodo, openEditTodo } = useAppCtx()
  if (drawerOpen !== 'taskDetail' || !detailTask) return null

  const task = processedTodos.find(t => t.id === detailTask.id) ?? { ...detailTask, displayDate: detailTask.date, carriedFrom: null }
  const tag = getTag(task.tagId)
  const close = () => { setDrawerOpen(null); setDetailTask(null) }

  const fmtDatetime = (dt?: string | null) => {
    if (!dt) return null
    // Handle both date-only and datetime strings
    const d = dt.includes('T') ? new Date(dt) : new Date(dt + 'T00:00:00')
    return d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })
  }

  return (
    <>
      <div className="overlay" onClick={close} />
      <div className="drawer">
        <div className="drawer-header">
          <h3>Task Details</h3>
          <div style={{ display: 'flex', gap: 4 }}>
            <button className="btn-icon" onClick={() => openEditTodo(task)}><Icon name="edit" size={16} /></button>
            <button className="btn-icon" onClick={() => { removeTodo(task.id); close() }}><Icon name="trash" size={16} /></button>
            <button className="btn-icon" onClick={close}><Icon name="x" size={18} /></button>
          </div>
        </div>
        <div className="drawer-body">
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
              <Checkbox checked={task.done} onChange={() => toggleTodo(task.id, !task.done)} />
              <h3 style={{ fontSize: 20, fontWeight: 600, textDecoration: task.done ? 'line-through' : 'none', opacity: task.done ? .5 : 1 }}>{task.title}</h3>
            </div>
            {task.done
              ? <span className="tag-badge" style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '4px 10px', fontSize: 12 }}><Icon name="check" size={12} /> Completed</span>
              : <span className="tag-badge" style={{ background: 'var(--warning-light)', color: 'var(--warning)', padding: '4px 10px', fontSize: 12 }}>Pending</span>
            }
          </div>
          {task.desc && <div className="detail-row"><div className="detail-label">Description</div><div className="detail-value">{task.desc}</div></div>}
          <div className="detail-row"><div className="detail-label">Tag</div><div className="detail-value">{tag ? <TagBadge tag={tag} /> : <span style={{ color: 'var(--text-muted)' }}>No Tag</span>}</div></div>
          <div className="detail-row"><div className="detail-label">Scheduled</div><div className="detail-value">{formatDateLong(task.date)}</div></div>
          {/* Added date (createdAt) */}
          <div className="detail-row">
            <div className="detail-label">Added</div>
            <div className="detail-value" style={{ color: 'var(--text-secondary)' }}>
              {fmtDatetime(task.createdAt) ?? '—'}
            </div>
          </div>
          {task.carriedFrom && <div className="detail-row"><div className="detail-label">Carried From</div><div className="detail-value"><CarriedBadge from={task.carriedFrom} /></div></div>}
          {task.reminder && <div className="detail-row"><div className="detail-label">Reminder</div><div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="bell" size={14} /> {new Date(task.reminder.includes('T') ? task.reminder : task.reminder + 'T00:00').toLocaleString()}</div></div>}
          {task.completedDate && (
            <div className="detail-row">
              <div className="detail-label">Completed</div>
              <div className="detail-value" style={{ color: 'var(--success)', fontWeight: 500 }}>
                {fmtDatetime(task.completedDate)}
              </div>
            </div>
          )}
        </div>
        <div className="drawer-footer">
          <button className="btn btn-ghost" onClick={close}>Close</button>
          <button className="btn btn-primary" onClick={() => openEditTodo(task)}><Icon name="edit" size={14} /> Edit Task</button>
        </div>
      </div>
    </>
  )
}

// ─── Note Drawer (kept for backward compat — Notes page uses full-page now) ──

export function NoteDrawer() {
  const { tags, editItem, drawerOpen, setDrawerOpen, setEditItem, createNote, updateNote } = useAppCtx()
  if (drawerOpen !== 'note') return null
  const note = editItem && 'content' in editItem ? editItem as NoteItem : null

  const FormInner = () => {
    const [form, setForm] = useState({ title: note?.title ?? '', desc: note?.desc ?? '', content: note?.content ?? '', tagId: note?.tagId ?? '' })
    const close = () => { setDrawerOpen(null); setEditItem(null) }
    const save = async () => {
      if (!form.title.trim()) return
      if (note) await updateNote(note.id, form)
      else await createNote(form)
      close()
    }
    return (
      <>
        <div className="overlay" onClick={close} />
        <div className="drawer">
          <div className="drawer-header">
            <h3>{note ? 'Edit Note' : 'New Note'}</h3>
            <button className="btn-icon" onClick={close}><Icon name="x" size={18} /></button>
          </div>
          <div className="drawer-body">
            <div className="form-group"><div className="form-label">Title</div>
              <input className="form-input" placeholder="Note title" autoFocus value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="form-group"><div className="form-label">Short Description</div>
              <input className="form-input" placeholder="Brief summary" value={form.desc ?? ''} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} /></div>
            <div className="form-group"><div className="form-label">Tag</div>
              <select className="form-input" value={form.tagId} onChange={e => setForm(f => ({ ...f, tagId: e.target.value }))}>
                <option value="">No Tag</option>
                {tags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select></div>
            <div className="form-group"><div className="form-label">Content</div>
              <textarea className="form-input" style={{ minHeight: 200 }} placeholder="Write your note… (Markdown supported)" value={form.content ?? ''} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} /></div>
          </div>
          <div className="drawer-footer">
            <button className="btn btn-ghost" onClick={close}>Cancel</button>
            <button className="btn btn-primary" disabled={!form.title.trim()} onClick={save}>{note ? 'Save Changes' : 'Create Note'}</button>
          </div>
        </div>
      </>
    )
  }
  return <FormInner />
}

// ─── Tag Modal ────────────────────────────────────────────────────────────────

export function TagModal() {
  const { editItem, modalOpen, setModalOpen, setEditItem, createTag, updateTag } = useAppCtx()
  if (modalOpen !== 'tag') return null
  const tag = editItem && !('title' in editItem) && !('content' in editItem) ? editItem as TagItem : null
  const COLORS = ['#6366f1','#3b82f6','#10b981','#f59e0b','#ec4899','#e85d26','#8b5cf6','#14b8a6','#f43f5e','#0ea5e9']

  const FormInner = () => {
    const [form, setForm] = useState({ name: tag?.name ?? '', color: tag?.color ?? '#6366f1' })
    const close = () => { setModalOpen(null); setEditItem(null) }
    const save = async () => {
      if (!form.name.trim()) return
      if (tag) await updateTag(tag.id, form)
      else await createTag(form)
      close()
    }
    return (
      <>
        <div className="overlay" onClick={close} />
        <div className="modal">
          <div className="modal-header">
            <h3>{tag ? 'Edit Tag' : 'New Tag'}</h3>
            <button className="btn-icon" onClick={close}><Icon name="x" size={18} /></button>
          </div>
          <div className="modal-body">
            <div className="form-group"><div className="form-label">Name</div>
              <input className="form-input" placeholder="Tag name" autoFocus value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="form-group"><div className="form-label">Color</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {COLORS.map(c => (
                  <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))} style={{ width: 32, height: 32, borderRadius: '50%', background: c, cursor: 'pointer', border: form.color === c ? '3px solid var(--text)' : '3px solid transparent', transition: 'all .15s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {form.color === c && <Icon name="check" size={14} />}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-ghost" onClick={close}>Cancel</button>
            <button className="btn btn-primary" disabled={!form.name.trim()} onClick={save}>{tag ? 'Save' : 'Create Tag'}</button>
          </div>
        </div>
      </>
    )
  }
  return <FormInner />
}

// ─── Re-exports ───────────────────────────────────────────────────────────────

import { formatDate, formatDateLong, groupByDate } from '@/components/AppProvider'
export { groupByDate, formatDate, formatDateLong }
