import React, { useState, useEffect } from 'react';
import { AlertCircle, Clock, CheckCircle, Send, ListFilter } from 'lucide-react';
import axios from 'axios';

export default function StudentDashboard({ user }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('Electricity');
  const [description, setDescription] = useState('');
  const [roomNumber, setRoomNumber] = useState(user.roomNumber || '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchComplaints(); }, []);

  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/complaints/my', { headers: { Authorization: `Bearer ${token}` } });
      setComplaints(res.data);
    } catch (err) { console.error('Error loading complaints', err); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/complaints', { category, description, roomNumber }, { headers: { Authorization: `Bearer ${token}` } });
      setDescription('');
      fetchComplaints();
    } catch (err) { alert('Failed to submit complaint'); }
    finally { setSubmitting(false); }
  };

  const openCount = complaints.filter(c => c.status === 'Open').length;
  const progressCount = complaints.filter(c => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div className="app-container">
      <div className="page-header">
        <h1 className="page-title">Student Dashboard</h1>
        <p className="page-subtitle">Welcome back, {user.name} — Room #{roomNumber}</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon warning"><AlertCircle size={22} /></div>
          <div><div className="metric-val">{openCount}</div><div className="metric-lbl">Open</div></div>
        </div>
        <div className="metric-card">
          <div className="metric-icon info"><Clock size={22} /></div>
          <div><div className="metric-val">{progressCount}</div><div className="metric-lbl">In Progress</div></div>
        </div>
        <div className="metric-card">
          <div className="metric-icon success"><CheckCircle size={22} /></div>
          <div><div className="metric-val">{resolvedCount}</div><div className="metric-lbl">Resolved</div></div>
        </div>
      </div>

      <div className="two-col">
        {/* Submit Form */}
        <div className="card">
          <div className="card-header"><Send size={16} /> New Complaint</div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Room Number</label>
                <input type="text" className="form-input" value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="Electricity">Electricity</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Internet">Internet / Wi-Fi</option>
                  <option value="Room Maintenance">Room Maintenance</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" placeholder="Describe the issue…" value={description} onChange={(e) => setDescription(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Complaint'}
              </button>
            </form>
          </div>
        </div>

        {/* Complaints Table */}
        <div className="card">
          <div className="card-header"><ListFilter size={16} /> My Complaints</div>
          {loading ? (
            <div className="empty-state">Loading…</div>
          ) : complaints.length === 0 ? (
            <div className="empty-state">No complaints submitted yet.</div>
          ) : (
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Room</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Assigned To</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map(c => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 500 }}>{c.category}</td>
                      <td>{c.roomNumber}</td>
                      <td style={{ maxWidth: '220px', color: 'var(--text-secondary)' }}>{c.description}</td>
                      <td><span className={`status-pill status-${c.status.replace(/\s+/g, '-')}`}>{c.status}</span></td>
                      <td style={{ color: c.assignedStaffName === 'Unassigned' ? 'var(--text-light)' : 'var(--text)' }}>
                        {c.assignedStaffName || 'Unassigned'}
                      </td>
                      <td style={{ color: 'var(--text-light)', fontSize: '0.8125rem' }}>
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
