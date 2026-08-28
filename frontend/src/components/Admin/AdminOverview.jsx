import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area
} from 'recharts';
import { Book, Users, Clock, AlertCircle, IndianRupee, Activity, Calendar, X, TrendingUp } from 'lucide-react';
import axios from 'axios';

const AdminOverview = () => {
  const [stats, setStats] = useState({
    total_books: 0, total_users: 0, total_issued: 0, total_overdue: 0, total_revenue: 0,
    avg_duration: 0, daily_activity: [], duration_trend: [], retention_trend: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const trendingData = [
    { name: 'Gatsby', value: 400 }, { name: 'Sapiens', value: 300 },
    { name: 'Hobbit', value: 200 }, { name: 'Clean Code', value: 278 },
    { name: 'Steve Jobs', value: 189 },
  ];

  const categoryData = [
    { name: 'Fiction', value: 400 }, { name: 'Science', value: 300 },
    { name: 'History', value: 300 }, { name: 'Tech', value: 200 },
  ];

  const COLORS = ['#3182ce', '#48bb78', '#ecc94b', '#f56565'];

  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setError("No authentication token found. Please logout and login again.");
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get(`${API_BASE_URL}/api/admin/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching stats:", err.response?.data || err.message);
        setError(err.response?.data?.error || "Failed to load dashboard data. Please ensure you are logged in as admin.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="loading-container glass">Loading Dashboard Analytics...</div>;
  if (error) return <div className="error-container glass"><h3>⚠️ Error</h3><p>{error}</p><button onClick={() => window.location.reload()} className="btn btn-primary">Retry</button></div>;

  return (
    <div className="overview-container">
      <div className="kpi-grid">
        <div className="kpi-card glass">
          <Book className="kpi-icon blue" />
          <div className="kpi-info">
            <span className="kpi-label">Total Books</span>
            <h3 className="kpi-value">{stats.total_books}</h3>
          </div>
        </div>
        <div className="kpi-card glass">
          <Users className="kpi-icon green" />
          <div className="kpi-info">
            <span className="kpi-label">Total Users</span>
            <h3 className="kpi-value">{stats.total_users}</h3>
          </div>
        </div>
        <div className="kpi-card glass">
          <Clock className="kpi-icon yellow" />
          <div className="kpi-info">
            <span className="kpi-label">Books Issued</span>
            <h3 className="kpi-value">{stats.total_issued}</h3>
          </div>
        </div>
        <div className="kpi-card glass">
          <AlertCircle className="kpi-icon red" />
          <div className="kpi-info">
            <span className="kpi-label">Overdue</span>
            <h3 className="kpi-value">{stats.total_overdue}</h3>
          </div>
        </div>
        <div className="kpi-card glass">
          <IndianRupee className="kpi-icon green" />
          <div className="kpi-info">
            <span className="kpi-label">Revenue</span>
            <h3 className="kpi-value">₹{stats.total_revenue}</h3>
          </div>
        </div>
      </div>

      <div className="alerts-section">
        {stats.total_overdue > 0 && (
          <div className="alert-card glass danger">
            <div className="alert-content">
              <AlertCircle size={20} />
              <span style={{ color: '#ef8c8cff' }}>Attention: {stats.total_overdue} books are currently overdue. Action required!</span>
            </div>
            <button className="alert-close" onClick={(e) => e.target.closest('.alert-card').remove()}>
              <X size={16} />
            </button>
          </div>
        )}
        <div className="alert-card glass info">
          <div className="alert-content">
            <Users size={20} />
            <span style={{ color: '#FFDE21' }}>New membership requests pending review.</span>
          </div>
          <button className="alert-close" onClick={(e) => e.target.closest('.alert-card').remove()}>
            <X size={16} />
          </button>
        </div>
        <div className="alert-card glass warning">
          <div className="alert-content">
            <TrendingUp size={20} />
            <span style={{ color: '#0df24eff' }}>System Growth: {stats.total_users} users active this month.</span>
          </div>
          <button className="alert-close" onClick={(e) => e.target.closest('.alert-card').remove()}>
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="charts-grid-full">
        <div className="chart-card glass">
          <h4>Daily Reading Activity Trend (Last 30 Days)</h4>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={stats.daily_activity}>
              <defs>
                <linearGradient id="colorIssued" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3182ce" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3182ce" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorReturned" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#48bb78" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#48bb78" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff11" />
              <XAxis dataKey="date" stroke="#a0aec0" tick={{ fontSize: 10 }} />
              <YAxis stroke="#a0aec0" />
              <Tooltip contentStyle={{ backgroundColor: '#1a202c', border: 'none' }} />
              <Legend />
              <Area type="monotone" dataKey="issued" stroke="#3182ce" fillOpacity={1} fill="url(#colorIssued)" />
              <Area type="monotone" dataKey="returned" stroke="#48bb78" fillOpacity={1} fill="url(#colorReturned)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card glass">
          <h4>Top 5 Trending Books</h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trendingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff11" />
              <XAxis dataKey="name" stroke="#a0aec0" />
              <YAxis stroke="#a0aec0" />
              <Tooltip contentStyle={{ backgroundColor: '#1a202c', border: 'none' }} />
              <Bar dataKey="value" fill="#3182ce" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card glass">
          <h4>Reading Duration Trend (Monthly Avg)</h4>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.duration_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff11" />
              <XAxis dataKey="month" stroke="#a0aec0" />
              <YAxis stroke="#a0aec0" label={{ value: 'Days', angle: -90, position: 'insideLeft', fill: '#a0aec0' }} />
              <Tooltip contentStyle={{ backgroundColor: '#1a202c', border: 'none' }} />
              <Legend />
              <Line type="monotone" dataKey="avg_days" stroke="#ecc94b" strokeWidth={3} dot={{ r: 6 }} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="charts-grid-uneven">
        <div className="chart-card glass">
          <h4>Category Distribution</h4>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card glass">
          <h4>New vs Returning User Activity</h4>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={stats.retention_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff11" />
              <XAxis dataKey="month" stroke="#a0aec0" />
              <YAxis stroke="#a0aec0" />
              <Tooltip contentStyle={{ backgroundColor: '#1a202c', border: 'none' }} />
              <Legend />
              <Line type="monotone" dataKey="new" name="New Users" stroke="#3182ce" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="returning" name="Returning Users" stroke="#48bb78" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
