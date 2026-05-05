import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import {
  LayoutDashboard, Book, Users, MessageSquare,
  Settings, Heart, FileText, TrendingUp, LogOut, User, Bell, Menu, X, AlertCircle, IndianRupee
} from 'lucide-react';
import AdminOverview from './AdminOverview';
import BookManagement from './BookManagement';
import UserManagement from './UserManagement';
import AdminProfile from './AdminProfile';
import RequestManagement from './RequestManagement';
import AIModule from './AIModule';
import WishlistOverview from './WishlistOverview';
import ComplaintManagement from './ComplaintManagement';
import FineManagement from './FineManagement';
import SystemSettings from './SystemSettings';
import Placeholder from '../Placeholder';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'danger', message: '12 books are overdue today.' },
    { id: 2, type: 'info', message: '3 new membership requests.' },
    { id: 3, type: 'warning', message: 'System backup scheduled at 12 AM.' }
  ]);

  useEffect(() => {
    const handleUserUpdate = () => {
      setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    };
    window.addEventListener('userUpdate', handleUserUpdate);
    return () => window.removeEventListener('userUpdate', handleUserUpdate);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className={`admin-layout ${isSidebarOpen ? 'sidebar-open' : 'sidebar-mini'}`}>
      <aside className={`sidebar glass ${isSidebarOpen ? 'open' : 'collapsed'}`}>
        <button className="sidebar-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)} title={isSidebarOpen ? "Close Sidebar" : "Open Sidebar"}>
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div className="sidebar-header">
          {isSidebarOpen && (
            <div className="sidebar-brand">
              <img src="/book-sphere.png" alt="Logo" className="logo-img-small" />
              <span>BookSphere</span>
            </div>
          )}
        </div>
        <nav className="sidebar-nav">
          <Link to="/admin" className="nav-item" title="Dashboard">
            <LayoutDashboard size={20} />
            {isSidebarOpen && <span>Dashboard</span>}
          </Link>
          <Link to="/admin/books" className="nav-item" title="Books">
            <Book size={20} />
            {isSidebarOpen && <span>Books</span>}
          </Link>
          <Link to="/admin/users" className="nav-item" title="Users">
            <Users size={20} />
            {isSidebarOpen && <span>Users</span>}
          </Link>
          <Link to="/admin/fines" className="nav-item" title="Fines">
            <IndianRupee size={20} />
            {isSidebarOpen && <span>Fines</span>}
          </Link>
          <Link to="/admin/requests" className="nav-item" title="Requests">
            <FileText size={20} />
            {isSidebarOpen && <span>Requests</span>}
          </Link>
          <Link to="/admin/ai" className="nav-item" title="AI Module">
            <TrendingUp size={20} />
            {isSidebarOpen && <span>AI Module</span>}
          </Link>
          <Link to="/admin/wishlist" className="nav-item" title="Wishlist">
            <Heart size={20} />
            {isSidebarOpen && <span>Wishlist Overview</span>}
          </Link>
          <Link to="/admin/complaints" className="nav-item" title="Complaints">
            <MessageSquare size={20} />
            {isSidebarOpen && <span>Complaints</span>}
          </Link>
          <Link to="/admin/settings" className="nav-item" title="Settings">
            <Settings size={20} />
            {isSidebarOpen && <span>Settings</span>}
          </Link>
        </nav>
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn" title="Logout">
            <LogOut size={20} />
            {isSidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-header glass" style={{zIndex: 500}}>
          <div className="header-left">
            <div className="welcome-msg">
              <h2>Welcome back, <span className="admin-name">{user.name || 'Admin'}!</span></h2>
              <p>Here's what's happening with your library today.</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="notification-wrapper">
              <Bell 
                size={20} 
                className={`header-icon yellow ${notificationsOpen ? 'active' : ''}`} 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                style={{cursor: 'pointer'}}
              />
              {notificationsOpen && createPortal(
                <>
                  <div className="notif-overlay-backdrop" onClick={() => setNotificationsOpen(false)}></div>
                  <div className="notification-overlay glass">
                    <div className="dropdown-header">
                      <h4>System Alerts</h4>
                      <div className="header-actions-small">
                        <span onClick={() => setAlerts([])}>Clear All</span>
                        <X size={18} onClick={() => setNotificationsOpen(false)} style={{cursor: 'pointer'}} />
                      </div>
                    </div>
                    <div className="dropdown-body">
                      {alerts.length > 0 ? alerts.map(alert => (
                        <div key={alert.id} className={`notif-item ${alert.type}`}>
                          <AlertCircle size={18} />
                          <div className="notif-content">
                            <p>{alert.message}</p>
                            <span>{new Date().toLocaleTimeString()}</span>
                          </div>
                        </div>
                      )) : <p className="no-notif">No new notifications</p>}
                    </div>
                  </div>
                </>
              , document.body)}
            </div>
            <div className="user-profile" onClick={() => navigate('/admin/profile')} style={{cursor: 'pointer'}}>
              <div className="profile-info">
                <span className="profile-name">{user.name}</span>
                <span className="profile-role">Administrator</span>
              </div>
              <div className="avatar">
                {user.profile_image ? <img src={user.profile_image} alt="Profile" className="profile-avatar-img" /> : <User size={24} />}
              </div>
            </div>
          </div>
        </header>

        <div className="content-area">
          <Routes>
            <Route path="/" element={<AdminOverview />} />
            <Route path="/books" element={<BookManagement />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/profile" element={<AdminProfile />} />
            <Route path="/requests" element={<RequestManagement />} />
            <Route path="/ai" element={<AIModule />} />
            <Route path="/fines" element={<FineManagement />} />
            <Route path="/wishlist" element={<WishlistOverview />} />
            <Route path="/complaints" element={<ComplaintManagement />} />
            <Route path="/settings" element={<SystemSettings />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
