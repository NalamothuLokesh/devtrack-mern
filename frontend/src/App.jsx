import { useCallback, useEffect, useState } from "react";
import { createTask, deleteTask, fetchTasks, updateTask } from "./api";

const STATUS_OPTIONS = ["Todo", "In Progress", "Done"];
const PRIORITY_OPTIONS = ["Low", "Medium", "High"];

function getErrorMessage(error, fallback) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.request) {
    return "Cannot reach the DevTrack server. Make sure the backend is running on port 5000.";
  }
  return fallback;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState("");

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Filter state
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Track in-flight row updates/deletes by task ID
  const [busyTaskIds, setBusyTaskIds] = useState({});

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setErrorBanner("");

    try {
      const data = await fetchTasks(statusFilter, priorityFilter);
      setTasks(data);
    } catch (error) {
      setErrorBanner(getErrorMessage(error, "Failed to load tasks."));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const setTaskBusy = (id, isBusy) => {
    setBusyTaskIds((prev) => {
      if (!isBusy) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: true };
    });
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setFormError("");
    setErrorBanner("");

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      setFormError("Please enter a task title.");
      return;
    }

    if (trimmedTitle.length > 80) {
      setFormError("Title must be 80 characters or fewer.");
      return;
    }

    if (trimmedDescription.length > 300) {
      setFormError("Description must be 300 characters or fewer.");
      return;
    }

    setSubmitting(true);

    try {
      const created = await createTask({
        title: trimmedTitle,
        description: trimmedDescription,
        priority,
      });

      setTitle("");
      setDescription("");
      setPriority("Medium");

      const matchesStatus =
        statusFilter === "All" || created.status === statusFilter;
      const matchesPriority =
        priorityFilter === "All" || created.priority === priorityFilter;

      if (matchesStatus && matchesPriority) {
        setTasks((prev) => [created, ...prev]);
      } else {
        setStatusFilter("All");
        setPriorityFilter("All");
      }
    } catch (error) {
      setErrorBanner(getErrorMessage(error, "Failed to create task."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    setErrorBanner("");
    setTaskBusy(taskId, true);

    try {
      const updated = await updateTask(taskId, { status: nextStatus });

      if (statusFilter !== "All" && updated.status !== statusFilter) {
        setTasks((prev) => prev.filter((task) => task._id !== taskId));
      } else {
        setTasks((prev) =>
          prev.map((task) => (task._id === taskId ? updated : task))
        );
      }
    } catch (error) {
      setErrorBanner(getErrorMessage(error, "Failed to update task status."));
    } finally {
      setTaskBusy(taskId, false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    setErrorBanner("");
    setTaskBusy(taskId, true);

    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((task) => task._id !== taskId));
    } catch (error) {
      setErrorBanner(getErrorMessage(error, "Failed to delete task."));
    } finally {
      setTaskBusy(taskId, false);
    }
  };

  const hasActiveFilters = statusFilter !== "All" || priorityFilter !== "All";

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>DevTrack</h1>
        <p className="subtitle">
          Lightweight task and bug tracker for small engineering teams.
        </p>
      </header>

      {errorBanner && (
        <div className="error-banner" role="alert">
          <span>{errorBanner}</span>
          <div className="error-banner-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={loadTasks}
              disabled={loading}
            >
              Retry
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setErrorBanner("")}
              aria-label="Dismiss error"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <section className="card form-card" aria-label="Create task">
        <form onSubmit={handleCreateTask} noValidate>
          <div className="form-grid">
            <div className="field field-title">
              <label htmlFor="task-title">Title</label>
              <input
                id="task-title"
                type="text"
                placeholder="e.g., Fix login redirect loop on Safari"
                value={title}
                maxLength={80}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError("");
                }}
                disabled={submitting}
              />
            </div>

            <div className="field field-priority">
              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                disabled={submitting}
              >
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="field field-description">
              <label htmlFor="task-description">
                Description <span className="optional-label">(optional)</span>
              </label>
              <textarea
                id="task-description"
                rows={2}
                placeholder="Steps to reproduce, context, or acceptance criteria..."
                value={description}
                maxLength={300}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (formError) setFormError("");
                }}
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-footer">
            <div className="form-feedback">
              {formError ? (
                <span className="inline-error" role="alert">
                  {formError}
                </span>
              ) : (
                <span className="char-hint">{title.trim().length}/80 title</span>
              )}
            </div>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Adding..." : "Add Task"}
            </button>
          </div>
        </form>
      </section>

      <section className="filter-bar" aria-label="Filter tasks">
        <div className="filter-controls">
          <div className="filter-group">
            <label htmlFor="filter-status">Status</label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="filter-priority">Priority</label>
            <select
              id="filter-priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="All">All</option>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="task-count">
          {loading
            ? "Loading..."
            : `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`}
        </div>
      </section>

      <main className="task-list" aria-live="polite">
        {loading ? (
          <div className="card state-card">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="card state-card">
            <p className="empty-title">
              {hasActiveFilters
                ? "No tasks match your current filters."
                : "No tasks yet."}
            </p>
            <p className="empty-subtitle">
              {hasActiveFilters
                ? "Try switching the status or priority filter back to All."
                : "Add your first task or bug report above to get started."}
            </p>
          </div>
        ) : (
          tasks.map((task) => {
            const isBusy = Boolean(busyTaskIds[task._id]);
            const priorityClass = `badge badge-${task.priority.toLowerCase()}`;

            return (
              <article
                key={task._id}
                className={`card task-card ${
                  task.status === "Done" ? "task-done" : ""
                }`}
              >
                <div className="task-main">
                  <div className="task-title-row">
                    <h2 className="task-title">{task.title}</h2>
                    <span className={priorityClass}>{task.priority}</span>
                  </div>
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                </div>

                <div className="task-actions">
                  <label className="sr-only" htmlFor={`status-${task._id}`}>
                    Status for {task.title}
                  </label>
                  <select
                    id={`status-${task._id}`}
                    value={task.status}
                    disabled={isBusy}
                    onChange={(e) =>
                      handleStatusChange(task._id, e.target.value)
                    }
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="btn-delete"
                    disabled={isBusy}
                    onClick={() => handleDeleteTask(task._id)}
                  >
                    {isBusy ? "..." : "Delete"}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </main>
    </div>
  );
}
