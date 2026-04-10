'use client'
import { useState } from 'react'
import { useAppCtx, groupByDate, formatDateLong } from '@/components/AppProvider'
import { DateThread, EmptyState, TodoDrawer, TaskDetailDrawer, TagModal, Icon } from '@/components/TaskflowUI'

export default function TodosPage() {
  const { activeTodos, todayStr, openNewTodo } = useAppCtx()
  const [searchQuery, setSearchQuery] = useState('')

  const filter = (arr: typeof activeTodos) =>
    searchQuery ? arr.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase())) : arr

  const todayGroup = filter(activeTodos.filter(t => t.displayDate === todayStr))
  const futureGroups = groupByDate(filter(activeTodos.filter(t => t.displayDate > todayStr)))

  return (
    <>
      <div className="page-header">
        <div>
          <h2>All To-Dos</h2>
          <div className="page-header-sub">{activeTodos.length} active tasks</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="search-bar">
            <Icon name="search" size={15} />
            <input placeholder="Search tasks…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => openNewTodo()}>
            <Icon name="plus" size={15} /> Add Task
          </button>
        </div>
      </div>

      <div className="page-content">
        {/* Today — now uses the same expansion panel as upcoming dates */}
        <div className="section-title">Today — {formatDateLong(todayStr)}</div>
        {todayGroup.length === 0 && !searchQuery
          ? <div className="card" style={{ marginBottom: 20 }}><EmptyState icon="✨" title="No tasks for today" desc="Add your first task to get started" /></div>
          : <DateThread date={todayStr} tasks={todayGroup} defaultOpen />
        }

        <div className="section-title" style={{ marginTop: 20 }}>Upcoming</div>
        {futureGroups.length === 0
          ? <div className="card"><EmptyState icon="📅" title="No upcoming tasks" desc="Schedule future tasks to see them here" /></div>
          : futureGroups.map(([d, ts]) => <DateThread key={d} date={d} tasks={ts} />)
        }
      </div>

      <TodoDrawer />
      <TaskDetailDrawer />
      <TagModal />
    </>
  )
}
