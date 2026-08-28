import { API_BASE_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Shield, Save, Key, RefreshCcw, Camera } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AdminProfile = () => {
  const [profile, setProfile] = useState({ name: '', email: '', role: '', created_at: '' });
  const [passwords, setPasswords] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_BASE_URL}/api/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
    } catch (err) {
      toast.error("Failed to load profile");
    }
  };

  const handleUpdateProfile = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_BASE_URL}/api/profile`, {
        name: profile.name,
        email: profile.email,
        profile_image: profile.profile_image
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Profile updated successfully!");
      // Update local storage
      const user = JSON.parse(localStorage.getItem('user'));
      user.name = profile.name;
      user.profile_image = profile.profile_image;
      localStorage.setItem('user', JSON.stringify(user));
      window.dispatchEvent(new Event('userUpdate'));
    } catch (err) {
      toast.error(err.response?.data?.error || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile({ ...profile, profile_image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm_password) {
      return toast.error("Passwords do not match");
    }
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE_URL}/api/change-password`, {
        old_password: passwords.old_password,
        new_password: passwords.new_password
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Password changed successfully!");
      setPasswords({ old_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || "Password change failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResetViaOTP = () => {
    navigate('/forgot-password');
  };

  return (
    <div className="profile-container">
      <div className="profile-header glass">
        <div className="profile-banner"></div>
        <div className="profile-meta">
          <div className="profile-avatar-large" onClick={() => document.getElementById('avatar-upload').click()} style={{cursor: 'pointer'}}>
            {profile.profile_image ? (
              <img src={profile.profile_image} alt="Profile" className="profile-avatar-img-large" />
            ) : (
              <User size={48} />
            )}
            <div className="avatar-overlay">
              <Camera size={20} />
            </div>
            <input 
              type="file" 
              id="avatar-upload" 
              hidden 
              accept="image/*" 
              onChange={handleImageUpload} 
            />
          </div>
          <div className="profile-title">
            <h2>{profile.name}</h2>
            <p><Shield size={14} /> {profile.role.toUpperCase()}</p>
          </div>
        </div>
      </div>

      <div className="profile-grid">
        <div className="profile-card glass">
          <div className="card-header">
            <User className="blue" />
            <h3>Personal Information</h3>
          </div>
          <form onSubmit={handleUpdateProfile}>
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <User size={18} />
                <input 
                  type="text" 
                  value={profile.name} 
                  onChange={(e) => setProfile({...profile, name: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} />
                <input 
                  type="email" 
                  value={profile.email} 
                  onChange={(e) => setProfile({...profile, email: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Profile Image URL</label>
              <div className="input-with-icon">
                <Save size={18} />
                <input 
                  type="text" 
                  placeholder="https://example.com/image.jpg"
                  value={profile.profile_image || ''} 
                  onChange={(e) => setProfile({...profile, profile_image: e.target.value})}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={18} /> Save Changes
            </button>
          </form>
        </div>

        <div className="profile-card glass">
          <div className="card-header">
            <Lock className="yellow" />
            <h3>Security Settings</h3>
          </div>
          
          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label>Current Password</label>
              <div className="input-with-icon">
                <Key size={18} />
                <input 
                  type="password" 
                  value={passwords.old_password}
                  onChange={(e) => setPasswords({...passwords, old_password: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>New Password</label>
              <div className="input-with-icon">
                <Lock size={18} />
                <input 
                  type="password" 
                  value={passwords.new_password}
                  onChange={(e) => setPasswords({...passwords, new_password: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <div className="input-with-icon">
                <Shield size={18} />
                <input 
                  type="password" 
                  value={passwords.confirm_password}
                  onChange={(e) => setPasswords({...passwords, confirm_password: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="security-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                Update Password
              </button>
              <button type="button" className="btn btn-outline" onClick={handleResetViaOTP}>
                <RefreshCcw size={18} /> Reset via OTP
              </button>
            </div>
          </form>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .profile-container {
          padding: 1rem;
          animation: fadeIn 0.5s ease-out;
        }
        .profile-header {
          position: relative;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 2rem;
        }
        .profile-banner {
          height: 120px;
          background: linear-gradient(135deg, var(--accent-blue), #2b6cb0);
          opacity: 0.3;
        }
        .profile-meta {
          display: flex;
          align-items: center;
          gap: 2rem;
          padding: 0 2rem 2rem;
          margin-top: -40px;
        }
        .profile-avatar-large {
          width: 100px;
          height: 100px;
          background: var(--card-bg);
          border: 4px solid var(--accent-blue);
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--accent-blue);
          box-shadow: 0 8px 32px rgba(0,0,0,0.3);
          overflow: hidden;
        }
        .profile-avatar-img-large {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .avatar-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          opacity: 0;
          transition: 0.3s;
        }
        .profile-avatar-large:hover .avatar-overlay {
          opacity: 1;
        }
        .profile-title h2 { font-size: 2rem; margin-bottom: 0.5rem; }
        .profile-title p { 
          color: var(--accent-blue); 
          font-weight: 600; 
          display: flex; 
          align-items: center; 
          gap: 6px;
        }
        
        .profile-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }
        .profile-card {
          padding: 2rem;
          border-radius: 20px;
        }
        .card-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2rem;
        }
        .card-header h3 { font-size: 1.25rem; }
        .card-header .blue { color: var(--accent-blue); }
        .card-header .yellow { color: #ecc94b; }
        
        .form-group { margin-bottom: 1.5rem; }
        .form-group label { 
          display: block; 
          margin-bottom: 0.5rem; 
          color: var(--text-dim); 
          font-size: 0.9rem;
        }
        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }
        .input-with-icon svg {
          position: absolute;
          left: 12px;
          color: var(--text-dim);
        }
        .input-with-icon input {
          width: 100%;
          padding: 12px 12px 12px 40px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          color: white;
          transition: all 0.3s;
        }
        .input-with-icon input:focus {
          border-color: var(--accent-blue);
          background: rgba(255,255,255,0.08);
        }
        
        .security-actions {
          display: flex;
          gap: 1rem;
          margin-top: 2rem;
        }
        .btn-outline {
          background: transparent;
          border: 1px solid var(--accent-blue);
          color: var(--accent-blue);
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s;
        }
        .btn-outline:hover {
          background: rgba(49, 130, 206, 0.1);
        }
        
        @media (max-width: 900px) {
          .profile-grid { grid-template-columns: 1fr; }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .alert-info-small {
          background: rgba(49, 130, 206, 0.1);
          color: var(--accent-blue);
          padding: 10px;
          border-radius: 8px;
          margin-bottom: 1.5rem;
          font-size: 0.85rem;
          border-left: 3px solid var(--accent-blue);
        }
      `}} />
    </div>
  );
};

export default AdminProfile;
