import { API_BASE_URL } from '../../config';
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Heart, ChevronLeft, ChevronRight, Search, Sparkles, Filter, Info } from 'lucide-react';
import { toast } from 'react-hot-toast';

const BrowseBooks = () => {
  const [books, setBooks] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [unclickedId, setUnclickedId] = useState(null);
  const [animatingId, setAnimatingId] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        const [booksRes, wishlistRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/user/books`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${API_BASE_URL}/api/user/wishlist`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setBooks(booksRes.data);
        setWishlist(wishlistRes.data.map(item => item.id));
      } catch (err) { console.error(err); }
    };
    fetchData();
  }, []);

  const scroll = (direction) => {
    const { current } = scrollRef;
    if (direction === 'left') current.scrollBy({ left: -400, behavior: 'smooth' });
    else current.scrollBy({ left: 400, behavior: 'smooth' });
  };

  const toggleWishlist = async (bookId) => {
    const token = localStorage.getItem('token');
    const isWished = wishlist.some(id => String(id) === String(bookId));
    
    if (isWished) {
      // Remove from wishlist immediately
      const previousWishlist = [...wishlist];
      setWishlist(wishlist.filter(id => String(id) !== String(bookId)));
      setUnclickedId(bookId);
      setTimeout(() => setUnclickedId(null), 1000);
      try {
        await axios.delete(`${API_BASE_URL}/api/user/wishlist?book_id=${bookId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Removed from Wishlist');
      } catch (err) {
        setWishlist(previousWishlist);
        setUnclickedId(null);
        toast.error('Error updating wishlist');
      }
    } else {
      // Netflix-style: animate heart fill to red, add to wishlist, revert after 600ms
      setAnimatingId(bookId);
      try {
        await axios.post(`${API_BASE_URL}/api/user/wishlist`, { book_id: bookId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setWishlist(prev => [...prev, bookId]);
        toast.success('Added to Wishlist ❤️');
      } catch (err) {
        toast.error('Error updating wishlist');
      } finally {
        // Revert back to white after 600ms (Netflix-style flash)
        setTimeout(() => {
          setAnimatingId(null);
          setWishlist(prev => prev.filter(id => String(id) !== String(bookId)));
        }, 600);
      }
    }
  };

  const requestBook = async (bookId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_BASE_URL}/api/user/request`, { book_id: bookId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Book requested successfully. It will appear in Admin panel.');
    } catch (err) { toast.error('Request failed'); }
  };

  const categories = ['All', ...new Set(books.map(b => b.category))];
  
  const filteredBooks = books.filter(b => 
    (activeCategory === 'All' || b.category === activeCategory) &&
    (b.title.toLowerCase().includes(search.toLowerCase()) ||
     b.author.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="browse-container">
      {/* Header Section */}
      <div className="browse-header-mini">
        <h1>Discover Your Next Read</h1>
        <p>Explore our curated collection of over {books.length} digital and physical titles.</p>
        
        <div className="search-bar-mini-wrap">
          <div className="search-bar-new glass">
            <Search size={22} className="search-icon" />
            <input 
              placeholder="Search titles, authors, or categories..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="search-badge">Press / to search</div>
          </div>
        </div>
      </div>

      {/* Categories Filter */}
      <div className="categories-strip">
        <div className="filter-label">
          <Filter size={16} />
          <span>Filter by:</span>
        </div>
        <div className="categories-list">
          {categories.map(cat => (
            <button 
              key={cat} 
              className={`cat-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Collection Section */}
      <div className="shelf-section">
        <div className="shelf-header-main">
          <div className="header-title-wrap">
            <Sparkles size={20} className="text-yellow" />
            <h3>Collection Shelf</h3>
          </div>
          <div className="shelf-controls">
            <button className="control-btn" onClick={() => scroll('left')}>
              <ChevronLeft size={20} />
            </button>
            <button className="control-btn" onClick={() => scroll('right')}>
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
        
        <div className="shelf-viewport">
          <div className="book-shelf-modern" ref={scrollRef}>
            {filteredBooks.map(book => {
              const isWished = wishlist.some(id => String(id) === String(book.id));
              const isUnclicked = String(unclickedId) === String(book.id);
              return (
                <div key={book.id} className="book-card-mini-layout glass">
                  <div className="book-card-img-wrap">
                    <div className="status-tag">{book.available_quantity > 0 ? 'Available' : 'Out of Stock'}</div>
                    <img src={book.cover_image} alt={book.title} />
                    <button 
                      className={`wishlist-overlay-btn ${isWished ? 'active' : ''} ${isUnclicked ? 'unclicked' : ''} ${String(animatingId) === String(book.id) ? 'heart-animating' : ''}`} 
                      onClick={() => toggleWishlist(book.id)}
                      title={isWished ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <Heart 
                        size={18} 
                        fill={isWished || String(animatingId) === String(book.id) ? "#f43f5e" : "none"} 
                        stroke={isWished || String(animatingId) === String(book.id) ? "#f43f5e" : "white"} 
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
                      disabled={book.available_quantity === 0}
                      onClick={() => requestBook(book.id)}
                    >
                      Request
                    </button>
                  </div>
                </div>
              );
            })}
            
            {filteredBooks.length === 0 && (
              <div className="no-results-state">
                <Info size={40} />
                <p>No books found matching your criteria.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .browse-container { padding: 0.5rem 0; animation: fadeIn 0.6s ease-out; }
        
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        .browse-header-mini { margin-bottom: 2.5rem; text-align: center; }
        .browse-header-mini h1 { font-size: 2.5rem; font-weight: 800; letter-spacing: -1.5px; margin-bottom: 0.5rem; color: white; }
        .browse-header-mini p { color: #94a3b8; font-size: 1rem; }

        .search-bar-mini-wrap { display: flex; justify-content: center; margin-top: 2rem; }
        .search-bar-new {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 10px 20px;
          border-radius: 16px;
          width: 100%;
          max-width: 650px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(15, 23, 42, 0.4);
          transition: 0.3s;
        }
        .search-bar-new:focus-within { border-color: var(--accent-blue); box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1); }
        .search-icon { color: var(--accent-blue); }
        .search-bar-new input { background: transparent; border: none; color: white; outline: none; width: 100%; font-size: 1rem; }
        .search-badge { font-size: 0.65rem; color: #4b5563; background: rgba(255,255,255,0.05); padding: 3px 8px; border-radius: 5px; }

        .categories-strip { display: flex; align-items: center; justify-content: center; gap: 15px; margin-bottom: 3rem; overflow-x: auto; scrollbar-width: none; }
        .filter-label { display: flex; align-items: center; gap: 6px; color: #94a3b8; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; white-space: nowrap; }
        .categories-list { display: flex; gap: 8px; }
        .cat-btn {
          padding: 6px 14px;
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
        .shelf-header-main { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
        .header-title-wrap { display: flex; align-items: center; gap: 10px; }
        .header-title-wrap h3 { font-size: 1.25rem; font-weight: 800; color: white; margin: 0; }
        
        .shelf-controls { display: flex; gap: 8px; }
        .control-btn { width: 36px; height: 36px; border-radius: 10px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; }

        .book-shelf-modern { display: flex; gap: 1.5rem; overflow-x: auto; padding: 1rem 0 2rem; scroll-behavior: smooth; scrollbar-width: none; }
        .book-shelf-modern::-webkit-scrollbar { display: none; }

        .book-card-mini-layout {
          min-width: 200px;
          border-radius: 16px;
          overflow: hidden;
          position: relative;
          transition: 0.3s;
          flex-shrink: 0;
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
          transition: background 0.3s, transform 0.3s;
        }
        .wishlist-overlay-btn:hover { background: rgba(244, 63, 94, 0.15); transform: scale(1.1); }
        .wishlist-overlay-btn:hover svg { stroke: #f43f5e !important; }
        .wishlist-overlay-btn.unclicked svg { fill: none !important; stroke: white !important; }
        .wishlist-overlay-btn.active { background: rgba(244, 63, 94, 0.15); border-color: rgba(244, 63, 94, 0.4); }
        .wishlist-overlay-btn.active svg { fill: #f43f5e; stroke: #f43f5e; }
        .wishlist-overlay-btn.heart-animating { animation: heartPop 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97); border-color: rgba(244, 63, 94, 0.4); background: rgba(244, 63, 94, 0.15); }
        @keyframes heartPop {
          0%   { transform: scale(1); }
          30%  { transform: scale(1.35); }
          60%  { transform: scale(0.9); }
          100% { transform: scale(1); }
        }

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

        .no-results-state { width: 100%; padding: 4rem 0; display: flex; flex-direction: column; align-items: center; gap: 1rem; color: #4b5563; }
      `}} />
    </div>
  );
};

export default BrowseBooks;
