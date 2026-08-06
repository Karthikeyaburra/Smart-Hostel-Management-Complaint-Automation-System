import React, { useState, useEffect } from 'react';
import { Wrench, CheckCircle, Clock } from 'lucide-react';
import axios from 'axios';

export default function StaffDashboard({ user }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});

  useEffect(() => { fetchComplaints(); }, []);

  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/complaints', { headers: { Authorization: `Bearer ${token}` } });
      setComplaints(res.data);
    } catch (err) { console.error('Failed to fetch assigned complaints', err); }
    finally { setLoading(false); }
  };

  const handleStatusUpdate = async (complaintId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`/api/complaints/${complaintId}/status`,
        { status: newStatus, notes: notes[complaintId] || '' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchComplaints();
    } catch (err) { alert('Failed to update status'); }
  };

  const assignedCount = complaints.filter(c => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div className="app-container">
      <div className="page-header">
        <h1 className="page-title">Staff Dashboard</h1>
        <p className="page-subtitle">Manage assigned repair tickets and update resolution status</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon info"><Clock size={22} /></div>
          <div><div className="metric-val">{assignedCount}</div><div className="metric-lbl">In Progress</div></div>
        </div>
        <div className="metric-card">
          <div className="metric-icon success"><CheckCircle size={22} /></div>
          <div><div className="metric-val">{resolvedCount}</div><div className="metric-lbl">Resolved</div></div>
        </div>
        <div className="metric-card">
          <div className="metric-icon warning"><Wrench size={22} /></div>
          <div><div className="metric-val">{complaints.length}</div><div className="metric-lbl">Total Tickets</div></div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><Wrench size={16} /> Repair Tickets</div>
        {loading ? (
          <div className="empty-state">Loading…</div>
        ) : complaints.length === 0 ? (
          <div className="empty-state">No tickets assigned yet.</div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Room</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 500 }}>{c.studentName}</td>
                    <td>{c.roomNumber}</td>
                    <td>{c.category}</td>
                    <td style={{ maxWidth: '200px', color: 'var(--text-secondary)' }}>{c.description}</td>
                    <td><span className={`status-pill status-${c.status.replace(/\s+/g, '-')}`}>{c.status}</span></td>
                    <td>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Work notes…"
                        style={{ padding: '5px 8px', fontSize: '0.8125rem', minWidth: '130px' }}
                        value={notes[c._id] || ''}
                        onChange={(e) => setNotes({ ...notes, [c._id]: e.target.value })}
                      />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {c.status !== 'In Progress' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => handleStatusUpdate(c._id, 'In Progress')}>
                            <Clock size={12} /> Start
                          </button>
                        )}
                        {c.status !== 'Resolved' && (
                          <button className="btn btn-success btn-sm" onClick={() => handleStatusUpdate(c._id, 'Resolved')}>
                            <CheckCircle size={12} /> Resolve
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
