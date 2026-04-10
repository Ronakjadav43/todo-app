'use client'
import { useState, useEffect } from 'react'
import { Icon } from '@/components/TaskflowUI'

type UserStat = {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  totalTodos: number
  completedTodos: number
  pendingTodos: number
  notesCount: number
}

type UserTask = {
  id: string
  title: string
  done: boolean
  date: string
  completedDate: string | null
  tag?: { id: string; name: string; color: string } | null
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserStat[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [selectedUser, setSelectedUser] = useState<UserStat | null>(null)
  const [userTasks, setUserTasks] = useState<UserTask[]>([])
  const [panelOpen, setPanelOpen] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(j => {
      if (j.success && j.data.role === 'admin') {
        setIsAdmin(true)
        fetch('/api/admin/users').then(r => r.json()).then(d => {
          if (d.success) setUsers(d.data)
        }).finally(() => setLoading(false))
      } else {
        setLoading(false)
      }
    })
  }, [])

  const openUserPanel = async (u: UserStat) => {
    setSelectedUser(u)
    setPanelOpen(true)
    // Could fetch user-specific todos if needed — for now use what we have
    const res = await fetch('/api/admin/users')
    const json = await res.json()
    // We already have the data in users state, just display it
  }

  const pct = (u: UserStat) => u.totalTodos > 0 ? Math.round((u.completedTodos / u.totalTodos) * 100) : 0
  const initials = (name: string) => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  const COLORS = ['#6366f1','#3b82f6','#10b981','#f59e0b','#ec4899','#e85d26','#8b5cf6','#14b8a6']
  const userColor = (idx: number) => COLORS[idx % COLORS.length]

  if (loading) return (
    <>
      <div className="page-header"><div><h2>Users</h2><div className="page-header-sub">Loading…</div></div></div>
      <div className="page-content"><div className="card"><div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading users…</div></div></div>
    </>
  )

  if (!isAdmin) return (
    <>
      <div className="page-header"><div><h2>Users</h2><div className="page-header-sub">Team management</div></div></div>
      <div className="page-content">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="user-item">
            <div className="user-avatar" style={{ background: '#e85d26' }}>Y</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>You (Owner)</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Current user</div>
            </div>
            <span className="tag-badge" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>User</span>
          </div>
        </div>
        <div style={{ marginTop: 24 }}>
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>👥</div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>Admin access required</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Contact your admin to manage users.</div>
          </div>
        </div>
      </div>
    </>
  )

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Users</h2>
          <div className="page-header-sub">{users.length} members</div>
        </div>
      </div>

      <div className="page-content">
        {/* Stats row */}
        <div className="stat-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{users.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Tasks</div>
            <div className="stat-value">{users.reduce((a, u) => a + u.totalTodos, 0)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Completed Tasks</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>{users.reduce((a, u) => a + u.completedTodos, 0)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg Completion</div>
            <div className="stat-value">{users.length > 0 ? Math.round(users.reduce((a, u) => a + pct(u), 0) / users.length) : 0}%</div>
          </div>
        </div>

        {/* User list */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: 12, fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em' }}>
            <div style={{ flex: 2 }}>User</div>
            <div style={{ flex: 1, textAlign: 'right' }}>Tasks</div>
            <div style={{ flex: 1, textAlign: 'right' }}>Done</div>
            <div style={{ flex: 1, textAlign: 'right' }}>Pending</div>
            <div style={{ flex: 2, textAlign: 'right' }}>Progress</div>
            <div style={{ width: 60 }}></div>
          </div>
          {users.map((u, idx) => (
            <div key={u.id} className="user-item" style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '14px 20px' }}>
              <div style={{ flex: 2, display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="user-avatar" style={{ background: userColor(idx), fontSize: 13 }}>{initials(u.name)}</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{u.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
                </div>
              </div>
              <div style={{ flex: 1, textAlign: 'right', fontSize: 14, fontWeight: 600 }}>{u.totalTodos}</div>
              <div style={{ flex: 1, textAlign: 'right', fontSize: 14, color: 'var(--success)', fontWeight: 600 }}>{u.completedTodos}</div>
              <div style={{ flex: 1, textAlign: 'right', fontSize: 14, color: 'var(--warning)', fontWeight: 600 }}>{u.pendingTodos}</div>
              <div style={{ flex: 2 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="progress-bar" style={{ flex: 1 }}>
                    <div className="progress-fill" style={{ width: pct(u) + '%', background: pct(u) >= 70 ? 'var(--success)' : pct(u) >= 40 ? 'var(--warning)' : 'var(--danger)' }} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 600, minWidth: 32, textAlign: 'right' }}>{pct(u)}%</span>
                </div>
              </div>
              <div style={{ width: 60, display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openUserPanel(u)}>View</button>
              </div>
            </div>
          ))}
        </div>

        {/* User detail panel */}
        {panelOpen && selectedUser && (
          <>
            <div className="overlay" onClick={() => setPanelOpen(false)} />
            <div className="drawer">
              <div className="drawer-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="user-avatar" style={{ background: userColor(users.findIndex(u => u.id === selectedUser.id)), fontSize: 13 }}>
                    {initials(selectedUser.name)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>{selectedUser.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedUser.email}</div>
                  </div>
                </div>
                <button className="btn-icon" onClick={() => setPanelOpen(false)}><Icon name="x" size={18} /></button>
              </div>
              <div className="drawer-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
                  <div className="stat-card">
                    <div className="stat-label">Total Tasks</div>
                    <div className="stat-value">{selectedUser.totalTodos}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Completed</div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>{selectedUser.completedTodos}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Pending</div>
                    <div className="stat-value" style={{ color: 'var(--warning)' }}>{selectedUser.pendingTodos}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Notes</div>
                    <div className="stat-value">{selectedUser.notesCount}</div>
                  </div>
                </div>

                <div className="section-title">Completion Rate</div>
                <div style={{ marginBottom: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <div className="progress-bar" style={{ flex: 1, height: 10 }}>
                      <div className="progress-fill" style={{ width: pct(selectedUser) + '%', background: pct(selectedUser) >= 70 ? 'var(--success)' : pct(selectedUser) >= 40 ? 'var(--warning)' : 'var(--danger)', height: '100%' }} />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 18 }}>{pct(selectedUser)}%</span>
                  </div>
                </div>

                <div className="section-title">Role</div>
                <div style={{ marginBottom: 24 }}>
                  <span className="tag-badge" style={{ background: selectedUser.role === 'admin' ? 'var(--accent-light)' : 'var(--bg-hover)', color: selectedUser.role === 'admin' ? 'var(--accent)' : 'var(--text-secondary)', padding: '4px 12px', fontSize: 13 }}>
                    {selectedUser.role}
                  </span>
                </div>

                <div className="section-title">Member Since</div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  {new Date(selectedUser.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}
