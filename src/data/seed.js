// ─── Seed Data ───
export const SEED_TAGS = [
  { id: "t1", name: "Design", color: "#6366f1" },
  { id: "t2", name: "Marketing", color: "#f59e0b" },
  { id: "t3", name: "Research", color: "#10b981" },
  { id: "t4", name: "Personal", color: "#ec4899" },
  { id: "t5", name: "Development", color: "#3b82f6" },
];

const today = new Date();
export const fmt = (d) => d.toISOString().split("T")[0];
export const addDays = (d, n) => {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
};
const yesterday = addDays(today, -1);
const twoDaysAgo = addDays(today, -2);
const threeDaysAgo = addDays(today, -3);

export const SEED_TODOS = [
  { id: "1", title: "Review homepage wireframes", desc: "Check spacing and typography on all breakpoints", tagId: "t1", date: fmt(today), reminder: "", done: false, completedDate: null, userId: "u1" },
  { id: "2", title: "Write blog post draft", desc: "Topic: Q2 product updates", tagId: "t2", date: fmt(today), reminder: "", done: false, completedDate: null, userId: "u1" },
  { id: "3", title: "Update component library docs", desc: "", tagId: "t5", date: fmt(today), reminder: fmt(today) + "T10:00", done: false, completedDate: null, userId: "u1" },
  { id: "4", title: "Competitor analysis spreadsheet", desc: "Focus on pricing models", tagId: "t3", date: fmt(yesterday), reminder: "", done: false, completedDate: null, userId: "u1" },
  { id: "5", title: "Team sync meeting prep", desc: "", tagId: "t2", date: fmt(addDays(today, 1)), reminder: fmt(addDays(today, 1)) + "T09:00", done: false, completedDate: null, userId: "u2" },
  { id: "6", title: "Design system color tokens", desc: "Finalize dark mode palette", tagId: "t1", date: fmt(addDays(today, 1)), reminder: "", done: false, completedDate: null, userId: "u2" },
  { id: "7", title: "API integration testing", desc: "Test all edge cases for payments endpoint", tagId: "t5", date: fmt(addDays(today, 3)), reminder: "", done: false, completedDate: null, userId: "u3" },
  { id: "8", title: "Prepare quarterly report", desc: "", tagId: "t3", date: fmt(addDays(today, 5)), reminder: fmt(addDays(today, 5)) + "T14:00", done: false, completedDate: null, userId: "u1" },
  { id: "9", title: "Social media content calendar", desc: "Plan next 2 weeks of posts", tagId: "t2", date: fmt(addDays(today, 2)), reminder: "", done: false, completedDate: null, userId: "u2" },
  { id: "10", title: "Setup project repository", desc: "Initialize with CI/CD pipeline", tagId: "t5", date: fmt(twoDaysAgo), reminder: "", done: true, completedDate: fmt(today), userId: "u3" },
  { id: "11", title: "Brand guidelines PDF", desc: "Export final version", tagId: "t1", date: fmt(threeDaysAgo), reminder: "", done: true, completedDate: fmt(yesterday), userId: "u2" },
  { id: "12", title: "User interview notes", desc: "Synthesize findings from 5 interviews", tagId: "t3", date: fmt(threeDaysAgo), reminder: "", done: true, completedDate: fmt(yesterday), userId: "u1" },
  { id: "13", title: "Newsletter draft review", desc: "", tagId: "t2", date: fmt(addDays(today, -4)), reminder: "", done: true, completedDate: fmt(twoDaysAgo), userId: "u2" },
  { id: "14", title: "Fix navigation bug", desc: "Mobile hamburger menu not closing", tagId: "t5", date: fmt(addDays(today, -4)), reminder: "", done: true, completedDate: fmt(twoDaysAgo), userId: "u3" },
  { id: "15", title: "Mood board for rebrand", desc: "Collect 20+ references", tagId: "t1", date: fmt(addDays(today, -5)), reminder: "", done: true, completedDate: fmt(threeDaysAgo), userId: "u1" },
  { id: "16", title: "Gym session — upper body", desc: "", tagId: "t4", date: fmt(addDays(today, -5)), reminder: "", done: true, completedDate: fmt(threeDaysAgo), userId: "u1" },
  { id: "17", title: "Read UX research paper", desc: "Jakob Nielsen's latest on AI interfaces", tagId: "t3", date: fmt(addDays(today, -6)), reminder: "", done: true, completedDate: fmt(addDays(today, -4)), userId: "u3" },
  { id: "18", title: "Weekly groceries", desc: "", tagId: "t4", date: fmt(addDays(today, -6)), reminder: "", done: true, completedDate: fmt(addDays(today, -5)), userId: "u1" },
  { id: "19", title: "Onboarding docs update", desc: "Refresh screenshots for v3", tagId: "t5", date: fmt(addDays(today, -2)), reminder: "", done: true, completedDate: fmt(yesterday), userId: "u2" },
  { id: "20", title: "Campaign A/B test analysis", desc: "", tagId: "t2", date: fmt(addDays(today, -1)), reminder: "", done: true, completedDate: fmt(today), userId: "u2" },
  { id: "21", title: "Server load monitoring setup", desc: "Configure Grafana dashboards", tagId: "t5", date: fmt(addDays(today, -3)), reminder: "", done: true, completedDate: fmt(twoDaysAgo), userId: "u3" },
  { id: "22", title: "Client feedback synthesis", desc: "Compile themes from 12 survey responses", tagId: "t3", date: fmt(today), reminder: "", done: false, completedDate: null, userId: "u3" },
  { id: "23", title: "Landing page copy review", desc: "", tagId: "t2", date: fmt(today), reminder: "", done: false, completedDate: null, userId: "u2" },
];

