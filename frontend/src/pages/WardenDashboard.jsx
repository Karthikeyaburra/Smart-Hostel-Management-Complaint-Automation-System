import React, { useState, useEffect } from 'react';
import { AlertCircle, Clock, Home, Plus, ListFilter, DoorOpen } from 'lucide-react';
import axios from 'axios';

export default function WardenDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [activeTab, setActiveTab] = useState('complaints');
  const [loading, setLoading] = useState(true);
  const [newRoomNumber, setNewRoomNumber] = useState('');
  const [newCapacity, setNewCapacity] = useState(2);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const h = { headers: { Authorization: `Bearer ${token}` } };
      const [compRes, roomRes, staffRes] = await Promise.all([
        axios.get('/api/complaints', h), axios.get('/api/rooms', h), axios.get('/api/users/staff', h)
      ]);
      setComplaints(compRes.data);
      setRooms(roomRes.data);
      setStaffList(staffRes.data);
    } catch (err) { console.error('Failed to load warden data', err); }
    finally { setLoading(false); }
  };

  const handleAssign = async (complaintId, staffId) => {
    if (!staffId) return;
    try {
      const token = localStorage.getItem('token');
      await axios.put(`/api/complaints/${complaintId}/assign`, { staffId }, { headers: { Authorization: `Bearer ${token}` } });
      fetchData();
    } catch (err) { alert('Failed to assign complaint'); }
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!newRoomNumber) return;
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/rooms', { roomNumber: newRoomNumber, capacity: newCapacity }, { headers: { Authorization: `Bearer ${token}` } });
      setNewRoomNumber('');
      setNewCapacity(2);
      fetchData();
    } catch (err) { alert(err.response?.data?.message || 'Failed to add room'); }
  };

  const openCount = complaints.filter(c => c.status === 'Open').length;
  const inProgressCount = complaints.filter(c => c.status === 'In Progress').length;

  return (
    <div className="app-container">
      <div className="page-header">
        <h1 className="page-title">Warden Dashboard</h1>
        <p className="page-subtitle">Manage complaints, assign staff, and oversee hostel rooms</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon warning"><AlertCircle size={22} /></div>
          <div><div className="metric-val">{openCount}</div><div className="metric-lbl">Pending</div></div>
        </div>
        <div className="metric-card">
          <div className="metric-icon info"><Clock size={22} /></div>
          <div><div className="metric-val">{inProgressCount}</div><div className="metric-lbl">In Progress</div></div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Home size={22} /></div>
          <div><div className="metric-val">{rooms.length}</div><div className="metric-lbl">Rooms</div></div>
        </div>
        <div className="metric-card">
          <div className="metric-icon primary"><ListFilter size={22} /></div>
          <div><div className="metric-val">{complaints.length}</div><div className="metric-lbl">Total Complaints</div></div>
        </div>
      </div>

      <div className="filter-tabs">
        <button className={`tab-btn ${activeTab === 'complaints' ? 'active' : ''}`} onClick={() => setActiveTab('complaints')}>
          Complaints ({complaints.length})
        </button>
        <button className={`tab-btn ${activeTab === 'rooms' ? 'active' : ''}`} onClick={() => setActiveTab('rooms')}>
          Rooms ({rooms.length})
        </button>
      </div>

      {activeTab === 'complaints' && (
        <div className="card">
          <div className="card-header"><ListFilter size={16} /> All Complaints</div>
          {loading ? <div className="empty-state">Loading…</div> : (
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Room</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Assign Staff</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map(c => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 500 }}>{c.studentName}</td>
                      <td>{c.roomNumber}</td>
                      <td>{c.category}</td>
                      <td style={{ maxWidth: '240px', color: 'var(--text-secondary)' }}>{c.description}</td>
                      <td><span className={`status-pill status-${c.status.replace(/\s+/g, '-')}`}>{c.status}</span></td>
                      <td>
                        <select
                          className="form-select"
                          style={{ padding: '5px 8px', fontSize: '0.8125rem', minWidth: '160px' }}
                          value={c.assignedTo || ''}
                          onChange={(e) => handleAssign(c._id, e.target.value)}
                        >
                          <option value="">Select staff…</option>
                          {staffList.map(s => (
                            <option key={s._id} value={s._id}>{s.name}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'rooms' && (
        <div className="two-col">
          <div className="card">
            <div className="card-header"><Plus size={16} /> Add Room</div>
            <div className="card-body">
              <form onSubmit={handleAddRoom}>
                <div className="form-group">
                  <label className="form-label">Room Number</label>
                  <input type="text" className="form-input" placeholder="e.g. 301" value={newRoomNumber} onChange={(e) => setNewRoomNumber(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Capacity</label>
                  <input type="number" className="form-input" min="1" max="6" value={newCapacity} onChange={(e) => setNewCapacity(parseInt(e.target.value))} required />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Add Room</button>
              </form>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><DoorOpen size={16} /> Room Directory</div>
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr><th>Room</th><th>Capacity</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {rooms.map(r => (
                    <tr key={r._id}>
                      <td style={{ fontWeight: 500 }}>{r.roomNumber}</td>
                      <td>{r.capacity} beds</td>
                      <td>
                        <span className="status-pill" style={{
                          background: r.status === 'Occupied' ? 'var(--info-bg)' : r.status === 'Maintenance' ? 'var(--warning-bg)' : 'var(--success-bg)',
                          color: r.status === 'Occupied' ? 'var(--info)' : r.status === 'Maintenance' ? 'var(--warning)' : 'var(--success)'
                        }}>{r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
