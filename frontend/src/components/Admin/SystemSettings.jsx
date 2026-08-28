import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Save, AlertTriangle, ShieldCheck, Clock, BookOpen, IndianRupee } from 'lucide-react';
import { toast } from 'react-hot-toast';

const SystemSettings = () => {
  const [settings, setSettings] = useState({ fine_rate: 0, issue_limit: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/settings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSettings(res.data);
    } catch (err) {
      toast.error('Failed to load system settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_BASE_URL}/api/admin/settings`, settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('System settings updated successfully');
    } catch (err) {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-container glass">Loading system configuration...</div>;

  return (
    <div className="management-container">
      <div className="management-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Settings size={28} className="text-blue" />
          <h2>System Settings</h2>
        </div>
        <p style={{ color: 'var(--text-dim)' }}>Configure library rules and administrative parameters</p>
      </div>

      <div className="settings-grid">
        <div className="settings-card glass">
          <div className="card-header">
            <IndianRupee className="icon-blue" size={20} />
            <h3>Fine Rules</h3>
          </div>
          <div className="card-body">
            <p className="description">
              Determine the daily penalty for overdue books. This amount is automatically applied 
              when a book passes its return deadline.
            </p>
            <div className="setting-input-group">
              <label>Fine Rate (₹ per day)</label>
              <div className="input-wrapper">
                <IndianRupee size={16} />
                <input 
                  type="number" 
                  value={settings.fine_rate} 
                  onChange={(e) => setSettings({...settings, fine_rate: e.target.value})}
                />
              </div>
            </div>
            <div className="rule-box">
              <AlertTriangle size={16} className="text-yellow" />
              <span>Current Policy: ₹{settings.fine_rate} will be charged for every 24 hours of delay.</span>
            </div>
          </div>
        </div>

        <div className="settings-card glass">
          <div className="card-header">
            <BookOpen className="icon-green" size={20} />
            <h3>Issue Limits</h3>
          </div>
          <div className="card-body">
            <p className="description">
              Set the maximum number of books a single user can have issued at any given time.
            </p>
            <div className="setting-input-group">
              <label>Max Books per User</label>
              <div className="input-wrapper">
                <BookOpen size={16} />
                <input 
                  type="number" 
                  value={settings.issue_limit} 
                  onChange={(e) => setSettings({...settings, issue_limit: e.target.value})}
                />
              </div>
            </div>
            <div className="rule-box">
              <ShieldCheck size={16} className="text-green" />
              <span>Current Limit: Users can borrow up to {settings.issue_limit} books simultaneously.</span>
            </div>
          </div>
        </div>

        <div className="settings-card glass full-width">
          <div className="card-header">
            <Clock className="icon-purple" size={20} />
            <h3>Default Duration</h3>
          </div>
          <div className="card-body">
            <div className="duration-info">
              <div className="info-item">
                <span className="label">Standard Borrowing Period</span>
                <span className="value">14 Days</span>
              </div>
              <div className="info-item">
                <span className="label">Renewal Period</span>
                <span className="value">7 Days</span>
              </div>
              <div className="info-item">
                <span className="label">Grace Period</span>
                <span className="value">0 Days</span>
              </div>
            </div>
            <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
              * These values are currently fixed by system policy to ensure fair rotation of collection.
            </p>
          </div>
        </div>
      </div>

      <div className="settings-footer">
        <button 
          className="btn btn-primary save-settings-btn" 
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : <><Save size={18} /> Save All Changes</>}
        </button>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .settings-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-top: 3rem;
        }

        .settings-card {
          padding: 2rem;
          border-radius: 20px;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .settings-card.full-width {
          grid-column: span 2;
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-bottom: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .card-header h3 { font-size: 1.1rem; }

        .description {
          color: var(--text-dim);
          font-size: 0.9rem;
          line-height: 1.6;
          margin-bottom: 1.5rem;
        }

        .setting-input-group label {
          display: block;
          margin-bottom: 0.8rem;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-light);
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-wrapper svg {
          position: absolute;
          left: 12px;
          color: var(--text-dim);
        }

        .input-wrapper input {
          width: 100%;
          padding: 12px 12px 12px 40px;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          color: white;
          outline: none;
          transition: 0.3s;
        }

        .input-wrapper input:focus {
          border-color: var(--accent-blue);
          background: rgba(0, 0, 0, 0.3);
        }

        .rule-box {
          margin-top: 1.5rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.85rem;
          color: var(--text-dim);
        }

        .duration-info {
          display: flex;
          justify-content: space-between;
          gap: 2rem;
        }

        .info-item {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.02);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .info-item .label { font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; letter-spacing: 1px; }
        .info-item .value { font-size: 1.2rem; font-weight: 700; color: var(--accent-blue); }

        .settings-footer {
          margin-top: 3rem;
          display: flex;
          justify-content: flex-end;
        }

        .save-settings-btn {
          padding: 12px 30px;
          border-radius: 12px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .icon-blue { color: var(--accent-blue); }
        .icon-green { color: var(--accent-green); }
        .icon-purple { color: #9f7aea; }
        .text-blue { color: var(--accent-blue); }
        .text-green { color: var(--accent-green); }
        .text-yellow { color: #ecc94b; }

        @media (max-width: 900px) {
          .settings-grid { grid-template-columns: 1fr; }
          .settings-card.full-width { grid-column: auto; }
        }
      `}} />
    </div>
  );
};

export default SystemSettings;
