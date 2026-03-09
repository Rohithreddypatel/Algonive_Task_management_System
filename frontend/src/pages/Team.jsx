import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import './Team.css';

const Team = () => {
  const { user, setUser } = useAuth();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(''); // 'create' | 'join'
  const [form, setForm] = useState({ name: '', description: '', inviteCode: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      const { data } = await api.get('/teams/my');
      setTeam(data.team);
    } catch {
      setTeam(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/teams', { name: form.name, description: form.description });
      setTeam(data.team);
      setUser((u) => ({ ...u, team: data.team._id, role: 'admin' }));
      toast.success('Team created!');
      setMode('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create team');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/teams/join', { inviteCode: form.inviteCode });
      setTeam(data.team);
      toast.success('Joined team!');
      setMode('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid invite code');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLeave = async () => {
    if (!window.confirm('Are you sure you want to leave this team?')) return;
    try {
      await api.delete('/teams/leave');
      setTeam(null);
      setUser((u) => ({ ...u, team: null, role: 'member' }));
      toast.success('Left team');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to leave team');
    }
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(team.inviteCode);
    toast.success('Invite code copied!');
  };

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  if (!team) {
    return (
      <div className="team-page animate-fade">
        <h1>Team</h1>
        <p className="team-subtitle">Create a team or join one to collaborate.</p>

        {!mode ? (
          <div className="team-actions-grid">
            <div className="team-action-card" onClick={() => setMode('create')}>
              <div className="team-action-icon">⊕</div>
              <h3>Create a Team</h3>
              <p>Start a new workspace and invite your teammates.</p>
            </div>
            <div className="team-action-card" onClick={() => setMode('join')}>
              <div className="team-action-icon">◈</div>
              <h3>Join a Team</h3>
              <p>Enter an invite code to join an existing team.</p>
            </div>
          </div>
        ) : mode === 'create' ? (
          <div className="card" style={{ maxWidth: 480 }}>
            <h3 style={{ marginBottom: 20 }}>Create Team</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Team Name *</label>
                <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Engineering Squad" required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What does your team work on?" rows={3} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setMode('')}>Back</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <><div className="spinner" />Creating...</> : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="card" style={{ maxWidth: 480 }}>
            <h3 style={{ marginBottom: 20 }}>Join Team</h3>
            <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Invite Code</label>
                <input className="input-field" value={form.inviteCode} onChange={(e) => setForm({ ...form, inviteCode: e.target.value })} placeholder="e.g. AB3XYZ12" required style={{ textTransform: 'uppercase', letterSpacing: 2 }} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setMode('')}>Back</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <><div className="spinner" />Joining...</> : 'Join Team'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="team-page animate-fade">
      <div className="team-header">
        <div>
          <h1>{team.name}</h1>
          {team.description && <p className="team-subtitle">{team.description}</p>}
        </div>
        {user?._id !== team.owner?._id && (
          <button className="btn btn-danger" onClick={handleLeave}>Leave Team</button>
        )}
      </div>

      <div className="team-grid">
        {/* Invite Card */}
        <div className="card invite-card">
          <h3>Invite Code</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
            Share this code with teammates to let them join.
          </p>
          <div className="invite-code-display">
            <span>{team.inviteCode}</span>
            <button className="btn btn-ghost" onClick={copyInviteCode} style={{ fontSize: 13, padding: '6px 14px' }}>
              Copy
            </button>
          </div>
        </div>

        {/* Members */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h3 style={{ marginBottom: 16 }}>Members ({team.members?.length || 0})</h3>
          <div className="members-list">
            {team.members?.map((m) => (
              <div key={m.user._id} className="member-row">
                <div className="member-avatar">
                  {m.user.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="member-info">
                  <span className="member-name">
                    {m.user.name}
                    {m.user._id === team.owner?._id && <span className="owner-tag">Owner</span>}
                  </span>
                  <span className="member-email">{m.user.email}</span>
                </div>
                <div className="member-meta">
                  <span className={`badge badge-${m.role === 'admin' ? 'in-progress' : 'pending'}`}>{m.role}</span>
                  <span className="member-joined">
                    Joined {format(new Date(m.joinedAt), 'MMM d, yyyy')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Team;
