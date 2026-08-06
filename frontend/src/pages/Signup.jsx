import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import axios from 'axios';

export default function Signup({ setUser }) {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'Student', roomNumber: '', contact: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'role' && value !== 'Student') {
      setFormData({ ...formData, [name]: value, roomNumber: '', contact: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const getRolePath = (role) => {
    switch (role) {
      case 'Warden': return '/warden';
      case 'Staff': return '/staff';
      case 'Admin': return '/admin';
      case 'Student':
      default: return '/student';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Only send student-specific fields when registering as a Student
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      };
      if (formData.role === 'Student') {
        payload.roomNumber = formData.roomNumber;
        payload.contact = formData.contact;
      }

      const res = await axios.post('/api/auth/register', payload);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      navigate(getRolePath(res.data.user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 56px)' }}>
      <div style={{ width: '100%', maxWidth: '420px', padding: '1rem' }}>
        <div className="card">
          <div className="card-body" style={{ padding: '2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <Building2 size={32} color="var(--primary)" style={{ marginBottom: '0.75rem' }} />
              <h2 style={{ fontSize: '1.25rem', marginBottom: '4px' }}>Create an account</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>Register for HostelMS</p>
            </div>

            {error && <div className="alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" name="name" className="form-input" placeholder="John Doe" value={formData.name} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" name="email" className="form-input" placeholder="john@hostel.com" value={formData.email} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input type="password" name="password" className="form-input" placeholder="Minimum 6 characters" value={formData.password} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label className="form-label">Role</label>
                <select name="role" className="form-select" value={formData.role} onChange={handleChange}>
                  <option value="Student">Student</option>
                  <option value="Warden">Hostel Warden</option>
                  <option value="Staff">Maintenance Staff</option>
                  <option value="Admin">Administrator</option>
                </select>
              </div>

              {formData.role === 'Student' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Room Number</label>
                    <input type="text" name="roomNumber" className="form-input" placeholder="e.g. 101" value={formData.roomNumber} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contact Number</label>
                    <input type="text" name="contact" className="form-input" placeholder="+91 9876543210" value={formData.contact} onChange={handleChange} />
                  </div>
                </>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '10px', marginTop: '4px' }} disabled={loading}>
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
