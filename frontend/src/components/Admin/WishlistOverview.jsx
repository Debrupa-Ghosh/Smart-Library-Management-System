import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Heart, Search, Filter, ArrowUpDown } from 'lucide-react';
import { toast } from 'react-hot-toast';

const WishlistOverview = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'count', direction: 'desc' });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/wishlist-stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data);
      setLoading(false);
    } catch (err) {
      toast.error('Failed to fetch wishlist statistics');
      setLoading(false);
    }
  };

  const filteredStats = stats.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.id.toString().includes(searchTerm)
  );

  const sortedStats = [...filteredStats].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="management-container">
      <div className="management-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Heart size={28} color="#f56565" fill="#f56565" />
          <h2>Wishlist Analytics</h2>
        </div>
        <p style={{ color: 'var(--text-dim)' }}>Identify the most desired books in your collection</p>
      </div>

      <div className="table-controls glass" style={{ border: 'none', background: 'transparent', margin: '2rem 0' }}>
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
              <th onClick={() => requestSort('id')} style={{ cursor: 'pointer' }}>
                ID <ArrowUpDown size={14} className={sortConfig.key === 'id' ? 'active-sort' : ''} />
              </th>
              <th onClick={() => requestSort('title')} style={{ cursor: 'pointer' }}>
                Book Name <ArrowUpDown size={14} className={sortConfig.key === 'title' ? 'active-sort' : ''} />
              </th>
              <th onClick={() => requestSort('count')} style={{ cursor: 'pointer' }}>
                Wishlist Count <ArrowUpDown size={14} className={sortConfig.key === 'count' ? 'active-sort' : ''} />
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="3" style={{ textAlign: 'center', padding: '3rem' }}>Loading statistics...</td></tr>
            ) : sortedStats.length > 0 ? (
              sortedStats.map((item) => (
                <tr key={item.id}>
                  <td># {item.id}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Heart size={18} color="#f56565" fill={item.count > 0 ? "#f56565" : "none"} />
                      <span style={{ 
                        fontSize: '1.1rem', 
                        fontWeight: 700, 
                        color: item.count > 0 ? '#ffffff' : 'var(--text-dim)' 
                      }}>
                        {item.count}
                      </span>
                      {item.count > 10 && <span className="hot-badge">High Demand</span>}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="3" style={{ textAlign: 'center', padding: '3rem' }}>No data found</td></tr>
            )}
          </tbody>
        </table>
      </div>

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
          transition: 0.3s;
        }

        .search-bar-modern:focus-within {
          border-color: var(--accent-blue);
          box-shadow: 0 0 15px rgba(49, 130, 206, 0.2);
        }

        .search-bar-modern input {
          background: transparent;
          border: none;
          color: white;
          width: 100%;
          outline: none;
          font-size: 0.95rem;
        }

        .search-btn-modern {
          padding: 0 25px;
          border-radius: 12px;
          font-weight: 600;
          height: 46px;
        }

        .active-sort {
          color: var(--accent-blue);
        }

        .admin-table th:hover {
          color: white;
          background: rgba(255, 255, 255, 0.05);
        }

        .hot-badge {
          font-size: 0.65rem;
          padding: 2px 8px;
          background: rgba(245, 101, 101, 0.1);
          color: #f56565;
          border: 1px solid rgba(245, 101, 101, 0.3);
          border-radius: 10px;
          text-transform: uppercase;
          font-weight: 800;
        }
        
        .admin-table tr:hover {
          background: rgba(255, 255, 255, 0.03);
          transform: translateX(5px);
          transition: 0.3s;
        }

        .admin-table td {
          padding: 1.2rem 1rem;
        }
      `}} />
    </div>
  );
};

export default WishlistOverview;
