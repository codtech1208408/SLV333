import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, KeyRound } from 'lucide-react';
import { adminLoginApi } from './adminApi';
import {
  forgotPasswordApi,
  verifyResetOtpApi,
  resetPasswordApi,
} from '../app/services/api';

interface AdminAuthProps {
  onSuccess: () => void;
}

export const AdminAuth: React.FC<AdminAuthProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Forgot password OTP states
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await adminLoginApi(email.trim(), password);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Admin login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await forgotPasswordApi(email.trim());
      setOtpSent(true);
      setInfo(res.message || 'OTP sent to admin email.');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await verifyResetOtpApi(email.trim(), otp.trim());
      setOtpVerified(true);
      setInfo('OTP verified. Set your new admin password.');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await resetPasswordApi({ email: email.trim(), otp: otp.trim(), newPassword });
      setInfo('Password reset successful. You can now sign in.');
      setMode('login');
      setOtpSent(false);
      setOtpVerified(false);
      setOtp('');
      setNewPassword('');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #6b0909 0%, #2d0202 65%, #190101 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          background: '#fffdf7',
          border: '2px solid #ffd046',
          borderRadius: '22px',
          padding: '26px 24px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#4d0606',
              borderRadius: '16px',
              padding: '8px 18px',
              marginBottom: '10px',
              border: '1px solid rgba(255,208,70,0.4)',
            }}
          >
            <img
              src="/slv333-logo.png"
              alt="SLV333 Crown Logo"
              style={{ width: '88px', borderRadius: '10px' }}
            />
          </div>
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#590707',
                color: '#ffe484',
                padding: '4px 12px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: 700,
                marginBottom: '6px',
              }}
            >
              <ShieldCheck size={14} /> SLV333 ADMIN PANEL
            </div>
          </div>
          <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#3d0808' }}>
            {mode === 'login' ? 'Administrator Sign In' : 'Reset Admin Password'}
          </h1>
          <p style={{ fontSize: '12px', color: '#7b604d' }}>
            Centralized Matka Platform Control Center
          </p>
        </div>

        {error && (
          <div
            style={{
              background: '#fee2e2',
              border: '1px solid #fca5a5',
              color: '#991b1b',
              borderRadius: '10px',
              padding: '9px 12px',
              fontSize: '12px',
              fontWeight: 600,
              marginBottom: '12px',
            }}
          >
            {error}
          </div>
        )}

        {info && (
          <div
            style={{
              background: '#dcfce7',
              border: '1px solid #86efac',
              color: '#166534',
              borderRadius: '10px',
              padding: '9px 12px',
              fontSize: '12px',
              fontWeight: 600,
              marginBottom: '12px',
            }}
          >
            {info}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#540909', marginBottom: '4px' }}>
                Admin Email or Mobile
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: '11px', top: '11px', color: '#7b604d' }} />
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="slv-admin-input"
                  style={{ width: '100%', paddingLeft: '34px' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#540909', marginBottom: '4px' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: '11px', top: '11px', color: '#7b604d' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="slv-admin-input"
                  style={{ width: '100%', paddingLeft: '34px', paddingRight: '36px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  style={{ position: 'absolute', right: '10px', top: '10px', color: '#7b604d' }}
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError(null);
                  setInfo(null);
                }}
                style={{ fontSize: '12px', fontWeight: 700, color: '#8f1111' }}
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="slv-admin-btn-gold"
              style={{ width: '100%', justifyContent: 'center', padding: '11px', fontSize: '14px' }}
            >
              {loading ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#540909', marginBottom: '4px' }}>
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Slv333tred@gmail.com"
                className="slv-admin-input"
                style={{ width: '100%' }}
              />
            </div>

            {!otpSent ? (
              <button
                type="button"
                disabled={loading || !email.trim()}
                onClick={handleSendOtp}
                className="slv-admin-btn-gold"
                style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
              >
                {loading ? 'Sending OTP...' : 'Send Verification OTP'}
              </button>
            ) : !otpVerified ? (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#540909', marginBottom: '4px' }}>
                    Enter 6-Digit Email OTP
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="6-digit OTP"
                      className="slv-admin-input"
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      disabled={loading || !otp.trim()}
                      onClick={handleVerifyOtp}
                      className="slv-admin-btn-maroon"
                    >
                      Verify OTP
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#540909', marginBottom: '4px' }}>
                    New Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <KeyRound size={15} style={{ position: 'absolute', left: '11px', top: '11px', color: '#7b604d' }} />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="slv-admin-input"
                      style={{ width: '100%', paddingLeft: '34px', paddingRight: '36px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      style={{ position: 'absolute', right: '10px', top: '10px', color: '#7b604d' }}
                      aria-label="Toggle new password visibility"
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="slv-admin-btn-gold"
                  style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfo(null);
              }}
              style={{ fontSize: '12px', fontWeight: 700, color: '#7b604d', textAlign: 'center' }}
            >
              Back to Admin Sign In
            </button>
          </form>
        )}

        <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '11px', color: '#7b604d' }}>
          <a href="/" style={{ fontWeight: 700, color: '#8f1111' }}>
            &larr; Return to SLV333 Website
          </a>
        </div>
      </div>
    </div>
  );
};