export const SEED_NOTES = [
  { id: "n1", title: "Product Roadmap Ideas", desc: "Features we should consider for Q3", content: "## Key Areas\n\n1. **AI-powered task suggestions** — analyze patterns and auto-suggest recurring tasks\n2. **Team collaboration** — real-time editing and shared workspaces\n3. **Calendar integrations** — sync with Google Calendar, Outlook\n4. **Mobile app** — native iOS and Android experiences\n\n## Notes from brainstorm\n- Focus on reducing friction in task creation\n- Consider voice input for mobile\n- Explore gamification for habit building", tagId: "t3", created: fmt(addDays(today, -5)), updated: fmt(yesterday) },
  { id: "n2", title: "Meeting Notes — Design Review", desc: "Feedback from stakeholder presentation", content: "**Attendees:** Sarah, Mike, Priya, James\n\n### Feedback\n- Logo direction B was preferred unanimously\n- Color palette needs warmer tones\n- Typography: try serif for headings\n- Homepage hero needs stronger CTA\n\n### Action Items\n- Revise color palette by Friday\n- Prepare 2 new hero layout options\n- Schedule follow-up for next Tuesday", tagId: "t1", created: fmt(addDays(today, -3)), updated: fmt(addDays(today, -1)) },
  { id: "n3", title: "Content Strategy Framework", desc: "Framework for blog and social content", content: "### Pillars\n1. Educational — how-to guides, tutorials\n2. Thought leadership — industry trends, opinions\n3. Product — updates, features, use cases\n4. Community — user stories, testimonials\n\n### Cadence\n- Blog: 2x per week\n- Social: daily\n- Newsletter: weekly\n- Video: 2x per month", tagId: "t2", created: fmt(addDays(today, -7)), updated: fmt(addDays(today, -3)) },
  { id: "n4", title: "Personal Goals 2026", desc: "Yearly goals and milestones", content: "### Health\n- Run a half marathon by September\n- Meditate daily for 10 minutes\n- Cook at home 5x per week\n\n### Career\n- Launch side project by June\n- Complete advanced React course\n- Speak at one tech meetup\n\n### Finance\n- Build 6-month emergency fund\n- Start investing in index funds\n- Track all expenses monthly", tagId: "t4", created: fmt(addDays(today, -14)), updated: fmt(addDays(today, -2)) },
  { id: "n5", title: "API Architecture Notes", desc: "Backend structure decisions", content: "### Stack\n- Node.js + Express\n- PostgreSQL with Prisma ORM\n- Redis for caching\n- JWT auth with refresh tokens\n\n### Key Decisions\n- REST over GraphQL for simplicity\n- Soft deletes on all entities\n- Rate limiting: 100 req/min per user\n- File uploads via S3 presigned URLs", tagId: "t5", created: fmt(addDays(today, -10)), updated: fmt(addDays(today, -4)) },
];

export const SEED_USERS = [
  { id: "u1", name: "You (Admin)", email: "admin@company.com", role: "Admin", status: "active", avatar: "A", color: "#e85d26" },
  { id: "u2", name: "Sarah Chen", email: "sarah@company.com", role: "User", status: "active", avatar: "S", color: "#6366f1" },
  { id: "u3", name: "Mike Rodriguez", email: "mike@company.com", role: "User", status: "active", avatar: "M", color: "#10b981" },
  { id: "u4", name: "Priya Sharma", email: "priya@company.com", role: "User", status: "pending", avatar: "P", color: "#f59e0b" },
];
