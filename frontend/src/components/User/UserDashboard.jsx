import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { 
  LayoutDashboard, Book, BookOpen, MessageSquare, 
  Heart, FileText, Wallet, LogOut, User, Bell, X, AlertCircle, Menu
} from 'lucide-react';
import UserOverview from './UserOverview';
import BrowseBooks from './BrowseBooks';
import MyBooks from './MyBooks';
import ComplaintBox from './ComplaintBox';
import UserProfile from './UserProfile';
import MyRequests from './MyRequests';
import Wishlist from './Wishlist';
import MyFines from './MyFines';
import Placeholder from '../Placeholder';
import AIChatbot from '../AIChatbot';
import './UserDashboard.css';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'info', message: 'Your book "Clean Code" is due in 3 days.' },
    { id: 2, type: 'success', message: 'Your renewal request for "The Hobbit" was approved.' },
    { id: 3, type: 'warning', message: 'You have a pending fine of ₹50.' }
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
    <div className={`user-layout ${isSidebarOpen ? 'sidebar-open' : 'sidebar-mini'}`}>
      <aside className={`sidebar glass ${isSidebarOpen ? 'open' : 'collapsed'}`}>
        <button className="sidebar-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)} title={isSidebarOpen ? 'Close Sidebar' : 'Open Sidebar'}>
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
          <Link to="/user" className="nav-item" title="Dashboard">
            <LayoutDashboard size={20} />
            {isSidebarOpen && <span>Dashboard</span>}
          </Link>
          <Link to="/user/browse" className="nav-item" title="Browse Books">
            <BookOpen size={20} />
            {isSidebarOpen && <span>Browse Books</span>}
          </Link>
          <Link to="/user/my-books" className="nav-item" title="My Books">
            <Book size={20} />
            {isSidebarOpen && <span>My Books</span>}
          </Link>
          <Link to="/user/requests" className="nav-item" title="Requests">
            <FileText size={20} />
            {isSidebarOpen && <span>Requests</span>}
          </Link>
          <Link to="/user/wishlist" className="nav-item" title="Wishlist">
            <Heart size={20} />
            {isSidebarOpen && <span>Wishlist</span>}
          </Link>
          <Link to="/user/fines" className="nav-item" title="Fines">
            <Wallet size={20} />
            {isSidebarOpen && <span>Fines</span>}
          </Link>
          <Link to="/user/complaint" className="nav-item" title="Complaint Box">
            <MessageSquare size={20} />
            {isSidebarOpen && <span>Complaint Box</span>}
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
          <div className="welcome-msg">
            <h2>Welcome back, <span className="user-name-highlight">{user.name}!</span></h2>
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
                      <h4>Notifications</h4>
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
            <div className="user-profile" onClick={() => navigate('/user/profile')} style={{cursor: 'pointer'}}>
              <div className="avatar">
                {user.profile_image ? <img src={user.profile_image} alt="Profile" className="profile-avatar-img" /> : <User size={24} />}
              </div>
            </div>
          </div>
        </header>

        <div className="content-area">
          <Routes>
            <Route path="/" element={<UserOverview />} />
            <Route path="/browse" element={<BrowseBooks />} />
            <Route path="/my-books" element={<MyBooks />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/requests" element={<MyRequests />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/fines" element={<MyFines />} />
            <Route path="/complaint" element={<ComplaintBox />} />
          </Routes>
        </div>

      </main>

      <AIChatbot />
    </div>
  );
};

export default UserDashboard;
