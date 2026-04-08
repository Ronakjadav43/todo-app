"use client";
import { useState } from "react";
import { Icon, TagBadge, Checkbox, formatDate, formatDateLong, uid } from "./shared";

// ─── Task Item ───
export const TaskItem = ({ task, getTag, getUser, openTaskDetail, openEditTodo, toggleTodo, deleteTodo, showDate = false }) => {
  const tag = getTag(task.tagId);
  return (
    <div className={`task-item ${task.done ? "done" : ""} anim-in`} onClick={() => openTaskDetail(task)}>
      <Checkbox checked={task.done} onChange={() => toggleTodo(task.id)} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="task-title">{task.title}</div>
        {task.desc && <div className="task-desc">{task.desc}</div>}
        <div className="task-meta">
          {tag && <TagBadge tag={tag} />}
          {task.carriedFrom && <span className="carried-badge">Carried from {formatDate(task.carriedFrom)}</span>}
          {task.reminder && (
            <span style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 3 }}>
              <Icon name="bell" size={11} /> {task.reminder.split("T")[1] || "Set"}
            </span>
          )}
          {showDate && task.completedDate && (
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Completed {formatDate(task.completedDate)}</span>
          )}
        </div>
      </div>
      <div className="task-actions">
        <button className="btn-icon" onClick={(e) => { e.stopPropagation(); openEditTodo(task); }}><Icon name="edit" size={15} /></button>
        <button className="btn-icon" onClick={(e) => { e.stopPropagation(); deleteTodo(task.id); }}><Icon name="trash" size={15} /></button>
      </div>
    </div>
  );
};

// ─── Date Thread ───
export const DateThread = ({ date, tasks, defaultOpen = false, expandedDates, toggleDate, ...taskProps }) => {
  const isOpen = expandedDates[date] ?? defaultOpen;
  return (
    <div className="date-thread">
      <div className="date-thread-header" onClick={() => toggleDate(date)}>
        <span className={`date-thread-chevron ${isOpen ? "open" : ""}`}><Icon name="chevDown" size={16} /></span>
        <span className="date-thread-label">{formatDate(date)}</span>
        <span className="date-thread-count">{tasks.length}</span>
      </div>
      {isOpen && (
        <div style={{ paddingLeft: 8 }}>
          {tasks.map((t) => <TaskItem key={t.id} task={t} {...taskProps} />)}
        </div>
      )}
    </div>
  );
};

// ─── Todo Drawer ───
export const TodoDrawer = ({ editItem, tags, todayStr, newTaskDate, saveTodo, onClose }) => {
  const [form, setForm] = useState(editItem
    ? { title: editItem.title, desc: editItem.desc || "", tagId: editItem.tagId || "", date: editItem.date || todayStr, reminder: editItem.reminder || "" }
    : { title: "", desc: "", tagId: "", date: newTaskDate || todayStr, reminder: "" }
  );
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-header">
          <h3>{editItem ? "Edit Task" : "New Task"}</h3>
          <button className="btn-icon" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="drawer-body">
          <div className="form-group">
            <div className="form-label">Title</div>
            <input className="form-input" placeholder="What needs to be done?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
          </div>
          <div className="form-group">
            <div className="form-label">Description</div>
            <textarea className="form-input" placeholder="Optional details..." value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} />
          </div>
          <div className="form-group">
            <div className="form-label">Tag</div>
            <select className="form-input" value={form.tagId} onChange={(e) => setForm({ ...form, tagId: e.target.value })}>
              <option value="">No Tag</option>
              {tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <div className="form-label">Date</div>
            <input type="date" className="form-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div className="form-group">
            <div className="form-label">Reminder</div>
            <input type="datetime-local" className="form-input" value={form.reminder} onChange={(e) => setForm({ ...form, reminder: e.target.value })} />
          </div>
        </div>
        <div className="drawer-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!form.title.trim()} onClick={() => saveTodo(form)}>
            {editItem ? "Save Changes" : "Create Task"}
          </button>
        </div>
      </div>
    </>
  );
};

