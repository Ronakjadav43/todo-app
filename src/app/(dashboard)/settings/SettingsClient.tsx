'use client'
import { useState } from 'react'
import { Toggle } from '@/components/TaskflowUI'

type Props = { initialName: string; initialEmail: string }

export default function SettingsClient({ initialName, initialEmail }: Props) {
  const [name, setName] = useState(initialName)
  const [email] = useState(initialEmail)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [toggles, setToggles] = useState({ emailReminder: true, inAppReminder: true })
  const set = (k: keyof typeof toggles, v: boolean) => setToggles(p => ({ ...p, [k]: v }))

  const handleSave = async () => {
    setSaving(true); setSaved(false); setError('')
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
        credentials: 'include',
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error ?? 'Failed')
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="page-header"><h2>Settings</h2></div>

      <div className="page-content" style={{ maxWidth: 640 }}>
        <div className="settings-section">
          <h3>Profile</h3>
          <div className="form-group">
            <div className="form-label">Display Name</div>
            <input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div className="form-group">
            <div className="form-label">Email</div>
            <input className="form-input" type="email" value={email} readOnly style={{ opacity: 0.7, cursor: 'not-allowed' }} />
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Email cannot be changed from here.</div>
          </div>
          {error && <div style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12 }}>{error}</div>}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving || !name.trim()}>
              {saving ? 'Saving…' : 'Save Profile'}
            </button>
            {saved && <span style={{ fontSize: 13, color: 'var(--success)' }}>✓ Saved!</span>}
            <button className="btn btn-ghost btn-sm">Change Password</button>
          </div>
        </div>

        <div className="settings-section">
          <h3>Reminders</h3>
          <div className="settings-row">
            <div><div className="settings-row-label">Email Reminders</div><div className="settings-row-desc">Receive task reminders via email</div></div>
            <Toggle value={toggles.emailReminder} onChange={v => set('emailReminder', v)} />
          </div>
          <div className="settings-row">
            <div><div className="settings-row-label">In-App Reminders</div><div className="settings-row-desc">Show notification banners</div></div>
            <Toggle value={toggles.inAppReminder} onChange={v => set('inAppReminder', v)} />
          </div>
        </div>

        <div className="settings-section">
          <h3>Preferences</h3>
          <div className="form-group"><div className="form-label">Timezone</div>
            <select className="form-input" defaultValue="Asia/Kolkata">
              <option>Asia/Kolkata</option><option>America/New_York</option><option>Europe/London</option><option>US/Pacific</option>
            </select>
          </div>
          <div className="form-group"><div className="form-label">Date Format</div>
            <select className="form-input" defaultValue="DD/MM/YYYY">
              <option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option>
            </select>
          </div>
          <div className="form-group"><div className="form-label">Week Starts On</div>
            <select className="form-input" defaultValue="Monday">
              <option>Monday</option><option>Sunday</option>
            </select>
          </div>
        </div>
      </div>
    </>
  )
}
