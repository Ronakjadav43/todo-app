'use client'
import { useAppCtx, formatDateLong, fmt, addDays } from '@/components/AppProvider'
import { TaskItem, TagBadge, EmptyState, TodoDrawer, TaskDetailDrawer, NoteDrawer, TagModal, Icon } from '@/components/TaskflowUI'

export default function DashboardPage() {
  const { tags, todos, notes, activeTodos, completedTodos, getTag, todayStr, processedTodos, openNewTodo, setEditItem, setDrawerOpen } = useAppCtx()

  const todayTasks = activeTodos.filter(t => t.displayDate === todayStr)
  const completedToday = completedTodos.filter(t => t.completedDate === todayStr)
  const last7: string[] = []
  const today = new Date()
  for (let i = 0; i < 7; i++) last7.push(fmt(addDays(today, -i)))
  const c7 = completedTodos.filter(t => last7.includes(t.completedDate ?? '')).length
  const p7 = activeTodos.filter(t => last7.includes(t.displayDate)).length
  const pct7 = (c7 + p7) > 0 ? Math.round((c7 / (c7 + p7)) * 100) : 0
  const remindersToday = todos.filter(t => !t.done && t.reminder && t.reminder.startsWith(todayStr)).length
  const tagStats = tags.map(tag => ({ ...tag, completed: completedTodos.filter(t => t.tagId === tag.id).length, total: todos.filter(t => t.tagId === tag.id).length }))
  const upcoming = activeTodos.filter(t => t.displayDate >= todayStr).sort((a, b) => a.displayDate.localeCompare(b.displayDate)).slice(0, 5)
  const recentNotes = [...notes].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')).slice(0, 4)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Good {greeting}</h2>
          <div className="page-header-sub">{formatDateLong(todayStr)}</div>
        </div>
        <button className="btn btn-primary" onClick={() => openNewTodo()}>
          <Icon name="plus" size={15} /> New Task
        </button>
      </div>

      <div className="page-content">
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-label">Today&apos;s Tasks</div>
            <div className="stat-value">{todayTasks.length + completedToday.length}</div>
            <div className="stat-sub">{completedToday.length} completed, {todayTasks.length} pending</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">7-Day Completion</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>{pct7}%</div>
            <div style={{ marginTop: 8 }}>
              <div className="progress-bar"><div className="progress-fill" style={{ width: pct7 + '%', background: 'var(--success)' }} /></div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Completed (7d)</div>
            <div className="stat-value">{c7}</div>
            <div className="stat-sub">{p7} still pending</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Reminders Today</div>
            <div className="stat-value">{remindersToday}</div>
          </div>
        </div>

        <div className="section-title">Upcoming Tasks</div>
        <div className="card" style={{ marginBottom: 24 }}>
          {upcoming.length === 0
            ? <EmptyState icon="✅" title="All clear!" desc="No upcoming tasks" />
            : upcoming.map(t => <TaskItem key={t.id} task={t} />)
          }
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div>
            <div className="section-title">Tag Progress</div>
            <div className="card">
              {tagStats.length === 0
                ? <EmptyState icon="🏷️" title="No tags yet" desc="Create tags to track progress" />
                : tagStats.map(ts => (
                  <div key={ts.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                    <span className="tag-dot" style={{ background: ts.color, width: 10, height: 10 }} />
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{ts.name}</span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{ts.completed}/{ts.total}</span>
                    <div className="progress-bar" style={{ width: 80 }}>
                      <div className="progress-fill" style={{ width: (ts.total > 0 ? (ts.completed / ts.total) * 100 : 0) + '%', background: ts.color }} />
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
          <div>
            <div className="section-title">Recent Notes</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentNotes.length === 0
                ? <div className="card"><EmptyState icon="📝" title="No notes yet" /></div>
                : recentNotes.map(n => (
                  <div key={n.id} className="note-card" onClick={() => { setEditItem(n); setDrawerOpen('note') }}>
                    <div className="note-card-title">{n.title}</div>
                    {n.desc && <div className="note-card-desc">{n.desc}</div>}
                    <div className="note-card-meta">
                      {n.tag && <TagBadge tag={n.tag} />}
                      <span>{n.updatedAt?.split('T')[0]}</span>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      </div>

      <TodoDrawer />
      <TaskDetailDrawer />
      <NoteDrawer />
      <TagModal />
    </>
  )
}
