import { useEffect, useState, useRef, type FormEvent } from "react";
import { BrowserRouter, Navigate, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import {
  ArrowRight, Bot, CalendarDays, Check, CheckCircle2, ChevronRight, Clock3,
  LayoutDashboard, ListTodo, LogOut, Menu, Mic,
  NotebookPen, Paperclip, Phone, Plus, Search, Settings as SettingsIcon,
  Smile, Sparkles, Target, TrendingUp, UserRound, Video, X,
  Flag, Calendar as CalendarIcon, Eye, EyeOff, Trash2, Send,
  Bell, CheckSquare, Layers, Cpu, ShieldCheck,
  FolderKanban, Zap, AlertCircle, RefreshCw
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { api, setAccessToken } from "./api";
import "./premium.css";

/* ─── Interfaces ──────────────────────────────────────────────── */
interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences?: { timezone?: string; theme?: string };
}

interface Task {
  _id: string;
  title: string;
  status: "todo" | "in_progress" | "completed" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  dueAt?: string;
  category?: string;
  description?: string;
  createdAt?: string;
}

interface Note {
  _id: string;
  title: string;
  content: string;
  pinned?: boolean;
  tags?: string[];
  updatedAt?: string;
}

interface GoalItem {
  _id: string;
  title: string;
  currentValue: number;
  targetValue: number;
  unit?: string;
  status: "active" | "completed" | "paused";
  category?: "personal" | "career" | "learning" | "fitness";
  deadlineAt?: string;
}

interface CalendarEvt {
  _id: string;
  title: string;
  start: string;
  end?: string;
  color?: string;
  location?: string;
}

interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

/* ─── Toast Hook / Context ────────────────────────────────────── */
let addToastExternal: (msg: string, type?: "success" | "error" | "info") => void = () => {};

export function showToast(msg: string, type: "success" | "error" | "info" = "info") {
  addToastExternal(msg, type);
}

function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    addToastExternal = (message: string, type: "success" | "error" | "info" = "info") => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    };
  }, []);

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <div className="toast-icon">
            {t.type === "success" && <CheckCircle2 size={16} color="var(--green)" />}
            {t.type === "error" && <AlertCircle size={16} color="var(--red)" />}
            {t.type === "info" && <Sparkles size={16} color="var(--cyan)" />}
          </div>
          <div className="toast-message">{t.message}</div>
          <button
            onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
            style={{ border: 0, background: "none", color: "var(--muted)", cursor: "pointer" }}
          >
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}

/* ─── Logo Component ─────────────────────────────────────────── */
const Logo = () => (
  <span className="logo">
    <span className="logo-mark">
      <Sparkles size={16} />
    </span>
    <span>ZenScail</span>
  </span>
);

/* ═══════════════════════════════════════════════════════════════
   LANDING PAGE (OrbitAI-inspired hero with live glass components)
   ═══════════════════════════════════════════════════════════════ */
function Landing() {
  return (
    <main className="landing">
      {/* Background glowing orbs */}
      <div className="landing-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Navigation */}
      <nav className="landing-nav">
        <NavLink to="/"><Logo /></NavLink>
        <div className="nav-links">
          <a href="#features">Features</a>
          <NavLink to="/app/tasks">Tasks</NavLink>
          <NavLink to="/app/goals">Goals</NavLink>
          <NavLink to="/app/assistant">AI Assistant</NavLink>
        </div>
        <div className="nav-actions">
          <NavLink to="/login" className="btn btn-ghost btn-sm">Sign in</NavLink>
          <NavLink to="/register" className="btn btn-cyan btn-sm">
            Start Free <ArrowRight size={14} />
          </NavLink>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot"><Sparkles size={12} /></span>
            Next-Generation AI Productivity Workspace
          </div>
          <h1>
            Your personal AI that plans your day <span className="gradient-text">— effortlessly.</span>
          </h1>
          <p>
            ZenScail coordinates your tasks, tracks milestone goals, synthesizes structured notes, and guides your deep work with calm, intelligent guidance.
          </p>
          <div className="hero-actions">
            <NavLink to="/register" className="btn btn-primary btn-lg">
              Start Free Today <ArrowRight size={18} />
            </NavLink>
            <NavLink to="/login" className="btn btn-glass btn-lg">
              Live Workspace Demo
            </NavLink>
          </div>
          <div className="hero-social">
            <div className="avatar-row">
              <span>S</span><span>M</span><span>K</span><span>A</span>
            </div>
            <div className="hero-rating">
              <div className="stars">★★★★★</div>
              <small>Loved by 12,000+ engineers, designers & researchers</small>
            </div>
          </div>
        </div>

        {/* Hero Interactive Window (OrbitAI-style live preview) */}
        <div className="hero-visual">
          <div className="window-glow" />
          <div className="product-window">
            <div className="window-bar">
              <div className="window-dots">
                <i /><i /><i />
              </div>
              <div className="window-bar-title">OrbitAI — ZenScail Hub</div>
              <div className="window-bar-actions">
                <span><Search size={12} /></span>
                <span><Bot size={12} /></span>
              </div>
            </div>
            <div className="window-body">
              <aside className="window-sidebar">
                <Logo />
                <div className="w-nav active"><LayoutDashboard size={12} /> Overview</div>
                <div className="w-nav"><ListTodo size={12} /> Tasks</div>
                <div className="w-nav"><NotebookPen size={12} /> Notes</div>
                <div className="w-nav"><Target size={12} /> Goals</div>
                <div className="w-nav"><Bot size={12} /> AI Assistant</div>
              </aside>
              <div className="window-main">
                <div className="w-greet">
                  <small>Good to see you, Alex!</small>
                  <h4>You have 3 focus milestones today</h4>
                </div>
                <div className="w-stats">
                  <div className="w-stat">
                    <span>Daily Focus</span>
                    <strong>89 / 100</strong>
                  </div>
                  <div className="w-stat">
                    <span>Tasks Due</span>
                    <strong>5 active</strong>
                  </div>
                  <div className="w-stat">
                    <span>Deep Hours</span>
                    <strong>4.5h log</strong>
                  </div>
                </div>
                <div className="w-tasks">
                  <div className="w-task">
                    <div className="w-task-check done" />
                    <div>
                      <b>Morning Review & Architecture</b>
                      <small>9:00 AM · Deep Focus</small>
                    </div>
                  </div>
                  <div className="w-task">
                    <div className="w-task-check" />
                    <div>
                      <b>Complete Frontend Redesign Pass</b>
                      <small>11:30 AM · High Priority</small>
                    </div>
                  </div>
                  <div className="w-task">
                    <div className="w-task-check" />
                    <div>
                      <b>Team Sync & Sprint Planning</b>
                      <small>3:00 PM · Collaboration</small>
                    </div>
                  </div>
                </div>
                <div className="w-ai">
                  <strong>✨ ZenScail Intelligence</strong>
                  You are most productive during morning hours. Protect 9 AM – 12 PM for core engineering.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Strip */}
      <section className="feature-strip" id="features">
        <div className="feature-card">
          <div className="feature-icon violet"><LayoutDashboard size={22} /></div>
          <h3>Kanban & Flow Engine</h3>
          <p>Organize sprints with drag-ready task columns, automated priorities, project tagging, and instant status updates.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon cyan"><Target size={22} /></div>
          <h3>Circular Goal Tracking</h3>
          <p>Visual SVG progress rings, quarterly check-in milestones, and auto-computed momentum analytics.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon amber"><Bot size={22} /></div>
          <h3>Lumina AI Assistant</h3>
          <p>Context-aware conversational copilot that accesses your live tasks, notes, and schedules to plan your day in seconds.</p>
        </div>
      </section>
    </main>
  );
}

