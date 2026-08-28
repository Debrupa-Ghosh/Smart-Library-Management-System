import { API_BASE_URL } from '../../config';
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Book, Mail, Lock, User, Loader } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/register`, { name, email, password });
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass">
        <div className="auth-header">
          <img src="/book-sphere.png" alt="Logo" className="auth-logo" />
          <h2>Join BookSphere</h2>
          <p>Create your account today</p>
        </div>
        <form onSubmit={handleSignup}>
          <div className="input-group">
            <User className="input-icon" />
            <input 
              type="text" 
              placeholder="Full Name" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required 
            />
          </div>
          <div className="input-group">
            <Mail className="input-icon" />
            <input 
              type="email" 
              placeholder="Email Address" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="input-group">
            <Lock className="input-icon" />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? <Loader className="spin" /> : 'Sign Up'}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
        .auth-container {
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--primary-bg);
        }
        .auth-card {
          width: 100%;
          max-width: 400px;
          padding: 3rem 2rem;
          border-radius: 20px;
        }
        .auth-header { text-align: center; margin-bottom: 2rem; }
        .auth-logo { height: 110px; width: auto; margin-bottom: 1rem; }
        .auth-header h2 { font-size: 1.75rem; margin: 1rem 0 0.5rem; }
        .auth-header p { color: var(--text-dim); }
        .input-group {
          position: relative;
          margin-bottom: 1.5rem;
        }
        .input-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-dim);
          width: 18px;
        }
        .input-group input {
          width: 100%;
          padding: 12px 12px 12px 40px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 8px;
          color: white;
          outline: none;
        }
        .w-100 { width: 100%; }
        .auth-footer { text-align: center; margin-top: 1.5rem; color: var(--text-dim); }
        .auth-footer a { color: var(--accent-blue); text-decoration: none; font-weight: 600; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}} />
    </div>
  );
};

export default Signup;
