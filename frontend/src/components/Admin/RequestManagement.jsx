import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Check, X, BookOpen, User, Plus, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';

const RequestManagement = () => {
  const [requests, setRequests] = useState([]);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualData, setManualData] = useState({ user_id: '', book_id: '' });

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [reqRes, bookRes, userRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/admin/requests`, { headers }),
        axios.get(`${API_BASE_URL}/api/admin/books`, { headers }),
        axios.get(`${API_BASE_URL}/api/admin/users`, { headers })
      ]);
      setRequests(reqRes.data);
      setBooks(bookRes.data);
      setUsers(userRes.data);
    } catch (err) { toast.error('Failed to load data'); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRequest = async (id, action, book_id, user_id) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_BASE_URL}/api/admin/requests`, 
        { request_id: id, action, book_id, user_id },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      toast.success(`Request ${action}ed`);
      fetchData();
    } catch (err) { toast.error('Action failed'); }
  };

  const handleManualIssue = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_BASE_URL}/api/admin/issue-manual`, manualData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Book issued manually');
      setShowManualModal(false);
      fetchData();
    } catch (err) { toast.error('Manual issue failed'); }
  };

  const sortedRequests = [...requests].sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (a.status !== 'pending' && b.status === 'pending') return 1;
    return new Date(b.date) - new Date(a.date);
  });

  const [searchQuery, setSearchQuery] = useState('');

  const filteredRequests = sortedRequests.filter(req => 
    req.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    req.book_title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="management-container">
      <div className="management-header" style={{ marginBottom: '4.5rem', flexDirection: 'column', alignItems: 'flex-start', gap: '1.5rem' }}>
        <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <h2>Book Requests</h2>
          <button onClick={() => setShowManualModal(true)} className="btn btn-primary">
            <Plus size={18} /> Manual Issue
          </button>
        </div>

        <div className="search-bar-container">
          <div className="search-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Search by user or book name..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <button className="btn btn-primary search-btn">Search</button>
        </div>
      </div>

      <div className="table-container glass">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Book Title & Stock</th>
              <th>Request Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRequests.map(req => (
              <tr key={req.id}>
                <td>
                  <div className="user-cell">
                    <User size={14} />
                    <span>{req.username}</span>
                  </div>
                </td>
                <td>
                  <div className="book-info-cell">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="book-name">{req.book_title}</span>
                      <span className="book-id-badge">#{req.book_id}</span>
                    </div>
                    <span className={`stock-indicator ${req.available > 0 ? 'in-stock' : 'out-of-stock'}`}>
                      Stock: {req.available}/{req.total}
                    </span>
                  </div>
                </td>
                <td>{new Date(req.date).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge ${req.status}`}>
                    {req.status}
                  </span>
                </td>
                <td>
                  {req.status === 'pending' && (
                    <div className="table-actions">
                      <button 
                        onClick={() => handleRequest(req.id, 'approve', req.book_id, req.user_id)} 
                        className="action-btn approve" 
                        title="Approve"
                        disabled={req.available <= 0}
                      >
                        <Check size={16} />
                      </button>
                      <button onClick={() => handleRequest(req.id, 'reject', req.book_id, req.user_id)} className="action-btn reject" title="Reject">
                        <X size={16} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showManualModal && (
        <div className="modal-overlay">
          <div className="modal-content glass">
            <h3>Manual Book Issue</h3>
            <form onSubmit={handleManualIssue}>
              <div className="form-group">
                <label>Select User</label>
                <select 
                  value={manualData.user_id} 
                  onChange={e => setManualData({...manualData, user_id: e.target.value})}
                  required
                >
                  <option value="">Choose User...</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Select Book</label>
                <select 
                  value={manualData.book_id} 
                  onChange={e => setManualData({...manualData, book_id: e.target.value})}
                  required
                >
                  <option value="">Choose Book...</option>
                  {books.map(b => <option key={b.id} value={b.id}>{b.title} (Available: {b.available_quantity})</option>)}
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowManualModal(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Issue Book</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .user-cell { display: flex; align-items: center; gap: 8px; color: var(--text-main); }
        .status-badge { padding: 4px 10px; border-radius: 20px; font-size: 0.75rem; text-transform: uppercase; font-weight: 600; }
        .status-badge.pending { background: rgba(246, 173, 85, 0.2); color: #f6ad55; }
        .status-badge.approved { background: rgba(72, 187, 120, 0.2); color: #48bb78; }
        .status-badge.rejected { background: rgba(245, 101, 101, 0.2); color: #f56565; }
        
        .action-btn.approve { color: #48bb78; background: rgba(72, 187, 120, 0.1); }
        .action-btn.reject { color: #f56565; background: rgba(245, 101, 101, 0.1); }
        .action-btn:hover { transform: scale(1.1); }
        
        .form-group { margin-bottom: 1.5rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; color: var(--text-dim); font-size: 0.9rem; }
        select { width: 100%; padding: 10px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: white; }
        option { background: #1a1a2e; color: white; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; }
        .search-bar-container { display: flex; gap: 1rem; width: 100%; max-width: 600px; margin-top: 1rem; }
        .search-wrapper { position: relative; flex: 1; }
        .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-dim); }
        .search-input { width: 100%; padding: 12px 12px 12px 40px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; color: white; font-size: 0.95rem; }
        .search-input:focus { border-color: var(--accent-blue); outline: none; background: rgba(255,255,255,0.08); }
        .search-btn { padding: 0 1.5rem; }

        .book-info-cell { display: flex; flex-direction: column; gap: 4px; }
        .book-name { font-weight: 500; color: var(--text-main); }
        .book-id-badge { background: rgba(49, 130, 206, 0.15); color: var(--accent-blue); padding: 2px 6px; border-radius: 4px; font-size: 0.7rem; font-family: monospace; font-weight: 600; }
        .stock-indicator { font-size: 0.8rem; font-weight: 700; }
        .stock-indicator.in-stock { color: var(--accent-green); }
        .stock-indicator.out-of-stock { color: var(--danger); }
      `}} />
    </div>
  );
};

export default RequestManagement;
