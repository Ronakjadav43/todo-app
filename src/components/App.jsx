"use client";
import { useState, useCallback, useMemo } from "react";
import { CSS } from "./styles";
import { Icon } from "./shared";
import { TodoDrawer, TaskDetailDrawer, NoteDrawer, UserProfileDrawer, TagModal, InviteModal, TaskItem } from "./drawers";
import { DashboardPage, TodosPage, CalendarPage, HistoryPage, ReportsPage, NotesPage, TagsPage, UsersPage, SettingsPage } from "./pages";
import { SEED_TODOS, SEED_TAGS, SEED_NOTES, SEED_USERS, fmt, addDays } from "@/data/seed";

const today = new Date();
const todayStr = fmt(today);
const uid = () => Math.random().toString(36).substr(2, 9);

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [todos, setTodos] = useState(SEED_TODOS);
  const [tags, setTags] = useState(SEED_TAGS);
  const [notes, setNotes] = useState(SEED_NOTES);
  const [users] = useState(SEED_USERS);
  const [drawerOpen, setDrawerOpen] = useState(null);
  const [modalOpen, setModalOpen] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [detailTask, setDetailTask] = useState(null);
  const [profileUser, setProfileUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedDates, setExpandedDates] = useState({ [todayStr]: true });
  const [noteView, setNoteView] = useState(null);
  const [reportRange, setReportRange] = useState("7d");
  const [reportUser, setReportUser] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [settingsToggles, setSettingsToggles] = useState({ emailReminder: true, inAppReminder: true });
  const [newTaskDate, setNewTaskDate] = useState(null);

  const getTag = useCallback((id) => tags.find((t) => t.id === id) || null, [tags]);
  const getUser = useCallback((id) => users.find((u) => u.id === id) || null, [users]);

  const processedTodos = useMemo(() =>
    todos.map((t) => !t.done && t.date < todayStr
      ? { ...t, carriedFrom: t.date, displayDate: todayStr }
      : { ...t, displayDate: t.date, carriedFrom: null }
    ), [todos]);

  const activeTodos = useMemo(() => processedTodos.filter((t) => !t.done), [processedTodos]);
  const completedTodos = useMemo(() => processedTodos.filter((t) => t.done), [processedTodos]);

  const toggleDate = (d) => setExpandedDates((p) => ({ ...p, [d]: !p[d] }));

  const toggleTodo = (id) => setTodos((p) => p.map((t) =>
    t.id === id ? { ...t, done: !t.done, completedDate: !t.done ? todayStr : null } : t
  ));

  const deleteTodo = (id) => {
    setTodos((p) => p.filter((t) => t.id !== id));
    if (detailTask?.id === id) { setDrawerOpen(null); setDetailTask(null); }
  };

  const saveTodo = (data) => {
    if (editItem) setTodos((p) => p.map((t) => t.id === editItem.id ? { ...t, ...data } : t));
    else setTodos((p) => [...p, { ...data, id: uid(), done: false, completedDate: null, userId: "u1" }]);
    setDrawerOpen(null); setEditItem(null); setNewTaskDate(null);
  };

  const openEditTodo = (todo) => { setEditItem(todo); setDrawerOpen("todo"); setDetailTask(null); };
  const openNewTodo = (prefillDate) => { setEditItem(null); setNewTaskDate(typeof prefillDate === "string" ? prefillDate : null); setDrawerOpen("todo"); };
  const openTaskDetail = (task) => { setDetailTask(task); setDrawerOpen("taskDetail"); };
  const openUserProfile = (user) => { setProfileUser(user); setDrawerOpen("userProfile"); };

  const deleteNote = (id) => setNotes((p) => p.filter((n) => n.id !== id));
  const saveNote = (data) => {
    if (editItem) setNotes((p) => p.map((n) => n.id === editItem.id ? { ...n, ...data, updated: todayStr } : n));
    else setNotes((p) => [...p, { ...data, id: uid(), created: todayStr, updated: todayStr }]);
    setDrawerOpen(null); setEditItem(null);
  };

  const saveTag = (data) => {
    if (editItem) setTags((p) => p.map((t) => t.id === editItem.id ? { ...t, ...data } : t));
    else setTags((p) => [...p, { ...data, id: uid() }]);
    setModalOpen(null); setEditItem(null);
  };

  const deleteTag = (id) => {
    setTags((p) => p.filter((t) => t.id !== id));
    setTodos((p) => p.map((t) => t.tagId === id ? { ...t, tagId: "" } : t));
    setNotes((p) => p.map((n) => n.tagId === id ? { ...n, tagId: "" } : n));
  };

  const navItems = [
    { id:"dashboard", label:"Dashboard", icon:"dashboard" },
    { id:"todos", label:"All To-Dos", icon:"todos" },
    { id:"calendar", label:"Calendar", icon:"calendar" },
    { id:"history", label:"History", icon:"history" },
    { id:"reports", label:"Reports", icon:"reports" },
    { id:"notes", label:"Notes", icon:"notes" },
    { id:"tags", label:"Tags", icon:"tags" },
    { id:"users", label:"Users", icon:"users" },
    { id:"settings", label:"Settings", icon:"settings" },
  ];

  // shared task props passed to every page/drawer that needs them
  const taskProps = { getTag, getUser, openTaskDetail, openEditTodo, toggleTodo, deleteTodo, expandedDates, toggleDate };

  // Bound TaskItem for user-profile drawer (needs no showDate override at top level)
  const BoundTaskItem = (props) => <TaskItem {...props} {...taskProps} />;

  const closeDrawer = () => { setDrawerOpen(null); setEditItem(null); setDetailTask(null); setNewTaskDate(null); };

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        {/* Mobile header */}
        <div className="mobile-header">
          <button className="btn-icon" style={{ color:"#fff" }} onClick={() => setSidebarOpen(!sidebarOpen)}><Icon name="menu" size={20}/></button>
          <h1>Taskflow<span style={{ color:"var(--accent)" }}>.</span></h1>
          <div style={{ width:32 }}/>
        </div>

        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="sidebar-brand"><h1>Taskflow</h1><span>.</span></div>
          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <div key={item.id} className={`sidebar-item ${page === item.id ? "active" : ""}`}
                onClick={() => { setPage(item.id); setSidebarOpen(false); setNoteView(null); setSearchQuery(""); }}>
                <Icon name={item.icon} size={18}/>{item.label}
              </div>
            ))}
          </nav>
          <div className="sidebar-footer">
            <div className="sidebar-user">
              <div className="sidebar-avatar">A</div>
              <div><div className="sidebar-user-name">Admin User</div><div className="sidebar-user-email">admin@company.com</div></div>
            </div>
          </div>
        </aside>

        {sidebarOpen && <div className="overlay" style={{ zIndex:45 }} onClick={() => setSidebarOpen(false)}/>}

        {/* Main content */}
        <main className="main">
          {page === "dashboard" && (
            <DashboardPage activeTodos={activeTodos} completedTodos={completedTodos} todos={todos} tags={tags} notes={notes}
              getTag={getTag} openNewTodo={openNewTodo} setNoteView={setNoteView} setPage={setPage} {...taskProps}/>
          )}
          {page === "todos" && (
            <TodosPage activeTodos={activeTodos} searchQuery={searchQuery} setSearchQuery={setSearchQuery} openNewTodo={openNewTodo} {...taskProps}/>
          )}
          {page === "calendar" && (
            <CalendarPage processedTodos={processedTodos} getTag={getTag} openNewTodo={openNewTodo} {...taskProps}/>
          )}
          {page === "history" && (
            <HistoryPage completedTodos={completedTodos} showDate {...taskProps}/>
          )}
          {page === "reports" && (
            <ReportsPage todos={todos} completedTodos={completedTodos} activeTodos={activeTodos} tags={tags} users={users}
              getUser={getUser} reportRange={reportRange} setReportRange={setReportRange}
              reportUser={reportUser} setReportUser={setReportUser} setPage={setPage} openUserProfile={openUserProfile}/>
          )}
          {page === "notes" && (
            <NotesPage notes={notes} tags={tags} getTag={getTag} deleteNote={deleteNote} saveNote={saveNote}
              noteView={noteView} setNoteView={setNoteView} editItem={editItem} setEditItem={setEditItem}
              setDrawerOpen={setDrawerOpen} todayStr={todayStr}/>
          )}
          {page === "tags" && (
            <TagsPage tags={tags} todos={todos} notes={notes} setEditItem={setEditItem} setModalOpen={setModalOpen} deleteTag={deleteTag}/>
          )}
          {page === "users" && (
            <UsersPage users={users} todos={todos} completedTodos={completedTodos} openUserProfile={openUserProfile} setModalOpen={setModalOpen}/>
          )}
          {page === "settings" && (
            <SettingsPage settingsToggles={settingsToggles} setSettingsToggles={setSettingsToggles}/>
          )}
        </main>

        {/* Drawers */}
        {drawerOpen === "todo" && (
          <TodoDrawer editItem={editItem} tags={tags} todayStr={todayStr} newTaskDate={newTaskDate} saveTodo={saveTodo} onClose={closeDrawer}/>
        )}
        {drawerOpen === "taskDetail" && (
          <TaskDetailDrawer detailTask={detailTask} processedTodos={processedTodos} getTag={getTag} getUser={getUser}
            toggleTodo={toggleTodo} deleteTodo={deleteTodo} openEditTodo={openEditTodo} onClose={closeDrawer}/>
        )}
        {drawerOpen === "note" && (
          <NoteDrawer editItem={editItem} tags={tags} saveNote={saveNote} onClose={closeDrawer}/>
        )}
        {drawerOpen === "userProfile" && (
          <UserProfileDrawer profileUser={profileUser} processedTodos={processedTodos} todos={todos}
            completedTodos={completedTodos} activeTodos={activeTodos} getTag={getTag} getUser={getUser}
            onClose={closeDrawer} TaskItemComp={BoundTaskItem}
            onViewReport={() => { setReportUser(profileUser.id); setPage("reports"); closeDrawer(); setProfileUser(null); }}/>
        )}

        {/* Modals */}
        {modalOpen === "tag" && (
          <TagModal editItem={editItem} saveTag={saveTag} onClose={() => { setModalOpen(null); setEditItem(null); }}/>
        )}
        {modalOpen === "invite" && (
          <InviteModal onClose={() => setModalOpen(null)}/>
        )}
      </div>
    </>
  );
}
