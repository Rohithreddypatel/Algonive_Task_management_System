import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { format, isAfter, isPast, parseISO } from 'date-fns';
import './Dashboard.css';

const StatCard = ({ label, value, color, icon }) => (
  <div className={`stat-card stat-${color}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const { tasks, stats, fetchTasks, fetchStats, updateTask } = useTasks();
  const [recentTasks, setRecentTasks] = useState([]);

  useEffect(() => {
    fetchTasks({ limit: 5 });
    fetchStats();
  }, [fetchTasks, fetchStats]);

  useEffect(() => {
    setRecentTasks(tasks.slice(0, 5));
  }, [tasks]);

  const overdueTasks = tasks.filter(
    (t) => t.dueDate && isPast(new Date(t.dueDate)) && t.status !== 'completed'
  );

  const upcomingTasks = tasks.filter(
    (t) =>
      t.dueDate &&
      !isPast(new Date(t.dueDate)) &&
      t.status !== 'completed'
  ).slice(0, 3);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="dashboard animate-fade">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-greeting">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="dashboard-date">
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <Link to="/tasks" className="btn btn-primary">
          + New Task
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard label="Total Tasks" value={stats.total} color="default" icon="✦" />
        <StatCard label="Pending" value={stats.pending} color="warning" icon="◌" />
        <StatCard label="In Progress" value={stats.inProgress} color="accent" icon="◎" />
        <StatCard label="Completed" value={stats.completed} color="success" icon="✓" />
        {stats.overdue > 0 && (
          <StatCard label="Overdue" value={stats.overdue} color="danger" icon="⚠" />
        )}
      </div>

      <div className="dashboard-grid">
        {/* Recent Tasks */}
        <div className="card">
          <div className="section-header">
            <h3>Recent Tasks</h3>
            <Link to="/tasks" className="see-all">See all →</Link>
          </div>
          <div className="task-list">
            {recentTasks.length === 0 ? (
              <div className="empty-state">
                <p>No tasks yet. <Link to="/tasks">Create your first task</Link></p>
              </div>
            ) : (
              recentTasks.map((task) => (
                <div key={task._id} className="task-row">
                  <button
                    className={`task-check ${task.status === 'completed' ? 'checked' : ''}`}
                    onClick={() =>
                      updateTask(task._id, {
                        status: task.status === 'completed' ? 'pending' : 'completed',
                      })
                    }
                  >
                    {task.status === 'completed' && '✓'}
                  </button>
                  <div className="task-info">
                    <span className={`task-title ${task.status === 'completed' ? 'done' : ''}`}>
                      {task.title}
                    </span>
                    {task.assignedTo && (
                      <span className="task-assignee">{task.assignedTo.name}</span>
                    )}
                  </div>
                  <span className={`badge badge-${task.status}`}>
                    {task.status.replace('-', ' ')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="dashboard-right">
          {/* Overdue */}
          {overdueTasks.length > 0 && (
            <div className="card alert-card">
              <div className="section-header">
                <h3>⚠ Overdue</h3>
                <span className="danger-badge">{overdueTasks.length}</span>
              </div>
              <div className="task-list">
                {overdueTasks.slice(0, 3).map((task) => (
                  <div key={task._id} className="task-row overdue">
                    <span className="task-title">{task.title}</span>
                    <span className="overdue-date">
                      {format(new Date(task.dueDate), 'MMM d')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Deadlines */}
          {upcomingTasks.length > 0 && (
            <div className="card">
              <div className="section-header">
                <h3>📅 Upcoming</h3>
              </div>
              <div className="task-list">
                {upcomingTasks.map((task) => (
                  <div key={task._id} className="task-row">
                    <div className="task-info">
                      <span className="task-title">{task.title}</span>
                      <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                    </div>
                    <span className="due-chip">
                      {format(new Date(task.dueDate), 'MMM d')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Progress Ring */}
          <div className="card progress-card">
            <h3>Progress</h3>
            <div className="progress-ring-wrap">
              <svg viewBox="0 0 80 80" className="ring-svg">
                <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(99,102,241,0.1)" strokeWidth="8" />
                <circle
                  cx="40" cy="40" r="32" fill="none"
                  stroke="#6366f1" strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 32}`}
                  strokeDashoffset={`${2 * Math.PI * 32 * (1 - (stats.total ? stats.completed / stats.total : 0))}`}
                  transform="rotate(-90 40 40)"
                  style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                />
              </svg>
              <div className="ring-label">
                <span className="ring-pct">
                  {stats.total ? Math.round((stats.completed / stats.total) * 100) : 0}%
                </span>
                <span className="ring-sub">done</span>
              </div>
            </div>
            <p className="progress-summary">
              {stats.completed} of {stats.total} tasks completed
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
