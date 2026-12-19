
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  Clock,
  CalendarDays,
  Search,
  Plus,
  LogOut,
  User,
  Settings,
  Trash2,
  Edit,
  Check,
  X,
  ListTodo,
  AlertCircle,
  Lock,
  Mail,
  Menu
} from "lucide-react";

import api from "./api";

function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    dueAt: ""
  });

  const [editingId, setEditingId] = useState(null);
  const [showTaskForm, setShowTaskForm] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [activePage, setActivePage] = useState("dashboard");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: ""
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: ""
  });

  const [menuOpen, setMenuOpen] = useState(false);

  function showMessage(text) {
    setMessage(text);
    setError("");
    setTimeout(() => setMessage(""), 3000);
  }

  function showError(text) {
    setError(text);
    setMessage("");
    setTimeout(() => setError(""), 4000);
  }

  // Check existing login session
  useEffect(() => {
    async function checkLogin() {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
        setProfileForm({
          name: response.data.user.name,
          email: response.data.user.email
        });
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkLogin();
  }, []);

  // Load tasks whenever user logs in
  useEffect(() => {
    if (user) {
      loadTasks();
    } else {
      setTasks([]);
    }
  }, [user]);

  async function loadTasks() {
    try {
      const response = await api.get("/tasks");
      setTasks(response.data.tasks);
    } catch (err) {
      showError(
        err.response?.data?.message || "Unable to load tasks."
      );
    }
  }

  // Login and registration
  async function handleAuth(event) {
    event.preventDefault();

    try {
      const endpoint =
        authMode === "login"
          ? "/auth/login"
          : "/auth/register";

      const response = await api.post(endpoint, authForm);

      localStorage.setItem("token", response.data.token);

      setUser(response.data.user);

      setProfileForm({
        name: response.data.user.name,
        email: response.data.user.email
      });

      setAuthForm({
        name: "",
        email: "",
        password: ""
      });

      showMessage(
        authMode === "login"
          ? "Welcome back!"
          : "Account created successfully!"
      );
    } catch (err) {
      showError(
        err.response?.data?.message || "Authentication failed."
      );
    }
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
    setTasks([]);
    setActivePage("dashboard");
    setAuthMode("login");
    showMessage("Logged out successfully.");
  }

  // Open task form
  function openNewTask() {
    setEditingId(null);

    setTaskForm({
      title: "",
      description: "",
      priority: "Medium",
      dueAt: ""
    });

    setShowTaskForm(true);
  }

  // Open edit task form
  function openEditTask(task) {
    setEditingId(task._id);

    setTaskForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      dueAt: task.dueAt
        ? new Date(task.dueAt).toISOString().slice(0, 16)
        : ""
    });

    setShowTaskForm(true);
  }

  // Add or update task
  async function handleTaskSubmit(event) {
    event.preventDefault();

    try {
      const payload = {
        ...taskForm,
        dueAt: taskForm.dueAt
          ? new Date(taskForm.dueAt).toISOString()
          : null
      };

      if (editingId) {
        await api.put(`/tasks/${editingId}`, payload);
        showMessage("Task updated successfully.");
      } else {
        await api.post("/tasks", payload);
        showMessage("Task created successfully.");
      }

      setShowTaskForm(false);
      setEditingId(null);

      setTaskForm({
        title: "",
        description: "",
        priority: "Medium",
        dueAt: ""
      });

      await loadTasks();
    } catch (err) {
      showError(
        err.response?.data?.message || "Unable to save task."
      );
    }
  }

  // Complete or reopen task
  async function toggleTask(id) {
    try {
      await api.patch(`/tasks/${id}/toggle`);
      await loadTasks();
    } catch (err) {
      showError(
        err.response?.data?.message || "Unable to update task."
      );
    }
  }

  // Delete task
  async function deleteTask(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/tasks/${id}`);
      showMessage("Task deleted successfully.");
      await loadTasks();
    } catch (err) {
      showError(
        err.response?.data?.message || "Unable to delete task."
      );
    }
  }

  // Update profile
  async function handleProfileUpdate(event) {
    event.preventDefault();

    try {
      const response = await api.put(
        "/users/profile",
        profileForm
      );

      setUser(response.data.user);

      showMessage("Profile updated successfully.");
    } catch (err) {
      showError(
        err.response?.data?.message || "Profile update failed."
      );
    }
  }

  // Change password
  async function handlePasswordChange(event) {
    event.preventDefault();

    try {
      await api.put("/users/password", passwordForm);

      setPasswordForm({
        currentPassword: "",
        newPassword: ""
      });

      showMessage("Password changed successfully.");
    } catch (err) {
      showError(
        err.response?.data?.message || "Password change failed."
      );
    }
  }

  const now = new Date();

  const pendingTasks = tasks.filter(
    (task) => !task.completed
  );

  const completedTasks = tasks.filter(
    (task) => task.completed
  );

  const overdueTasks = pendingTasks.filter(
    (task) => task.dueAt && new Date(task.dueAt) < now
  );

  const upcomingTasks = pendingTasks.filter(
    (task) =>
      task.dueAt &&
      new Date(task.dueAt) >= now &&
      new Date(task.dueAt) <=
        new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        (task.description || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        filter === "all" ||
        (filter === "pending" && !task.completed) ||
        (filter === "completed" && task.completed) ||
        (filter === "overdue" &&
          !task.completed &&
          task.dueAt &&
          new Date(task.dueAt) < now);

      const matchesPriority =
        priorityFilter === "all" ||
        task.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [tasks, search, filter, priorityFilter]);

  function formatDate(date) {
    if (!date) return "No due date";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <h3>Loading TaskFlow...</h3>
      </div>
    );
  }

  // Login and registration screen
  if (!user) {
    return (
      <div className="auth-page">
        <div className="auth-decoration decoration-one"></div>
        <div className="auth-decoration decoration-two"></div>

        <div className="auth-card">
          <div className="brand-logo">
            <ListTodo size={30} />
          </div>

          <h1>TaskFlow</h1>

          <p className="auth-subtitle">
            Organize your work. Achieve your goals.
          </p>

          <div className="auth-tabs">
            <button
              className={authMode === "login" ? "active" : ""}
              onClick={() => setAuthMode("login")}
            >
              Login
            </button>

            <button
              className={authMode === "register" ? "active" : ""}
              onClick={() => setAuthMode("register")}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth}>
            {authMode === "register" && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={authForm.name}
                  onChange={(e) =>
                    setAuthForm({
                      ...authForm,
                      name: e.target.value
                    })
                  }
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({
                    ...authForm,
                    email: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter password"
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({
                    ...authForm,
                    password: e.target.value
                  })
                }
                required
              />
            </div>

            <button className="primary-btn full-btn" type="submit">
              {authMode === "login"
                ? "Login to Account"
                : "Create Account"}
            </button>
          </form>

          {error && <div className="alert error">{error}</div>}
          {message && <div className="alert success">{message}</div>}

          <p className="auth-footer">
            Your personal productivity workspace.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-logo small-logo">
            <ListTodo size={23} />
          </div>
          <span>TaskFlow</span>
        </div>

        <div className="sidebar-label">MENU</div>

        <button
          className={`nav-item ${
            activePage === "dashboard" ? "selected" : ""
          }`}
          onClick={() => {
            setActivePage("dashboard");
            setMenuOpen(false);
          }}
        >
          <LayoutDashboard size={19} />
          Dashboard
        </button>

        <button
          className={`nav-item ${
            activePage === "tasks" ? "selected" : ""
          }`}
          onClick={() => {
            setActivePage("tasks");
            setMenuOpen(false);
          }}
        >
          <CheckSquare size={19} />
          My Tasks
        </button>

        <button
          className={`nav-item ${
            activePage === "profile" ? "selected" : ""
          }`}
          onClick={() => {
            setActivePage("profile");
            setMenuOpen(false);
          }}
        >
          <Settings size={19} />
          Settings
        </button>

        <div className="sidebar-bottom">
          <div className="user-mini">
            <div className="avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu size={23} />
          </button>

          <div>
            <span className="topbar-small">WORKSPACE</span>
            <h2>
              {activePage === "dashboard"
                ? "Dashboard"
                : activePage === "tasks"
                ? "My Tasks"
                : "Account Settings"}
            </h2>
          </div>

          <button className="profile-button">
            <div className="avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <span>{user.name}</span>
          </button>
        </header>

        <div className="content-area">
          {message && <div className="alert success">{message}</div>}
          {error && <div className="alert error">{error}</div>}

          {activePage === "dashboard" && (
            <>
              <section className="welcome-banner">
                <div>
                  <span className="welcome-tag">
                    YOUR PERSONAL WORKSPACE
                  </span>

                  <h1>
                    Hello, {user.name.split(" ")[0]}! 👋
                  </h1>

                  <p>
                    Stay organized and make today productive.
                  </p>

                  <button
                    className="banner-btn"
                    onClick={openNewTask}
                  >
                    <Plus size={18} />
                    Create New Task
                  </button>
                </div>

                <div className="banner-icon">
                  <CheckSquare size={90} />
                </div>
              </section>

              <section className="stats-grid">
                <StatCard
                  icon={<ListTodo />}
                  title="Total Tasks"
                  value={tasks.length}
                  color="purple"
                />

                <StatCard
                  icon={<Clock />}
                  title="Pending"
                  value={pendingTasks.length}
                  color="orange"
                />

                <StatCard
                  icon={<Check />}
                  title="Completed"
                  value={completedTasks.length}
                  color="green"
                />

                <StatCard
                  icon={<AlertCircle />}
                  title="Overdue"
                  value={overdueTasks.length}
                  color="red"
                />
              </section>

              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Recent Tasks</h2>
                    <p>Your latest tasks and activities</p>
                  </div>

                  <button
                    className="text-btn"
                    onClick={() => setActivePage("tasks")}
                  >
                    View All
                  </button>
                </div>

                <TaskList
                  tasks={tasks.slice(0, 5)}
                  onToggle={toggleTask}
                  onEdit={openEditTask}
                  onDelete={deleteTask}
                  formatDate={formatDate}
                />
              </section>

              <section className="upcoming-card">
                <div className="upcoming-icon">
                  <CalendarDays size={22} />
                </div>

                <div>
                  <h3>Upcoming This Week</h3>
                  <p>
                    You have {upcomingTasks.length} upcoming task
                    {upcomingTasks.length === 1 ? "" : "s"}.
                  </p>
                </div>
              </section>
            </>
          )}

          {activePage === "tasks" && (
            <section className="dashboard-section">
              <div className="section-heading">
                <div>
                  <h2>Manage Your Tasks</h2>
                  <p>Organize, search and track your work.</p>
                </div>

                <button className="primary-btn" onClick={openNewTask}>
                  <Plus size={18} />
                  Add Task
                </button>
              </div>

              <div className="filter-bar">
                <div className="search-box">
                  <Search size={18} />
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">All Tasks</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="overdue">Overdue</option>
                </select>

                <select
                  value={priorityFilter}
                  onChange={(e) =>
                    setPriorityFilter(e.target.value)
                  }
                >
                  <option value="all">All Priorities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <TaskList
                tasks={filteredTasks}
                onToggle={toggleTask}
                onEdit={openEditTask}
                onDelete={deleteTask}
                formatDate={formatDate}
              />
            </section>
          )}

          {activePage === "profile" && (
            <div className="settings-grid">
              <section className="settings-card">
                <div className="settings-heading">
                  <User size={22} />
                  <div>
                    <h2>Profile Information</h2>
                    <p>Update your personal details.</p>
                  </div>
                </div>

                <form onSubmit={handleProfileUpdate}>
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          name: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          email: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <button className="primary-btn" type="submit">
                    Save Changes
                  </button>
                </form>
              </section>

              <section className="settings-card">
                <div className="settings-heading">
                  <Lock size={22} />
                  <div>
                    <h2>Change Password</h2>
                    <p>Keep your account secure.</p>
                  </div>
                </div>

                <form onSubmit={handlePasswordChange}>
                  <div className="form-group">
                    <label>Current Password</label>
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          currentPassword: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      minLength="6"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <button className="primary-btn" type="submit">
                    Change Password
                  </button>
                </form>
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Task Modal */}
      {showTaskForm && (
        <div
          className="modal-overlay"
          onClick={() => setShowTaskForm(false)}
        >
          <div
            className="task-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Task" : "Create New Task"}
                </h2>
                <p>Enter your task details below.</p>
              </div>

              <button
                className="icon-btn"
                onClick={() => setShowTaskForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleTaskSubmit}>
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  placeholder="What do you need to do?"
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm({
                      ...taskForm,
                      title: e.target.value
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Add task details..."
                  rows="4"
                  value={taskForm.description}
                  onChange={(e) =>
                    setTaskForm({
                      ...taskForm,
                      description: e.target.value
                    })
                  }
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) =>
                      setTaskForm({
                        ...taskForm,
                        priority: e.target.value
                      })
                    }
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Due Date & Time</label>
                  <input
                    type="datetime-local"
                    value={taskForm.dueAt}
                    onChange={(e) =>
                      setTaskForm({
                        ...taskForm,
                        dueAt: e.target.value
                      })
                    }
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setShowTaskForm(false)}
                >
                  Cancel
                </button>

                <button className="primary-btn" type="submit">
                  {editingId ? "Update Task" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Statistics card
function StatCard({ icon, title, value, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        {icon}
      </div>

      <div>
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

// Reusable task list
function TaskList({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  formatDate
}) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <ListTodo size={34} />
        </div>

        <h3>No tasks found</h3>
        <p>Your tasks will appear here when you add them.</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div
          className={`task-card ${
            task.completed ? "completed-task" : ""
          }`}
          key={task._id}
        >
          <button
            className={`task-check ${
              task.completed ? "checked" : ""
            }`}
            onClick={() => onToggle(task._id)}
            title="Complete or reopen"
          >
            {task.completed && <Check size={16} />}
          </button>

          <div className="task-details">
            <h3>{task.title}</h3>

            {task.description && (
              <p>{task.description}</p>
            )}

            <div className="task-meta">
              <span className={`priority ${task.priority.toLowerCase()}`}>
                {task.priority} Priority
              </span>

              <span className="task-date">
                <CalendarDays size={14} />
                {formatDate(task.dueAt)}
              </span>

              {task.completed && (
                <span className="completed-label">
                  Completed
                </span>
              )}
            </div>
          </div>

          <div className="task-actions">
            <button
              className="icon-btn"
              onClick={() => onEdit(task)}
              title="Edit task"
            >
              <Edit size={17} />
            </button>

            <button
              className="icon-btn delete-icon"
              onClick={() => onDelete(task._id)}
              title="Delete task"
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default App;
