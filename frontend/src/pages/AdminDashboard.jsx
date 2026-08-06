import React, { useState, useEffect } from 'react';
import { Users, Shield, Trash2, Home, Wrench, AlertCircle } from 'lucide-react';
import axios from 'axios';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAdminData(); }, []);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem('token');
      const h = { headers: { Authorization: `Bearer ${token}` } };
      const [uRes, cRes, rRes] = await Promise.all([
        axios.get('/api/users', h), axios.get('/api/complaints', h), axios.get('/api/rooms', h)
      ]);
      setUsers(uRes.data);
      setComplaints(cRes.data);
      setRooms(rRes.data);
    } catch (err) { console.error('Error fetching admin data', err); }
    finally { setLoading(false); }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this user?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchAdminData();
    } catch (err) { alert('Failed to delete user'); }
  };

  const studentCount = users.filter(u => u.role === 'Student').length;
  const staffCount = users.filter(u => u.role === 'Staff').length;

  return (
    <div className="app-container">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">System overview and user management</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon primary"><Users size={22} /></div>
          <div><div className="metric-val">{users.length}</div><div className="metric-lbl">Total Users</div></div>
        </div>
        <div className="metric-card">
          <div className="metric-icon info"><Home size={22} /></div>
          <div><div className="metric-val">{studentCount}</div><div className="metric-lbl">Students</div></div>
        </div>
        <div className="metric-card">
          <div className="metric-icon warning"><Wrench size={22} /></div>
          <div><div className="metric-val">{staffCount}</div><div className="metric-lbl">Staff</div></div>
        </div>
        <div className="metric-card">
          <div className="metric-icon danger"><AlertCircle size={22} /></div>
          <div><div className="metric-val">{complaints.length}</div><div className="metric-lbl">Complaints</div></div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><Shield size={16} /> User Directory</div>
        {loading ? (
          <div className="empty-state">Loading…</div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Registered</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 500 }}>{u.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td><span className={`role-badge role-${u.role.toLowerCase()}`}>{u.role}</span></td>
                    <td style={{ color: 'var(--text-light)', fontSize: '0.8125rem' }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      {u.role !== 'Admin' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(u._id)}>
                          <Trash2 size={12} /> Remove
                        </button>
                      )}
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