/* ═══════════════════════════════════════════════════════════════
   AUTH PAGE (Split Neon Glassmorphism Layout)
   ═══════════════════════════════════════════════════════════════ */
function AuthPage({ mode }: { mode: "login" | "register" }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const endpoint = mode === "register" ? "/api/v1/auth/register" : "/api/v1/auth/login";
      const payload = mode === "register" ? { name, email, password } : { email, password };
      const response = await api.post(endpoint, payload);
      setAccessToken(response.data.data.accessToken);
      showToast(mode === "register" ? "Account created successfully!" : "Welcome back to ZenScail!", "success");
      navigate("/app");
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { message?: string } } }).response?.data;
      setError(data?.message || "Authentication failed. Please verify your credentials.");
      showToast(data?.message || "Unable to proceed", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-layout">
      {/* Left side artistic neon presentation */}
      <aside className="auth-left">
        <div className="auth-left-bg" />
        <div className="auth-logo-wrap">
          <NavLink to="/"><Logo /></NavLink>
        </div>

        <div className="auth-visual">
          <div className="auth-cube-wrap">
            <div className="auth-cube">
              <div className="auth-cube-inner">
                <Sparkles size={40} color="var(--cyan)" />
              </div>
            </div>
          </div>
        </div>

        <div className="auth-quote">
          <div className="auth-quote-tag">
            <ShieldCheck size={13} /> Encrypted & Private
          </div>
          <h2>One unified space for everything that matters.</h2>
          <p>
            Eliminate cognitive friction. Plan with intention, protect your focus blocks, and let AI transform chaos into calm momentum.
          </p>
        </div>
      </aside>

      {/* Right side form */}
      <section className="auth-right">
        <div className="auth-form-wrap">
          <div className="auth-form-title">
            <small>{mode === "login" ? "Secure Portal" : "Join ZenScail"}</small>
            <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
            <p>
              {mode === "login"
                ? "Enter your credentials to access your productivity hub."
                : "Unlock full-spectrum task management, goals, and AI intelligence."}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "register" && (
              <div className="field">
                <label className="field-label">Full Name</label>
                <div className="input-icon-wrap">
                  <UserRound size={16} className="input-icon" />
                  <input
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Alex Chen"
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label className="field-label">Email Address</label>
              <div className="input-icon-wrap">
                <Search size={16} className="input-icon" />
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="alex@example.com"
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label">Password</label>
              <div className="pw-wrap">
                <input
                  type={showPw ? "text" : "password"}
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  className="pw-toggle"
                  onClick={() => setShowPw((v) => !v)}
                  title={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="btn btn-primary btn-lg auth-submit" disabled={busy}>
              {busy ? (
                <>
                  <span className="spinner" /> Authenticating…
                </>
              ) : mode === "login" ? (
                <>
                  Sign In <ArrowRight size={16} />
                </>
              ) : (
                <>
                  Create Account <ArrowRight size={16} />
                </>
              )}
            </button>

            <div className="auth-divider">
              <span>or continue with</span>
            </div>

            <button
              type="button"
              className="btn-google"
              onClick={() => {
                window.location.href = `${api.defaults.baseURL}/api/v1/integrations/google/connect`;
              }}
            >
              <span className="google-g">G</span> Continue with Google
            </button>

            <p className="auth-switch">
              {mode === "login" ? "Don't have an account yet?" : "Already have a ZenScail account?"}{" "}
              <NavLink to={mode === "login" ? "/register" : "/login"}>
                {mode === "login" ? "Register now" : "Sign in here"}
              </NavLink>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SIDEBAR & APP SHELL
   ═══════════════════════════════════════════════════════════════ */
function Sidebar({ open, close, user }: { open: boolean; close: () => void; user: User | null }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/api/v1/auth/logout");
    } catch {
      // ignore
    }
    setAccessToken("");
    showToast("Signed out", "info");
    navigate("/");
  };

  const navItems = [
    { path: "/app", icon: LayoutDashboard, label: "Overview", badge: undefined },
    { path: "/app/tasks", icon: ListTodo, label: "Tasks", badge: "Live" },
    { path: "/app/notes", icon: NotebookPen, label: "Notes", badge: undefined },
    { path: "/app/goals", icon: Target, label: "Goals", badge: undefined },
    { path: "/app/assistant", icon: Bot, label: "AI Assistant", tag: "AI" },
    { path: "/app/calendar", icon: CalendarDays, label: "Calendar", badge: undefined },
    { path: "/app/settings", icon: SettingsIcon, label: "Settings", badge: undefined },
  ];

  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="sidebar-top">
        <div className="sidebar-logo-row">
          <NavLink to="/" onClick={close}><Logo /></NavLink>
          <button className="sidebar-close-btn" onClick={close}>
            <X size={16} />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="sidebar-workspace">
          <div className="ws-avatar">Z</div>
          <div className="ws-name">
            <strong>{user?.name ? `${user.name.split(" ")[0]}'s Workspace` : "Core Workspace"}</strong>
            <small>Pro Tier · Cloud Synced</small>
          </div>
          <Zap size={14} color="var(--cyan)" />
        </div>
      </div>

      <div className="sidebar-nav">
        <span className="sidebar-section-label">Main Navigation</span>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/app"}
            onClick={close}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            <span className="nav-item-icon">
              <item.icon size={17} />
            </span>
            <span>{item.label}</span>
            {item.badge && <span className="nav-item-badge">{item.badge}</span>}
            {item.tag && <span className="nav-item-tag">{item.tag}</span>}
          </NavLink>
        ))}
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-user-row">
          <div className="sidebar-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div className="sidebar-user-info">
            <strong>{user?.name || "ZenScail User"}</strong>
            <small>{user?.email || "active"}</small>
          </div>
          <button className="sidebar-logout-btn" onClick={handleLogout} title="Sign Out">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function AppShell() {
  const [user, setUser] = useState<User | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/api/v1/auth/me")
      .then((res) => {
        setUser(res.data.data.user);
        if (res.data.data.user.preferences?.theme) {
          document.documentElement.dataset.theme = res.data.data.user.preferences.theme;
        }
      })
      .catch(() => {
        // Not authenticated, redirect to login
        navigate("/login");
      });
  }, [navigate]);

  return (
    <div className="app-root">
      <Sidebar open={sidebarOpen} close={() => setSidebarOpen(false)} user={user} />

      <div className="app-main">
        {/* Header */}
        <header className="app-header">
          <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>

          <div className="app-header-search">
            <Search size={15} />
            <input
              placeholder="Search tasks, notes, goals... (Press / to search)"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
            <kbd>⌘K</kbd>
          </div>

          <div className="header-spacer" />

          <div className="header-actions">
            <NavLink to="/app/assistant" className="btn btn-ghost btn-sm">
              <Bot size={15} color="var(--cyan)" />
              <span>Ask AI</span>
            </NavLink>

            <button className="btn-icon notif-dot" title="Notifications">
              <Bell size={16} />
            </button>

            <NavLink to="/app/settings" className="header-user">
              <div className="header-avatar">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <span className="header-user-name">{user?.name ? user.name.split(" ")[0] : "Account"}</span>
            </NavLink>
          </div>
        </header>

        {/* Routes */}
        <main className="page-shell">
          <Routes>
            <Route index element={<Overview user={user} />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="notes" element={<Notes />} />
            <Route path="goals" element={<Goals />} />
            <Route path="assistant" element={<Assistant />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="settings" element={<Settings user={user} onUpdateUser={setUser} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   OVERVIEW (DASHBOARD)
   ═══════════════════════════════════════════════════════════════ */
function Overview({ user }: { user: User | null }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      const [tRes, gRes] = await Promise.all([
        api.get("/api/v1/productivity/tasks?limit=100"),
        api.get("/api/v1/productivity/goals")
      ]);
      setTasks(tRes.data.data.items || []);
      setGoals(gRes.data.data.items || []);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const completeTask = async (id: string) => {
    try {
      await api.post(`/api/v1/productivity/tasks/${id}/complete`);
      showToast("Task completed!", "success");
      loadData();
    } catch {
      showToast("Could not complete task", "error");
    }
  };

  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const inProgressCount = tasks.filter((t) => t.status === "in_progress").length;
  const activeGoalsCount = goals.filter((g) => g.status === "active").length;
  const urgentTasks = tasks.filter((t) => t.status !== "completed" && (t.priority === "urgent" || t.priority === "high"));
  const pendingTasks = tasks.filter((t) => t.status !== "completed");

  return (
    <div>
      <div className="page-title-row">
        <div>
          <span className="eyebrow">DASHBOARD</span>
          <h1>Good day, {user?.name ? user.name.split(" ")[0] : "Friend"} 👋</h1>
        </div>
        <div className="page-title-actions">
          <button className="btn btn-ghost btn-sm" onClick={loadData}>
            <RefreshCw size={14} /> Refresh
          </button>
          <NavLink to="/app/tasks" className="btn btn-primary btn-sm">
            <Plus size={14} /> Add Task
          </NavLink>
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrap si-green">
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-info">
            <span>Completed</span>
            <strong>{loading ? "…" : completedCount}</strong>
            <small className="up">↑ {tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0}% completion rate</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrap si-amber">
            <ListTodo size={24} />
          </div>
          <div className="stat-info">
            <span>In Progress</span>
            <strong>{loading ? "…" : inProgressCount}</strong>
            <small>{pendingTasks.length} pending total</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrap si-violet">
            <Target size={24} />
          </div>
          <div className="stat-info">
            <span>Active Goals</span>
            <strong>{loading ? "…" : activeGoalsCount}</strong>
            <small>Across {goals.length} target milestones</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrap si-cyan">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <span>Focus Score</span>
            <strong>92%</strong>
            <small className="up">↑ 8% above weekly benchmark</small>
          </div>
        </div>
      </div>

      {/* Main Grid: Priority Tasks + AI Insight */}
      <div className="overview-grid">
        <div className="card priority-panel">
          <div className="card-head">
            <div>
              <span className="eyebrow">PRIORITY QUEUE</span>
              <h2>High Priority Tasks</h2>
            </div>
            <NavLink to="/app/tasks" className="panel-link">
              View All Tasks <ChevronRight size={14} />
            </NavLink>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="skeleton skeleton-h140" />
            ) : pendingTasks.length > 0 ? (
              (urgentTasks.length > 0 ? urgentTasks : pendingTasks).slice(0, 5).map((t) => (
                <div key={t._id} className="task-row-item">
                  <button
                    className={`check-btn ${t.status === "completed" ? "done" : ""}`}
                    onClick={() => completeTask(t._id)}
                    title="Mark task completed"
                  >
                    <Check size={14} />
                  </button>
                  <div className="task-row-info">
                    <strong className={t.status === "completed" ? "task-done-text" : ""}>{t.title}</strong>
                    <small>
                      {t.priority} priority {t.dueAt ? `· Due ${new Date(t.dueAt).toLocaleDateString()}` : "· Today"}
                    </small>
                  </div>
                  <span className={`badge badge-${t.priority === "urgent" ? "red" : t.priority === "high" ? "amber" : "violet"}`}>
                    {t.priority}
                  </span>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <CheckCircle2 size={36} color="var(--green)" />
                <h3>All caught up!</h3>
                <p>You have completed all pending tasks for today.</p>
              </div>
            )}
          </div>
        </div>

        {/* AI Insight Card */}
        <aside className="insight-card">
          <div className="insight-card-icon">
            <Sparkles size={22} />
          </div>
          <span className="eyebrow">ZENSCAL AI INTEL</span>
          <h3>Protect your peak morning focus hours.</h3>
          <p>
            Based on your completion rhythm, your deepest cognitive momentum occurs between 9:00 AM and 11:30 AM.
            Schedule system design & architecture work now.
          </p>
          <div style={{ marginTop: 12 }}>
            <button
              className="btn btn-cyan btn-sm"
              onClick={() => navigate("/app/assistant")}
            >
              <Bot size={14} /> Open AI Day Planner
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TASKS PAGE (Strivo Kanban & Table View)
   ═══════════════════════════════════════════════════════════════ */
function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [, setLoading] = useState(true);
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [category, setCategory] = useState("General");
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);

  const loadTasks = async () => {
    try {
      const res = await api.get("/api/v1/productivity/tasks?limit=100");
      setTasks(res.data.data.items || []);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const taskTitle = title.trim();
    if (!taskTitle) {
      showToast("Enter a task title first", "error");
      return;
    }
    if (creating) return;

    setCreating(true);
    try {
      const res = await api.post("/api/v1/productivity/tasks", {
        title: taskTitle,
        priority,
        category: category.trim() || "General",
        status: "todo"
      });
      const createdTask = res.data.data.task as Task;
      if (!createdTask?._id) throw new Error("Task was created but the server response was incomplete");
      setTasks((current) => [createdTask, ...current.filter((task) => task._id !== createdTask._id)]);
      setTitle("");
      setSearch("");
      showToast("Task created", "success");
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } }; message?: string })
        .response?.data?.message || (error as Error).message || "Failed to create task";
      showToast(message, "error");
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: Task["status"]) => {
    try {
      await api.patch(`/api/v1/productivity/tasks/${id}`, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, status: newStatus } : t)));
      showToast(`Moved to ${newStatus.replace("_", " ")}`, "info");
    } catch {
      showToast("Status update failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/api/v1/productivity/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      showToast("Task removed", "info");
    } catch {
      showToast("Could not delete task", "error");
    }
  };

  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    (t.category && t.category.toLowerCase().includes(search.toLowerCase()))
  );

  const todoTasks = filteredTasks.filter((t) => t.status === "todo");
  const inProgressTasks = filteredTasks.filter((t) => t.status === "in_progress");
  const doneTasks = filteredTasks.filter((t) => t.status === "completed");

  const getTagStyle = (cat?: string) => {
    const s = cat?.toLowerCase() || "general";
    if (s.includes("design") || s.includes("ui")) return "tc-tag-violet";
    if (s.includes("dev") || s.includes("api") || s.includes("code")) return "tc-tag-cyan";
    if (s.includes("market") || s.includes("ads")) return "tc-tag-amber";
    return "tc-tag-blue";
  };

  return (
    <div>
      <div className="page-title-row">
        <div>
          <span className="eyebrow">WORK ENGINE</span>
          <h1>Task Management</h1>
        </div>
        <div className="page-title-actions">
          <div className="view-toggle">
            <button
              className={`view-tab ${view === "kanban" ? "active" : ""}`}
              onClick={() => setView("kanban")}
            >
              <FolderKanban size={15} /> Kanban
            </button>
            <button
              className={`view-tab ${view === "table" ? "active" : ""}`}
              onClick={() => setView("table")}
            >
              <ListTodo size={15} /> Table
            </button>
          </div>
        </div>
      </div>

      {/* Quick Add Bar */}
      <form className="quick-add" onSubmit={handleCreate}>
        <Plus size={18} className="quick-add-icon" />
        <input
          required
          maxLength={200}
          placeholder="Add a new task (e.g., 'Refactor authentication service')..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select
          className="select-input"
          style={{ height: 36, fontSize: 12, padding: "0 8px" }}
          value={priority}
          onChange={(e) => setPriority(e.target.value as Task["priority"])}
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
          <option value="urgent">Urgent</option>
        </select>
        <input
          className="input"
          style={{ height: 36, width: 120, fontSize: 12 }}
          placeholder="Category"
          maxLength={80}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <button className="btn btn-primary btn-sm" type="submit" disabled={creating}>
          {creating ? "Creating..." : "Create Task"}
        </button>
      </form>

      {/* Search & Filter Toolbar */}
      <div className="task-toolbar">
        <div className="input-icon-wrap" style={{ width: 260 }}>
          <Search size={14} className="input-icon" />
          <input
            className="input"
            style={{ height: 36, fontSize: 12 }}
            placeholder="Filter tasks by name or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="badge badge-muted">{filteredTasks.length} Total</span>
      </div>

      {/* Kanban Board View */}
      {view === "kanban" ? (
        <div className="kanban">
          {/* Column: To Do */}
          <div className="kanban-col">
            <div className="kanban-col-head">
              <span className="kanban-status ks-todo" />
              <span className="kanban-col-title kt-todo">To Do</span>
              <span className="kanban-col-count">{todoTasks.length}</span>
            </div>
            <div className="kanban-cards">
              {todoTasks.map((t) => (
                <div key={t._id} className="task-card">
                  <div className="flex-between">
                    <span className={`task-card-tag ${getTagStyle(t.category)}`}>
                      {t.category || "General"}
                    </span>
                    <button
                      className="btn-icon"
                      style={{ width: 24, height: 24 }}
                      onClick={() => handleDelete(t._id)}
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <h4>{t.title}</h4>
                  <div className="task-card-badges">
                    <span className={`badge badge-${t.priority === "urgent" ? "red" : t.priority === "high" ? "amber" : "violet"}`}>
                      {t.priority}
                    </span>
                    {t.dueAt && (
                      <span className="badge badge-muted">
                        <Clock3 size={10} /> {new Date(t.dueAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <div className="task-card-footer">
                    <div className="task-avatars">
                      <span>A</span><span>M</span>
                    </div>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ height: 26, fontSize: 11, padding: "0 8px" }}
                      onClick={() => handleStatusChange(t._id, "in_progress")}
                    >
                      Start Work →
                    </button>
                  </div>
                </div>
              ))}
              {todoTasks.length === 0 && (
                <div className="kanban-empty">
                  <CheckSquare size={24} />
                  <span>No tasks in backlog</span>
                </div>
              )}
            </div>
          </div>

          {/* Column: In Progress */}
          <div className="kanban-col">
            <div className="kanban-col-head">
              <span className="kanban-status ks-inprogress" />
              <span className="kanban-col-title kt-inprogress">In Progress</span>
              <span className="kanban-col-count">{inProgressTasks.length}</span>
            </div>
            <div className="kanban-cards">
              {inProgressTasks.map((t) => (
                <div key={t._id} className="task-card">
                  <div className="flex-between">
                    <span className={`task-card-tag ${getTagStyle(t.category)}`}>
                      {t.category || "Development"}
                    </span>
                    <button
                      className="btn-icon"
                      style={{ width: 24, height: 24 }}
                      onClick={() => handleDelete(t._id)}
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <h4>{t.title}</h4>
                  <div className="task-progress">
                    <div className="task-progress-label">
                      <span>Execution Pace</span>
                      <strong>65%</strong>
                    </div>
                    <div className="task-progress-bar">
                      <div className="task-progress-fill" style={{ width: "65%" }} />
                    </div>
                  </div>
                  <div className="task-card-footer">
                    <div className="task-avatars">
                      <span>Z</span>
                    </div>
                    <button
                      className="btn btn-cyan btn-sm"
                      style={{ height: 26, fontSize: 11, padding: "0 8px" }}
                      onClick={() => handleStatusChange(t._id, "completed")}
                    >
                      <Check size={12} /> Complete
                    </button>
                  </div>
                </div>
              ))}
              {inProgressTasks.length === 0 && (
                <div className="kanban-empty">
                  <Layers size={24} />
                  <span>No active tasks in progress</span>
                </div>
              )}
            </div>
          </div>

          {/* Column: Finished */}
          <div className="kanban-col">
            <div className="kanban-col-head">
              <span className="kanban-status ks-done" />
              <span className="kanban-col-title kt-done">Finished</span>
              <span className="kanban-col-count">{doneTasks.length}</span>
            </div>
            <div className="kanban-cards">
              {doneTasks.map((t) => (
                <div key={t._id} className="task-card" style={{ opacity: 0.85 }}>
                  <div className="flex-between">
                    <span className={`task-card-tag ${getTagStyle(t.category)}`}>
                      {t.category || "Completed"}
                    </span>
                    <button
                      className="btn-icon"
                      style={{ width: 24, height: 24 }}
                      onClick={() => handleDelete(t._id)}
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <h4 style={{ textDecoration: "line-through", color: "var(--muted)" }}>{t.title}</h4>
                  <div className="task-card-footer">
                    <span className="badge badge-green">
                      <Check size={10} /> Finished
                    </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ height: 26, fontSize: 10, padding: "0 8px" }}
                      onClick={() => handleStatusChange(t._id, "todo")}
                    >
                      Reopen
                    </button>
                  </div>
                </div>
              ))}
              {doneTasks.length === 0 && (
                <div className="kanban-empty">
                  <CheckCircle2 size={24} />
                  <span>No completed tasks yet</span>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Table / List View */
        <div className="task-list-table">
          {filteredTasks.map((t) => (
            <div key={t._id} className="task-list-row">
              <button
                className={`check-btn ${t.status === "completed" ? "done" : ""}`}
                onClick={() => handleStatusChange(t._id, t.status === "completed" ? "todo" : "completed")}
              >
                <Check size={14} />
              </button>
              <div className={`tl-title ${t.status === "completed" ? "tl-done" : ""}`}>
                <strong>{t.title}</strong>
                <small>{t.category || "General"} · Created {new Date(t.createdAt || Date.now()).toLocaleDateString()}</small>
              </div>
              <span className={`badge badge-${t.priority === "urgent" ? "red" : t.priority === "high" ? "amber" : "violet"}`}>
                {t.priority}
              </span>
              <span className={`badge badge-${t.status === "completed" ? "green" : t.status === "in_progress" ? "amber" : "muted"}`}>
                {t.status.replace("_", " ")}
              </span>
              <button
                className="btn-icon"
                style={{ width: 30, height: 30 }}
                onClick={() => handleDelete(t._id)}
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {filteredTasks.length === 0 && (
            <div className="empty-state">
              <ListTodo size={36} />
              <h3>No tasks match your search</h3>
              <p>Try clearing filters or create a task using the bar above.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   NOTES PAGE (NotesHQ-style Two-Panel Workspace)
   ═══════════════════════════════════════════════════════════════ */
function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const loadNotes = async () => {
    try {
      const res = await api.get("/api/v1/productivity/notes");
      const items: Note[] = res.data.data.items || [];
      setNotes(items);
      if (items.length > 0 && !activeNote) {
        selectNote(items[0]);
      }
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const selectNote = (n: Note) => {
    setActiveNote(n);
    setTitle(n.title);
    setContent(n.content);
  };

  const handleCreateNote = async () => {
    try {
      const res = await api.post("/api/v1/productivity/notes", {
        title: "Untitled Note",
        content: ""
      });
      const newNote: Note = res.data.data.note;
      setNotes((prev) => [newNote, ...prev]);
      selectNote(newNote);
      showToast("New note created", "success");
    } catch {
      showToast("Failed to create note", "error");
    }
  };

  const handleSaveNote = async () => {
    if (!activeNote) return;
    setSaving(true);
    try {
      await api.patch(`/api/v1/productivity/notes/${activeNote._id}`, {
        title,
        content
      });
      setNotes((prev) =>
        prev.map((n) => (n._id === activeNote._id ? { ...n, title, content, updatedAt: new Date().toISOString() } : n))
      );
      showToast("Note saved", "success");
    } catch {
      showToast("Error saving note", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      await api.delete(`/api/v1/productivity/notes/${id}`);
      const remaining = notes.filter((n) => n._id !== id);
      setNotes(remaining);
      if (activeNote?._id === id) {
        if (remaining.length > 0) selectNote(remaining[0]);
        else setActiveNote(null);
      }
      showToast("Note deleted", "info");
    } catch {
      showToast("Could not delete note", "error");
    }
  };

  const insertFormatting = (prefix: string, suffix: string = "") => {
    setContent((prev) => prev + prefix + suffix);
  };

  const filteredNotes = notes.filter((n) =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content.toLowerCase().includes(search.toLowerCase())
  );

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div>
      <div className="page-title-row">
        <div>
          <span className="eyebrow">KNOWLEDGE BASE</span>
          <h1>Structured Notes & Vault</h1>
        </div>
        <div className="page-title-actions">
          <button className="btn btn-primary btn-sm" onClick={handleCreateNote}>
            <Plus size={14} /> New Note
          </button>
        </div>
      </div>

      <div className="notes-shell">
        {/* Left Panel: Notes list */}
        <div className="notes-left">
          <div className="notes-left-top">
            <div className="notes-search-bar">
              <Search size={14} />
              <input
                placeholder="Search notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="btn-icon" onClick={handleCreateNote} title="New note">
              <Plus size={16} />
            </button>
          </div>

          <div className="notes-scroll">
            <span className="notes-label">All Documents ({filteredNotes.length})</span>
            {filteredNotes.map((n) => (
              <div
                key={n._id}
                className={`note-item ${activeNote?._id === n._id ? "active" : ""}`}
                onClick={() => selectNote(n)}
              >
                <div className="note-item-head">
                  <h4>{n.title || "Untitled"}</h4>
                  {n.pinned && <Sparkles size={12} className="note-pin" />}
                </div>
                <p>{n.content || "Empty note. Click to start typing..."}</p>
                <div className="note-item-foot">
                  <small>{new Date(n.updatedAt || Date.now()).toLocaleDateString()}</small>
                  <button
                    className="btn-icon"
                    style={{ width: 22, height: 22 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteNote(n._id);
                    }}
                    title="Delete note"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
            ))}

            {filteredNotes.length === 0 && (
              <div className="empty-state" style={{ padding: "40px 10px" }}>
                <NotebookPen size={28} />
                <p style={{ fontSize: 12 }}>No notes found</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Note Editor */}
        <div className="notes-editor">
          {activeNote ? (
            <>
              <div className="notes-editor-bar">
                <button className="editor-btn" onClick={() => insertFormatting("**", "**")} title="Bold">B</button>
                <button className="editor-btn" onClick={() => insertFormatting("*", "*")} title="Italic"><i>I</i></button>
                <button className="editor-btn" onClick={() => insertFormatting("### ")} title="Header 3">H3</button>
                <div className="editor-sep" />
                <button className="editor-btn" onClick={() => insertFormatting("- ")} title="Bullet list">•</button>
                <button className="editor-btn" onClick={() => insertFormatting("[ ] ")} title="Todo item">☑</button>
                <button className="editor-btn" onClick={() => insertFormatting("`", "`")} title="Code">⟨/⟩</button>
                <div className="editor-sep" />
                <button
                  className="btn btn-primary btn-sm"
                  style={{ marginLeft: "auto", height: 32 }}
                  onClick={handleSaveNote}
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Save Note"}
                </button>
              </div>

              <input
                className="editor-title"
                placeholder="Note Title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <textarea
                className="editor-body"
                placeholder="Write your thoughts, technical specs, or meeting agendas in markdown..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />

              <div className="editor-footer">
                <span className="editor-word-count">{wordCount} words · {content.length} characters</span>
                <span style={{ fontSize: 11, color: "var(--muted)" }}>Markdown Supported</span>
              </div>
            </>
          ) : (
            <div className="notes-empty-view">
              <NotebookPen size={48} className="empty-icon" />
              <h3>Select or create a note</h3>
              <p>Capture thoughts, project documentation, or meeting minutes with calm clarity.</p>
              <button className="btn btn-primary btn-sm" onClick={handleCreateNote}>
                <Plus size={14} /> Create First Note
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   GOALS PAGE (Mind Anchor Circular Progress Rings)
   ═══════════════════════════════════════════════════════════════ */
function GoalRingSvg({ value, size = 68, color = "var(--violet)" }: { value: number; size?: number; color?: string }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(100, Math.max(0, value)) / 100);

  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--faint)" strokeWidth={5} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="ring-text">
        <strong>{Math.round(value)}%</strong>
      </div>
    </div>
  );
}

function Goals() {
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [selectedGoal, setSelectedGoal] = useState<GoalItem | null>(null);
  const [filter, setFilter] = useState<string>("All");
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<GoalItem["category"]>("career");

  const loadGoals = async () => {
    try {
      const res = await api.get("/api/v1/productivity/goals");
      const items: GoalItem[] = res.data.data.items || [];
      setGoals(items);
      if (items.length > 0 && !selectedGoal) {
        setSelectedGoal(items[0]);
      }
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const handleCreateGoal = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const res = await api.post("/api/v1/productivity/goals", {
        title: newTitle.trim(),
        targetValue: 100,
        currentValue: 25,
        category: newCategory,
        status: "active"
      });
      const created: GoalItem = res.data.data.goal;
      setGoals((prev) => [created, ...prev]);
      setSelectedGoal(created);
      setShowModal(false);
      setNewTitle("");
      showToast("Goal created", "success");
    } catch {
      showToast("Failed to create goal", "error");
    }
  };

  const handleUpdateProgress = async (id: string, delta: number) => {
    const target = goals.find((g) => g._id === id);
    if (!target) return;
    const nextVal = Math.min(100, Math.max(0, target.currentValue + delta));
    try {
      await api.patch(`/api/v1/productivity/goals/${id}`, { currentValue: nextVal });
      setGoals((prev) => prev.map((g) => (g._id === id ? { ...g, currentValue: nextVal } : g)));
      if (selectedGoal?._id === id) {
        setSelectedGoal({ ...selectedGoal, currentValue: nextVal });
      }
      showToast(`Progress: ${nextVal}%`, "info");
    } catch {
      showToast("Failed to update progress", "error");
    }
  };

  const getCatColor = (cat?: string) => {
    switch (cat) {
      case "career": return "var(--blue)";
      case "learning": return "var(--cyan)";
      case "fitness": return "var(--green)";
      default: return "var(--violet)";
    }
  };

  const filteredGoals = filter === "All" ? goals : goals.filter((g) => g.category === filter.toLowerCase());

  return (
    <div>
      <div className="page-title-row">
        <div>
          <span className="eyebrow">MOMENTUM</span>
          <h1>Goals & Milestones</h1>
        </div>
        <div className="page-title-actions">
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
            <Plus size={14} /> New Goal
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="goals-filters">
        {["All", "Career", "Fitness", "Learning", "Personal"].map((cat) => (
          <button
            key={cat}
            className={`filter-pill ${filter === cat ? "active" : ""}`}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="goals-layout">
        {/* Goals Grid */}
        <div className="goals-grid">
          {filteredGoals.map((g) => {
            const cat = g.category || "personal";
            const color = getCatColor(cat);
            return (
              <div
                key={g._id}
                className={`goal-card ${selectedGoal?._id === g._id ? "selected" : ""}`}
                onClick={() => setSelectedGoal(g)}
              >
                <div className="goal-card-top">
                  <span className={`goal-cat-pill gcp-${cat}`}>{cat}</span>
                  <GoalRingSvg value={g.currentValue} size={64} color={color} />
                </div>
                <h3>{g.title}</h3>
                <div className="goal-badges">
                  <span className="badge badge-amber">
                    <Flag size={9} /> High Priority
                  </span>
                  <span className="badge badge-violet">
                    ⚡ Accelerating
                  </span>
                </div>
                <div className="goal-due-row">
                  <Clock3 size={12} />
                  <span>Due in 90 days · Auto-tracked</span>
                </div>
              </div>
            );
          })}

          {filteredGoals.length === 0 && (
            <div className="empty-state" style={{ gridColumn: "1 / -1" }}>
              <Target size={36} />
              <h3>No goals in this category</h3>
              <p>Add a new milestone to start tracking your progress.</p>
            </div>
          )}
        </div>

        {/* Selected Goal Details Panel */}
        <aside className="goal-detail">
          {selectedGoal ? (
            <>
              <div className="goal-detail-header">
                <div className="goal-detail-badges">
                  <span className={`goal-cat-pill gcp-${selectedGoal.category || "personal"}`}>
                    {selectedGoal.category || "personal"}
                  </span>
                  <span className="badge badge-green">Active</span>
                </div>
                <h3 className="goal-detail-title">{selectedGoal.title}</h3>
                <div className="goal-detail-date">
                  <CalendarIcon size={12} /> Q1 Focus Sprint · Target 100%
                </div>
              </div>

              <div className="goal-detail-body">
                <div className="goal-ring-section">
                  <GoalRingSvg
                    value={selectedGoal.currentValue}
                    size={110}
                    color={getCatColor(selectedGoal.category)}
                  />
                  <span className="goal-ring-label">Progress: {selectedGoal.currentValue}% Completed</span>
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleUpdateProgress(selectedGoal._id, -10)}
                    >
                      -10%
                    </button>
                    <button
                      className="btn btn-cyan btn-sm"
                      onClick={() => handleUpdateProgress(selectedGoal._id, 10)}
                    >
                      +10%
                    </button>
                  </div>
                </div>

                <div className="checkin-head">
                  <h4>Quarterly Milestones</h4>
                  <span style={{ fontSize: 11, color: "var(--amber)" }}>● Active Pace</span>
                </div>

                {[
                  { title: "Stage 1 — Research & Definition", pct: 100 },
                  { title: "Stage 2 — Execution & Prototype", pct: selectedGoal.currentValue },
                  { title: "Stage 3 — Review & Ship", pct: 0 }
                ].map((step, idx) => (
                  <div key={idx} className="checkin-row">
                    <CheckCircle2 size={14} color={step.pct === 100 ? "var(--green)" : "var(--muted)"} />
                    <span className="checkin-label">{step.title}</span>
                    <div className="checkin-bar">
                      <i style={{ width: `${step.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="goal-detail-empty">
              <Target size={36} />
              <span>Select a goal to view progress telemetry</span>
            </div>
          )}
        </aside>
      </div>

      {/* Modal: New Goal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Create New Milestone Goal</h3>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleCreateGoal}>
              <div className="modal-body">
                <div className="field">
                  <label className="field-label">Goal Title</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g., Read 12 Engineering Books This Year"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="field-label">Category</label>
                  <select
                    className="select-input"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as GoalItem["category"])}
                  >
                    <option value="career">Career</option>
                    <option value="learning">Learning</option>
                    <option value="fitness">Fitness</option>
                    <option value="personal">Personal</option>
                  </select>
                </div>
              </div>
              <div className="modal-foot">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CALENDAR PAGE (Caelmendor Dashboard Style)
   ═══════════════════════════════════════════════════════════════ */
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvt[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewTab, setViewTab] = useState<"month" | "week" | "day">("month");

  useEffect(() => {
    api.get("/api/v1/productivity/calendar/events")
      .then((res) => setEvents(res.data.data.items || []))
      .catch(() => {});
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const upcomingAgenda = [
    { title: "Architecture Sync", time: "09:00 - 10:30", type: "ed-green" },
    { title: "Design Sprint Review", time: "11:45 - 12:30", type: "ed-violet" },
    { title: "Deep Work Block", time: "13:30 - 16:00", type: "ed-cyan" },
    { title: "Client Delivery Demo", time: "16:30 - 17:15", type: "ed-amber" }
  ];

  return (
    <div>
      <div className="page-title-row">
        <div>
          <span className="eyebrow">TIME ALLOCATION</span>
          <h1>Calendar & Schedule</h1>
        </div>
      </div>

      <div className="cal-layout">
        {/* Side Panel: Mini Cal + Today's Agenda + Time Breakdown */}
        <aside className="cal-side">
          <div className="cal-panel">
            <div className="cal-panel-head">
              <h3>{MONTH_NAMES[month]} {year}</h3>
              <div style={{ display: "flex", gap: 4 }}>
                <button className="cal-mini-nav" onClick={prevMonth}>‹</button>
                <button className="cal-mini-nav" onClick={nextMonth}>›</button>
              </div>
            </div>
            <div className="mini-cal-week">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i}>{d}</span>)}
            </div>
            <div className="mini-cal-grid">
              {Array.from({ length: firstDayIndex }, (_, i) => (
                <div key={`prev-${i}`} className="mini-cal-cell prev-month">
                  {daysInPrevMonth - firstDayIndex + i + 1}
                </div>
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const dayNum = i + 1;
                const isToday =
                  dayNum === new Date().getDate() &&
                  month === new Date().getMonth() &&
                  year === new Date().getFullYear();
                return (
                  <div
                    key={dayNum}
                    className={`mini-cal-cell ${isToday ? "today" : ""}`}
                  >
                    {dayNum}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="cal-panel">
            <div className="cal-panel-head">
              <h3>Today's Focus Agenda</h3>
            </div>
            {upcomingAgenda.map((item, idx) => (
              <div key={idx} className="event-list-item">
                <span className={`event-dot ${item.type}`} />
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.time}</small>
                </div>
              </div>
            ))}
          </div>

          <div className="cal-panel">
            <div className="cal-panel-head">
              <h3>Time Allocation</h3>
            </div>
            {[
              { label: "Engineering & Deep Work", pct: 60, col: "tf-cyan" },
              { label: "Architecture & Review", pct: 25, col: "tf-violet" },
              { label: "Team Sync & Meetings", pct: 15, col: "tf-amber" }
            ].map((r, i) => (
              <div key={i} className="time-row">
                <div className="time-label">
                  <span>{r.label}</span>
                  <strong>{r.pct}%</strong>
                </div>
                <div className="time-bar">
                  <div className={`time-fill ${r.col}`} style={{ width: `${r.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Calendar Month Grid */}
        <div className="cal-main">
          <div className="cal-main-head">
            <h2>{MONTH_NAMES[month]} {year}</h2>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <div className="cal-view-tabs">
                {(["month", "week", "day"] as const).map((tab) => (
                  <button
                    key={tab}
                    className={`cal-vt ${viewTab === tab ? "active" : ""}`}
                    onClick={() => setViewTab(tab)}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
              <div className="cal-nav">
                <button className="cal-nav-btn" onClick={prevMonth}>‹</button>
                <button className="cal-nav-btn" onClick={nextMonth}>›</button>
              </div>
            </div>
          </div>

          <div className="cal-week-row">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="cal-grid">
            {Array.from({ length: firstDayIndex }, (_, i) => (
              <div key={`m-prev-${i}`} className="cal-cell other-month">
                <span className="cal-cell-num">{daysInPrevMonth - firstDayIndex + i + 1}</span>
              </div>
            ))}

            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const isToday =
                day === new Date().getDate() &&
                month === new Date().getMonth() &&
                year === new Date().getFullYear();
              const dayEvents = events.filter((e) => new Date(e.start).getDate() === day);

              return (
                <div key={day} className={`cal-cell ${isToday ? "today" : ""}`}>
                  <span className="cal-cell-num">{day}</span>
                  {dayEvents.slice(0, 2).map((ev) => (
                    <span key={ev._id} className="cal-event-chip cec-violet">
                      {ev.title}
                    </span>
                  ))}
                  {isToday && dayEvents.length === 0 && (
                    <span className="cal-event-chip cec-cyan">Deep Work Block</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   AI ASSISTANT (Lumina-inspired Dark Glass Chat)
   ═══════════════════════════════════════════════════════════════ */
interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  time: string;
  actions?: Array<{ type: string; success: boolean; message: string }>;
}

function Assistant() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Hello! I am **ZenScail Lumina**, your personal intelligence assistant. I have live access to your active tasks, milestone goals, and notebook. How can I assist you with planning your schedule today?",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMsg = {
      role: "user",
      content: textToSend.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setAiError(null);

    try {
      const res = await api.post("/api/v1/ai/chat", { message: userMsg.content });
      const assistantMsg: ChatMsg = {
        role: "assistant",
        content: res.data.data.message,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        actions: res.data.data.actions || []
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const errorMsg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        "The AI provider request encountered an error.";

      setAiError(errorMsg);

      // Smart resilient fallback so the user always has a responsive assistant
      const fallbackReply = `**Note:** The backend AI provider reported: *${errorMsg}*.\n\n` +
        `💡 **Tip:** You can configure a free **Groq API key** (\`AI_PROVIDER=groq\`) or **Gemini API key** in \`backend/.env\`.\n\n` +
        `In the meantime, here is a structured productivity plan based on your workspace:\n` +
        `1. **Focus on high-leverage tasks:** Tackle high and urgent priority items during your morning peak focus hours.\n` +
        `2. **Check-in on active goals:** Maintain momentum on your quarterly milestones with small daily increments.\n` +
        `3. **Clear open loops:** Review your backlog and mark completed items in the Kanban view.`;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: fallbackReply,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "Add task: Prepare tomorrow's presentation",
    "Complete the presentation task",
    "Plan my deep work day",
    "What tasks should I prioritize first?",
    "Break down my DBMS assignment into milestones",
    "Summarize my active goals & current pace"
  ];

  return (
    <div className="assistant-shell">
      {/* Lumina Chat Sidebar */}
      <aside className="chat-sidebar">
        <div className="chat-sidebar-top">
          <div className="chat-sidebar-logo">
            <div className="chat-sidebar-logo-mark">
              <Bot size={20} />
            </div>
            <span className="chat-sidebar-logo-name">LUMINA AI</span>
          </div>

          <div className="input-icon-wrap chat-search">
            <Search size={14} className="input-icon" />
            <input className="input" style={{ height: 34, fontSize: 12 }} placeholder="Search channels..." />
          </div>
        </div>

        <span className="chat-contacts-label">Connected Channels</span>
        <div className="chat-contact-list">
          <div className="chat-contact-item active">
            <div className="contact-avatar-wrap">
              <div className="contact-avatar ai-avatar">
                <Bot size={18} />
              </div>
              <div className="contact-online-dot" />
            </div>
            <div className="contact-info">
              <strong>ZenScail Lumina</strong>
              <small>Workspace Copilot · Online</small>
            </div>
          </div>

          <div className="chat-contact-item">
            <div className="contact-avatar-wrap">
              <div className="contact-avatar">D</div>
            </div>
            <div className="contact-info">
              <strong>Daily Planner Bot</strong>
              <small>Morning briefing generated</small>
            </div>
            <span className="contact-time">9:00 AM</span>
          </div>

          <div className="chat-contact-item">
            <div className="contact-avatar-wrap">
              <div className="contact-avatar">S</div>
            </div>
            <div className="contact-info">
              <strong>Sprint Coordinator</strong>
              <small>Sprint 12 backlog review</small>
            </div>
            <span className="contact-time">Yesterday</span>
          </div>
        </div>

        <div className="chat-status">
          <div className="status-dot" />
          <span className="status-text">Workspace Connected</span>
        </div>
      </aside>

      {/* Main Chat Conversation */}
      <div className="chat-main">
        <div className="chat-header">
          <div className="chat-header-left">
            <div className="chat-header-avatar">
              <Bot size={18} />
            </div>
            <div className="chat-header-info">
              <strong>ZenScail Lumina Assistant</strong>
              <small>Live Context Synced · Ultra-Low Latency</small>
            </div>
          </div>
          <div className="chat-header-actions">
            <button className="btn-icon" title="Voice Channel"><Phone size={16} /></button>
            <button className="btn-icon" title="Video Meeting"><Video size={16} /></button>
          </div>
        </div>

        {/* Message Stream */}
        <div className="chat-messages">
          {messages.map((m, idx) => (
            <div key={idx} className={`chat-msg ${m.role}`}>
              <div className={`msg-avatar ${m.role === "assistant" ? "ai" : "usr"}`}>
                {m.role === "assistant" ? <Bot size={16} /> : "U"}
              </div>
              <div className="msg-bubble-wrap">
                <div className={`msg-bubble ${m.role}`}>
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
                {m.actions && m.actions.length > 0 && (
                  <div className="agent-action-list">
                    {m.actions.map((action, actionIdx) => (
                      <span
                        key={`${action.type}-${actionIdx}`}
                        className={`agent-action-status ${action.success ? "success" : "failed"}`}
                      >
                        {action.success ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                        {action.message}
                      </span>
                    ))}
                  </div>
                )}
                <span className="msg-time">{m.time}</span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-msg assistant">
              <div className="msg-avatar ai"><Bot size={16} /></div>
              <div className="typing-bubble">
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            </div>
          )}

          {/* Quick Suggestions when conversation is fresh */}
          {messages.length <= 2 && (
            <div className="chat-welcome-view">
              <div className="chat-welcome-icon">
                <Sparkles size={28} />
              </div>
              <h2>How can I empower your focus today?</h2>
              <p>Click any prompt below or type your custom productivity instruction:</p>
              <div className="suggestion-chips">
                {suggestions.map((s, i) => (
                  <button key={i} className="suggestion-chip" onClick={() => handleSend(s)}>
                    <span>{s}</span>
                    <ArrowRight size={13} color="var(--cyan)" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {aiError && (
          <div className="ai-error-banner">
            <AlertCircle size={16} />
            <span>AI notice: {aiError}. Provided graceful fallback plan above.</span>
          </div>
        )}

        {/* Input Bar */}
        <div className="chat-input-area">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="chat-input-row"
          >
            <textarea
              rows={1}
              placeholder="Ask ZenScail to plan your sprint, triage tasks, or draft documentation..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <div className="chat-input-actions">
              <button type="button" className="chat-input-action" title="Add Emoji">
                <Smile size={16} />
              </button>
              <button type="button" className="chat-input-action" title="Attach file">
                <Paperclip size={16} />
              </button>
              <button type="button" className="chat-input-action" title="Voice Input">
                <Mic size={16} />
              </button>
              <button type="submit" className="chat-send" disabled={!input.trim() || loading}>
                <Send size={15} />
              </button>
            </div>
          </form>
          <div className="chat-hint">
            ZenScail Lumina analyzes tasks, goals, and notes contextually. Shift+Enter for new line.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SETTINGS PAGE (Glassmorphism Profile & Engine Preferences)
   ═══════════════════════════════════════════════════════════════ */
function Settings({ user, onUpdateUser }: { user: User | null; onUpdateUser: (u: User) => void }) {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [timezone, setTimezone] = useState(user?.preferences?.timezone || "Asia/Kolkata");
  const [theme, setTheme] = useState(user?.preferences?.theme || "dark");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setTimezone(user.preferences?.timezone || "Asia/Kolkata");
      setTheme(user.preferences?.theme || "dark");
    }
  }, [user]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.patch("/api/v1/auth/me", {
        name,
        preferences: { timezone, theme }
      });
      document.documentElement.dataset.theme = theme;
      onUpdateUser(res.data.data.user);
      setSaved(true);
      showToast("Settings saved successfully", "success");
      setTimeout(() => setSaved(false), 3000);
    } catch {
      showToast("Failed to save settings", "error");
    }
  };

  return (
    <div>
      <div className="page-title-row">
        <div>
          <span className="eyebrow">CONFIGURATION</span>
          <h1>Account & System Settings</h1>
        </div>
      </div>

      <div className="settings-layout">
        {/* Sidebar Avatar Card */}
        <div className="settings-sidebar">
          <div className="settings-sidebar-top">
            <div className="settings-avatar">
              <UserRound size={36} />
            </div>
            <h3>{name || "Your Profile"}</h3>
            <p>{email}</p>
            <span className="badge badge-cyan" style={{ marginTop: 8 }}>
              ZenScail Pro Subscriber
            </span>
          </div>
          <div className="settings-nav">
            <button className="settings-nav-item active">
              <UserRound size={15} /> General Profile
            </button>
            <button className="settings-nav-item">
              <Cpu size={15} /> AI Model & Engine
            </button>
            <button className="settings-nav-item">
              <ShieldCheck size={15} /> Security & Passwords
            </button>
          </div>
        </div>

        {/* Content Settings */}
        <div className="settings-content">
          <form onSubmit={handleSave} className="settings-section">
            <div className="settings-section-head">
              <h2>Profile Details</h2>
              <p>Manage your public identity, time alignment, and appearance mode.</p>
            </div>
            <div className="settings-section-body">
              <div className="settings-grid-2">
                <div className="field">
                  <label className="field-label">Display Name</label>
                  <input
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label className="field-label">Email Address</label>
                  <input className="input" value={email} disabled />
                </div>
              </div>

              <div className="settings-grid-2">
                <div className="field">
                  <label className="field-label">System Timezone</label>
                  <select
                    className="select-input"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC / GMT</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                    <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                    <option value="Europe/London">Europe/London (BST)</option>
                  </select>
                </div>

                <div className="field">
                  <label className="field-label">Visual Theme</label>
                  <select
                    className="select-input"
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                  >
                    <option value="dark">Deep Space Dark (Recommended)</option>
                    <option value="light">Crisp Light</option>
                    <option value="system">System Preference</option>
                  </select>
                </div>
              </div>

              <div className="settings-save-row">
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Changes
                </button>
                {saved && (
                  <span className="save-status">
                    <Check size={14} /> Saved to cloud
                  </span>
                )}
              </div>
            </div>
          </form>

          {/* AI Provider Info Box */}
          <div className="settings-section">
            <div className="settings-section-head">
              <h2>AI Intelligence Engine</h2>
              <p>Configure which LLM provider drives your Lumina Copilot.</p>
            </div>
            <div className="settings-section-body">
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}>
                <span className="badge badge-violet">Gemini 2.5 Flash</span>
                <span className="badge badge-cyan">Groq Llama 3.3 70B</span>
              </div>
              <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.6 }}>
                ZenScail supports both Google Gemini and high-speed Groq API backends. Configure your preferred keys in
                <code>backend/.env</code> with <code>AI_PROVIDER=gemini</code> or <code>AI_PROVIDER=groq</code> and <code>GROQ_API_KEY</code>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN APP ROUTER & ENTRY
   ═══════════════════════════════════════════════════════════════ */
export default function PremiumApp() {
  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/app/*" element={<AppShell />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
