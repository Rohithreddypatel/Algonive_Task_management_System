import React, { useEffect, useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import TaskModal from '../components/tasks/TaskModal';
import { format, isPast } from 'date-fns';
import toast from 'react-hot-toast';
import './Tasks.css';

const statusColors = { pending: 'warning', 'in-progress': 'accent', completed: 'success' };

const TaskCard = ({ task, onEdit, onDelete, onStatusChange }) => {
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'completed';

  return (
    <div className={`task-card ${isOverdue ? 'overdue' : ''}`}>
      <div className="task-card-top">
        <div className="task-card-badges">
          <span className={`badge badge-${task.status}`}>{task.status.replace('-', ' ')}</span>
          <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        </div>
        <div className="task-card-actions">
          <button className="icon-btn" onClick={() => onEdit(task)} title="Edit">✎</button>
          <button className="icon-btn danger" onClick={() => onDelete(task._id)} title="Delete">✕</button>
        </div>
      </div>

      <h4 className={`task-card-title ${task.status === 'completed' ? 'done' : ''}`}>{task.title}</h4>
      {task.description && <p className="task-card-desc">{task.description}</p>}

      {task.tags?.length > 0 && (
        <div className="task-tags">
          {task.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
        </div>
      )}

      <div className="task-card-footer">
        {task.assignedTo && (
          <div className="assignee-chip">
            <div className="mini-avatar">
              {task.assignedTo.name.slice(0, 1).toUpperCase()}
            </div>
            <span>{task.assignedTo.name}</span>
          </div>
        )}

        {task.dueDate && (
          <span className={`due-label ${isOverdue ? 'overdue-text' : ''}`}>
            {isOverdue ? '⚠ ' : '📅 '}{format(new Date(task.dueDate), 'MMM d')}
          </span>
        )}
      </div>

      <div className="status-switcher">
        {['pending', 'in-progress', 'completed'].map((s) => (
          <button
            key={s}
            className={`status-btn ${task.status === s ? 'active-' + statusColors[s] : ''}`}
            onClick={() => onStatusChange(task._id, s)}
          >
            {s.replace('-', ' ')}
          </button>
        ))}
      </div>
    </div>
  );
};

const Tasks = () => {
  const { tasks, loading, fetchTasks, deleteTask, updateTask } = useTasks();
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [view, setView] = useState('board'); // 'board' | 'list'

  useEffect(() => {
    fetchTasks(Object.fromEntries(Object.entries(filters).filter(([, v]) => v)));
  }, [filters]);

  const handleEdit = (task) => { setEditingTask(task); setShowModal(true); };
  const handleNew = () => { setEditingTask(null); setShowModal(true); };
  const handleClose = () => { setShowModal(false); setEditingTask(null); };
  const handleSave = () => fetchTasks();

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateTask(id, { status });
    } catch {
      toast.error('Failed to update status');
    }
  };

  const boards = {
    pending: tasks.filter((t) => t.status === 'pending'),
    'in-progress': tasks.filter((t) => t.status === 'in-progress'),
    completed: tasks.filter((t) => t.status === 'completed'),
  };

  return (
    <div className="tasks-page animate-fade">
      <div className="tasks-header">
        <div>
          <h1>Tasks</h1>
          <p className="tasks-count">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="tasks-controls">
          <div className="view-toggle">
            <button className={view === 'board' ? 'active' : ''} onClick={() => setView('board')}>⊞ Board</button>
            <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>☰ List</button>
          </div>
          <button className="btn btn-primary" onClick={handleNew}>+ New Task</button>
        </div>
      </div>

      {/* Filters */}
      <div className="tasks-filters">
        <input
          className="input-field search-input"
          placeholder="🔍 Search tasks..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select className="input-field filter-select" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select className="input-field filter-select" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        {(filters.status || filters.priority || filters.search) && (
          <button className="btn btn-ghost" onClick={() => setFilters({ status: '', priority: '', search: '' })}>
            Clear ✕
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading-wrap"><div className="spinner" /></div>
      ) : view === 'board' ? (
        <div className="kanban-board">
          {Object.entries(boards).map(([col, colTasks]) => (
            <div key={col} className="kanban-col">
              <div className="kanban-col-header">
                <span className={`col-dot dot-${col.replace('-', '')}`} />
                <span className="col-title">{col.replace('-', ' ')}</span>
                <span className="col-count">{colTasks.length}</span>
              </div>
              <div className="kanban-cards">
                {colTasks.length === 0 ? (
                  <div className="kanban-empty">No tasks</div>
                ) : (
                  colTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onStatusChange={handleStatusChange}
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <table className="task-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assigned</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id}>
                  <td className="task-table-title">{task.title}</td>
                  <td><span className={`badge badge-${task.status}`}>{task.status.replace('-', ' ')}</span></td>
                  <td><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                  <td>{task.assignedTo?.name || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                  <td>
                    {task.dueDate ? (
                      <span style={{ color: task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'completed' ? 'var(--danger)' : 'var(--text-secondary)', fontSize: 13 }}>
                        {format(new Date(task.dueDate), 'MMM d, yyyy')}
                      </span>
                    ) : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="icon-btn" onClick={() => handleEdit(task)}>✎</button>
                      <button className="icon-btn danger" onClick={() => handleDelete(task._id)}>✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tasks.length === 0 && (
            <div className="empty-state" style={{ padding: 40 }}>No tasks found</div>
          )}
        </div>
      )}

      {showModal && (
        <TaskModal task={editingTask} onClose={handleClose} onSave={handleSave} />
      )}
    </div>
  );
};

export default Tasks;
