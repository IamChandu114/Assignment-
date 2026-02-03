import React, { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

const emptyTask = {
  title: "",
  description: "",
  completed: false,
};

function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [profileForm, setProfileForm] = useState({ name: "", email: "" });
  const [tasks, setTasks] = useState([]);
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [flash, setFlash] = useState(null);
  const [serverError, setServerError] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [savingTask, setSavingTask] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [taskErrors, setTaskErrors] = useState({});
  const [profileErrors, setProfileErrors] = useState({});

  const handleAuthError = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, tasksRes] = await Promise.all([
          API.get("/users/me"),
          API.get("/tasks"),
        ]);
        setProfile(profileRes.data);
        setProfileForm({
          name: profileRes.data.name || "",
          email: profileRes.data.email || "",
        });
        setTasks(tasksRes.data || []);
      } catch (err) {
        if (err.response?.status === 401) {
          handleAuthError();
          return;
        }
        setServerError(err.response?.data?.message || "Failed to load dashboard data");
      } finally {
        setLoadingProfile(false);
        setLoadingTasks(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (!flash) return;
    const timeout = setTimeout(() => setFlash(null), 3000);
    return () => clearTimeout(timeout);
  }, [flash]);

  const filteredTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesQuery =
        !normalizedQuery ||
        task.title.toLowerCase().includes(normalizedQuery) ||
        (task.description || "").toLowerCase().includes(normalizedQuery);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "done" && task.completed) ||
        (statusFilter === "open" && !task.completed);
      return matchesQuery && matchesStatus;
    });
  }, [tasks, query, statusFilter]);

  const validateTask = () => {
    const next = {};
    if (!taskForm.title.trim()) {
      next.title = "Title is required";
    } else if (taskForm.title.trim().length < 3) {
      next.title = "Title must be at least 3 characters";
    }
    setTaskErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateProfile = () => {
    const next = {};
    if (!profileForm.name.trim()) {
      next.name = "Name is required";
    }
    if (!profileForm.email.trim()) {
      next.email = "Email is required";
    }
    setProfileErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleTaskSubmit = async (event) => {
    event.preventDefault();
    setServerError("");
    if (!validateTask()) return;

    try {
      setSavingTask(true);
      if (editingId) {
        const res = await API.put(`/tasks/${editingId}`, {
          title: taskForm.title.trim(),
          description: taskForm.description.trim(),
          completed: taskForm.completed,
        });
        setTasks((prev) => prev.map((task) => (task._id === editingId ? res.data : task)));
        setFlash({ type: "success", message: "Task updated successfully" });
      } else {
        const res = await API.post("/tasks", {
          title: taskForm.title.trim(),
          description: taskForm.description.trim(),
        });
        setTasks((prev) => [res.data, ...prev]);
        setFlash({ type: "success", message: "Task created successfully" });
      }
      setTaskForm(emptyTask);
      setEditingId(null);
      setTaskErrors({});
    } catch (err) {
      if (err.response?.status === 401) {
        handleAuthError();
        return;
      }
      setServerError(err.response?.data?.message || "Unable to save task");
    } finally {
      setSavingTask(false);
    }
  };

  const handleTaskEdit = (task) => {
    setEditingId(task._id);
    setTaskForm({
      title: task.title || "",
      description: task.description || "",
      completed: Boolean(task.completed),
    });
  };

  const handleTaskDelete = async (taskId) => {
    setServerError("");
    try {
      await API.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((task) => task._id !== taskId));
      setFlash({ type: "success", message: "Task deleted" });
    } catch (err) {
      if (err.response?.status === 401) {
        handleAuthError();
        return;
      }
      setServerError(err.response?.data?.message || "Unable to delete task");
    }
  };

  const handleToggle = async (task) => {
    try {
      const res = await API.put(`/tasks/${task._id}`, { completed: !task.completed });
      setTasks((prev) => prev.map((item) => (item._id === task._id ? res.data : item)));
    } catch (err) {
      if (err.response?.status === 401) {
        handleAuthError();
        return;
      }
      setServerError(err.response?.data?.message || "Unable to update task");
    }
  };

  const handleProfileUpdate = async (event) => {
    event.preventDefault();
    setServerError("");
    if (!validateProfile()) return;

    try {
      setSavingProfile(true);
      const res = await API.put("/users/me", {
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
      });
      setProfile(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
      setFlash({ type: "success", message: "Profile updated successfully" });
    } catch (err) {
      if (err.response?.status === 401) {
        handleAuthError();
        return;
      }
      setServerError(err.response?.data?.message || "Unable to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="page">
      <div className="container">
        <div className="d-flex flex-column flex-lg-row align-items-start align-items-lg-center justify-content-between mb-4">
          <div>
            <span className="pill">PrimeTrade Dashboard</span>
            <h1 className="brand-title display-6 mt-2 mb-0">Welcome back</h1>
            <p className="muted mb-0">Track tasks, update your profile, and stay on top.</p>
          </div>
          <button className="btn btn-outline-dark mt-3 mt-lg-0" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {flash && (
          <div className={`alert alert-${flash.type === "success" ? "success" : "danger"}`}>
            {flash.message}
          </div>
        )}
        {serverError && <div className="alert alert-danger">{serverError}</div>}

        <div className="row g-4">
          <div className="col-lg-4">
            <div className="glass-card p-4 fade-up" style={{ animationDelay: "0.05s" }}>
              <h2 className="brand-title h5 mb-3">Profile</h2>
              {loadingProfile ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-secondary" role="status" />
                </div>
              ) : (
                <>
                  <div className="mb-3">
                    <div className="fw-semibold">{profile?.name || "Name unavailable"}</div>
                    <div className="muted">{profile?.email || "Email unavailable"}</div>
                  </div>

                  <form onSubmit={handleProfileUpdate} noValidate>
                    <div className="mb-3">
                      <label className="form-label">Name</label>
                      <input
                        className={`form-control ${profileErrors.name ? "is-invalid" : ""}`}
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                      />
                      {profileErrors.name && (
                        <div className="invalid-feedback">{profileErrors.name}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className={`form-control ${profileErrors.email ? "is-invalid" : ""}`}
                        value={profileForm.email}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                        }
                      />
                      {profileErrors.email && (
                        <div className="invalid-feedback">{profileErrors.email}</div>
                      )}
                    </div>

                    <button className="btn btn-accent w-100" disabled={savingProfile} type="submit">
                      {savingProfile ? "Saving..." : "Update Profile"}
                    </button>
                  </form>
                </>
              )}
            </div>

            <div className="glass-card p-4 mt-4 fade-up" style={{ animationDelay: "0.1s" }}>
              <h2 className="brand-title h5 mb-3">{editingId ? "Edit task" : "New task"}</h2>
              <form onSubmit={handleTaskSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label">Title</label>
                  <input
                    className={`form-control ${taskErrors.title ? "is-invalid" : ""}`}
                    value={taskForm.title}
                    onChange={(e) => setTaskForm((prev) => ({ ...prev, title: e.target.value }))}
                  />
                  {taskErrors.title && <div className="invalid-feedback">{taskErrors.title}</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={taskForm.description}
                    onChange={(e) =>
                      setTaskForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                  />
                </div>

                {editingId && (
                  <div className="form-check mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="completedCheck"
                      checked={taskForm.completed}
                      onChange={(e) =>
                        setTaskForm((prev) => ({ ...prev, completed: e.target.checked }))
                      }
                    />
                    <label className="form-check-label" htmlFor="completedCheck">
                      Mark as completed
                    </label>
                  </div>
                )}

                <button className="btn btn-accent w-100" disabled={savingTask} type="submit">
                  {savingTask
                    ? "Saving..."
                    : editingId
                      ? "Update Task"
                      : "Create Task"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100 mt-2"
                    onClick={() => {
                      setEditingId(null);
                      setTaskForm(emptyTask);
                      setTaskErrors({});
                    }}
                  >
                    Cancel edit
                  </button>
                )}
              </form>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="glass-card p-4 fade-up" style={{ animationDelay: "0.15s" }}>
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3">
                <div>
                  <h2 className="brand-title h5 mb-1">Your tasks</h2>
                  <p className="muted mb-0">Search, filter, and keep momentum.</p>
                </div>
                <div className="d-flex flex-column flex-sm-row gap-2">
                  <input
                    className="form-control"
                    placeholder="Search by title or description"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All</option>
                    <option value="open">Open</option>
                    <option value="done">Completed</option>
                  </select>
                </div>
              </div>

              {loadingTasks ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-secondary" role="status" />
                </div>
              ) : (
                <div className="d-grid gap-3">
                  {filteredTasks.length === 0 ? (
                    <div className="text-center py-5 muted">No tasks match this filter.</div>
                  ) : (
                    filteredTasks.map((task) => (
                      <div
                        key={task._id}
                        className={`task-item ${task.completed ? "completed" : ""}`}
                      >
                        <div className="d-flex align-items-start justify-content-between gap-3">
                          <div>
                            <div className="fw-semibold">{task.title}</div>
                            <div className="muted small">
                              {task.description || "No description provided"}
                            </div>
                            <div className="mt-2">
                              <span className="pill">
                                {task.completed ? "Completed" : "In progress"}
                              </span>
                            </div>
                          </div>
                          <div className="d-flex flex-column gap-2">
                            <button
                              className="btn btn-sm btn-outline-dark"
                              onClick={() => handleTaskEdit(task)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleTaskDelete(task._id)}
                            >
                              Delete
                            </button>
                            <button
                              className="btn btn-sm btn-outline-success"
                              onClick={() => handleToggle(task)}
                            >
                              {task.completed ? "Mark open" : "Mark done"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
