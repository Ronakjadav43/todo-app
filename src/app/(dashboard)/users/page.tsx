'use client'
import { EmptyState } from '@/components/TaskflowUI'

const MOCK_USERS = [
  { id: 'u1', name: 'You (Owner)', email: 'you@taskflow.app', role: 'Admin', status: 'active', color: '#e85d26', avatar: 'Y' },
]

export default function UsersPage() {
  return (
    <>
      <div className="page-header">
        <div><h2>Users</h2><div className="page-header-sub">Team management</div></div>
      </div>

      <div className="page-content">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {MOCK_USERS.map(u => (
            <div key={u.id} className="user-item">
              <div className="user-avatar" style={{ background: u.color }}>{u.avatar}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{u.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
              </div>
              <span className="tag-badge" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>{u.role}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="user-status-dot" style={{ background: 'var(--success)' }} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.status}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24 }}>
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <EmptyState icon="👥" title="Multi-user support coming soon" desc="Invite team members to collaborate on tasks and notes together." />
          </div>
        </div>
      </div>
    </>
  )
}
