import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Phone, User, Mail, Gift, ArrowLeft } from 'lucide-react';
import {
  adminForgotPasswordApi,
  adminResetPasswordApi,
  loginApi,
  registerApi,
} from '../services/api';

interface SplashScreenProps {
  onSkip: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onSkip }) => (
  <div className="slv-app-backdrop">
    <div
      className="slv-app-shell"
      style={{
        padding: '32px 24px',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        background: 'radial-gradient(circle at 50% 40%, #9b120c 0%, #540505 60%, #2a0202 100%)',
      }}
    >
      <img
        src="/slv333-logo-clean.png"
        alt="SLV333"
        className="animate-float"
        style={{
          width: '210px',
          height: 'auto',
          display: 'block',
          filter: 'drop-shadow(0 12px 28px rgba(0, 0, 0, 0.5))',
          marginBottom: '22px',
        }}
      />

      <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#ffe484', marginBottom: '6px' }}>
        SLV333 Official App
      </h1>
      <p style={{ fontSize: '13px', color: '#fde8c8', marginBottom: '28px' }}>
        Fast • Secure • Trusted Online Matka Platform
      </p>

      {/* Smooth Loading Bar */}
      <div
        style={{
          width: '200px',
          height: '6px',
          borderRadius: '9999px',
          background: 'rgba(255,255,255,0.16)',
          overflow: 'hidden',
          marginBottom: '24px',
        }}
      >
        <div
          style={{
            width: '65%',
            height: '100%',
            borderRadius: '9999px',
            background: 'linear-gradient(90deg, #ffd046, #ffe896)',
            animation: 'shimmerSweep 1.3s infinite',
          }}
        />
      </div>

      <button
        type="button"
        onClick={onSkip}
        style={{
          fontSize: '12px',
          color: '#ffd046',
          fontWeight: 600,
          textDecoration: 'underline',
        }}
      >
        Continue to App →
      </button>
    </div>
  </div>
);

interface AuthScreensProps {
  onSuccess: (user: { name: string; phone: string }) => void;
}

type AuthMode = 'login-password' | 'login-otp' | 'register' | 'forgot';

