'use client'
import { useState, useEffect } from 'react'
import { useAppCtx, fmt, addDays } from '@/components/AppProvider'
import { TagBadge } from '@/components/TaskflowUI'

type UserReportRow = {
  userId: string
  name: string
  email: string
  total: number
  completed: number
  pending: number
  rate: number
}

export default function ReportsPage() {
  const { tags, todos, activeTodos, completedTodos } = useAppCtx()
  const [range, setRange] = useState<'7d'|'30d'|'90d'|'365d'>('7d')
  const [activeTab, setActiveTab] = useState<'personal'|'users'>('personal')
  const [isAdmin, setIsAdmin] = useState(false)
  const [userReports, setUserReports] = useState<UserReportRow[]>([])
  const [urLoading, setUrLoading] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(j => {
      if (j.success && j.data.role === 'admin') setIsAdmin(true)
    })
  }, [])

  const loadUserReports = async () => {
    if (userReports.length > 0) return
    setUrLoading(true)
    try {
      const res = await fetch('/api/admin/reports')
      const json = await res.json()
      if (json.success) setUserReports(json.data)
    } finally {
      setUrLoading(false)
    }
  }

  const handleTabChange = (tab: 'personal'|'users') => {
    setActiveTab(tab)
    if (tab === 'users') loadUserReports()
  }

  const rng = { '7d': 7, '30d': 30, '90d': 90, '365d': 365 }
  const rd = rng[range]
  const today = new Date()
  const dl: string[] = []
  for (let i = rd - 1; i >= 0; i--) dl.push(fmt(addDays(today, -i)))

  const cr = todos.filter(t => dl.includes(t.date)).length
  const co = completedTodos.filter(t => dl.includes(t.completedDate ?? '')).length
  const pe = activeTodos.filter(t => dl.includes(t.displayDate)).length
  const pct = cr > 0 ? Math.round((co / cr) * 100) : 0

  const tb = tags.map(tag => ({
    ...tag,
    created: todos.filter(t => t.tagId === tag.id && dl.includes(t.date)).length,
    completed: completedTodos.filter(t => t.tagId === tag.id && dl.includes(t.completedDate ?? '')).length,
    pending: activeTodos.filter(t => t.tagId === tag.id && dl.includes(t.displayDate)).length,
  }))

  const bd = rd <= 7 ? dl : dl.filter((_, i) => i % Math.ceil(rd / 10) === 0 || i === dl.length - 1)
  const bData = bd.map(d => ({
    d, l: new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    c: completedTodos.filter(t => t.completedDate === d).length
  }))
  const mx = Math.max(...bData.map(b => b.c), 1)

  const thStyle: React.CSSProperties = { textAlign: 'right', padding: '10px 12px', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--text-muted)' }

  return (
    <>
      <div className="page-header">
        <div><h2>Reports</h2><div className="page-header-sub">Track your productivity</div></div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {isAdmin && (
            <div className="tab-bar">
              <div className={`tab-item ${activeTab === 'personal' ? 'active' : ''}`} onClick={() => handleTabChange('personal')}>Personal</div>
              <div className={`tab-item ${activeTab === 'users' ? 'active' : ''}`} onClick={() => handleTabChange('users')}>By User</div>
            </div>
          )}
          {activeTab === 'personal' && (
            <div className="tab-bar">
              {(['7d','30d','90d','365d'] as const).map(k => (
                <div key={k} className={`tab-item ${range === k ? 'active' : ''}`} onClick={() => setRange(k)}>
                  {k === '365d' ? 'Year' : k}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="page-content">
        {/* ── Personal Tab ── */}
        {activeTab === 'personal' && (
          <>
            <div className="stat-grid">
              <div className="stat-card"><div className="stat-label">Created</div><div className="stat-value">{cr}</div></div>
              <div className="stat-card"><div className="stat-label">Completed</div><div className="stat-value" style={{ color: 'var(--success)' }}>{co}</div></div>
              <div className="stat-card"><div className="stat-label">Pending</div><div className="stat-value" style={{ color: 'var(--warning)' }}>{pe}</div></div>
              <div className="stat-card">
                <div className="stat-label">Completion Rate</div>
                <div className="stat-value">{pct}%</div>
                <div style={{ marginTop: 8 }}>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: pct + '%', background: pct >= 70 ? 'var(--success)' : pct >= 40 ? 'var(--warning)' : 'var(--danger)' }} /></div>
                </div>
              </div>
            </div>

            <div className="section-title">Completion Trend</div>
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="bar-chart">
                {bData.map((b, i) => (
                  <div key={i} className="bar-col">
                    <div className="bar-value">{b.c || ''}</div>
                    <div className="bar-fill" style={{ height: (b.c / mx) * 140 + 'px', background: 'var(--accent)' }} />
                    <div className="bar-label">{b.l}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="section-title">Tag Breakdown</div>
            <div className="card">
              {tb.length === 0
                ? <p style={{ fontSize: 13, color: 'var(--text-muted)', padding: 16 }}>No tags yet. Create tags to see breakdown.</p>
                : <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead><tr style={{ borderBottom: '1px solid var(--border)' }}>
                      <th style={{ ...thStyle, textAlign: 'left' }}>Tag</th>
                      <th style={thStyle}>Created</th><th style={thStyle}>Completed</th><th style={thStyle}>Pending</th><th style={thStyle}>Rate</th>
                    </tr></thead>
                    <tbody>
                      {tb.map(t => (
                        <tr key={t.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                          <td style={{ padding: '10px 12px' }}><TagBadge tag={t} /></td>
                          <td style={{ textAlign: 'right', padding: '10px 12px' }}>{t.created}</td>
                          <td style={{ textAlign: 'right', padding: '10px 12px', color: 'var(--success)' }}>{t.completed}</td>
                          <td style={{ textAlign: 'right', padding: '10px 12px', color: 'var(--warning)' }}>{t.pending}</td>
                          <td style={{ textAlign: 'right', padding: '10px 12px', fontWeight: 600 }}>{t.created > 0 ? Math.round((t.completed / t.created) * 100) : 0}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
              }
            </div>
          </>
        )}

        {/* ── By User Tab (Admin only) ── */}
        {activeTab === 'users' && (
          <>
            <div className="stat-grid" style={{ marginBottom: 24 }}>
              <div className="stat-card"><div className="stat-label">Total Users</div><div className="stat-value">{userReports.length}</div></div>
              <div className="stat-card"><div className="stat-label">Total Tasks</div><div className="stat-value">{userReports.reduce((a, u) => a + u.total, 0)}</div></div>
              <div className="stat-card"><div className="stat-label">Total Completed</div><div className="stat-value" style={{ color: 'var(--success)' }}>{userReports.reduce((a, u) => a + u.completed, 0)}</div></div>
              <div className="stat-card"><div className="stat-label">Avg Completion</div><div className="stat-value">{userReports.length > 0 ? Math.round(userReports.reduce((a, u) => a + u.rate, 0) / userReports.length) : 0}%</div></div>
            </div>

            <div className="section-title">User Performance</div>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {urLoading
                ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</div>
                : userReports.length === 0
                  ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>No data available.</div>
                  : <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                      <thead><tr style={{ borderBottom: '1px solid var(--border)' }}>
                        <th style={{ ...thStyle, textAlign: 'left' }}>User</th>
                        <th style={thStyle}>Total</th>
                        <th style={thStyle}>Done</th>
                        <th style={thStyle}>Pending</th>
                        <th style={thStyle}>Rate</th>
                        <th style={{ ...thStyle, minWidth: 120 }}>Progress</th>
                      </tr></thead>
                      <tbody>
                        {userReports.map(u => (
                          <tr key={u.userId} style={{ borderBottom: '1px solid var(--border-light)' }}>
                            <td style={{ padding: '12px 12px' }}>
                              <div style={{ fontWeight: 500 }}>{u.name}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{u.email}</div>
                            </td>
                            <td style={{ textAlign: 'right', padding: '12px 12px', fontWeight: 600 }}>{u.total}</td>
                            <td style={{ textAlign: 'right', padding: '12px 12px', color: 'var(--success)', fontWeight: 600 }}>{u.completed}</td>
                            <td style={{ textAlign: 'right', padding: '12px 12px', color: 'var(--warning)', fontWeight: 600 }}>{u.pending}</td>
                            <td style={{ textAlign: 'right', padding: '12px 12px', fontWeight: 700 }}>{u.rate}%</td>
                            <td style={{ padding: '12px 12px' }}>
                              <div className="progress-bar">
                                <div className="progress-fill" style={{ width: u.rate + '%', background: u.rate >= 70 ? 'var(--success)' : u.rate >= 40 ? 'var(--warning)' : 'var(--danger)' }} />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
              }
            </div>
          </>
        )}
      </div>
    </>
  )
}
