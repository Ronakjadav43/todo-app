'use client'
import { useAppCtx } from '@/components/AppProvider'
import { TagBadge, EmptyState, TagModal, Icon } from '@/components/TaskflowUI'
import { TagItem } from '@/lib/api-client'

export default function TagsPage() {
  const { tags, todos, notes, removeTag, setEditItem, setModalOpen } = useAppCtx()

  const openEdit = (tag: TagItem) => { setEditItem(tag); setModalOpen('tag') }
  const openNew = () => { setEditItem(null); setModalOpen('tag') }

  return (
    <>
      <div className="page-header">
        <div><h2>Tags</h2><div className="page-header-sub">Manage your categories</div></div>
        <button className="btn btn-primary" onClick={openNew}>
          <Icon name="plus" size={15} /> New Tag
        </button>
      </div>

      <div className="page-content">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {tags.length === 0
            ? <EmptyState icon="🏷️" title="No tags" desc="Create tags to organize tasks and notes" />
            : tags.map(tag => {
                const tc = todos.filter(t => t.tagId === tag.id).length
                const nc = notes.filter(n => n.tagId === tag.id).length
                return (
                  <div key={tag.id} className="tag-list-item">
                    <span className="tag-color-dot" style={{ background: tag.color }} />
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{tag.name}</span>
                    <TagBadge tag={tag} />
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tc} tasks</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{nc} notes</span>
                    <button className="btn-icon" onClick={() => openEdit(tag)}><Icon name="edit" size={15} /></button>
                    <button className="btn-icon" onClick={() => removeTag(tag.id)}><Icon name="trash" size={15} /></button>
                  </div>
                )
              })
          }
        </div>
      </div>

      <TagModal />
    </>
  )
}
