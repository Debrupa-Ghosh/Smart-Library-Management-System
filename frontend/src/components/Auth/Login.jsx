import { API_BASE_URL } from '../../config';
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Book, Mail, Lock, Loader } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/login`, { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      localStorage.setItem('user', JSON.stringify(res.data));
      
      toast.success('Login successful!');
      if (res.data.role === 'admin') navigate('/admin');
      else navigate('/user');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass">
        <div className="auth-header">
          <img src="/book-sphere.png" alt="Logo" className="auth-logo" />
          <h2>Welcome Back</h2>
          <p>Login to your account</p>
        </div>
        <form onSubmit={handleLogin}>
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
          <div className="auth-options">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>
          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? <Loader className="spin" /> : 'Login'}
          </button>
        </form>
        <p className="auth-footer">
          Don't have an account? <Link to="/signup">Sign Up</Link>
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
        .auth-options { margin-bottom: 1.5rem; text-align: right; }
        .auth-options a { color: var(--accent-blue); text-decoration: none; font-size: 0.9rem; }
        .w-100 { width: 100%; }
        .auth-footer { text-align: center; margin-top: 1.5rem; color: var(--text-dim); }
        .auth-footer a { color: var(--accent-blue); text-decoration: none; font-weight: 600; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}} />
    </div>
  );
};

export default Login;
