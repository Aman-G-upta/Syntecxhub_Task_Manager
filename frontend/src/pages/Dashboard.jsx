import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { getErrorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskModal from '../components/TaskModal.jsx';

const filters = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/tasks', {
        params: { status: status || undefined, search: debouncedSearch || undefined, sort },
      });
      setTasks(res.data.tasks);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status, debouncedSearch, sort]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
    return { total, completed, inProgress, pending: total - completed - inProgress };
  }, [tasks]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const handleSave = async (data) => {
    if (editing) {
      await api.put(`/tasks/${editing._id}`, data);
    } else {
      await api.post('/tasks', data);
    }
    closeModal();
    fetchTasks();
  };

  const handleToggle = async (task) => {
    const next = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await api.put(`/tasks/${task._id}`, { status: next });
      fetchTasks();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/tasks/${toDelete._id}`);
      setToDelete(null);
      fetchTasks();
    } catch (err) {
      setError(getErrorMessage(err));
      setToDelete(null);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="logo-mark small">T</div>
          <span>TaskFlow</span>
        </div>
        <div className="topbar-right">
          <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
          <span className="user-name">{user.name}</span>
          <button className="btn btn-ghost" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <main className="content">
        <section className="page-head">
          <div>
            <h2>Hello, {user.name.split(' ')[0]}</h2>
            <p className="muted">Here is an overview of your tasks</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>
            + New task
          </button>
        </section>

        <section className="stats">
          <div className="stat">
            <span>Total</span>
            <strong>{stats.total}</strong>
          </div>
          <div className="stat">
            <span>Pending</span>
            <strong>{stats.pending}</strong>
          </div>
          <div className="stat">
            <span>In progress</span>
            <strong>{stats.inProgress}</strong>
          </div>
          <div className="stat">
            <span>Completed</span>
            <strong>{stats.completed}</strong>
          </div>
        </section>

        <section className="toolbar">
          <div className="tabs">
            {filters.map((f) => (
              <button
                key={f.value}
                className={`tab ${status === f.value ? 'active' : ''}`}
                onClick={() => setStatus(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="toolbar-right">
            <input
              className="search"
              type="search"
              placeholder="Search tasks"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select className="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="due">Due date</option>
            </select>
          </div>
        </section>

        {error && <div className="alert">{error}</div>}

        {loading ? (
          <div className="empty">
            <div className="spinner" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty">
            <h3>No tasks found</h3>
            <p className="muted">Create a task to get started or adjust your filters.</p>
            <button className="btn btn-primary" onClick={openCreate}>
              + New task
            </button>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <TaskCard key={task._id} task={task} onEdit={openEdit} onDelete={setToDelete} onToggle={handleToggle} />
            ))}
          </div>
        )}
      </main>

      {modalOpen && <TaskModal task={editing} onClose={closeModal} onSave={handleSave} />}

      {toDelete && (
        <div className="modal-backdrop" onMouseDown={() => setToDelete(null)}>
          <div className="modal small" onMouseDown={(e) => e.stopPropagation()}>
            <h3>Delete task</h3>
            <p className="muted">
              Are you sure you want to delete "{toDelete.title}"? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setToDelete(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
