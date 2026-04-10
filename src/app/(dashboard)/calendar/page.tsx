'use client'
import { useState } from 'react'
import { useAppCtx, addDays, fmt, formatDateLong } from '@/components/AppProvider'
import { TaskItem, EmptyState, TodoDrawer, TaskDetailDrawer, Icon } from '@/components/TaskflowUI'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

// Use local timezone date string to avoid UTC offset shifting the date
const localFmt = (d: Date): string => {
  const yr = d.getFullYear()
  const mo = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${yr}-${mo}-${day}`
}

export default function CalendarPage() {
  const { processedTodos, activeTodos, getTag, todayStr, openNewTodo } = useAppCtx()
  const [calDate, setCalDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const yr = calDate.getFullYear(), mo = calDate.getMonth()
  const fd = new Date(yr, mo, 1)
  const days: { date: Date; other: boolean }[] = []
  const sp = fd.getDay()
  for (let i = sp - 1; i >= 0; i--) days.push({ date: new Date(yr, mo, -i), other: true })
  for (let i = 1; i <= new Date(yr, mo + 1, 0).getDate(); i++) days.push({ date: new Date(yr, mo, i), other: false })
  const rem = 42 - days.length
  for (let i = 1; i <= rem; i++) days.push({ date: new Date(yr, mo + 1, i), other: true })

  const getTasks = (d: Date) => processedTodos.filter(t => t.displayDate === localFmt(d) && !t.done)
  const selTasks = selectedDate ? activeTodos.filter(t => t.displayDate === selectedDate) : []

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Calendar</h2>
          <div className="page-header-sub">{MONTHS[mo]} {yr}</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setCalDate(new Date(yr, mo - 1))}>‹</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setCalDate(new Date())} style={{ fontSize: 12 }}>Today</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setCalDate(new Date(yr, mo + 1))}>›</button>
        </div>
      </div>

      <div className="page-content">
        <div style={{ display: 'flex', gap: 20 }}>
          <div style={{ flex: 1 }}>
            <div className="cal-grid">
              {DAYS.map(d => <div key={d} className="cal-header-cell">{d}</div>)}
              {days.map((d, i) => {
                const ds = localFmt(d.date), ts = getTasks(d.date), isTd = ds === todayStr, isSel = ds === selectedDate
                return (
                  <div key={i} className={`cal-cell ${d.other ? 'other-month' : ''} ${isTd ? 'today' : ''}`}
                    style={isSel ? { outline: '2px solid var(--accent)', outlineOffset: -2 } : {}}
                    onClick={() => setSelectedDate(ds)}>
                    <div className="cal-day">
                      <span>{d.date.getDate()}</span>
                      <button className="cal-add-btn" onClick={e => { e.stopPropagation(); openNewTodo(ds) }}>
                        <Icon name="plus" size={11} />
                      </button>
                    </div>
                    {ts.length > 0 && (
                      <div className="cal-dots">
                        {ts.slice(0, 4).map((t, j) => <span key={j} className="cal-dot" style={{ background: getTag(t.tagId)?.color ?? 'var(--text-muted)' }} />)}
                        {ts.length > 4 && <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>+{ts.length - 4}</span>}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div style={{ width: 300, flexShrink: 0 }}>
            <div className="card" style={{ position: 'sticky', top: 80 }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>{selectedDate ? formatDateLong(selectedDate) : 'Select a date'}</span>
                {selectedDate && <button className="btn btn-primary btn-sm" onClick={() => openNewTodo(selectedDate)}><Icon name="plus" size={12} /> Add</button>}
              </div>
              {selectedDate
                ? (selTasks.length > 0
                  ? selTasks.map(t => <TaskItem key={t.id} task={t} />)
                  : <EmptyState icon="📋" title="No tasks" desc="No tasks for this day" />)
                : <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Click a date to view tasks.</p>
              }
            </div>
          </div>
        </div>
      </div>

      <TodoDrawer />
      <TaskDetailDrawer />
    </>
  )
}