// ─── Task Detail Drawer ───
export const TaskDetailDrawer = ({ detailTask, processedTodos, getTag, getUser, toggleTodo, deleteTodo, openEditTodo, onClose }) => {
  if (!detailTask) return null;
  const task = processedTodos.find((t) => t.id === detailTask.id) || detailTask;
  const tag = getTag(task.tagId);
  const user = getUser(task.userId);
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-header">
          <h3>Task Details</h3>
          <div style={{ display: "flex", gap: 4 }}>
            <button className="btn-icon" onClick={() => openEditTodo(task)}><Icon name="edit" size={16} /></button>
            <button className="btn-icon" onClick={() => deleteTodo(task.id)}><Icon name="trash" size={16} /></button>
            <button className="btn-icon" onClick={onClose}><Icon name="x" size={18} /></button>
          </div>
        </div>
        <div className="drawer-body">
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 8 }}>
              <Checkbox checked={task.done} onChange={() => toggleTodo(task.id)} />
              <h3 style={{ fontSize: 20, fontWeight: 600, textDecoration: task.done ? "line-through" : "none", opacity: task.done ? 0.5 : 1 }}>{task.title}</h3>
            </div>
            {task.done
              ? <span className="tag-badge" style={{ background: "var(--success-light)", color: "var(--success)", padding: "4px 10px", fontSize: 12 }}><Icon name="check" size={12} /> Completed</span>
              : <span className="tag-badge" style={{ background: "var(--warning-light)", color: "var(--warning)", padding: "4px 10px", fontSize: 12 }}>Pending</span>}
          </div>
          {task.desc && <div className="detail-row"><div className="detail-label">Description</div><div className="detail-value">{task.desc}</div></div>}
          <div className="detail-row"><div className="detail-label">Tag</div><div className="detail-value">{tag ? <TagBadge tag={tag} /> : <span style={{ color: "var(--text-muted)" }}>No Tag</span>}</div></div>
          <div className="detail-row"><div className="detail-label">Scheduled</div><div className="detail-value">{formatDateLong(task.date)}</div></div>
          {task.carriedFrom && <div className="detail-row"><div className="detail-label">Carried From</div><div className="detail-value"><span className="carried-badge">{formatDate(task.carriedFrom)}</span></div></div>}
          {task.reminder && <div className="detail-row"><div className="detail-label">Reminder</div><div className="detail-value" style={{ display: "flex", alignItems: "center", gap: 6 }}><Icon name="bell" size={14} /> {task.reminder.replace("T", " at ")}</div></div>}
          {task.completedDate && <div className="detail-row"><div className="detail-label">Completed</div><div className="detail-value" style={{ color: "var(--success)" }}>{formatDateLong(task.completedDate)}</div></div>}
          {user && (
            <div className="detail-row">
              <div className="detail-label">Assigned To</div>
              <div className="detail-value">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div className="user-avatar" style={{ background: user.color, width: 24, height: 24, fontSize: 11 }}>{user.avatar}</div>
                  <span>{user.name}</span>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="drawer-footer">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
          <button className="btn btn-primary" onClick={() => openEditTodo(task)}><Icon name="edit" size={14} /> Edit Task</button>
        </div>
      </div>
    </>
  );
};

// ─── Note Drawer ───
export const NoteDrawer = ({ editItem, tags, saveNote, onClose }) => {
  const [form, setForm] = useState(editItem
    ? { title: editItem.title, desc: editItem.desc || "", content: editItem.content || "", tagId: editItem.tagId || "" }
    : { title: "", desc: "", content: "", tagId: "" }
  );
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-header">
          <h3>{editItem ? "Edit Note" : "New Note"}</h3>
          <button className="btn-icon" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="drawer-body">
          <div className="form-group"><div className="form-label">Title</div><input className="form-input" placeholder="Note title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus /></div>
          <div className="form-group"><div className="form-label">Short Description</div><input className="form-input" placeholder="Brief summary" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} /></div>
          <div className="form-group"><div className="form-label">Tag</div><select className="form-input" value={form.tagId} onChange={(e) => setForm({ ...form, tagId: e.target.value })}><option value="">No Tag</option>{tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
          <div className="form-group"><div className="form-label">Content</div><textarea className="form-input" style={{ minHeight: 200 }} placeholder="Write your note... (Markdown supported)" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></div>
        </div>
        <div className="drawer-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!form.title.trim()} onClick={() => saveNote(form)}>{editItem ? "Save Changes" : "Create Note"}</button>
        </div>
      </div>
    </>
  );
};

