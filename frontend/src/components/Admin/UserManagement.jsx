import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Mail, Shield, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const UserManagement = () => {
  const [users, setUsers] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleStatus = async (id, currentStatus) => {
    const token = localStorage.getItem('token');
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await axios.put(`${API_BASE_URL}/api/admin/users`, 
        { id, status: newStatus }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`User status updated to ${newStatus}`);
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="management-container">
      <div className="management-header" style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>User Management</h2>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Manage system access and roles</p>
        </div>
        <div className="search-box glass">
          <Mail size={18} color="var(--accent-blue)" />
          <input 
            type="text" 
            placeholder="Search by email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="table-container glass">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? filteredUsers.map(u => (
              <tr key={u.id}>
                <td>
                  <div className="user-info-cell">
                    <div className="small-avatar"><User size={14} /></div>
                    <span>{u.name}</span>
                  </div>
                </td>
                <td className="email-cell">{u.email}</td>
                <td><span className={`badge ${u.role}`}>{u.role}</span></td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className={`status-dot ${u.status}`}></span>
                    <span style={{ textTransform: 'capitalize' }}>{u.status}</span>
                  </div>
                </td>
                <td>{new Date(u.created_at).toLocaleDateString()}</td>
                <td>
                  <button 
                    onClick={() => toggleStatus(u.id, u.status)} 
                    className={`btn btn-sm ${u.status === 'active' ? 'btn-danger' : 'btn-primary'}`}
                    style={{ minWidth: '100px' }}
                  >
                    {u.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-dim)' }}>
                  No users found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
        .search-box { display: flex; align-items: center; gap: 12px; padding: 10px 20px; border-radius: 12px; min-width: 300px; border: 1px solid rgba(255,255,255,0.05); }
        .search-box input { background: transparent; border: none; color: white; width: 100%; outline: none; font-size: 0.9rem; }
        .user-info-cell { display: flex; align-items: center; gap: 12px; }
        .small-avatar { width: 32px; height: 32px; background: rgba(255,255,255,0.05); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--accent-blue); }
        .badge { padding: 4px 10px; border-radius: 6px; font-size: 0.7rem; text-transform: uppercase; font-weight: 800; letter-spacing: 0.5px; }
        .badge.admin { background: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.2); }
        .badge.user { background: rgba(0, 230, 118, 0.1); color: #00e676; border: 1px solid rgba(0, 230, 118, 0.2); }
        .status-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; }
        .status-dot.active { background: #00e676; box-shadow: 0 0 10px rgba(0, 230, 118, 0.4); }
        .status-dot.inactive { background: #ff4d4d; box-shadow: 0 0 10px rgba(255, 77, 77, 0.4); }
        .btn-danger { background: rgba(255, 77, 77, 0.1); color: #ff4d4d; border: 1px solid rgba(255, 77, 77, 0.2); }
        .btn-danger:hover { background: #ff4d4d; color: white; }
        .email-cell { color: var(--text-dim); font-family: monospace; font-size: 0.9rem; }
      `}} />
    </div>
  );
};

export default UserManagement;
