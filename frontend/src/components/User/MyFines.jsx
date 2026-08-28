import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Wallet, Clock, CheckCircle, Calendar, IndianRupee, Filter, Info, Book as BookIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';

const MyFines = () => {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchFines();
  }, []);

  const fetchFines = async () => {
    const token = localStorage.getItem('token');
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/user/fines`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFines(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load fines');
    } finally {
      setLoading(false);
    }
  };

  const filteredFines = fines.filter(fine => {
    if (filter === 'All') return true;
    return fine.status.toLowerCase() === filter.toLowerCase();
  });

  const totalUnpaid = fines
    .filter(f => f.status === 'unpaid')
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="my-fines-unified">
      <div className="unified-card glass">
        {/* Header Section */}
        <div className="unified-header">
          <div className="title-group">
            <div className="badge-new">ACCOUNTING</div>
            <h1>Fine Management</h1>
            <p>Review your library fine history and outstanding dues in a single view.</p>
          </div>
          
          <div className="summary-pill">
            <div className="summary-icon">
              <IndianRupee size={20} />
            </div>
            <div className="summary-details">
              <span className="label">Total Unpaid</span>
              <span className="value">₹{totalUnpaid.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="unified-controls">
          <div className="filter-group">
            <Filter size={16} className="icon-dim" />
            <div className="tab-buttons">
              {['All', 'Unpaid', 'Paid'].map(f => (
                <button 
                  key={f} 
                  className={`tab-btn ${filter === f ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="status-text">
            Showing {filteredFines.length} transactions
          </div>
        </div>

        {/* Table Section */}
        <div className="unified-table-wrap">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Book Details</th>
                <th>Date</th>
                <th>Status</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredFines.length > 0 ? (
                filteredFines.map(fine => (
                  <tr key={fine.id}>
                    <td>
                      <div className="book-cell">
                        <div className="book-icon-wrap">
                          <BookIcon size={16} />
                        </div>
                        <div className="book-info">
                          <span className="book-name">{fine.book_title || 'System Fine'}</span>
                          <span className="book-id">ID: #{fine.book_id || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="date-cell">
                        <Calendar size={14} className="icon-dim" />
                        <span>{new Date(fine.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                    </td>
                    <td>
                      <div className={`status-pill-mini ${fine.status}`}>
                        {fine.status === 'paid' ? <CheckCircle size={14} /> : <Clock size={14} />}
                        <span>{fine.status}</span>
                      </div>
                    </td>
                    <td className="text-right">
                      <span className="amount-text">₹{fine.amount.toFixed(2)}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">
                    <div className="empty-state">
                      <Info size={32} />
                      <p>No fine records found for this category.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .my-fines-unified { padding: 1rem 0; animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }

        .unified-card {
          border-radius: 32px;
          border: 1px solid rgba(255,255,255,0.05);
          overflow: hidden;
          background: rgba(255,255,255,0.01);
        }

        .unified-header {
          padding: 3rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.08), transparent);
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        
        .badge-new {
          display: inline-block;
          padding: 4px 12px;
          background: rgba(59, 130, 246, 0.15);
          color: #60a5fa;
          border-radius: 100px;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 1px;
          margin-bottom: 1rem;
        }

        .title-group h1 { font-size: 2.8rem; font-weight: 900; color: white; margin-bottom: 0.5rem; letter-spacing: -1.5px; }
        .title-group p { color: #94a3b8; font-size: 1rem; }

        .summary-pill {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 1rem 1.5rem;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.05);
          border-radius: 20px;
        }
        .summary-icon {
          width: 40px; height: 40px;
          background: var(--accent-blue);
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          color: white;
        }
        .summary-details .label { display: block; font-size: 0.7rem; font-weight: 700; color: #64748b; text-transform: uppercase; }
        .summary-details .value { font-size: 1.4rem; font-weight: 800; color: white; }

        .unified-controls {
          padding: 1.5rem 3rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(255,255,255,0.01);
          border-bottom: 1px solid rgba(255,255,255,0.03);
        }
        .filter-group { display: flex; align-items: center; gap: 16px; }
        .tab-buttons { display: flex; gap: 4px; background: rgba(0,0,0,0.2); padding: 4px; border-radius: 10px; }
        .tab-btn {
          padding: 6px 16px;
          border-radius: 7px;
          border: none;
          background: transparent;
          color: #64748b;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }
        .tab-btn.active { background: rgba(255,255,255,0.1); color: white; }
        .status-text { color: #475569; font-size: 0.85rem; font-weight: 600; }

        .unified-table-wrap { padding: 1rem 2rem 3rem; }
        .modern-table { width: 100%; border-collapse: collapse; }
        .modern-table th { padding: 1.5rem; text-align: left; font-size: 0.75rem; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .modern-table td { padding: 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.02); }
        .modern-table tr:last-child td { border-bottom: none; }
        .modern-table tr:hover td { background: rgba(255,255,255,0.01); }

        .book-cell { display: flex; align-items: center; gap: 14px; }
        .book-icon-wrap {
          width: 32px; height: 32px;
          background: rgba(59, 130, 246, 0.1);
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          color: var(--accent-blue);
        }
        .book-info { display: flex; flex-direction: column; }
        .book-name { color: white; font-weight: 700; font-size: 0.95rem; }
        .book-id { color: #475569; font-size: 0.75rem; font-weight: 600; }

        .date-cell { display: flex; align-items: center; gap: 8px; color: #94a3b8; font-size: 0.9rem; }
        .icon-dim { color: #475569; }

        .status-pill-mini {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 100px;
          font-size: 0.7rem;
          font-weight: 800;
          text-transform: uppercase;
        }
        .status-pill-mini.paid { background: rgba(45, 212, 191, 0.1); color: #2dd4bf; }
        .status-pill-mini.unpaid { background: rgba(244, 63, 94, 0.1); color: #f43f5e; }

        .amount-text { font-size: 1.1rem; font-weight: 800; color: white; }
        .text-right { text-align: right; }

        .empty-state { padding: 5rem; text-align: center; color: #475569; display: flex; flex-direction: column; align-items: center; gap: 1rem; }

        @media (max-width: 768px) {
          .unified-header { flex-direction: column; align-items: flex-start; gap: 1.5rem; padding: 2rem; }
          .unified-controls { flex-direction: column; align-items: flex-start; gap: 1rem; padding: 1.5rem 2rem; }
          .modern-table { display: block; overflow-x: auto; }
        }
      `}} />
    </div>
  );
};

export default MyFines;