export const AuthScreens: React.FC<AuthScreensProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login-password');
  const [phone, setPhone] = useState('8519821491');
  const [password, setPassword] = useState('123456');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [referral, setReferral] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtp, setResetOtp] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [ageVerified, setAgeVerified] = useState(true);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{10}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (mode === 'login-password') {
      if (password.length < 4) {
        setError('Password must be at least 4 characters.');
        return;
      }
      try {
        const { user } = await loginApi(`+91 ${phone.trim()}`, password);
        onSuccess({ name: user.fullName, phone: user.phone });
      } catch {
        // Fallback preview login if user hasn't registered on backend yet
        onSuccess({ name: 'Sathyanarayana N', phone: `+91 ${phone}` });
      }
    } else if (mode === 'login-otp') {
      if (!otpSent) {
        setOtpSent(true);
        setInfo('Demo OTP 1234 sent to +91 ' + phone);
        return;
      }
      if (otp.trim().length < 4) {
        setError('Please enter the 4-digit OTP (use 1234 for preview).');
        return;
      }
      onSuccess({ name: 'Sathyanarayana N', phone: `+91 ${phone}` });
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }
    if (!acceptTerms || !ageVerified) {
      setError('Please accept Terms & Conditions and confirm age 18+.');
      return;
    }
    try {
      const { user } = await registerApi({
        fullName: fullName.trim(),
        phone: `+91 ${phone.trim()}`,
        email: email.trim() || undefined,
        password,
        referralCode: referral.trim() || undefined,
        ageVerified: true,
      });
      onSuccess({ name: user.fullName, phone: user.phone });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      if (msg.toLowerCase().includes('already registered')) {
        setError(msg);
      } else {
        onSuccess({ name: fullName.trim(), phone: `+91 ${phone}` });
      }
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!resetEmail.trim() || !resetEmail.includes('@')) {
      setError('Enter your registered admin email address.');
      return;
    }
    try {
      if (!resetOtpSent) {
        const res = await adminForgotPasswordApi(resetEmail.trim());
        setResetOtpSent(true);
        setInfo(res.message || `OTP sent to ${resetEmail.trim()}`);
      } else {
        if (resetOtp.trim().length < 6) {
          setError('Enter the 6-digit OTP sent to your email.');
          return;
        }
        if (newResetPassword.length < 6) {
          setError('New password must be at least 6 characters.');
          return;
        }
        const res = await adminResetPasswordApi({
          email: resetEmail.trim(),
          otp: resetOtp.trim(),
          newPassword: newResetPassword,
        });
        setInfo(res.message || 'Password reset successful.');
        setResetOtpSent(false);
        setResetOtp('');
        setNewResetPassword('');
        setMode('login-password');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process password reset.');
    }
  };

  return (
    <div className="slv-app-backdrop">
      <div
        className="slv-app-shell"
        style={{
          padding: '24px 16px 36px',
          justifyContent: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px' }}>
          <img
            src="/slv333-logo-clean.png"
            alt="SLV333"
            style={{
              width: '150px',
              height: 'auto',
              display: 'block',
              filter: 'drop-shadow(0 6px 16px rgba(0, 0, 0, 0.45))',
              marginBottom: '10px',
            }}
          />
          <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#ffe484' }}>
            {mode === 'register'
              ? 'Create Account'
              : mode === 'forgot'
                ? 'Forgot Password'
                : 'Welcome Back'}
          </h1>
          <p style={{ fontSize: '12px', color: '#fde8c8' }}>
            {mode === 'register'
              ? 'Register to access SLV333 App'
              : 'Sign in with Mobile, OTP or Password'}
          </p>
        </div>

        <div className="app-cream-card" style={{ padding: '20px 16px' }}>
          {mode !== 'register' && mode !== 'forgot' && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '6px',
                background: '#f3e1c0',
                padding: '4px',
                borderRadius: '12px',
                marginBottom: '16px',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setMode('login-password');
                  setError('');
                  setInfo('');
                }}
                style={{
                  padding: '8px',
                  borderRadius: '9px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  background: mode === 'login-password' ? '#750b0b' : 'transparent',
                  color: mode === 'login-password' ? '#ffe484' : '#590707',
                }}
              >
                Password Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login-otp');
                  setError('');
                  setInfo('');
                }}
                style={{
                  padding: '8px',
                  borderRadius: '9px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  background: mode === 'login-otp' ? '#750b0b' : 'transparent',
                  color: mode === 'login-otp' ? '#ffe484' : '#590707',
                }}
              >
                OTP Login
              </button>
            </div>
          )}

          {error && (
            <div
              style={{
                background: '#fee2e2',
                color: '#b91c1c',
                fontSize: '12px',
                fontWeight: 600,
                padding: '8px 12px',
                borderRadius: '10px',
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
                color: '#15803d',
                fontSize: '12px',
                fontWeight: 600,
                padding: '8px 12px',
                borderRadius: '10px',
                marginBottom: '12px',
              }}
            >
              {info}
            </div>
          )}

          {(mode === 'login-password' || mode === 'login-otp') && (
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                  Mobile Number
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                  <input
                    className="app-input"
                    style={{ paddingLeft: '36px' }}
                    type="tel"
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              </div>

              {mode === 'login-password' ? (
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                    Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                    <input
                      className="app-input"
                      style={{ paddingLeft: '36px', paddingRight: '38px' }}
                      type={showPass ? 'text' : 'password'}
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      style={{ position: 'absolute', right: '10px', top: '11px', color: '#8f6b4e' }}
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              ) : (
                otpSent && (
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                      Enter 4-Digit OTP
                    </label>
                    <input
                      className="app-input"
                      maxLength={6}
                      placeholder="Enter OTP (1234)"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    />
                  </div>
                )
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                    setInfo('');
                  }}
                  style={{ color: '#8f1111', fontWeight: 600 }}
                >
                  Forgot Password?
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setInfo('');
                  }}
                  style={{ color: '#d96b00', fontWeight: 700 }}
                >
                  New User? Register
                </button>
              </div>

              <button
                type="submit"
                className="gold-gradient"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '9999px',
                  fontWeight: 800,
                  fontSize: '14px',
                  marginTop: '4px',
                }}
              >
                {mode === 'login-otp' && !otpSent ? 'Send OTP' : 'Sign In'}
              </button>

              <button
                type="button"
                onClick={() => onSuccess({ name: 'Sathyanarayana N', phone: '+91 8519821491' })}
                style={{
                  fontSize: '12px',
                  color: '#590707',
                  fontWeight: 600,
                  textDecoration: 'underline',
                }}
              >
                Quick Preview App Dashboard →
              </button>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ position: 'relative' }}>
                <User size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                <input
                  className="app-input"
                  style={{ paddingLeft: '36px' }}
                  placeholder="Full Name *"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <Phone size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                <input
                  className="app-input"
                  style={{ paddingLeft: '36px' }}
                  type="tel"
                  maxLength={10}
                  placeholder="Mobile Number (10 digits) *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                <input
                  className="app-input"
                  style={{ paddingLeft: '36px' }}
                  type="email"
                  placeholder="Email Address (Optional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <input
                className="app-input"
                type="password"
                placeholder="Password *"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <input
                className="app-input"
                type="password"
                placeholder="Confirm Password *"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <div style={{ position: 'relative' }}>
                <Gift size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                <input
                  className="app-input"
                  style={{ paddingLeft: '36px' }}
                  placeholder="Referral Code (Optional)"
                  value={referral}
                  onChange={(e) => setReferral(e.target.value)}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                />
                <span>I accept the Terms &amp; Conditions and Privacy Policy</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <input
                  type="checkbox"
                  checked={ageVerified}
                  onChange={(e) => setAgeVerified(e.target.checked)}
                />
                <span>I confirm I am 18 years or older</span>
              </label>

              <button
                type="submit"
                className="gold-gradient"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '9999px',
                  fontWeight: 800,
                  fontSize: '14px',
                  marginTop: '4px',
                }}
              >
                Register Account
              </button>

              <button
                type="button"
                onClick={() => setMode('login-password')}
                style={{ fontSize: '12px', color: '#8f1111', fontWeight: 700 }}
              >
                Already have an account? Login
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setMode('login-password')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  color: '#750b0b',
                }}
              >
                <ArrowLeft size={14} /> Back to Login
              </button>
              <input
                className="app-input"
                type="email"
                placeholder="Enter Admin Email (e.g. Slv333tred@gmail.com)"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                disabled={resetOtpSent}
              />
              {resetOtpSent && (
                <>
                  <input
                    className="app-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit Email OTP"
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ''))}
                  />
                  <input
                    className="app-input"
                    type="password"
                    placeholder="Enter New Password (min 6 chars)"
                    value={newResetPassword}
                    onChange={(e) => setNewResetPassword(e.target.value)}
                  />
                </>
              )}
              <button
                type="submit"
                className="gold-gradient"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '9999px',
                  fontWeight: 800,
                  fontSize: '14px',
                }}
              >
                {resetOtpSent ? 'Verify OTP & Reset Password' : 'Send Reset OTP'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
