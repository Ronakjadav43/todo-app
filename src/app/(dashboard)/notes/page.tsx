'use client'
import { useState } from 'react'
import { useAppCtx } from '@/components/AppProvider'
import { TagBadge, EmptyState, NoteDrawer, Icon } from '@/components/TaskflowUI'
import { NoteItem } from '@/lib/api-client'

function renderMarkdown(text: string) {
  return text
    .replace(/### (.*)/g, '<h3>$1</h3>')
    .replace(/## (.*)/g, '<h2>$1</h2>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.*)/gm, '<li>$1</li>')
    .replace(/(<li>[^]*?<\/li>)/g, '<ul>$1</ul>')
    .replace(/\n\n/g, '<br/><br/>')
}

export default function NotesPage() {
  const { notes, removeNote, getTag, setEditItem, setDrawerOpen } = useAppCtx()
  const [noteView, setNoteView] = useState<NoteItem | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = notes.filter(n => !searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase()) || (n.desc ?? '').toLowerCase().includes(searchQuery.toLowerCase()))
  const sorted = [...filtered].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''))

  if (noteView) {
    const tag = getTag(noteView.tagId)
    return (
      <>
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="btn-icon" onClick={() => setNoteView(null)}><Icon name="arrowLeft" size={18} /></button>
            <div>
              <h2 style={{ fontSize: 22 }}>{noteView.title}</h2>
              <div className="page-header-sub" style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 4 }}>
                {tag && <TagBadge tag={tag} />}
                <span>Updated {noteView.updatedAt?.split('T')[0]}</span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => { setEditItem(noteView); setDrawerOpen('note') }}><Icon name="edit" size={14} /> Edit</button>
            <button className="btn btn-danger btn-sm" onClick={() => { removeNote(noteView.id); setNoteView(null) }}><Icon name="trash" size={14} /> Delete</button>
          </div>
        </div>
        <div className="page-content">
          <div className="card" style={{ maxWidth: 720 }}>
            <div className="note-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(noteView.content ?? '') }} />
          </div>
        </div>
        <NoteDrawer />
      </>
    )
  }

  return (
    <>
      <div className="page-header">
        <div><h2>Notes</h2><div className="page-header-sub">{notes.length} notes</div></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="search-bar">
            <Icon name="search" size={15} />
            <input placeholder="Search notes…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => { setEditItem(null); setDrawerOpen('note') }}>
            <Icon name="plus" size={15} /> New Note
          </button>
        </div>
      </div>

      <div className="page-content">
        {sorted.length === 0
          ? <div className="card"><EmptyState icon="📝" title="No notes yet" desc="Create your first note" /></div>
          : <div className="notes-grid">
              {sorted.map(n => (
                <div key={n.id} className="note-card" onClick={() => setNoteView(n)}>
                  <div className="note-card-title">{n.title}</div>
                  {n.desc && <div className="note-card-desc">{n.desc}</div>}
                  <div className="note-card-meta">
                    {n.tag && <TagBadge tag={n.tag} />}
                    <span>Updated {n.updatedAt?.split('T')[0]}</span>
                  </div>
                </div>
              ))}
            </div>
        }
      </div>
      <NoteDrawer />
    </>
  )
}
