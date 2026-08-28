import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Book, Clock, AlertCircle, CheckCircle, RotateCcw, ArrowRightLeft, Library, Filter, Info } from 'lucide-react';
import { toast } from 'react-hot-toast';

const MyBooks = () => {
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyBooks();
  }, []);

  const fetchMyBooks = async () => {
    const token = localStorage.getItem('token');
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/user/issued-books`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIssuedBooks(res.data);
    } catch (err) { 
      console.error(err);
      toast.error('Failed to load bookshelf');
    } finally {
      setLoading(false);
    }
  };

  const handleRenew = async (issueId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_BASE_URL}/api/user/renew`, { issue_id: issueId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Book renewed successfully');
      fetchMyBooks();
      // Notify dashboard to increment Renewal Requests KPI
      window.dispatchEvent(new CustomEvent('renewalSuccess'));
    } catch (err) { 
      toast.error(err.response?.data?.error || 'Renewal failed');
    }
  };

  const handleReturn = async (issueId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_BASE_URL}/api/user/return`, { issue_id: issueId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Book returned successfully');
      fetchMyBooks();
    } catch (err) { toast.error('Return failed'); }
  };

  const filteredBooks = issuedBooks.filter(book => {
    if (filter === 'All') return true;
    return book.status.toLowerCase() === filter.toLowerCase();
  });

  return (
    <div className="my-books-container">
      {/* Dynamic Header Section */}
      <div className="browse-header-mini">
        <h1>My Personal Bookshelf</h1>
        <p>Keep track of your active borrowings and upcoming return deadlines.</p>
      </div>

      {/* Categories Filter (Status Filter) */}
      <div className="categories-strip">
        <div className="filter-label">
          <Filter size={16} />
          <span>Show:</span>
        </div>
        <div className="categories-list">
          {['All', 'Issued', 'Overdue'].map(f => (
            <button 
              key={f} 
              className={`cat-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Main Bookshelf Section */}
      <div className="shelf-section">
        <div className="shelf-header-main">
          <div className="header-title-wrap">
            <Library size={20} className="text-accent-blue" />
            <h3>Currently Borrowed</h3>
          </div>
        </div>

        <div className="books-grid-premium">
          {filteredBooks.map(book => (
            <div key={book.id} className="book-card-horizontal-premium glass">
              <div className="card-media">
                <img src={book.image} alt={book.title} />
              </div>
              
              <div className="card-content">
                <div className="content-header">
                  <div className="title-group">
                    <h4>{book.title}</h4>
                    <p className="author-dim">by {book.author}</p>
                  </div>
                  <span className={`status-badge-pill ${book.status}`}>
                    {book.status}
                  </span>
                </div>

                <div className="deadline-box">
                  <Clock size={16} className={book.status === 'overdue' ? 'text-danger' : 'text-teal'} />
                  <div className="deadline-info">
                    <span className="label">Due Date</span>
                    <span className={`date ${book.status === 'overdue' ? 'text-danger' : 'text-white'}`}>
                      {new Date(book.due_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                </div>

                <div className="card-actions-row">
                  <button className="action-btn-pill renew" onClick={() => handleRenew(book.id)}>
                    <RotateCcw size={14} />
                    <span>Renew</span>
                  </button>
                  <button className="action-btn-pill return" onClick={() => handleReturn(book.id)}>
                    <ArrowRightLeft size={14} />
                    <span>Return</span>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {!loading && filteredBooks.length === 0 && (
            <div className="no-books-state">
              <Info size={40} />
              <p>No books found in this category.</p>
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .my-books-container { padding: 0.5rem 0; animation: fadeIn 0.6s ease-out; }
        
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        .browse-header-mini { margin-bottom: 2.5rem; text-align: center; }
        .browse-header-mini h1 { font-size: 2.5rem; font-weight: 800; letter-spacing: -1.5px; margin-bottom: 0.5rem; color: white; }
        .browse-header-mini p { color: #94a3b8; font-size: 1rem; }

        .categories-strip { display: flex; align-items: center; justify-content: center; gap: 15px; margin-bottom: 3rem; }
        .filter-label { display: flex; align-items: center; gap: 6px; color: #94a3b8; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; }
        .categories-list { display: flex; gap: 8px; }
        .cat-btn {
          padding: 6px 16px;
          border-radius: 10px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.05);
          color: #94a3b8;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s;
        }
        .cat-btn.active { background: var(--accent-blue); color: white; border-color: var(--accent-blue); }

        .shelf-section { margin-bottom: 4rem; }
        .shelf-header-main { display: flex; justify-content: flex-start; align-items: center; margin-bottom: 1.5rem; }
        .header-title-wrap { display: flex; align-items: center; gap: 10px; }
        .header-title-wrap h3 { font-size: 1.25rem; font-weight: 800; color: white; margin: 0; }

        .books-grid-premium { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem; }
        
        .book-card-horizontal-premium {
          display: flex;
          gap: 16px;
          padding: 1.25rem;
          border-radius: 24px;
          border: 1px solid rgba(255,255,255,0.05);
          transition: 0.3s;
        }
        .book-card-horizontal-premium:hover { transform: translateY(-5px); border-color: rgba(59, 130, 246, 0.3); }

        .card-media { width: 120px; height: 170px; flex-shrink: 0; }
        .card-media img { width: 100%; height: 100%; object-fit: cover; border-radius: 12px; box-shadow: 0 10px 20px rgba(0,0,0,0.3); }

        .card-content { flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
        
        .content-header { display: flex; justify-content: space-between; align-items: flex-start; }
        .title-group h4 { font-size: 1.1rem; font-weight: 700; color: white; margin-bottom: 2px; }
        .author-dim { font-size: 0.85rem; color: #94a3b8; }

        .status-badge-pill {
          font-size: 0.65rem;
          font-weight: 800;
          text-transform: uppercase;
          padding: 4px 10px;
          border-radius: 8px;
          letter-spacing: 0.5px;
        }
        .status-badge-pill.issued { background: rgba(45, 212, 191, 0.1); color: #2dd4bf; border: 1px solid rgba(45, 212, 191, 0.2); }
        .status-badge-pill.overdue { background: rgba(244, 63, 94, 0.1); color: #f43f5e; border: 1px solid rgba(244, 63, 94, 0.2); }

        .deadline-box {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(255,255,255,0.03);
          padding: 10px 14px;
          border-radius: 12px;
          margin: 1rem 0;
        }
        .deadline-info { display: flex; flex-direction: column; }
        .deadline-info .label { font-size: 0.65rem; text-transform: uppercase; color: #64748b; font-weight: 700; }
        .deadline-info .date { font-size: 0.9rem; font-weight: 600; }

        .card-actions-row { display: flex; gap: 10px; }
        .action-btn-pill {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 8px;
          border-radius: 10px;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          transition: 0.3s;
          border: 1px solid transparent;
        }
        .action-btn-pill.renew { background: rgba(59, 130, 246, 0.1); color: var(--accent-blue); }
        .action-btn-pill.renew:hover { background: var(--accent-blue); color: white; }
        .action-btn-pill.return { background: rgba(255, 255, 255, 0.05); color: white; border-color: rgba(255, 255, 255, 0.1); }
        .action-btn-pill.return:hover { background: white; color: black; }

        .text-danger { color: #f43f5e; }
        .text-teal { color: #2dd4bf; }
        .text-accent-blue { color: var(--accent-blue); }

        .no-books-state { width: 100%; padding: 4rem 0; display: flex; flex-direction: column; align-items: center; gap: 1rem; color: #4b5563; }
      `}} />
    </div>
  );
};

export default MyBooks;
