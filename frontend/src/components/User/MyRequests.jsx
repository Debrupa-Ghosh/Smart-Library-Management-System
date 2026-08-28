import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Clock, CheckCircle, XCircle, Search, Info } from 'lucide-react';
import { toast } from 'react-hot-toast';

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await axios.get(`${API_BASE_URL}/api/user/requests`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRequests(res.data);
      } catch (err) {
        toast.error('Failed to load requests');
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'approved': return <CheckCircle size={16} className="text-teal" />;
      case 'rejected': return <XCircle size={16} className="text-danger" />;
      default: return <Clock size={16} className="text-yellow" />;
    }
  };

  return (
    <div className="requests-container">
      <div className="browse-header-mini">
        <h1>My Book Requests</h1>
        <p>Track the progress of your library borrowing requests and their approval status.</p>
      </div>

      <div className="table-wrapper glass">
        <div className="table-header-row">
          <div className="header-title">
            <FileText size={20} className="text-accent-blue" />
            <h3>Request History</h3>
          </div>
        </div>

        <div className="premium-table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Book Title</th>
                <th>Book ID</th>
                <th>Requested Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id}>
                  <td className="id-cell">#{req.id}</td>
                  <td className="title-cell">{req.book_title}</td>
                  <td>{req.book_id}</td>
                  <td className="date-cell">{req.date}</td>
                  <td>
                    <div className={`status-pill ${req.status.toLowerCase()}`}>
                      {getStatusIcon(req.status)}
                      <span>{req.status}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && requests.length === 0 && (
            <div className="no-data-state">
              <Info size={40} />
              <p>You haven't made any book requests yet.</p>
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .requests-container { padding: 0.5rem 0; animation: fadeIn 0.6s ease-out; }
        
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        .browse-header-mini { margin-bottom: 2.5rem; text-align: center; }
        .browse-header-mini h1 { font-size: 2.5rem; font-weight: 800; letter-spacing: -1.5px; margin-bottom: 0.5rem; color: white; }
        .browse-header-mini p { color: #94a3b8; font-size: 1rem; }

        .table-wrapper { border-radius: 24px; border: 1px solid rgba(255,255,255,0.05); overflow: hidden; background: rgba(15, 23, 42, 0.4); }
        .table-header-row { padding: 1.5rem 2rem; border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; justify-content: space-between; align-items: center; }
        .header-title { display: flex; align-items: center; gap: 12px; }
        .header-title h3 { font-size: 1.25rem; font-weight: 700; color: white; margin: 0; }

        .premium-table-container { width: 100%; overflow-x: auto; }
        .premium-table { width: 100%; border-collapse: collapse; text-align: left; }
        .premium-table th { padding: 1.25rem 2rem; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #64748b; letter-spacing: 1px; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .premium-table td { padding: 1.25rem 2rem; font-size: 0.95rem; color: #e2e8f0; border-bottom: 1px solid rgba(255,255,255,0.02); }
        .premium-table tr:hover td { background: rgba(255,255,255,0.02); }

        .id-cell { font-family: 'JetBrains Mono', monospace; color: var(--accent-blue); font-weight: 600; }
        .title-cell { font-weight: 700; color: white; }
        .date-cell { color: #94a3b8; font-size: 0.85rem; }

        .status-pill { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 10px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
        .status-pill.pending { background: rgba(234, 179, 8, 0.1); color: #eab308; border: 1px solid rgba(234, 179, 8, 0.2); }
        .status-pill.approved { background: rgba(45, 212, 191, 0.1); color: #2dd4bf; border: 1px solid rgba(45, 212, 191, 0.2); }
        .status-pill.rejected { background: rgba(244, 63, 94, 0.1); color: #f43f5e; border: 1px solid rgba(244, 63, 94, 0.2); }

        .text-teal { color: #2dd4bf; }
        .text-danger { color: #f43f5e; }
        .text-yellow { color: #eab308; }
        .text-accent-blue { color: var(--accent-blue); }

        .no-data-state { padding: 5rem 0; display: flex; flex-direction: column; align-items: center; gap: 1rem; color: #4b5563; }
      `}} />
    </div>
  );
};

export default MyRequests;
