import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IndianRupee, Calculator, RefreshCw, CheckCircle, AlertCircle, Search, X, User, Book, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';

const FineManagement = () => {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Calculator Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [calcData, setCalcData] = useState({
    userId: '',
    booksCount: '',
    daysCount: ''
  });
  const [calculatedTotal, setCalculatedTotal] = useState(0);
  const [fineRate, setFineRate] = useState(5); // Default to 5

  useEffect(() => {
    fetchFines();
    fetchFineRate();
  }, []);

  const fetchFineRate = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/settings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFineRate(res.data.fine_rate);
    } catch (err) {
      console.error("Failed to fetch fine rate");
    }
  };

  const fetchFines = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/fines`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFines(res.data);
      setLoading(false);
    } catch (err) {
      toast.error('Failed to load fines');
      setLoading(false);
    }
  };

  const calculatePreview = () => {
    const total = (Number(calcData.booksCount) || 0) * (Number(calcData.daysCount) || 0) * fineRate;
    setCalculatedTotal(total);
  };

  useEffect(() => {
    calculatePreview();
  }, [calcData.booksCount, calcData.daysCount]);

  const handleAddFine = async () => {
    if (!calcData.userId || calculatedTotal <= 0) {
      toast.error('Please fill all fields correctly');
      return;
    }
    
    const token = localStorage.getItem('token');
    try {
      const res = await axios.post(`${API_BASE_URL}/api/admin/add-fine`, {
        user_id: calcData.userId,
        amount: calculatedTotal
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data.message);
      setModalOpen(false);
      setCalcData({ userId: '', booksCount: '', daysCount: '' });
      setSearchTerm(''); // Clear search to show new fine
      fetchFines(); // Immediate refresh
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save fine';
      toast.error(msg);
    }
  };

  const handleMarkAsPaid = async (fineId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_BASE_URL}/api/admin/fines/${fineId}/pay`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Fine marked as paid');
      fetchFines(); // Immediate refresh
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const filteredFines = fines.filter(f => 
    (f.username && f.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (f.id && f.id.toString().includes(searchTerm)) ||
    (f.user_id && f.user_id.toString().includes(searchTerm))
  );

  return (
    <div className="management-container">
      <div className="management-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <IndianRupee size={28} className="text-green" />
          <h2>Fine Management</h2>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-primary" 
            onClick={() => setModalOpen(true)}
          >
            <Calculator size={18} />
            Fine Calculator
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={() => { setLoading(true); fetchFines(); }}
            title="Refresh Table"
          >
            <RefreshCw size={18} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      <div className="table-controls glass" style={{ border: 'none', background: 'transparent', margin: '1.5rem 0' }}>
        <div className="modern-search-container">
          <div className="search-bar-modern">
            <Search size={18} color="var(--text-dim)" />
            <input 
              type="text" 
              placeholder="Search by user or book name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-primary search-btn-modern">
            Search
          </button>
        </div>
      </div>

      <div className="table-wrapper glass">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Amount (INR)</th>
              <th>Status</th>
              <th>Created Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '3rem' }}>Loading fines...</td></tr>
            ) : filteredFines.length > 0 ? (
              filteredFines.map((fine) => (
                <tr key={fine.id}>
                  <td># {fine.id}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{fine.username}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'white' }}>
                      ₹ {fine.amount.toFixed(2)}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${fine.status}`}>
                      {fine.status === 'paid' ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
                      {fine.status}
                    </span>
                  </td>
                  <td>{new Date(fine.date).toLocaleDateString()}</td>
                  <td>
                    {fine.status === 'unpaid' && (
                      <button 
                        className="btn-action btn-pay"
                        onClick={() => handleMarkAsPaid(fine.id)}
                      >
                        Mark as Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: '3rem' }}>No fine records found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-overlay">
          <div className="fine-calculator-modal glass">
            <div className="modal-header">
              <div>
                <h3>Fine Calculator</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '4px' }}>
                  Standard rate: ₹{fineRate} per book/day
                </p>
              </div>
              <X size={24} onClick={() => setModalOpen(false)} className="close-icon" />
            </div>
            
            <div className="modal-body">
              <div className="input-group-premium">
                <label>Target User ID</label>
                <div className="input-wrapper">
                  <User size={18} />
                  <input 
                    type="text" 
                    value={calcData.userId} 
                    onChange={(e) => setCalcData({...calcData, userId: e.target.value})}
                    placeholder="e.g. 36"
                  />
                </div>
                <p style={{ fontSize: '0.7rem', color: 'rgba(255,100,100,0.8)', marginTop: '5px' }}>
                  * Use a valid User ID (e.g., 36, 37, 38)
                </p>
              </div>

              <div className="dual-inputs">
                <div className="input-group-premium">
                  <label>Total Books</label>
                  <div className="input-wrapper">
                    <Book size={18} />
                    <input 
                      type="number" 
                      value={calcData.booksCount} 
                      onChange={(e) => setCalcData({...calcData, booksCount: e.target.value})}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="input-group-premium">
                  <label>Days Overdue</label>
                  <div className="input-wrapper">
                    <Clock size={18} />
                    <input 
                      type="number" 
                      value={calcData.daysCount} 
                      onChange={(e) => setCalcData({...calcData, daysCount: e.target.value})}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              <div className="calculation-display">
                <div className="calc-details">
                  <span>Calculation: {calcData.booksCount || 0} books × {calcData.daysCount || 0} days × ₹{fineRate}</span>
                </div>
                <div className="final-amount">
                  <span className="label">Total Fine Payable:</span>
                  <div className="amount">
                    <IndianRupee size={24} />
                    <span>{calculatedTotal}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer-premium">
              <button className="btn-cancel" onClick={() => setModalOpen(false)}>Discard</button>
              <button className="btn-save-fine" onClick={handleAddFine}>
                <CheckCircle size={18} />
                Save to Records
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .modern-search-container {
          display: flex;
          gap: 15px;
          width: 100%;
          max-width: 800px;
        }

        .search-bar-modern {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(15, 15, 30, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 10px 20px;
          border-radius: 12px;
        }

        .search-bar-modern input {
          background: transparent;
          border: none;
          color: white;
          width: 100%;
          outline: none;
        }

        .search-btn-modern {
          padding: 0 25px;
          border-radius: 12px;
          height: 46px;
        }

        .fine-calculator-modal {
          width: 95%;
          max-width: 480px;
          border-radius: 24px;
          padding: 2.5rem;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(15, 15, 30, 0.95);
          backdrop-filter: blur(20px);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          animation: modalPop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        @keyframes modalPop {
          from { transform: scale(0.9) translateY(20px); opacity: 0; }
          to { transform: scale(1) translateY(0); opacity: 1; }
        }

        .close-icon {
          cursor: pointer;
          color: var(--text-dim);
          transition: 0.3s;
        }

        .close-icon:hover {
          color: #f56565;
          transform: rotate(90deg);
        }

        .input-group-premium {
          margin-bottom: 1.8rem;
        }

        .input-group-premium label {
          display: block;
          margin-bottom: 0.6rem;
          color: var(--text-dim);
          font-size: 0.85rem;
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-wrapper svg {
          position: absolute;
          left: 14px;
          color: var(--accent-blue);
          opacity: 0.7;
        }

        .input-wrapper input {
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 12px 12px 12px 45px;
          border-radius: 12px;
          color: white;
          font-size: 1rem;
          transition: 0.3s;
        }

        .input-wrapper input:focus {
          border-color: var(--accent-blue);
          background: rgba(255, 255, 255, 0.08);
          box-shadow: 0 0 0 4px rgba(49, 130, 206, 0.15);
        }

        .dual-inputs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .calculation-display {
          background: linear-gradient(135deg, rgba(72, 187, 120, 0.15) 0%, rgba(49, 130, 206, 0.1) 100%);
          border: 1px solid rgba(72, 187, 120, 0.3);
          border-radius: 18px;
          padding: 1.5rem;
          margin: 2rem 0;
          text-align: center;
        }

        .calc-details {
          color: var(--text-dim);
          font-size: 0.8rem;
          margin-bottom: 0.8rem;
        }

        .final-amount {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
        }

        .final-amount .label {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #48bb78;
          font-weight: 700;
        }

        .final-amount .amount {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 2.2rem;
          font-weight: 900;
          color: white;
          text-shadow: 0 0 20px rgba(72, 187, 120, 0.3);
        }

        .modal-footer-premium {
          display: flex;
          justify-content: space-between;
          gap: 15px;
        }

        .btn-cancel {
          flex: 1;
          padding: 12px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: transparent;
          color: var(--text-dim);
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
        }

        .btn-cancel:hover {
          background: rgba(255, 255, 255, 0.05);
          color: white;
        }

        .btn-save-fine {
          flex: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 12px;
          border-radius: 12px;
          border: none;
          background: var(--accent-blue);
          color: white;
          font-weight: 700;
          cursor: pointer;
          transition: 0.3s;
          box-shadow: 0 10px 15px -3px rgba(49, 130, 206, 0.3);
        }

        .btn-save-fine:hover {
          transform: translateY(-2px);
          box-shadow: 0 15px 20px -5px rgba(49, 130, 206, 0.4);
          filter: brightness(1.1);
        }

        .status-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .status-badge.paid { background: rgba(72, 187, 120, 0.1); color: #48bb78; }
        .status-badge.unpaid { background: rgba(245, 101, 101, 0.1); color: #f56565; }

        .btn-pay {
          background: rgba(72, 187, 120, 0.1);
          color: #48bb78;
          border: 1px solid rgba(72, 187, 120, 0.3);
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
        }
      `}} />
    </div>
  );
};

export default FineManagement;
