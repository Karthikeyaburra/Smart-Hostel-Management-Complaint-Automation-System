import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import axios from 'axios';

export default function Login({ setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const getRolePath = (role) => {
    switch (role) {
      case 'Warden': return '/warden';
      case 'Staff': return '/staff';
      case 'Admin': return '/admin';
      case 'Student':
      default: return '/student';
    }
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      navigate(getRolePath(res.data.user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check server connection.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (demoEmail) => {
    setLoading(true);
    setError('');
    axios.post('/api/auth/login', { email: demoEmail, password: 'password123' })
      .then(res => {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        navigate(getRolePath(res.data.user.role));
      })
      .catch(err => {
        setError(err.response?.data?.message || 'Quick login failed.');
        setLoading(false);
      });
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 56px)' }}>
      <div style={{ width: '100%', maxWidth: '400px', padding: '0 1rem' }}>
        <div className="card">
          <div className="card-body" style={{ padding: '2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <Building2 size={32} color="var(--primary)" style={{ marginBottom: '0.75rem' }} />
              <h2 style={{ fontSize: '1.25rem', marginBottom: '4px' }}>Sign in to HostelMS</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
                Smart Hostel Management & Complaint System
              </p>
            </div>

            {error && <div className="alert-error">{error}</div>}

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@hostel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '10px', marginTop: '4px' }}
                disabled={loading}
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <div className="demo-accounts">
              <div className="demo-title">Demo accounts</div>
              <div className="demo-buttons">
                <button className="btn btn-secondary demo-btn" onClick={() => quickLogin('student@hostel.com')}>Student</button>
                <button className="btn btn-secondary demo-btn" onClick={() => quickLogin('warden@hostel.com')}>Warden</button>
                <button className="btn btn-secondary demo-btn" onClick={() => quickLogin('staff@hostel.com')}>Staff</button>
                <button className="btn btn-secondary demo-btn" onClick={() => quickLogin('admin@hostel.com')}>Admin</button>
              </div>
            </div>

            <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              Don't have an account? <Link to="/signup">Create one</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
