import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Heart, BookOpen, Search, Info, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unwishedIds, setUnwishedIds] = useState([]);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    const token = localStorage.getItem('token');
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/user/wishlist`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWishlist(res.data);
    } catch (err) {
      toast.error('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (bookId) => {
    const token = localStorage.getItem('token');
    
    // Mark as unwished immediately to turn icon white
    setUnwishedIds(prev => [...prev, bookId]);
    
    try {
      await axios.delete(`${API_BASE_URL}/api/user/wishlist?book_id=${bookId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Delay removal from list so user sees it turn white
      setTimeout(() => {
        setWishlist(prev => prev.filter(item => String(item.id) !== String(bookId)));
        setUnwishedIds(prev => prev.filter(id => String(id) !== String(bookId)));
        toast.success('Removed from Wishlist');
      }, 500);
      
    } catch (err) {
      // Revert if failed
      setUnwishedIds(prev => prev.filter(id => String(id) !== String(bookId)));
      toast.error('Failed to remove item');
    }
  };

  const requestBook = async (bookId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_BASE_URL}/api/user/request`, { book_id: bookId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Book requested successfully!');
    } catch (err) {
      toast.error('Request failed');
    }
  };

  return (
    <div className="wishlist-container">
      <div className="browse-header-mini">
        <h1>My Personal Wishlist</h1>
        <p>A curated collection of books you're planning to read. Ready to borrow?</p>
      </div>

      <div className="shelf-section">
        <div className="shelf-header-main">
          <div className="header-title-wrap">
            <Heart size={20} className="text-red" fill="#f43f5e" />
            <h3>Favorite Books</h3>
          </div>
        </div>

        <div className="wishlist-grid-modern">
            {wishlist.map((book) => {
              const isUnwished = unwishedIds.some(id => String(id) === String(book.id));
              return (
                <div key={book.id} className={`book-card-mini-layout glass ${isUnwished ? 'removing' : ''}`}>
                  <div className="book-card-img-wrap">
                    <div className="status-tag">{book.available > 0 ? 'Available' : 'Out of Stock'}</div>
                    <img src={book.cover_image} alt={book.title} />
                    <button
                      className={`wishlist-overlay-btn ${!isUnwished ? 'active' : ''}`}
                      onClick={() => removeFromWishlist(book.id)}
                      title="Remove from Wishlist"
                    >
                      <Heart 
                        size={18} 
                        fill={!isUnwished ? "#f43f5e" : "none"} 
                        stroke={!isUnwished ? "#f43f5e" : "white"} 
                        strokeWidth={2.5} 
                      />
                    </button>
                  </div>

              <div className="book-mini-details">
                <div className="info-text">
                  <h5>{book.title}</h5>
                  <p>{book.author}</p>
                </div>
                <button
                  className="btn-request-mini"
                  disabled={book.available === 0}
                  onClick={() => requestBook(book.id)}
                >
                  Request
                </button>
              </div>
                </div>
              );
            })}

          {!loading && wishlist.length === 0 && (
            <div className="empty-wishlist-state">
              <Heart size={48} className="text-dim" />
              <h3>Your wishlist is empty</h3>
              <p>Explore our library and save titles that pique your interest.</p>
              <button className="btn-browse-redirect" onClick={() => window.location.href = '/user/browse'}>
                <BookOpen size={18} /> Browse Collection
              </button>
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .wishlist-container { padding: 0.5rem 0; animation: fadeIn 0.6s ease-out; }
        
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        .browse-header-mini { margin-bottom: 2.5rem; text-align: center; }
        .browse-header-mini h1 { font-size: 2.5rem; font-weight: 800; letter-spacing: -1.5px; margin-bottom: 0.5rem; color: white; }
        .browse-header-mini p { color: #94a3b8; font-size: 1rem; }

        .shelf-section { margin-bottom: 4rem; }
        .shelf-header-main { display: flex; justify-content: flex-start; align-items: center; margin-bottom: 1.5rem; }
        .header-title-wrap { display: flex; align-items: center; gap: 10px; }
        .header-title-wrap h3 { font-size: 1.25rem; font-weight: 800; color: white; margin: 0; }

        .wishlist-grid-modern {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .book-card-mini-layout {
          border-radius: 16px;
          overflow: hidden;
          position: relative;
          transition: 0.3s;
          display: flex;
          flex-direction: column;
          border: 1px solid rgba(255,255,255,0.05);
        }
        .book-card-mini-layout:hover { transform: translateY(-8px); border-color: rgba(59, 130, 246, 0.3); }

        .book-card-img-wrap { position: relative; width: 100%; height: 260px; }
        .book-card-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
        
        .status-tag { position: absolute; top: 12px; left: 12px; background: #2dd4bf; color: #0f172a; padding: 2px 8px; border-radius: 4px; font-size: 0.7rem; font-weight: 800; z-index: 2; }
        
        .wishlist-overlay-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(255,255,255,0.1);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(4px);
          cursor: pointer;
          transition: 0.3s;
        }
        .wishlist-overlay-btn:hover { background: rgba(255, 255, 255, 0.9); transform: scale(1.1); }
        .wishlist-overlay-btn:hover svg { stroke: #f43f5e !important; fill: #f43f5e !important; opacity: 0.9; }
        .wishlist-overlay-btn.active { background: rgba(244, 63, 94, 0.1); border-color: #f43f5e; }
        .wishlist-overlay-btn.active svg { fill: #f43f5e; stroke: #f43f5e; }
        .book-card-mini-layout.removing { opacity: 0.5; transform: scale(0.95); transition: 0.5s; }

        .book-mini-details { padding: 1rem; background: #1e293b; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
        .info-text h5 { font-size: 0.95rem; font-weight: 700; color: white; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .info-text p { color: #94a3b8; font-size: 0.8rem; margin-bottom: 12px; }

        .btn-request-mini { 
          width: 100%; 
          padding: 8px; 
          background: var(--accent-blue); 
          border: none; 
          color: white; 
          border-radius: 8px; 
          font-weight: 700; 
          font-size: 0.85rem; 
          cursor: pointer; 
          transition: 0.3s;
        }
        .btn-request-mini:hover:not(:disabled) { filter: brightness(1.1); transform: scale(1.02); }
        .btn-request-mini:disabled { background: #475569; cursor: not-allowed; }

        .empty-wishlist-state { grid-column: 1 / -1; padding: 5rem 0; display: flex; flex-direction: column; align-items: center; gap: 1rem; color: #4b5563; }
        .empty-wishlist-state h3 { color: white; font-weight: 700; }
        .btn-browse-redirect {
          margin-top: 1rem;
          padding: 10px 24px;
          border-radius: 12px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          color: white;
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
        }
        .btn-browse-redirect:hover { background: white; color: black; }
        .text-red { color: #f43f5e; }
        .text-dim { color: #475569; }
      `}} />
    </div>
  );
};

export default Wishlist;
