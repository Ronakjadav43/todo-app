'use client'
import { useState } from 'react'
import { Toggle } from '@/components/TaskflowUI'

export default function SettingsPage() {
  const [toggles, setToggles] = useState({ emailReminder: true, inAppReminder: true })
  const set = (k: keyof typeof toggles, v: boolean) => setToggles(p => ({ ...p, [k]: v }))

  return (
    <>
      <div className="page-header"><h2>Settings</h2></div>

      <div className="page-content" style={{ maxWidth: 640 }}>
        <div className="settings-section">
          <h3>Profile</h3>
          <div className="form-group"><div className="form-label">Display Name</div><input className="form-input" defaultValue="You" /></div>
          <div className="form-group"><div className="form-label">Email</div><input className="form-input" type="email" defaultValue="you@taskflow.app" /></div>
          <button className="btn btn-ghost btn-sm">Change Password</button>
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
