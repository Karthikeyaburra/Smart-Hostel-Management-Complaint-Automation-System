import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, LogOut, User, RefreshCw } from 'lucide-react';
import axios from 'axios';

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const handleReseed = async () => {
    try {
      await axios.post('/api/seed/reseed');
      alert('Database re-seeded with demo data! Reloading page...');
      window.location.reload();
    } catch (err) {
      alert('Failed to reseed database: ' + err.message);
    }
  };

  return (
    <header className="navbar">
      <Link to="/" className="nav-brand">
        <Building2 size={22} />
        <span>HostelMS</span>
      </Link>

      {user ? (
        <div className="nav-user">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <User size={16} color="var(--text-secondary)" />
            <span style={{ fontWeight: 500, fontSize: '0.8125rem' }}>{user.name}</span>
          </div>
          <span className={`role-badge role-${user.role.toLowerCase()}`}>
            {user.role}
          </span>
          <button className="btn btn-secondary btn-sm" onClick={handleReseed} title="Reset demo data">
            <RefreshCw size={13} /> Reset
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            <LogOut size={13} /> Logout
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Link to="/login" className="btn btn-secondary btn-sm">Log in</Link>
          <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
        </div>
      )}
    </header>
  );
}
