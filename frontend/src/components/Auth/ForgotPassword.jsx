import { API_BASE_URL } from '../../config';
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Key, ArrowLeft, Loader, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/forgot-password`, { email });
      toast.success('OTP sent to your email!');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return toast.error('Passwords do not match!');
    }
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/reset-password`, {
        email,
        otp,
        new_password: newPassword
      });
      toast.success('Password reset successful! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error('Failed to reset password. Please check your OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass">
        <div className="auth-header">
          <Link to="/login" className="back-link"><ArrowLeft size={18} /> Back to Login</Link>
          <div className="icon-circle">
            {step === 1 ? <Mail size={32} /> : <Key size={32} />}
          </div>
          <h2>{step === 1 ? 'Forgot Password?' : 'Reset Password'}</h2>
          <p>
            {step === 1 
              ? "Enter your email and we'll send you an OTP to reset your password." 
              : `Enter the code sent to ${email}`}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendOTP}>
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
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? <Loader className="spin" /> : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <div className="input-group">
              <Key className="input-icon" />
              <input 
                type="text" 
                placeholder="6-Digit OTP" 
                maxLength="6"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required 
              />
            </div>
            <div className="input-group">
              <Lock className="input-icon" />
              <input 
                type="password" 
                placeholder="New Password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required 
              />
            </div>
            <div className="input-group">
              <Lock className="input-icon" />
              <input 
                type="password" 
                placeholder="Confirm Password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required 
              />
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? <Loader className="spin" /> : 'Reset Password'}
            </button>
          </form>
        )}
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
          border-radius: 24px;
        }
        .back-link {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-dim);
          text-decoration: none;
          font-size: 0.9rem;
          margin-bottom: 2rem;
          transition: color 0.3s;
        }
        .back-link:hover { color: var(--accent-blue); }
        .icon-circle {
          width: 64px;
          height: 64px;
          background: rgba(49, 130, 206, 0.1);
          color: var(--accent-blue);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
        }
        .auth-header { text-align: center; margin-bottom: 2rem; }
        .auth-header h2 { font-size: 1.75rem; margin-bottom: 0.5rem; }
        .auth-header p { color: var(--text-dim); font-size: 0.95rem; line-height: 1.5; }
        
        .input-group { position: relative; margin-bottom: 1.5rem; }
        .input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-dim);
          width: 18px;
        }
        .input-group input {
          width: 100%;
          padding: 14px 14px 14px 44px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          color: white;
          outline: none;
          transition: all 0.3s;
        }
        .input-group input:focus {
          border-color: var(--accent-blue);
          background: rgba(255,255,255,0.08);
        }
        .w-100 { width: 100%; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}} />
    </div>
  );
};

export default ForgotPassword;
