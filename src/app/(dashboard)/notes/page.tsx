'use client'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import { useAppCtx } from '@/components/AppProvider'
import { TagBadge, EmptyState, Icon } from '@/components/TaskflowUI'
import { NoteItem } from '@/lib/api-client'

// Dynamically import the rich text editor to avoid SSR issues
const RichTextEditor = dynamic(() => import('@/components/RichTextEditor'), { ssr: false })

type Mode = 'list' | 'view' | 'edit' | 'new'

function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export default function NotesPage() {
  const { notes, tags, removeNote, getTag, createNote, updateNote } = useAppCtx()
  const [mode, setMode] = useState<Mode>('list')
  const [activeNote, setActiveNote] = useState<NoteItem | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [form, setForm] = useState({ title: '', desc: '', content: '', tagId: '' })
  const [saving, setSaving] = useState(false)

  const filtered = notes.filter(n =>
    !searchQuery ||
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (n.desc ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (n.content ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  )
  const sorted = [...filtered].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''))

  const openNew = () => {
    setForm({ title: '', desc: '', content: '', tagId: '' })
    setActiveNote(null)
    setMode('new')
  }

  const openEdit = (note: NoteItem) => {
    setForm({ title: note.title, desc: note.desc ?? '', content: note.content ?? '', tagId: note.tagId ?? '' })
    setActiveNote(note)
    setMode('edit')
  }

  const openView = (note: NoteItem) => {
    setActiveNote(note)
    setMode('view')
  }

  const handleSave = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    try {
      if (mode === 'edit' && activeNote) {
        const updated = await updateNote(activeNote.id, form)
        setActiveNote(updated)
        setMode('view')
      } else {
        const created = await createNote(form)
        setActiveNote(created)
        setMode('view')
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (note: NoteItem) => {
    if (confirm(`Delete "${note.title}"?`)) {
      await removeNote(note.id)
      setMode('list')
      setActiveNote(null)
    }
  }

  // ── View Mode ──────────────────────────────────────────────────────────────
  if (mode === 'view' && activeNote) {
    const tag = getTag(activeNote.tagId)
    return (
      <>
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn-icon" onClick={() => setMode('list')}><Icon name="arrowLeft" size={18} /></button>
            <div>
              <h2 style={{ fontSize: 22 }}>{activeNote.title}</h2>
              <div className="page-header-sub" style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 4 }}>
                {tag && <TagBadge tag={tag} />}
                <span>Updated {activeNote.updatedAt?.split('T')[0]}</span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => openEdit(activeNote)}><Icon name="edit" size={14} /> Edit</button>
            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(activeNote)}><Icon name="trash" size={14} /> Delete</button>
          </div>
        </div>
        <div className="page-content">
          <div className="card" style={{ maxWidth: 800 }}>
            {activeNote.desc && (
              <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border-light)', lineHeight: 1.6 }}>
                {activeNote.desc}
              </div>
            )}
            <RichTextEditor
              content={activeNote.content ?? ''}
              onChange={() => {}}
              editable={false}
            />
          </div>
        </div>
      </>
    )
  }

  // ── Edit / New Mode ────────────────────────────────────────────────────────
  if (mode === 'edit' || mode === 'new') {
    return (
      <>
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn-icon" onClick={() => setMode(activeNote ? 'view' : 'list')}><Icon name="arrowLeft" size={18} /></button>
            <h2 style={{ fontSize: 22 }}>{mode === 'new' ? 'New Note' : 'Edit Note'}</h2>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setMode(activeNote ? 'view' : 'list')}>Cancel</button>
            <button className="btn btn-primary btn-sm" disabled={!form.title.trim() || saving} onClick={handleSave}>
              {saving ? 'Saving…' : mode === 'new' ? 'Create Note' : 'Save Changes'}
            </button>
          </div>
        </div>
        <div className="page-content">
          <div style={{ maxWidth: 800 }}>
            {/* Title */}
            <div className="form-group">
              <div className="form-label">Title</div>
              <input className="form-input" style={{ fontSize: 18, fontWeight: 600 }} placeholder="Note title" autoFocus value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            {/* Short desc */}
            <div className="form-group">
              <div className="form-label">Short Description</div>
              <input className="form-input" placeholder="Brief summary shown on the card" value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} />
            </div>
            {/* Tag */}
            <div className="form-group">
              <div className="form-label">Tag</div>
              <select className="form-input" value={form.tagId} onChange={e => setForm(f => ({ ...f, tagId: e.target.value }))}>
                <option value="">No Tag</option>
                {tags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            {/* Rich text editor */}
            <div className="form-group">
              <div className="form-label">Content</div>
              <RichTextEditor
                content={form.content}
                onChange={html => setForm(f => ({ ...f, content: html }))}
                placeholder="Start writing your note… (use the toolbar for formatting)"
              />
            </div>
          </div>
        </div>
      </>
    )
  }

  // ── List Mode ──────────────────────────────────────────────────────────────
  return (
    <>
      <div className="page-header">
        <div><h2>Notes</h2><div className="page-header-sub">{notes.length} notes</div></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="search-bar">
            <Icon name="search" size={15} />
            <input placeholder="Search notes…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={openNew}>
            <Icon name="plus" size={15} /> New Note
          </button>
        </div>
      </div>

      <div className="page-content">
        {sorted.length === 0
          ? <div className="card"><EmptyState icon="📝" title="No notes yet" desc="Create your first note" /></div>
          : <div className="notes-grid">
              {sorted.map(n => {
                const tag = getTag(n.tagId)
                const preview = n.content ? stripHtml(n.content).slice(0, 200) : n.desc ?? ''
                return (
                  <div key={n.id} className="note-card" onClick={() => openView(n)}>
                    {tag && <div style={{ marginBottom: 10 }}><TagBadge tag={tag} /></div>}
                    <div className="note-card-title">{n.title}</div>
                    {preview && <div className="note-card-preview">{preview}</div>}
                    <div className="note-card-meta">
                      <span>Updated {n.updatedAt?.split('T')[0]}</span>
                      <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
                        <button
                          className="note-card-action"
                          onClick={e => { e.stopPropagation(); openEdit(n) }}
                        >
                          <Icon name="edit" size={13} />
                        </button>
                        <button
                          className="note-card-action"
                          onClick={e => { e.stopPropagation(); handleDelete(n) }}
                        >
                          <Icon name="trash" size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
        }
      </div>
    </>
  )
}
