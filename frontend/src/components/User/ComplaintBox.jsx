import { API_BASE_URL } from '../../config';
import React, { useState } from 'react';
import { Send, MessageSquare, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const ComplaintBox = () => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');
    
    try {
      await axios.post(`${API_BASE_URL}/api/user/complaint`, 
        { subject, message },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Complaint submitted successfully');
      setSubject('');
      setMessage('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="complaint-box-container">
      <div className="section-header">
        <h2>Raise a Complaint</h2>
        <p>Your feedback helps us improve our services.</p>
      </div>

      <div className="complaint-form-card glass">
        <div className="form-info">
          <AlertCircle size={40} className="info-icon-large" />
          <div>
            <h3>Official Grievance Form</h3>
            <p>Please provide clear details about your issue. Our admins will review and get back to you within 24-48 hours.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="complaint-form-actual">
          <div className="input-field">
            <label>Subject</label>
            <input 
              type="text" 
              placeholder="e.g., Book Availability, Fine Dispute..." 
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required 
            />
          </div>
          <div className="input-field">
            <label>Message Details</label>
            <textarea 
              placeholder="Describe your issue in detail..." 
              rows="6"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            ></textarea>
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : (
              <>
                <Send size={18} style={{marginRight: '8px'}} />
                Submit Complaint
              </>
            )}
          </button>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .complaint-box-container { padding: 1rem; }
        .section-header { margin-bottom: 2rem; }
        .complaint-form-card { padding: 3rem; border-radius: 20px; max-width: 800px; margin: 0 auto; }
        .form-info { display: flex; gap: 1.5rem; align-items: center; margin-bottom: 2.5rem; padding-bottom: 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .info-icon-large { color: var(--accent-blue); }
        .complaint-form-actual { display: flex; flex-direction: column; gap: 1.5rem; }
        .input-field { display: flex; flex-direction: column; gap: 0.5rem; }
        .input-field label { font-size: 0.9rem; color: var(--text-dim); font-weight: 600; }
        .input-field input, .input-field textarea {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          padding: 1rem;
          border-radius: 10px;
          color: white;
          outline: none;
          transition: border-color 0.3s;
        }
        .input-field input:focus, .input-field textarea:focus { border-color: var(--accent-blue); }
      `}} />
    </div>
  );
};

export default ComplaintBox;
