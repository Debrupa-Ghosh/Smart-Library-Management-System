import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Book, Clock, AlertTriangle, Wallet, RotateCcw, 
  Eye, X, Bell, TrendingUp, PieChart as PieIcon, 
  BarChart as BarIcon, Calendar, IndianRupee, Sparkles, ChevronRight,
  Info, CheckCircle, AlertCircle, BrainCircuit, User, MessageSquare, Heart
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend, LineChart, Line
} from 'recharts';
import { toast } from 'react-hot-toast';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-chart-tooltip">
        <p className="tooltip-label">{`${label || payload[0].name}`}</p>
        <div className="tooltip-values-list">
          {payload.map((pld, index) => (
            <p key={index} className="tooltip-value">
              <span className="value-dot" style={{ background: pld.color }}></span>
              <span className="value-name">{pld.name}:</span>
              <span className="value-num" style={{ color: pld.color }}>{pld.value}</span>
            </p>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const UserOverview = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [selectedReply, setSelectedReply] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recBooks, setRecBooks] = useState([]);
  const [recWishlist, setRecWishlist] = useState([]);
  const [recAnimatingId, setRecAnimatingId] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    fetchNotifications();
    fetchRecs();
  }, []);

  const fetchDashboardData = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/api/user/dashboard-data`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(res.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/api/user/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecs = async () => {
    const token = localStorage.getItem('token');
    try {
      const [booksRes, wishlistRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/user/books`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_BASE_URL}/api/user/wishlist`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setRecBooks(booksRes.data.slice(0, 5));
      setRecWishlist(wishlistRes.data.map(item => item.id));
    } catch (err) { console.error(err); }
  };

  const toggleRecWishlist = async (bookId) => {
    const token = localStorage.getItem('token');
    const isWished = recWishlist.some(id => String(id) === String(bookId));
    if (isWished) {
      setRecWishlist(recWishlist.filter(id => String(id) !== String(bookId)));
      try {
        await axios.delete(`${API_BASE_URL}/api/user/wishlist?book_id=${bookId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Removed from Wishlist');
      } catch (err) { toast.error('Error updating wishlist'); }
    } else {
      setRecAnimatingId(bookId);
      try {
        await axios.post(`${API_BASE_URL}/api/user/wishlist`, { book_id: bookId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRecWishlist(prev => [...prev, bookId]);
        toast.success('Added to Wishlist ❤️');
      } catch (err) { toast.error('Error updating wishlist'); }
      finally {
        setTimeout(() => {
          setRecAnimatingId(null);
          setRecWishlist(prev => prev.filter(id => String(id) !== String(bookId)));
        }, 600);
      }
    }
  };

  const handleRequest = async (bookId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_BASE_URL}/api/user/request`, { book_id: bookId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Request submitted successfully!');
    } catch (err) {
      toast.error('Failed to submit request');
    }
  };

  const closeNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  if (loading || !data) return <div className="loading">Initializing AI analytics...</div>;

  const COLORS = ['#2dd4bf', '#3b82f6', '#8b5cf6', '#ec4899'];

  const getAlertIcon = (severity) => {
    switch(severity) {
      case 'danger': return <AlertCircle size={18} className="text-red" />;
      case 'warning': return <AlertTriangle size={18} className="text-yellow" />;
      case 'success': return <CheckCircle size={18} className="text-green" />;
      default: return <Info size={18} className="text-blue" />;
    }
  };

  return (
    <div className="user-overview">
      
      {/* KPI Grid */}
      <div className="kpi-grid">
        <div className="kpi-card glass">
          <div className="kpi-icon blue"><Book /></div>
          <div className="kpi-info">
            <span className="kpi-label">Books Borrowed</span>
            <h3 className="kpi-value">{data.stats.borrowed}</h3>
          </div>
        </div>
        <div className="kpi-card glass">
          <div className="kpi-icon green"><Clock /></div>
          <div className="kpi-info">
            <span className="kpi-label">Due Books</span>
            <h3 className="kpi-value">{data.stats.due}</h3>
          </div>
        </div>
        <div className="kpi-card glass">
          <div className="kpi-icon red"><AlertTriangle /></div>
          <div className="kpi-info">
            <span className="kpi-label">Overdue Books</span>
            <h3 className="kpi-value">{data.stats.overdue}</h3>
          </div>
        </div>
        <div className="kpi-card glass">
          <div className="kpi-icon yellow"><IndianRupee /></div>
          <div className="kpi-info">
            <span className="kpi-label">Pending Fine</span>
            <h3 className="kpi-value">₹{data.stats.fines.toFixed(2)}</h3>
          </div>
        </div>
        <div className="kpi-card glass">
          <div className="kpi-icon purple"><RotateCcw /></div>
          <div className="kpi-info">
            <span className="kpi-label">Renewal Requests</span>
            <h3 className="kpi-value">{data.stats.renewal_requests || 0}</h3>
          </div>
        </div>
      </div>

      {/* Dynamic Alerts Section */}
      <div className="alerts-container">
        {notifications.map(note => (
          <div key={note.id} className={`alert-banner glass border-${note.severity}`}>
            <div className="alert-content">
              {getAlertIcon(note.severity)}
              <div className="alert-text">
                <strong>{note.type === 'admin_reply' ? 'Admin Reply:' : note.topic}</strong> 
                {note.type === 'admin_reply' ? ` Your complaint "${note.topic}" has a response.` : ` ${note.message}`}
              </div>
            </div>
            <div className="alert-actions">
              <span className="alert-time">{note.date}</span>
              {note.type === 'admin_reply' && (
                <button className={`btn-view view-${note.severity}`} onClick={() => setSelectedReply(note)}>
                  <Eye size={16} /> View Response
                </button>
              )}
              <button className="btn-close" onClick={() => closeNotification(note.id)}>
                <X size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Smart Recommendations */}
      <div className="recommendations-section">
        <div className="section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Sparkles size={22} className="text-yellow" />
            <h4 className="section-title">Smart Recommendations</h4>
          </div>
          <button className="btn-text" onClick={() => navigate('/user/browse')}>Explore Shelf <ChevronRight size={16} /></button>
        </div>
        <div className="recommendation-shelf">
          {recBooks.map((book, i) => {
            const isRecWished = recWishlist.some(id => String(id) === String(book.id));
            const isRecAnimating = String(recAnimatingId) === String(book.id);
            return (
              <div key={book.id} className="book-card-mini glass">
                <div className="match-tag">{90 + (5-i)}% Match</div>
                <button 
                  className={`rec-wishlist-btn ${isRecWished ? 'active' : ''} ${isRecAnimating ? 'heart-animating' : ''}`}
                  onClick={() => toggleRecWishlist(book.id)}
                  title={isRecWished ? 'Remove from Wishlist' : 'Add to Wishlist'}
                >
                  <Heart 
                    size={16} 
                    fill={isRecWished || isRecAnimating ? '#f43f5e' : 'none'} 
                    stroke={isRecWished || isRecAnimating ? '#f43f5e' : 'white'} 
                    strokeWidth={2.5}
                  />
                </button>
                <img src={book.cover_image} alt={book.title} />
                <div className="book-mini-details">
                  <h5>{book.title}</h5>
                  <p>{book.author}</p>
                  <button 
                    className="btn-request-mini" 
                    onClick={() => handleRequest(book.id)}
                  >
                    Request
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="analytics-grid">
        
        {/* Reading Duration Analysis */}
        <div className="chart-card glass span-2">
          <div className="chart-header">
            <div className="header-title-group">
              <BarIcon size={20} className="header-icon-fix" />
              <h4>Reading Duration Analysis</h4>
            </div>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={data.reading_duration} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="book" stroke="#94a3b8" fontSize={11} tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis hide={true} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="days" fill="#2dd4bf" radius={[8, 8, 0, 0]} barSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Reading Heatmap */}
        <div className="chart-card glass heatmap-card">
          <div className="chart-header">
            <div className="header-title-group">
              <Calendar size={20} className="header-icon-fix" />
              <h4>Weekly Activity Intensity</h4>
            </div>
          </div>
          <div className="heatmap-container-v2">
            <div className="heatmap-grid-v2">
              {Array.from({ length: 60 }).map((_, i) => (
                <div 
                  key={i} 
                  className="heatmap-cell-v2" 
                  style={{ 
                    background: Math.random() > 0.6 ? '#2dd4bf' : 'rgba(255,255,255,0.05)',
                    opacity: Math.random() > 0.6 ? (0.4 + Math.random() * 0.6) : 1
                  }}
                />
              ))}
            </div>
            <div className="heatmap-legend-v2">
              <span>Less</span>
              <div className="legend-scale-v2">
                <div className="scale-box" style={{ background: 'rgba(255,255,255,0.05)' }}></div>
                <div className="scale-box" style={{ background: '#2dd4bf', opacity: 0.4 }}></div>
                <div className="scale-box" style={{ background: '#2dd4bf', opacity: 0.7 }}></div>
                <div className="scale-box" style={{ background: '#2dd4bf' }}></div>
              </div>
              <span>More</span>
            </div>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="chart-card glass">
          <div className="chart-header">
            <div className="header-title-group">
              <PieIcon size={20} className="header-icon-fix" />
              <h4>Interests Distribution</h4>
            </div>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={data.categories}
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {data.categories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" verticalAlign="bottom" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fine History trend */}
        <div className="chart-card glass">
          <div className="chart-header">
            <div className="header-title-group">
              <TrendingUp size={20} className="header-icon-fix" />
              <h4>Fine History Trend</h4>
            </div>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={data.fine_history}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} axisLine={false} tickLine={false} />
                <YAxis hide={true} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorAmt)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Returns Stats */}
        <div className="chart-card glass">
          <div className="chart-header">
            <div className="header-title-group">
              <AlertTriangle size={20} className="header-icon-fix" />
              <h4>Discipline Tracking</h4>
            </div>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={data.returns_stats}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  dataKey="value"
                  stroke="none"
                  paddingAngle={5}
                >
                  <Cell fill="#2dd4bf" />
                  <Cell fill="#f43f5e" />
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36} iconType="rect" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI PREDICTION CHART (AI-Based Borrowing Forecast 🔥) */}
        <div className="chart-card glass span-3 ai-prediction-card">
          <div className="chart-header">
            <div className="header-title-group">
              <BrainCircuit size={24} className="text-teal" />
              <h4>AI-Based Borrowing Forecast</h4>
            </div>
            <div className="prediction-insight">
              <Sparkles size={14} />
              <span>AI predicts steady growth for Q3</span>
            </div>
          </div>
          <div className="chart-body" style={{ padding: '20px' }}>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={data.borrowing_prediction} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} axisLine={false} tickLine={false} padding={{ left: 20, right: 20 }} />
                <YAxis hide={true} />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '20px' }} />
                <Line 
                  type="monotone" 
                  dataKey="actual" 
                  stroke="#2dd4bf" 
                  strokeWidth={4} 
                  dot={{ fill: '#2dd4bf', r: 6, strokeWidth: 2, stroke: '#0f172a' }} 
                  activeDot={{ r: 8, stroke: 'white', strokeWidth: 2 }}
                  name="Actual Borrowed"
                  connectNulls
                />
                <Line 
                  type="monotone" 
                  dataKey="predicted" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  strokeDasharray="8 5" 
                  dot={{ fill: '#3b82f6', r: 4, strokeWidth: 1, stroke: '#0f172a' }} 
                  name="AI Prediction"
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Reply Modal */}
      {selectedReply && (
        <div className="modal-overlay">
          <div className="modal-content glass">
            <div className="modal-header">
              <h3>System Notification</h3>
              <X className="close-icon" onClick={() => setSelectedReply(null)} />
            </div>
            <div className="modal-body">
              <div className="notif-detail-header">
                <div className="notif-topic-group">
                  <span className={`severity-badge ${selectedReply.severity}`}>{selectedReply.topic}</span>
                </div>
                <span className="notif-full-date">{selectedReply.date}</span>
              </div>
              
              {selectedReply.message && (
                <div className="msg-bubble user-msg">
                  <div className="bubble-icon-wrap"><User size={16} /></div>
                  <div className="bubble-content">
                    <label>Your Inquiry:</label>
                    <p>{selectedReply.message}</p>
                  </div>
                </div>
              )}
              
              <div className={`msg-bubble response-${selectedReply.severity}`}>
                <div className="bubble-icon-wrap"><MessageSquare size={16} /></div>
                <div className="bubble-content">
                  <label>{selectedReply.type === 'admin_reply' ? 'Admin Response:' : 'Alert Details:'}</label>
                  <p>{selectedReply.admin_reply || selectedReply.message}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer" style={{ justifyContent: 'flex-start' }}>
              <button className="btn btn-primary" onClick={() => setSelectedReply(null)}>Understood</button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .user-overview { padding: 1.5rem; color: white; }
        
        .kpi-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1rem; margin-bottom: 2rem; }
        .kpi-card { padding: 1.2rem; display: flex; align-items: center; gap: 1rem; border-radius: 20px; transition: 0.3s; }
        .kpi-card:hover { transform: translateY(-5px); }
        .kpi-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        
        .kpi-icon.blue { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
        .kpi-icon.green { background: rgba(45, 212, 191, 0.1); color: #2dd4bf; }
        .kpi-icon.red { background: rgba(244, 63, 94, 0.1); color: #f43f5e; }
        .kpi-icon.yellow { background: rgba(251, 191, 36, 0.1); color: #fbbf24; }
        .kpi-icon.purple { background: rgba(139, 92, 246, 0.1); color: #8b5cf6; }

        .kpi-info { display: flex; flex-direction: column; gap: 4px; overflow: hidden; }
        .kpi-label { font-size: 0.75rem; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap; }
        .kpi-value { font-size: 1.4rem; font-weight: 800; color: white; margin: 0; white-space: nowrap; }
        
        .alerts-container { margin: 2rem 0; display: flex; flex-direction: column; gap: 12px; }
        .alert-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.2rem 1.5rem;
          border-radius: 16px;
          animation: slideDown 0.4s ease-out;
          border-left: 5px solid transparent;
        }
        .alert-banner.border-success { border-left-color: #2dd4bf; }
        .alert-banner.border-danger { border-left-color: #f43f5e; }
        .alert-banner.border-warning { border-left-color: #fbbf24; }
        
        @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        
        .alert-content { display: flex; align-items: center; gap: 12px; flex: 1; }
        .text-green { color: #2dd4bf; }
        .text-red { color: #f43f5e; }
        .text-yellow { color: #fbbf24; }
        
        .alert-text { font-size: 0.9rem; line-height: 1.4; }
        .alert-text strong { margin-right: 8px; font-weight: 700; }

        .alert-actions { display: flex; align-items: center; gap: 15px; }
        .alert-time { font-size: 0.75rem; color: var(--text-dim); }

        .btn-view {
          padding: 6px 14px;
          border-radius: 8px;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: 0.3s;
          border: 1px solid transparent;
        }
        .view-success { background: rgba(45, 212, 191, 0.1); color: #2dd4bf; border-color: rgba(45, 212, 191, 0.2); }
        .view-danger { background: rgba(244, 63, 94, 0.1); color: #f43f5e; border-color: rgba(244, 63, 94, 0.2); }
        .view-warning { background: rgba(251, 191, 36, 0.1); color: #fbbf24; border-color: rgba(251, 191, 36, 0.2); }
        .btn-view:hover { filter: brightness(1.2); }

        .btn-close { background: transparent; border: none; color: var(--text-dim); cursor: pointer; transition: 0.2s; }
        .btn-close:hover { color: white; transform: rotate(90deg); }

        .recommendations-section { margin-bottom: 3rem; }
        .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .section-title { font-size: 1.1rem; font-weight: 700; color: white; margin: 0; }
        .btn-text { background: transparent; border: none; color: var(--accent-blue); display: flex; align-items: center; gap: 4px; font-weight: 600; cursor: pointer; font-size: 0.85rem; }
        
        .recommendation-shelf { display: flex; gap: 1.5rem; overflow-x: auto; padding-bottom: 1rem; scrollbar-width: none; }
        .recommendation-shelf::-webkit-scrollbar { display: none; }
        
        .book-card-mini { 
          min-width: 200px; 
          border-radius: 16px; 
          overflow: hidden; 
          position: relative; 
          transition: 0.3s;
          flex-shrink: 0;
        }
        .book-card-mini:hover { transform: translateY(-8px); }
        .match-tag { position: absolute; top: 12px; left: 12px; background: #2dd4bf; color: #0f172a; padding: 2px 8px; border-radius: 4px; font-size: 0.7rem; font-weight: 800; z-index: 2; }
        .rec-wishlist-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 30px;
          height: 30px;
          border-radius: 8px;
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(255,255,255,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(4px);
          cursor: pointer;
          z-index: 2;
          transition: background 0.3s, transform 0.3s;
        }
        .rec-wishlist-btn:hover { background: rgba(244, 63, 94, 0.15); transform: scale(1.1); }
        .rec-wishlist-btn:hover svg { stroke: #f43f5e !important; }
        .rec-wishlist-btn.active { background: rgba(244, 63, 94, 0.15); border-color: rgba(244, 63, 94, 0.4); }
        .rec-wishlist-btn.active svg { fill: #f43f5e; stroke: #f43f5e; }
        .rec-wishlist-btn.heart-animating { animation: heartPop 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97); }
        @keyframes heartPop {
          0%   { transform: scale(1); }
          30%  { transform: scale(1.35); }
          60%  { transform: scale(0.9); }
          100% { transform: scale(1); }
        }
        .book-card-mini img { width: 100%; height: 260px; object-fit: cover; }
        .book-mini-details { padding: 1rem; background: linear-gradient(to top, rgba(15, 23, 42, 0.95), transparent); }
        .book-mini-details h5 { font-size: 0.9rem; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .book-mini-details p { color: var(--text-dim); font-size: 0.75rem; margin-bottom: 12px; }
        .btn-request-mini { width: 100%; padding: 7px; background: var(--accent-blue); border: none; color: white; border-radius: 8px; font-weight: 600; font-size: 0.8rem; cursor: pointer; }

        .analytics-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          margin-top: 2rem;
        }
        .chart-card { padding: 1.5rem; border-radius: 24px; min-height: 280px; display: flex; flex-direction: column; }
        .chart-card.span-2 { grid-column: span 2; }
        .chart-card.span-3 { grid-column: span 3; }
        
        .chart-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1.5rem; }
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
        }

        .modal-content {
          width: 100%;
          max-width: 550px;
          padding: 2.5rem;
          border-radius: 28px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(15, 23, 42, 0.95);
          box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.6);
          animation: modalSlideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes modalSlideUp {
          from { opacity: 0; transform: translateY(30px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .modal-header h3 {
          font-size: 1.6rem;
          font-weight: 800;
          letter-spacing: -0.5px;
          margin: 0;
        }

        .close-icon {
          color: var(--text-dim);
          cursor: pointer;
          transition: 0.3s;
        }

        .close-icon:hover {
          color: white;
          transform: rotate(90deg);
        }

        .modal-body { 
          display: flex; 
          flex-direction: column; 
          gap: 1.5rem; 
        }

        .notif-detail-header { 
          display: flex; 
          justify-content: space-between; 
          align-items: center; 
          margin-bottom: 0.5rem; 
        }

        .severity-badge { padding: 5px 14px; border-radius: 20px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; }
        .severity-badge.success { background: rgba(45, 212, 191, 0.15); color: #2dd4bf; }
        .severity-badge.danger { background: rgba(244, 63, 94, 0.15); color: #f43f5e; }
        .severity-badge.warning { background: rgba(251, 191, 36, 0.15); color: #fbbf24; }
        .notif-full-date { font-size: 0.8rem; color: var(--text-dim); font-weight: 500; }

        .msg-bubble { 
          padding: 1.5rem; 
          border-radius: 20px; 
          background: rgba(255,255,255,0.03); 
          border: 1px solid rgba(255,255,255,0.08); 
          display: flex; 
          gap: 1.25rem; 
        }

        .bubble-icon-wrap { 
          width: 44px; 
          height: 44px; 
          border-radius: 12px; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          background: rgba(255,255,255,0.05); 
          flex-shrink: 0; 
          color: var(--text-dim); 
        }

        .bubble-content { flex: 1; }
        .msg-bubble label { 
          display: block; 
          font-size: 0.7rem; 
          font-weight: 800; 
          text-transform: uppercase; 
          margin-bottom: 8px; 
          color: var(--text-dim); 
          letter-spacing: 0.8px; 
        }

        .msg-bubble p { 
          font-size: 1rem; 
          line-height: 1.6; 
          margin: 0; 
          color: #f1f5f9; 
        }
        
        .user-msg { border: 1px solid rgba(59, 130, 246, 0.2); background: rgba(59, 130, 246, 0.03); }
        .user-msg .bubble-icon-wrap { color: var(--accent-blue); background: rgba(59, 130, 246, 0.1); }
        
        .response-success { border: 1px solid rgba(45, 212, 191, 0.2); background: rgba(45, 212, 191, 0.03); }
        .response-success .bubble-icon-wrap { color: #2dd4bf; background: rgba(45, 212, 191, 0.1); }
        
        .response-danger { border: 1px solid rgba(244, 63, 94, 0.2); background: rgba(244, 63, 94, 0.03); }
        .response-danger .bubble-icon-wrap { color: #f43f5e; background: rgba(244, 63, 94, 0.1); }
        
        .response-warning { border: 1px solid rgba(251, 191, 36, 0.2); background: rgba(251, 191, 36, 0.03); }
        .response-warning .bubble-icon-wrap { color: #fbbf24; background: rgba(251, 191, 36, 0.1); }

        .modal-footer { 
          margin-top: 2rem; 
          display: flex;
          justify-content: flex-start;
        }
        
        .header-title-group { display: flex; align-items: center; gap: 10px; }
        .header-text-stacked { display: flex; flex-direction: column; }
        .header-icon-fix { color: var(--text-dim); flex-shrink: 0; }
        .chart-header h4 { font-size: 0.85rem; letter-spacing: 1px; text-transform: uppercase; font-weight: 700; color: var(--text-dim); margin: 0; }
        .sub-heading { font-size: 0.65rem; color: #94a3b8; text-transform: none; margin-top: 2px; }

        .ai-prediction-card { border: 1px solid rgba(45, 212, 191, 0.2); background: rgba(15, 23, 42, 0.4); min-height: 400px; }
        .prediction-insight { 
          display: flex; align-items: center; gap: 8px; 
          background: rgba(45, 212, 191, 0.1); 
          padding: 6px 12px; border-radius: 20px; 
          font-size: 0.7rem; font-weight: 700; color: #2dd4bf;
          border: 1px solid rgba(45, 212, 191, 0.2);
        }

        /* Custom Tooltip */
        .custom-chart-tooltip {
          background: #1a1a2e;
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 12px 16px;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.4);
          backdrop-filter: blur(10px);
        }
        .tooltip-label { color: white !important; font-size: 0.85rem; margin-bottom: 8px; font-weight: 700; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 5px; }
        .tooltip-values-list { display: flex; flex-direction: column; gap: 6px; }
        .tooltip-value { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; }
        .value-dot { width: 8px; height: 8px; border-radius: 50%; }
        .value-name { color: #94a3b8; }
        .value-num { font-weight: 800; font-size: 0.95rem; }

        .chart-card.heatmap-card { min-height: 280px !important; padding-bottom: 1.5rem; }
        .heatmap-container-v2 { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0; }
        .heatmap-grid-v2 { display: grid; grid-template-columns: repeat(12, 1fr); gap: 6px; margin: 0 0 1rem 0; max-width: 280px; }
        .heatmap-cell-v2 { width: 18px; height: 18px; border-radius: 4px; transition: 0.3s; border: 1px solid transparent; }
        .heatmap-cell-v2:hover { transform: scale(1.3); z-index: 5; box-shadow: 0 0 10px #2dd4bf; border-color: white; }
        .recharts-legend-wrapper { 
          border-top: 1px solid rgba(255,255,255,0.1); 
          padding-top: 15px !important; 
        }
        .heatmap-legend-v2 { display: flex; align-items: center; gap: 10px; font-size: 0.7rem; color: var(--text-dim); }
        .legend-scale-v2 { display: flex; gap: 4px; }
        .scale-box { width: 10px; height: 10px; border-radius: 2px; }

        @media (max-width: 1100px) {
          .analytics-grid { grid-template-columns: 1fr 1fr; }
          .chart-card.span-2, .chart-card.span-3 { grid-column: auto; }
          .recommendation-shelf { gap: 1rem; }
          .book-card-mini { min-width: 160px; }
        }
      `}} />
    </div>
  );
};

export default UserOverview;
