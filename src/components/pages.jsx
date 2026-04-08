"use client";
import { useState } from "react";
import { Icon, TagBadge, formatDate, formatDateLong } from "./shared";
import { TaskItem, DateThread } from "./drawers";
import { fmt, addDays } from "@/data/seed";

const today = new Date();
const todayStr = fmt(today);

// ─── Dashboard ───
export const DashboardPage = ({ activeTodos, completedTodos, todos, tags, notes, getTag, openNewTodo, openTaskDetail, openEditTodo, toggleTodo, deleteTodo, setNoteView, setPage, expandedDates, toggleDate }) => {
  const todayTasks = activeTodos.filter((t) => t.displayDate === todayStr);
  const completedToday = completedTodos.filter((t) => t.completedDate === todayStr);
  const last7 = []; for (let i = 0; i < 7; i++) last7.push(fmt(addDays(today, -i)));
  const c7 = completedTodos.filter((t) => last7.includes(t.completedDate)).length;
  const p7 = activeTodos.filter((t) => last7.includes(t.displayDate)).length;
  const pct7 = (c7 + p7) > 0 ? Math.round((c7 / (c7 + p7)) * 100) : 0;
  const tagStats = tags.map((tag) => ({ ...tag, completed: completedTodos.filter((t) => t.tagId === tag.id).length, total: todos.filter((t) => t.tagId === tag.id).length }));
  const upcoming = activeTodos.filter((t) => t.displayDate >= todayStr).sort((a, b) => a.displayDate.localeCompare(b.displayDate)).slice(0, 5);
  const recentNotes = [...notes].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 4);
  const taskProps = { getTag, getUser: () => null, openTaskDetail, openEditTodo, toggleTodo, deleteTodo };
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  return (
    <>
      <div className="page-header">
        <div><h2>Good {greeting}</h2><div className="page-header-sub">{formatDateLong(todayStr)}</div></div>
        <button className="btn btn-primary" onClick={() => openNewTodo()}><Icon name="plus" size={15} /> New Task</button>
      </div>
      <div className="page-content">
        <div className="stat-grid">
          <div className="stat-card"><div className="stat-label">Today's Tasks</div><div className="stat-value">{todayTasks.length + completedToday.length}</div><div className="stat-sub">{completedToday.length} completed, {todayTasks.length} pending</div></div>
          <div className="stat-card"><div className="stat-label">7-Day Completion</div><div className="stat-value" style={{ color:"var(--success)" }}>{pct7}%</div><div style={{ marginTop:8 }}><div className="progress-bar"><div className="progress-fill" style={{ width:pct7+"%", background:"var(--success)" }}/></div></div></div>
          <div className="stat-card"><div className="stat-label">Completed (7d)</div><div className="stat-value">{c7}</div><div className="stat-sub">{p7} still pending</div></div>
          <div className="stat-card"><div className="stat-label">Reminders Today</div><div className="stat-value">{todos.filter((t) => !t.done && t.reminder && t.reminder.startsWith(todayStr)).length}</div></div>
        </div>
        <div className="section-title">Upcoming Tasks</div>
        <div className="card" style={{ marginBottom:24 }}>
          {upcoming.length === 0
            ? <div className="empty-state" style={{ padding:30 }}><Icon name="empty" size={36} className="empty-state-icon"/><h3>All clear!</h3><p>No upcoming tasks</p></div>
            : upcoming.map((t) => <TaskItem key={t.id} task={t} {...taskProps} />)}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
          <div>
            <div className="section-title">Tag Progress</div>
            <div className="card">
              {tagStats.map((ts) => (
                <div key={ts.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:"1px solid var(--border-light)" }}>
                  <span className="tag-dot" style={{ background:ts.color, width:10, height:10 }}/>
                  <span style={{ flex:1, fontSize:13, fontWeight:500 }}>{ts.name}</span>
                  <span style={{ fontSize:13, color:"var(--text-secondary)" }}>{ts.completed}/{ts.total}</span>
                  <div className="progress-bar" style={{ width:80 }}><div className="progress-fill" style={{ width:(ts.total>0?(ts.completed/ts.total)*100:0)+"%", background:ts.color }}/></div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="section-title">Recent Notes</div>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {recentNotes.map((n) => (
                <div key={n.id} className="note-card" onClick={() => { setNoteView(n); setPage("notes"); }}>
                  <div className="note-card-title">{n.title}</div>
                  <div className="note-card-desc">{n.desc}</div>
                  <div className="note-card-meta">{getTag(n.tagId) && <TagBadge tag={getTag(n.tagId)}/>}<span>{formatDate(n.updated)}</span></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ─── All Todos ───
export const TodosPage = ({ activeTodos, searchQuery, setSearchQuery, openNewTodo, expandedDates, toggleDate, ...taskProps }) => {
  const todayGroup = activeTodos.filter((t) => t.displayDate === todayStr);
  const futureGroups = Object.entries(
    activeTodos.filter((t) => t.displayDate > todayStr).reduce((g, t) => { const d = t.displayDate; if (!g[d]) g[d] = []; g[d].push(t); return g; }, {})
  ).sort(([a],[b]) => a.localeCompare(b));
  const f = (arr) => arr.filter((t) => !searchQuery || t.title.toLowerCase().includes(searchQuery.toLowerCase()));
  const threadProps = { expandedDates, toggleDate, ...taskProps };
  return (
    <>
      <div className="page-header">
        <div><h2>All To-Dos</h2><div className="page-header-sub">{activeTodos.length} active tasks</div></div>
        <div style={{ display:"flex", gap:10 }}>
          <div className="search-bar"><Icon name="search" size={15}/><input placeholder="Search tasks..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}/></div>
          <button className="btn btn-primary" onClick={() => openNewTodo()}><Icon name="plus" size={15}/> Add Task</button>
        </div>
      </div>
      <div className="page-content">
        <div className="section-title">Today — {formatDateLong(todayStr)}</div>
        {f(todayGroup).length === 0 && !searchQuery
          ? <div className="card" style={{ marginBottom:20 }}><div className="empty-state" style={{ padding:30 }}><Icon name="empty" size={36} className="empty-state-icon"/><h3>No tasks for today</h3><p>Add your first task to get started</p></div></div>
          : <DateThread date={todayStr} tasks={f(todayGroup)} defaultOpen {...threadProps}/>}
        <div className="section-title" style={{ marginTop:20 }}>Upcoming</div>
        {futureGroups.length === 0
          ? <div className="card"><div className="empty-state" style={{ padding:30 }}><Icon name="empty" size={36} className="empty-state-icon"/><h3>No upcoming tasks</h3><p>Schedule future tasks to see them here</p></div></div>
          : futureGroups.map(([d,ts]) => <DateThread key={d} date={d} tasks={f(ts)} {...threadProps}/>)}
      </div>
    </>
  );
};

// ─── Calendar ───
export const CalendarPage = ({ processedTodos, getTag, openNewTodo, openTaskDetail, openEditTodo, toggleTodo, deleteTodo, expandedDates, toggleDate }) => {
  const [calDate, setCalDate] = useState(new Date());
  const [calSelectedDate, setCalSelectedDate] = useState(null);
  const yr = calDate.getFullYear(), mo = calDate.getMonth();
  const fd = new Date(yr, mo, 1);
  const ld = new Date(yr, mo+1, 0);
  const sp = fd.getDay();
  const days = [];
  for (let i=sp-1;i>=0;i--) days.push({ date:new Date(yr,mo,-i), other:true });
  for (let i=1;i<=ld.getDate();i++) days.push({ date:new Date(yr,mo,i), other:false });
  const rem = 42-days.length;
  for (let i=1;i<=rem;i++) days.push({ date:new Date(yr,mo+1,i), other:true });
  const mn = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const dn = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const getTasks = (d) => processedTodos.filter((t) => t.displayDate===fmt(d)&&!t.done);
  const selTasks = calSelectedDate ? getTasks(new Date(calSelectedDate+"T00:00:00")) : [];
  const taskProps = { getTag, getUser:()=>null, openTaskDetail, openEditTodo, toggleTodo, deleteTodo, expandedDates, toggleDate };
  return (
    <>
      <div className="page-header">
        <div><h2>Calendar</h2><div className="page-header-sub">{mn[mo]} {yr}</div></div>
        <div style={{ display:"flex", gap:8 }}>
          <button className="btn btn-ghost btn-sm" onClick={()=>setCalDate(new Date(yr,mo-1))}><Icon name="chevLeft" size={16}/></button>
          <button className="btn btn-ghost btn-sm" onClick={()=>setCalDate(new Date())} style={{ fontSize:12 }}>Today</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>setCalDate(new Date(yr,mo+1))}><Icon name="chevRight" size={16}/></button>
        </div>
      </div>
      <div className="page-content">
        <div style={{ display:"flex", gap:20 }}>
          <div style={{ flex:1 }}>
            <div className="cal-grid">
              {dn.map((d)=><div key={d} className="cal-header-cell">{d}</div>)}
              {days.map((d,i)=>{
                const ds=fmt(d.date), ts=getTasks(d.date), isTd=ds===todayStr, isSel=ds===calSelectedDate;
                return (
                  <div key={i} className={`cal-cell ${d.other?"other-month":""} ${isTd?"today":""}`} style={isSel?{outline:"2px solid var(--accent)",outlineOffset:-2}:{}} onClick={()=>setCalSelectedDate(ds)}>
                    <div className="cal-day">
                      <span>{d.date.getDate()}</span>
                      <button className="cal-add-btn" onClick={(e)=>{e.stopPropagation();openNewTodo(ds);}} title="Add task"><Icon name="plus" size={11}/></button>
                    </div>
                    {ts.length>0&&<><div className="cal-dots">{ts.slice(0,4).map((t,j)=><span key={j} className="cal-dot" style={{ background:getTag(t.tagId)?.color||"var(--text-muted)" }}/>)}</div>{ts.length>4&&<div className="cal-task-count">+{ts.length-4} more</div>}</>}
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ width:300, flexShrink:0 }}>
            <div className="card" style={{ position:"sticky", top:80 }}>
              <div style={{ fontSize:14, fontWeight:600, marginBottom:12, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                <span>{calSelectedDate ? formatDateLong(calSelectedDate) : "Select a date"}</span>
                {calSelectedDate && <button className="btn btn-primary btn-sm" onClick={()=>openNewTodo(calSelectedDate)}><Icon name="plus" size={12}/> Add</button>}
              </div>
              {calSelectedDate
                ? (selTasks.length>0 ? selTasks.map((t)=><TaskItem key={t.id} task={t} {...taskProps}/>) : <div className="empty-state" style={{ padding:24 }}><Icon name="empty" size={32} className="empty-state-icon"/><h3>No tasks</h3><p>No tasks for this day</p></div>)
                : <p style={{ fontSize:13, color:"var(--text-muted)" }}>Click a date on the calendar to view tasks.</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ─── History ───
export const HistoryPage = ({ completedTodos, expandedDates, toggleDate, ...taskProps }) => {
  const groups = Object.entries(
    completedTodos.reduce((g, t) => { const d = t.completedDate||"none"; if (!g[d]) g[d]=[]; g[d].push(t); return g; }, {})
  ).sort(([a],[b])=>b.localeCompare(a));
  const threadProps = { expandedDates, toggleDate, ...taskProps };
  return (
    <>
      <div className="page-header"><div><h2>History</h2><div className="page-header-sub">{completedTodos.length} completed tasks</div></div></div>
      <div className="page-content">
        {groups.length===0
          ? <div className="card"><div className="empty-state"><Icon name="empty" size={48} className="empty-state-icon"/><h3>No completed tasks yet</h3><p>Complete your first task and it will appear here</p></div></div>
          : groups.map(([d,ts])=><DateThread key={d} date={d} tasks={ts} showDate defaultOpen={d===todayStr||d===fmt(addDays(today,-1))} {...threadProps}/>)}
      </div>
    </>
  );
};

// ─── Reports ───
export const ReportsPage = ({ todos, completedTodos, activeTodos, tags, users, getUser, reportRange, setReportRange, reportUser, setReportUser, setPage, openUserProfile }) => {
  const rng = { "7d":7,"30d":30,"90d":90,"365d":365 };
  const rd = rng[reportRange]||7;
  const dl = []; for (let i=rd-1;i>=0;i--) dl.push(fmt(addDays(today,-i)));
  const fu = (l) => reportUser==="all" ? l : l.filter((t)=>t.userId===reportUser);
  const fT=fu(todos), fC=fu(completedTodos), fA=fu(activeTodos);
  const cr=fT.filter((t)=>dl.includes(t.date)).length;
  const co=fC.filter((t)=>dl.includes(t.completedDate)).length;
  const pe=fA.filter((t)=>dl.includes(t.displayDate)).length;
  const pct=cr>0?Math.round((co/cr)*100):0;
  const tb=tags.map((tag)=>({ ...tag, created:fT.filter((t)=>t.tagId===tag.id&&dl.includes(t.date)).length, completed:fC.filter((t)=>t.tagId===tag.id&&dl.includes(t.completedDate)).length, pending:fA.filter((t)=>t.tagId===tag.id&&dl.includes(t.displayDate)).length }));
  const bd=rd<=7?dl:dl.filter((_,i)=>i%Math.ceil(rd/10)===0||i===dl.length-1);
  const bData=bd.map((d)=>({ d, l:new Date(d+"T00:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"}), c:fC.filter((t)=>t.completedDate===d).length }));
  const mx=Math.max(...bData.map((b)=>b.c),1);
  const ub=users.filter(u=>u.status==="active").map((u)=>{
    const uc=todos.filter((t)=>t.userId===u.id&&dl.includes(t.date)).length;
    const uCo=completedTodos.filter((t)=>t.userId===u.id&&dl.includes(t.completedDate)).length;
    const uP=activeTodos.filter((t)=>t.userId===u.id&&dl.includes(t.displayDate)).length;
    return { ...u, created:uc, completed:uCo, pending:uP, rate:uc>0?Math.round((uCo/uc)*100):0 };
  });
  const th={ textAlign:"right", padding:"10px 12px", fontWeight:600, fontSize:11, textTransform:"uppercase", letterSpacing:".06em", color:"var(--text-muted)" };
  return (
    <>
      <div className="page-header">
        <div><h2>Reports</h2><div className="page-header-sub">Track productivity{reportUser!=="all"?` — ${getUser(reportUser)?.name}`:""}</div></div>
        <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
          <select className="form-input" style={{ width:"auto", padding:"5px 10px", fontSize:12 }} value={reportUser} onChange={(e)=>setReportUser(e.target.value)}>
            <option value="all">All Users</option>
            {users.filter(u=>u.status==="active").map((u)=><option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <div className="tab-bar">
            {[["7d","7 Days"],["30d","30 Days"],["90d","90 Days"],["365d","Year"]].map(([k,l])=>(
              <div key={k} className={`tab-item ${reportRange===k?"active":""}`} onClick={()=>setReportRange(k)}>{l}</div>
            ))}
          </div>
        </div>
      </div>
      <div className="page-content">
        <div className="stat-grid">
          <div className="stat-card"><div className="stat-label">Created</div><div className="stat-value">{cr}</div></div>
          <div className="stat-card"><div className="stat-label">Completed</div><div className="stat-value" style={{ color:"var(--success)" }}>{co}</div></div>
          <div className="stat-card"><div className="stat-label">Pending</div><div className="stat-value" style={{ color:"var(--warning)" }}>{pe}</div></div>
          <div className="stat-card"><div className="stat-label">Completion Rate</div><div className="stat-value">{pct}%</div><div style={{ marginTop:8 }}><div className="progress-bar"><div className="progress-fill" style={{ width:pct+"%", background:pct>=70?"var(--success)":pct>=40?"var(--warning)":"var(--danger)" }}/></div></div></div>
        </div>
        <div className="section-title">Completion Trend</div>
        <div className="card" style={{ marginBottom:24 }}>
          <div className="bar-chart">
            {bData.map((b,i)=>(
              <div key={i} className="bar-col">
                <div className="bar-value">{b.c||""}</div>
                <div className="bar-fill" style={{ height:(b.c/mx)*140+"px", background:"var(--accent)" }}/>
                <div className="bar-label">{b.l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="section-title">Tag Breakdown</div>
        <div className="card" style={{ marginBottom:24 }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead><tr style={{ borderBottom:"1px solid var(--border)" }}><th style={{ ...th, textAlign:"left" }}>Tag</th><th style={th}>Created</th><th style={th}>Completed</th><th style={th}>Pending</th><th style={th}>Rate</th></tr></thead>
            <tbody>{tb.map((t)=>(
              <tr key={t.id} style={{ borderBottom:"1px solid var(--border-light)" }}>
                <td style={{ padding:"10px 12px" }}><TagBadge tag={t}/></td>
                <td style={{ textAlign:"right", padding:"10px 12px" }}>{t.created}</td>
                <td style={{ textAlign:"right", padding:"10px 12px", color:"var(--success)" }}>{t.completed}</td>
                <td style={{ textAlign:"right", padding:"10px 12px", color:"var(--warning)" }}>{t.pending}</td>
                <td style={{ textAlign:"right", padding:"10px 12px", fontWeight:600 }}>{t.created>0?Math.round((t.completed/t.created)*100):0}%</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <div className="section-title">User Breakdown</div>
        <div className="card">
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead><tr style={{ borderBottom:"1px solid var(--border)" }}><th style={{ ...th, textAlign:"left" }}>User</th><th style={th}>Created</th><th style={th}>Completed</th><th style={th}>Pending</th><th style={th}>Rate</th><th style={th}>Progress</th></tr></thead>
            <tbody>{ub.map((u)=>(
              <tr key={u.id} style={{ borderBottom:"1px solid var(--border-light)", cursor:"pointer" }} onClick={()=>setReportUser(u.id)}>
                <td style={{ padding:"10px 12px" }}><div style={{ display:"flex", alignItems:"center", gap:10 }}><div className="user-avatar" style={{ background:u.color, width:28, height:28, fontSize:12 }}>{u.avatar}</div><span style={{ fontWeight:500 }}>{u.name}</span></div></td>
                <td style={{ textAlign:"right", padding:"10px 12px" }}>{u.created}</td>
                <td style={{ textAlign:"right", padding:"10px 12px", color:"var(--success)" }}>{u.completed}</td>
                <td style={{ textAlign:"right", padding:"10px 12px", color:"var(--warning)" }}>{u.pending}</td>
                <td style={{ textAlign:"right", padding:"10px 12px", fontWeight:600 }}>{u.rate}%</td>
                <td style={{ textAlign:"right", padding:"10px 12px", width:100 }}><div className="progress-bar"><div className="progress-fill" style={{ width:u.rate+"%", background:u.color }}/></div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </>
  );
};

// ─── Notes ───
export const NotesPage = ({ notes, tags, getTag, deleteNote, saveNote, noteView, setNoteView, editItem, setEditItem, setDrawerOpen, todayStr }) => {
  const [ns, setNs] = useState("");
  const fl = notes.filter((n) => !ns || n.title.toLowerCase().includes(ns.toLowerCase()) || n.desc.toLowerCase().includes(ns.toLowerCase()));
  const renderMd = (c) => c
    .replace(/### (.*)/g,"<h3>$1</h3>").replace(/## (.*)/g,"<h2>$1</h2>")
    .replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>")
    .replace(/^- (.*)/gm,"<li>$1</li>").replace(/\n\n/g,"<br/><br/>").replace(/\n/g,"<br/>");
  if (noteView) {
    const tag = getTag(noteView.tagId);
    return (
      <>
        <div className="page-header">
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <button className="btn-icon" onClick={()=>setNoteView(null)}><Icon name="arrowLeft" size={18}/></button>
            <div><h2 style={{ fontSize:22 }}>{noteView.title}</h2><div className="page-header-sub" style={{ display:"flex", gap:10, alignItems:"center", marginTop:4 }}>{tag&&<TagBadge tag={tag}/>}<span>Updated {formatDate(noteView.updated)}</span></div></div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button className="btn btn-ghost btn-sm" onClick={()=>{setEditItem(noteView);setDrawerOpen("note");}}><Icon name="edit" size={14}/> Edit</button>
            <button className="btn btn-danger btn-sm" onClick={()=>{deleteNote(noteView.id);setNoteView(null);}}><Icon name="trash" size={14}/> Delete</button>
          </div>
        </div>
        <div className="page-content"><div className="card" style={{ maxWidth:720 }}><div className="note-content" dangerouslySetInnerHTML={{ __html:renderMd(noteView.content) }}/></div></div>
      </>
    );
  }
  return (
    <>
      <div className="page-header">
        <div><h2>Notes</h2><div className="page-header-sub">{notes.length} notes</div></div>
        <div style={{ display:"flex", gap:10 }}>
          <div className="search-bar"><Icon name="search" size={15}/><input placeholder="Search notes..." value={ns} onChange={(e)=>setNs(e.target.value)}/></div>
          <button className="btn btn-primary" onClick={()=>{setEditItem(null);setDrawerOpen("note");}}><Icon name="plus" size={15}/> New Note</button>
        </div>
      </div>
      <div className="page-content">
        {fl.length===0
          ? <div className="card"><div className="empty-state"><Icon name="empty" size={48} className="empty-state-icon"/><h3>No notes yet</h3><p>Create your first note</p></div></div>
          : <div className="notes-grid">{fl.sort((a,b)=>b.updated.localeCompare(a.updated)).map((n)=>(
            <div key={n.id} className="note-card" onClick={()=>setNoteView(n)}>
              <div className="note-card-title">{n.title}</div>
              <div className="note-card-desc">{n.desc}</div>
              <div className="note-card-meta">{getTag(n.tagId)&&<TagBadge tag={getTag(n.tagId)}/>}<span>Updated {formatDate(n.updated)}</span></div>
            </div>
          ))}</div>}
      </div>
    </>
  );
};

// ─── Tags ───
export const TagsPage = ({ tags, todos, notes, setEditItem, setModalOpen, deleteTag }) => (
  <>
    <div className="page-header"><div><h2>Tags</h2><div className="page-header-sub">Manage your categories</div></div><button className="btn btn-primary" onClick={()=>{setEditItem(null);setModalOpen("tag");}}><Icon name="plus" size={15}/> New Tag</button></div>
    <div className="page-content">
      <div className="card" style={{ padding:0, overflow:"hidden" }}>
        {tags.length===0
          ? <div className="empty-state"><Icon name="empty" size={48} className="empty-state-icon"/><h3>No tags</h3><p>Create tags to organize tasks</p></div>
          : tags.map((tag) => {
            const tc=todos.filter((t)=>t.tagId===tag.id).length, nc=notes.filter((n)=>n.tagId===tag.id).length;
            return (
              <div key={tag.id} className="tag-list-item">
                <span className="tag-color-dot" style={{ background:tag.color }}/>
                <span style={{ flex:1, fontSize:14, fontWeight:500 }}>{tag.name}</span>
                <span style={{ fontSize:12, color:"var(--text-muted)" }}>{tc} tasks</span>
                <span style={{ fontSize:12, color:"var(--text-muted)" }}>{nc} notes</span>
                <button className="btn-icon" onClick={()=>{setEditItem(tag);setModalOpen("tag");}}><Icon name="edit" size={15}/></button>
                <button className="btn-icon" onClick={()=>deleteTag(tag.id)}><Icon name="trash" size={15}/></button>
              </div>
            );
          })}
      </div>
    </div>
  </>
);

// ─── Users ───
export const UsersPage = ({ users, todos, completedTodos, openUserProfile, setModalOpen }) => (
  <>
    <div className="page-header"><div><h2>Users</h2><div className="page-header-sub">{users.length} team members</div></div><button className="btn btn-primary" onClick={()=>setModalOpen("invite")}><Icon name="plus" size={15}/> Invite User</button></div>
    <div className="page-content">
      <div className="card" style={{ padding:0, overflow:"hidden" }}>
        {users.map((u) => {
          const uc=todos.filter(t=>t.userId===u.id).length, uCo=completedTodos.filter(t=>t.userId===u.id).length;
          return (
            <div key={u.id} className="user-item" onClick={()=>openUserProfile(u)}>
              <div className="user-avatar" style={{ background:u.color }}>{u.avatar}</div>
              <div style={{ flex:1 }}><div style={{ fontSize:14, fontWeight:500 }}>{u.name}</div><div style={{ fontSize:12, color:"var(--text-muted)" }}>{u.email}</div></div>
              <span className="tag-badge" style={{ background:u.role==="Admin"?"var(--accent-light)":"var(--bg-hover)", color:u.role==="Admin"?"var(--accent)":"var(--text-secondary)" }}>{u.role}</span>
              <div style={{ display:"flex", alignItems:"center", gap:6 }}><span className="user-status-dot" style={{ background:u.status==="active"?"var(--success)":"var(--warning)" }}/><span style={{ fontSize:12, color:"var(--text-muted)", textTransform:"capitalize" }}>{u.status}</span></div>
              <div style={{ textAlign:"right", minWidth:80 }}><div style={{ fontSize:13, fontWeight:600 }}>{uCo}/{uc}</div><div style={{ fontSize:10, color:"var(--text-muted)" }}>completed</div></div>
              <Icon name="chevRight" size={16}/>
            </div>
          );
        })}
      </div>
    </div>
  </>
);

// ─── Settings ───
export const SettingsPage = ({ settingsToggles, setSettingsToggles }) => (
  <>
    <div className="page-header"><h2>Settings</h2></div>
    <div className="page-content" style={{ maxWidth:640 }}>
      <div className="settings-section">
        <h3>Profile</h3>
        <div className="form-group"><div className="form-label">Name</div><input className="form-input" defaultValue="Admin User"/></div>
        <div className="form-group"><div className="form-label">Email</div><input className="form-input" defaultValue="admin@company.com"/></div>
        <button className="btn btn-ghost btn-sm">Change Password</button>
      </div>
      <div className="settings-section">
        <h3>Reminders</h3>
        <div className="settings-row"><div><div className="settings-row-label">Email Reminders</div><div className="settings-row-desc">Receive task reminders via email</div></div><div className={`toggle ${settingsToggles.emailReminder?"on":""}`} onClick={()=>setSettingsToggles(p=>({...p,emailReminder:!p.emailReminder}))}><div className="toggle-knob"/></div></div>
        <div className="settings-row"><div><div className="settings-row-label">In-App Reminders</div><div className="settings-row-desc">Show notification banners</div></div><div className={`toggle ${settingsToggles.inAppReminder?"on":""}`} onClick={()=>setSettingsToggles(p=>({...p,inAppReminder:!p.inAppReminder}))}><div className="toggle-knob"/></div></div>
      </div>
      <div className="settings-section">
        <h3>Preferences</h3>
        <div className="form-group"><div className="form-label">Timezone</div><select className="form-input" defaultValue="Asia/Kolkata"><option>Asia/Kolkata</option><option>America/New_York</option><option>Europe/London</option><option>US/Pacific</option></select></div>
        <div className="form-group"><div className="form-label">Date Format</div><select className="form-input" defaultValue="DD/MM/YYYY"><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select></div>
        <div className="form-group"><div className="form-label">Week Starts On</div><select className="form-input" defaultValue="Monday"><option>Monday</option><option>Sunday</option></select></div>
      </div>
    </div>
  </>
);
