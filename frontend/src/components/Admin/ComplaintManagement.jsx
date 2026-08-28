import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, Eye, Clock, User, X, Send } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ComplaintManagement = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/complaints`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setComplaints(res.data);
      setLoading(false);
    } catch (err) {
      toast.error('Failed to load complaints');
      setLoading(false);
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) {
      toast.error('Please enter a reply message');
      return;
    }
    
    const token = localStorage.getItem('token');
    try {
      // Update status to 'resolved' when replying
      await axios.post(`${API_BASE_URL}/api/admin/complaints/${selectedComplaint.id}/status`, 
        { 
          status: 'resolved',
          reply: replyText 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success('Response sent and complaint resolved!');
      setReplyText('');
      setIsReplying(false);
      setSelectedComplaint(null);
      fetchComplaints(); // Refresh list to show updated status
    } catch (err) {
      toast.error('Failed to update complaint status');
    }
  };

  return (
    <div className="management-container">
      <div className="management-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <MessageSquare size={28} className="text-yellow" />
          <h2>User Complaints</h2>
        </div>
        <p style={{ color: 'var(--text-dim)' }}>Manage and resolve user issues and feedback</p>
      </div>

      <div className="table-wrapper glass" style={{ marginTop: '2rem' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>User Email</th>
              <th>Topic</th>
              <th>Complaint</th>
              <th>Submitted Time</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Loading complaints...</td></tr>
            ) : complaints.length > 0 ? (
              complaints.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <User size={14} color="var(--text-dim)" />
                      {item.email}
                    </div>
                  </td>
                  <td>
                    <span className="topic-badge">{item.topic}</span>
                  </td>
                  <td>
                    <div 
                      className="complaint-cell-interactive"
                      onClick={() => {
                        setSelectedComplaint(item);
                        setIsReplying(false);
                      }}
                      title="Click to view full complaint"
                    >
                      <span className="complaint-preview-text">
                        {item.complaint.substring(0, 50)}...
                      </span>
                      <span className="view-link">View Details</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                      <Clock size={14} />
                      {item.time}
                    </div>
                  </td>
                  <td>
                    <button 
                      className={`status-chip ${item.status}`}
                      onClick={() => toast.success('Status update coming soon!')}
                    >
                      {item.status}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>No complaints found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedComplaint && (
        <div className="modal-overlay">
          <div className="complaint-modal glass">
            <div className="modal-header">
              <h3>Complaint Details</h3>
              <X 
                size={24} 
                onClick={() => {
                  setSelectedComplaint(null);
                  setIsReplying(false);
                }} 
                style={{ cursor: 'pointer' }}
              />
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <label>From:</label>
                <span>{selectedComplaint.email}</span>
              </div>
              <div className="detail-row">
                <label>Topic:</label>
                <span className="topic-badge">{selectedComplaint.topic}</span>
              </div>
              <div className="detail-row">
                <label>Date:</label>
                <span>{selectedComplaint.time}</span>
              </div>
              <div className="complaint-text-box">
                <label>Message:</label>
                <p>{selectedComplaint.complaint}</p>
              </div>

              {isReplying && (
                <div className="reply-section">
                  <label>Admin Response:</label>
                  <div className="reply-input-wrapper">
                    <textarea 
                      placeholder="Type your response here..." 
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      autoFocus
                    ></textarea>
                    <button className="send-reply-btn" onClick={handleSendReply} title="Send Response">
                      <Send size={20} />
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => {
                setSelectedComplaint(null);
                setIsReplying(false);
              }}>Close</button>
              {!isReplying && (
                <button className="btn btn-primary" onClick={() => setIsReplying(true)}>Reply User</button>
              )}
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .topic-badge {
          background: rgba(49, 130, 206, 0.1);
          color: var(--accent-blue);
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.8rem;
          font-weight: 600;
          border: 1px solid rgba(49, 130, 206, 0.2);
        }

        .complaint-cell-interactive {
          max-width: 300px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          gap: 4px;
          transition: 0.2s;
          padding: 8px;
          border-radius: 8px;
        }

        .complaint-cell-interactive:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        .complaint-preview-text {
          color: var(--text-dim);
          font-size: 0.9rem;
          line-height: 1.4;
        }

        .view-link {
          color: var(--accent-blue);
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          opacity: 0.7;
        }

        .complaint-cell-interactive:hover .view-link {
          opacity: 1;
        }

        .status-chip {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          border: none;
          cursor: pointer;
        }

        .status-chip.pending {
          background: rgba(255, 171, 0, 0.1);
          color: #ffab00;
        }

        .status-chip.resolved {
          background: rgba(72, 187, 120, 0.1);
          color: #48bb78;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(5px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .complaint-modal {
          width: 90%;
          max-width: 500px;
          border-radius: 16px;
          padding: 2rem;
          border: 1px solid rgba(255, 255, 255, 0.1);
          animation: modalSlide 0.3s ease-out;
        }

        @keyframes modalSlide {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .detail-row {
          display: flex;
          gap: 10px;
          margin-bottom: 1rem;
          align-items: center;
        }

        .detail-row label {
          color: var(--text-dim);
          font-weight: 600;
          min-width: 60px;
        }

        .complaint-text-box {
          margin-top: 1.5rem;
          background: rgba(0, 0, 0, 0.2);
          padding: 1.2rem;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .complaint-text-box label {
          display: block;
          margin-bottom: 0.8rem;
          color: var(--text-dim);
        }

        .complaint-text-box p {
          line-height: 1.6;
          color: white;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 2rem;
        }

        .reply-section {
          margin-top: 1.5rem;
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .reply-section label {
          display: block;
          margin-bottom: 0.8rem;
          color: var(--accent-blue);
          font-weight: 700;
          font-size: 0.85rem;
          text-transform: uppercase;
        }

        .reply-input-wrapper {
          position: relative;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 10px;
          display: flex;
          align-items: flex-end;
          gap: 10px;
        }

        .reply-input-wrapper textarea {
          flex: 1;
          background: transparent;
          border: none;
          color: white;
          resize: none;
          min-height: 80px;
          padding: 8px;
          outline: none;
          font-family: inherit;
        }

        .send-reply-btn {
          background: var(--accent-blue);
          color: white;
          border: none;
          width: 45px;
          height: 45px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: 0.3s;
          box-shadow: 0 4px 12px rgba(49, 130, 206, 0.3);
        }

        .send-reply-btn:hover {
          transform: scale(1.05) rotate(-10deg);
          background: #2b6cb0;
        }
      `}} />
    </div>
  );
};

export default ComplaintManagement;
