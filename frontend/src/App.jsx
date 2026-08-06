import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import StudentDashboard from './pages/StudentDashboard';
import WardenDashboard from './pages/WardenDashboard';
import StaffDashboard from './pages/StaffDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const getRolePath = (role) => {
    switch (role) {
      case 'Warden': return '/warden';
      case 'Staff': return '/staff';
      case 'Admin': return '/admin';
      case 'Student':
      default: return '/student';
    }
  };

  const requireRole = (role, component) => {
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== role) return <Navigate to={getRolePath(user.role)} replace />;
    return component;
  };

  return (
    <Router>
      <Navbar user={user} setUser={setUser} />
      <Routes>
        <Route path="/" element={
          user ? <Navigate to={getRolePath(user.role)} replace /> : <Navigate to="/login" replace />
        } />
        <Route path="/student" element={requireRole('Student', <StudentDashboard user={user} />)} />
        <Route path="/warden" element={requireRole('Warden', <WardenDashboard user={user} />)} />
        <Route path="/staff" element={requireRole('Staff', <StaffDashboard user={user} />)} />
        <Route path="/admin" element={requireRole('Admin', <AdminDashboard user={user} />)} />
        <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to={getRolePath(user.role)} replace />} />
        <Route path="/signup" element={!user ? <Signup setUser={setUser} /> : <Navigate to={getRolePath(user.role)} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