// ─── User Profile Drawer ───
export const UserProfileDrawer = ({ profileUser, processedTodos, todos, completedTodos, activeTodos, getTag, getUser, onClose, onViewReport, TaskItemComp }) => {
  if (!profileUser) return null;
  const u = profileUser;
  const uT = processedTodos.filter((t) => t.userId === u.id);
  const uA = uT.filter((t) => !t.done);
  const uC = uT.filter((t) => t.done);
  const uCr = todos.filter((t) => t.userId === u.id).length;
  const rate = uCr > 0 ? Math.round((uC.length / uCr) * 100) : 0;
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-header">
          <h3>User Profile</h3>
          <button className="btn-icon" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        <div className="drawer-body">
          <div className="user-profile-header">
            <div className="user-profile-avatar" style={{ background: u.color }}>{u.avatar}</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 600 }}>{u.name}</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{u.email}</div>
              <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                <span className="tag-badge" style={{ background: u.role === "Admin" ? "var(--accent-light)" : "var(--bg-hover)", color: u.role === "Admin" ? "var(--accent)" : "var(--text-secondary)" }}>{u.role}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
                  <span className="user-status-dot" style={{ background: u.status === "active" ? "var(--success)" : "var(--warning)" }} />
                  <span style={{ color: "var(--text-muted)", textTransform: "capitalize" }}>{u.status}</span>
                </span>
              </div>
            </div>
          </div>
          <div className="user-profile-stats">
            <div className="user-profile-stat"><div className="user-profile-stat-val">{uCr}</div><div className="user-profile-stat-label">Created</div></div>
            <div className="user-profile-stat"><div className="user-profile-stat-val" style={{ color: "var(--success)" }}>{uC.length}</div><div className="user-profile-stat-label">Completed</div></div>
            <div className="user-profile-stat"><div className="user-profile-stat-val" style={{ color: "var(--warning)" }}>{uA.length}</div><div className="user-profile-stat-label">Pending</div></div>
          </div>
          <div style={{ marginBottom: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
              <span>Completion rate</span><span style={{ fontWeight: 600, color: "var(--text)" }}>{rate}%</span>
            </div>
            <div className="progress-bar" style={{ height: 8 }}><div className="progress-fill" style={{ width: rate + "%", background: u.color }} /></div>
          </div>
          {uA.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div className="section-title">Active Tasks ({uA.length})</div>
              {uA.slice(0, 8).map((t) => <TaskItemComp key={t.id} task={t} />)}
              {uA.length > 8 && <div style={{ padding: "8px 14px", fontSize: 12, color: "var(--text-muted)" }}>+ {uA.length - 8} more</div>}
            </div>
          )}
          {uC.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div className="section-title">Recently Completed ({uC.length})</div>
              {uC.slice(0, 5).map((t) => <TaskItemComp key={t.id} task={t} showDate />)}
              {uC.length > 5 && <div style={{ padding: "8px 14px", fontSize: 12, color: "var(--text-muted)" }}>+ {uC.length - 5} more</div>}
            </div>
          )}
        </div>
        <div className="drawer-footer">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
          <button className="btn btn-primary" onClick={onViewReport}><Icon name="reports" size={14} /> View Full Report</button>
        </div>
      </div>
    </>
  );
};

// ─── Tag Modal ───
export const TagModal = ({ editItem, saveTag, onClose }) => {
  const [form, setForm] = useState(editItem ? { name: editItem.name, color: editItem.color } : { name: "", color: "#6366f1" });
  const cls = ["#6366f1","#3b82f6","#10b981","#f59e0b","#ec4899","#e85d26","#8b5cf6","#14b8a6","#f43f5e","#0ea5e9"];
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="modal">
        <div className="modal-header"><h3>{editItem ? "Edit Tag" : "New Tag"}</h3><button className="btn-icon" onClick={onClose}><Icon name="x" size={18} /></button></div>
        <div className="modal-body">
          <div className="form-group"><div className="form-label">Name</div><input className="form-input" placeholder="Tag name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus /></div>
          <div className="form-group">
            <div className="form-label">Color</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {cls.map((c) => (
                <div key={c} onClick={() => setForm({ ...form, color: c })} style={{ width: 32, height: 32, borderRadius: "50%", background: c, cursor: "pointer", border: form.color === c ? "3px solid var(--text)" : "3px solid transparent", transition: "all .15s", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {form.color === c && <Icon name="check" size={14} />}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!form.name.trim()} onClick={() => saveTag(form)}>{editItem ? "Save" : "Create Tag"}</button>
        </div>
      </div>
    </>
  );
};

// ─── Invite Modal ───
export const InviteModal = ({ onClose }) => {
  const [form, setForm] = useState({ name: "", email: "" });
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="modal">
        <div className="modal-header"><h3>Invite User</h3><button className="btn-icon" onClick={onClose}><Icon name="x" size={18} /></button></div>
        <div className="modal-body">
          <div className="form-group"><div className="form-label">Full Name</div><input className="form-input" placeholder="Jane Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus /></div>
          <div className="form-group"><div className="form-label">Email Address</div><input className="form-input" type="email" placeholder="jane@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div style={{ padding: 14, background: "var(--bg-hover)", borderRadius: "var(--radius-sm)", fontSize: 13, color: "var(--text-secondary)", display: "flex", gap: 10, alignItems: "flex-start" }}>
            <Icon name="mail" size={16} /><span>An invitation email will be sent with a link to verify and set up their account.</span>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!form.name.trim() || !form.email.trim()} onClick={onClose}><Icon name="mail" size={14} /> Send Invite</button>
        </div>
      </div>
    </>
  );
};
