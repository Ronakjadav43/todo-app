'use client'
import { useAppCtx, groupByDate, fmt, addDays } from '@/components/AppProvider'
import { DateThread, EmptyState, TodoDrawer, TaskDetailDrawer } from '@/components/TaskflowUI'

export default function HistoryPage() {
  const { completedTodos, todayStr } = useAppCtx()
  const yesterday = fmt(addDays(new Date(), -1))
  const groups = groupByDate(completedTodos.map(t => ({
    ...t,
    displayDate: t.completedDate ?? t.date,
    carriedFrom: null,
  }))).reverse()

  return (
    <>
      <div className="page-header">
        <div>
          <h2>History</h2>
          <div className="page-header-sub">{completedTodos.length} completed tasks</div>
        </div>
      </div>

      <div className="page-content">
        {groups.length === 0
          ? <div className="card"><EmptyState icon="🕐" title="No completed tasks yet" desc="Complete your first task and it will appear here" /></div>
          : groups.map(([d, ts]) => (
            <DateThread key={d} date={d} tasks={ts} defaultOpen={d === todayStr || d === yesterday} />
          ))
        }
      </div>

      <TodoDrawer />
      <TaskDetailDrawer />
    </>
  )
}
