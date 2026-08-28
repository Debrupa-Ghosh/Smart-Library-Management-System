import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Cpu, TrendingUp, AlertTriangle, Lightbulb, 
  Bell, CheckCircle, RefreshCw, BarChart3, 
  Sparkles, Zap, ShieldAlert, ChevronRight
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, Cell 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

const AIModule = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [topBooks, setTopBooks] = useState([]);
  const [overdueCount, setOverdueCount] = useState(0);
  const [demandHistory, setDemandHistory] = useState([]);
  const [lastRun, setLastRun] = useState("Never");
  const [loading, setLoading] = useState(true);
  const [notifying, setNotifying] = useState(false);
  const [applyingId, setApplyingId] = useState(null);

  const riskData = [
    { name: 'High Risk', count: 12, color: '#ff4d4d' },
    { name: 'Medium Risk', count: 25, color: '#ffa500' },
    { name: 'Low Risk', count: 150, color: '#00e676' },
  ];

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [recRes, topRes, demandRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/admin/ai-recommendations`, { headers }),
        axios.get(`${API_BASE_URL}/api/admin/top-predicted-books`, { headers }),
        axios.get(`${API_BASE_URL}/api/admin/demand-prediction`, { headers })
      ]);
      setRecommendations(recRes.data.recommendations);
      setOverdueCount(recRes.data.overdue_count);
      setLastRun(recRes.data.last_run || "Never");
      setTopBooks(topRes.data);
      
      const actual = demandRes.data.actual.map(d => ({ ...d, actualCount: d.count }));
      const predicted = demandRes.data.predicted.map(d => ({ ...d, predictedCount: d.count }));
      setDemandHistory([...actual, ...predicted]);
      
      setLoading(false);
    } catch (err) {
      toast.error('AI Brain is thinking...');
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const triggerNotifications = async () => {
    setNotifying(true);
    const token = localStorage.getItem('token');
    try {
      const res = await axios.post(`${API_BASE_URL}/api/admin/ai-notifications`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data.message);
      setLastRun(res.data.last_run);
      setNotifying(false);
    } catch (err) {
      toast.error('Notification system failure');
      setNotifying(false);
    }
  };

  const handleApplyRecommendation = async (rec) => {
    const token = localStorage.getItem('token');
    setApplyingId(rec.id);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/admin/apply-recommendation`, 
        { id: rec.id, type: rec.type }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message);
      setRecommendations(prev => prev.filter(r => r.id !== rec.id));
    } catch (err) {
      toast.error('Failed to apply recommendation');
    } finally {
      setApplyingId(null);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div 
      className="ai-module-wrapper"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header Section with Glow */}
      <div className="ai-hero-section">
        <div className="ai-hero-content">
          <div className="ai-badge">
            <Sparkles size={14} className="sparkle-icon" />
            <span>AI Powered Intelligence</span>
          </div>
          <h1>Strategic <span className="text-gradient">Intelligence Center</span></h1>
          <p>Harnessing advanced predictive models to optimize library operations and borrower engagement.</p>
        </div>
        <div className="ai-hero-stats">
          <div className="stat-pill">
            <Zap size={16} color="var(--accent-blue)" />
            <span>98.4% Accuracy</span>
          </div>
          <div className="stat-pill">
            <ShieldAlert size={16} color="#ff4d4d" />
            <span>{overdueCount} Risks Active</span>
          </div>
        </div>
      </div>

      <div className="ai-main-layout">
        <div className="ai-content-main">
          {/* Top Row: Analytics */}
          <div className="analytics-row">
            <motion.div className="ai-panel glass-card" variants={itemVariants}>
              <div className="panel-header">
                <div className="header-icon-box warning">
                  <AlertTriangle size={20} />
                </div>
                <div className="header-text">
                  <h3>Borrowing Risk Analysis</h3>
                  <p>Probability of overdue returns</p>
                </div>
              </div>
              <div className="panel-body chart-box">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={riskData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'var(--text-dim)', fontSize: 11 }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {riskData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                      ))}
                    </Bar>
                    <Tooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      contentStyle={{ 
                        background: 'rgba(15, 15, 35, 0.9)', 
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.1)', 
                        borderRadius: '12px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="panel-footer">
                <div className="risk-indicator">
                  <div className="pulse-dot"></div>
                  <span>Real-time monitoring active</span>
                </div>
              </div>
            </motion.div>

            <motion.div className="ai-panel glass-card" variants={itemVariants}>
              <div className="panel-header">
                <div className="header-icon-box success">
                  <TrendingUp size={20} />
                </div>
                <div className="header-text">
                  <h3>Demand Forecast</h3>
                  <p>Inventory demand trends</p>
                </div>
              </div>
              <div className="panel-body chart-box">
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={demandHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'var(--text-dim)', fontSize: 10 }}
                      tickFormatter={(val) => val.split('-').slice(2).join('/')}
                    />
                    <Area type="monotone" dataKey="actualCount" stroke="var(--accent-blue)" strokeWidth={3} fillOpacity={1} fill="url(#colorArea)" />
                    <Area type="monotone" dataKey="predictedCount" stroke="var(--accent-blue)" strokeWidth={2} strokeDasharray="6 4" fill="none" opacity={0.5} />
                    <Tooltip 
                      contentStyle={{ 
                        background: 'rgba(15, 15, 35, 0.9)', 
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.1)', 
                        borderRadius: '12px'
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="panel-footer">
                <span className="trend-label">Projected Growth: <span className="positive">+12.4%</span></span>
              </div>
            </motion.div>
          </div>

          {/* High Demand Books */}
          <motion.div className="ai-panel glass-card full-width" variants={itemVariants}>
            <div className="panel-header">
              <div className="header-icon-box info">
                <BarChart3 size={20} />
              </div>
              <div className="header-text">
                <h3>High Demand Inventory Forecast</h3>
                <p>Top 5 titles expected to trend in the next 7 days</p>
              </div>
            </div>
            <div className="predicted-books-shelf">
              {topBooks.map((book, idx) => (
                <motion.div 
                  key={idx} 
                  className="book-prediction-card"
                  whileHover={{ y: -5, backgroundColor: 'rgba(255,255,255,0.06)' }}
                >
                  <div className="book-cover-wrapper">
                    <img src={book.cover_image} alt="" />
                    <div className="demand-badge">{book.predicted_growth}</div>
                  </div>
                  <div className="book-details">
                    <h4>{book.title}</h4>
                    <p>{book.author}</p>
                    <div className="confidence-meter">
                      <div className="meter-bg">
                        <div className="meter-fill" style={{ width: book.confidence }}></div>
                      </div>
                      <span>{book.confidence} Confidence</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Sidebar: Recommendations & Actions */}
        <div className="ai-content-side">
          <motion.div className="ai-panel glass-card side-panel" variants={itemVariants}>
            <div className="panel-header">
              <div className="header-icon-box info">
                <Lightbulb size={20} />
              </div>
              <div className="header-text">
                <h3>AI Insights</h3>
                <p>Suggested Actions</p>
              </div>
            </div>
            <div className="insights-list">
              <AnimatePresence mode="popLayout">
                {recommendations.length > 0 ? recommendations.map(rec => (
                  <motion.div 
                    key={rec.id} 
                    className={`insight-item ${rec.priority}`}
                    layout
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                  >
                    <div className="insight-content">
                      <p>{rec.message}</p>
                      <button 
                        className={`apply-btn ${applyingId === rec.id ? 'loading' : ''}`}
                        onClick={() => handleApplyRecommendation(rec)}
                        disabled={applyingId !== null}
                      >
                        {applyingId === rec.id ? <RefreshCw className="spin" size={14} /> : <ChevronRight size={16} />}
                      </button>
                    </div>
                  </motion.div>
                )) : (
                  <div className="empty-state">
                    <CheckCircle color="var(--accent-green)" size={32} />
                    <p>No immediate actions suggested. Systems stable.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.div className="ai-panel glass-card action-panel highlight-blue" variants={itemVariants}>
            <div className="panel-header">
              <div className="header-icon-box">
                <Bell size={20} />
              </div>
              <div className="header-text">
                <h3>System Orchestrator</h3>
                <p>Automated Interventions</p>
              </div>
            </div>
            <div className="orchestrator-body">
              <div className="orchestrator-info">
                <span className="info-label">Target Audience</span>
                <span className="info-value">{overdueCount} Users at Risk</span>
              </div>
              <button 
                className={`execute-btn ${notifying ? 'loading' : ''}`}
                onClick={triggerNotifications}
                disabled={notifying}
              >
                {notifying ? <RefreshCw className="spin" /> : <Zap size={18} />}
                <span>Execute Notification Cycle</span>
              </button>
              <div className="last-run-info">
                <span>Last executed: {lastRun}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .ai-module-wrapper {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
          padding-bottom: 3rem;
        }

        .text-gradient {
          background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        /* Hero Section */
        .ai-hero-section {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          padding: 2rem;
          background: radial-gradient(circle at top left, rgba(59, 130, 246, 0.1), transparent 40%);
          border-radius: 24px;
          border: 1px solid rgba(255,255,255,0.05);
        }

        .ai-hero-content h1 {
          font-size: 2.5rem;
          margin: 0.5rem 0;
          font-weight: 800;
        }

        .ai-hero-content p {
          color: var(--text-dim);
          max-width: 500px;
          font-size: 1.1rem;
        }

        .ai-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(59, 130, 246, 0.15);
          color: #60a5fa;
          padding: 6px 14px;
          border-radius: 100px;
          font-size: 0.8rem;
          font-weight: 600;
          width: fit-content;
          border: 1px solid rgba(59, 130, 246, 0.2);
        }

        .ai-hero-stats {
          display: flex;
          gap: 1rem;
        }

        .stat-pill {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(255,255,255,0.03);
          padding: 10px 16px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.05);
          font-size: 0.9rem;
          font-weight: 500;
        }

        /* Layout */
        .ai-main-layout {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 2rem;
        }

        .ai-content-main {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .ai-content-side {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .analytics-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        /* Panels */
        .ai-panel {
          padding: 1.8rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .glass-card {
          background: rgba(15, 15, 30, 0.4);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.2);
        }

        .panel-header {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .header-icon-box {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,0.05);
        }

        .header-icon-box.warning { color: #ff4d4d; background: rgba(255, 77, 77, 0.1); }
        .header-icon-box.success { color: #00e676; background: rgba(0, 230, 118, 0.1); }
        .header-icon-box.info { color: #60a5fa; background: rgba(96, 165, 250, 0.1); }

        .header-text h3 { margin: 0; font-size: 1.1rem; color: #fff; }
        .header-text p { margin: 0; font-size: 0.85rem; color: var(--text-dim); }

        .panel-footer {
          border-top: 1px solid rgba(255,255,255,0.05);
          padding-top: 1rem;
          font-size: 0.85rem;
          color: var(--text-dim);
        }

        /* Predicted Books Shelf */
        .predicted-books-shelf {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: 1.5rem;
        }

        .book-prediction-card {
          padding: 12px;
          border-radius: 18px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.04);
          transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
        }

        .book-cover-wrapper {
          position: relative;
          aspect-ratio: 2/3;
          margin-bottom: 12px;
          border-radius: 12px;
          overflow: hidden;
        }

        .book-cover-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .demand-badge {
          position: absolute;
          top: 8px;
          right: 8px;
          background: rgba(0, 230, 118, 0.9);
          backdrop-filter: blur(4px);
          color: #000;
          padding: 4px 8px;
          border-radius: 8px;
          font-size: 0.7rem;
          font-weight: 800;
        }

        .book-details h4 {
          font-size: 0.9rem;
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .book-details p {
          font-size: 0.75rem;
          color: var(--text-dim);
          margin: 4px 0 10px;
        }

        .confidence-meter {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .meter-bg {
          height: 4px;
          background: rgba(255,255,255,0.05);
          border-radius: 2px;
          overflow: hidden;
        }

        .meter-fill {
          height: 100%;
          background: var(--accent-blue);
          border-radius: 2px;
        }

        .confidence-meter span {
          font-size: 0.65rem;
          color: var(--text-dim);
        }

        /* Insights List */
        .insights-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .insight-item {
          background: rgba(255,255,255,0.03);
          border-radius: 16px;
          padding: 1rem;
          border-left: 4px solid #60a5fa;
        }

        .insight-item.high { border-left-color: #ff4d4d; }
        .insight-item.medium { border-left-color: #ffa500; }
        .insight-item.low { border-left-color: #00e676; }

        .insight-content {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .insight-content p {
          margin: 0;
          font-size: 0.9rem;
          flex: 1;
          line-height: 1.4;
        }

        .apply-btn {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.05);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: 0.2s;
        }

        .apply-btn:hover {
          background: var(--accent-blue);
          border-color: var(--accent-blue);
        }

        /* Action Panel */
        .action-panel.highlight-blue {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(15, 15, 30, 0.4) 100%);
          border: 1px solid rgba(59, 130, 246, 0.2);
        }

        .orchestrator-body {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .orchestrator-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(255,255,255,0.03);
          padding: 12px 16px;
          border-radius: 12px;
        }

        .info-label { font-size: 0.8rem; color: var(--text-dim); }
        .info-value { font-size: 0.95rem; font-weight: 700; color: #60a5fa; }

        .execute-btn {
          width: 100%;
          padding: 14px;
          border-radius: 14px;
          border: none;
          background: #3b82f6;
          color: #fff;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          cursor: pointer;
          transition: 0.3s;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }

        .execute-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
          background: #2563eb;
        }

        .execute-btn:disabled { opacity: 0.7; cursor: not-allowed; }

        .last-run-info {
          text-align: center;
          font-size: 0.75rem;
          color: var(--text-dim);
        }

        .positive { color: #00e676; font-weight: 700; }

        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        .sparkle-icon { animation: sparkle 1.5s ease-in-out infinite alternate; }
        @keyframes sparkle { from { opacity: 0.5; transform: scale(0.8); } to { opacity: 1; transform: scale(1.1); } }

        .pulse-dot {
          width: 8px;
          height: 8px;
          background: #00e676;
          border-radius: 50%;
          position: relative;
        }
        .pulse-dot::after {
          content: '';
          position: absolute;
          width: 100%;
          height: 100%;
          background: inherit;
          border-radius: inherit;
          animation: pulse-ring 1.5s cubic-bezier(0.455, 0.03, 0.515, 0.955) infinite;
        }
        @keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 0.5; } 80%, 100% { transform: scale(2.5); opacity: 0; } }

        .risk-indicator { display: flex; align-items: center; gap: 10px; }

        @media (max-width: 1200px) {
          .ai-main-layout { grid-template-columns: 1fr; }
          .ai-content-side { flex-direction: row; }
          .side-panel, .action-panel { flex: 1; }
        }

        @media (max-width: 768px) {
          .analytics-row { grid-template-columns: 1fr; }
          .ai-content-side { flex-direction: column; }
          .ai-hero-section { flex-direction: column; align-items: flex-start; gap: 1.5rem; }
        }
      `}} />
    </motion.div>
  );
};

export default AIModule;

