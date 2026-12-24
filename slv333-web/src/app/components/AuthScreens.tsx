import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Phone,
  User,
  Mail,
  Gift,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import {
  forgotPasswordApi,
  loginApi,
  registerApi,
  resetPasswordApi,
  sendRegisterOtpApi,
  verifyRegisterOtpApi,
  verifyResetOtpApi,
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

  // Login state (supports Email or Mobile Number)
  const [identifier, setIdentifier] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [showResetPass, setShowResetPass] = useState(false);
  const [showResetConfirmPass, setShowResetConfirmPass] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');

  // Registration state (Email OTP gated)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [regOtp, setRegOtp] = useState('');
  const [regEmailVerified, setRegEmailVerified] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referral, setReferral] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [ageVerified, setAgeVerified] = useState(true);

  // Forgot Password state (Email OTP gated)
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtp, setResetOtp] = useState('');
  const [resetOtpVerified, setResetOtpVerified] = useState(false);
  const [newResetPassword, setNewResetPassword] = useState('');
  const [confirmResetPassword, setConfirmResetPassword] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setInfo('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (mode === 'login-password') {
      const cleanId = identifier.trim();
      if (!cleanId) {
        setError('Please enter your Email Address or Mobile Number.');
        return;
      }
      if (password.length < 4) {
        setError('Password must be at least 4 characters.');
        return;
      }
      setBusy(true);
      try {
        const { user } = await loginApi(cleanId, password);
        onSuccess({ name: user.fullName, phone: user.phone });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Invalid email/mobile or password.');
      } finally {
        setBusy(false);
      }
    } else if (mode === 'login-otp') {
      if (!/^\d{10}$/.test(phone.trim())) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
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

  const handleSendRegisterOtp = async () => {
    setError('');
    setInfo('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address first.');
      return;
    }
    setBusy(true);
    try {
      const res = await sendRegisterOtpApi(email.trim(), fullName.trim());
      setRegOtpSent(true);
      setInfo(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send verification OTP.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyRegisterOtp = async () => {
    setError('');
    setInfo('');
    if (regOtp.trim().length < 6) {
      setError('Enter the 6-digit OTP sent to your email.');
      return;
    }
    setBusy(true);
    try {
      const res = await verifyRegisterOtpApi(email.trim(), regOtp.trim());
      if (res.verified) {
        setRegEmailVerified(true);
        setInfo('Email verified! Now set your password below.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!regEmailVerified) {
      setError('Please verify your email OTP before setting a password.');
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
    setBusy(true);
    try {
      const registeredEmail = email.trim().toLowerCase();
      await registerApi({
        fullName: fullName.trim(),
        phone: `+91 ${phone.trim()}`,
        email: registeredEmail,
        password,
        referralCode: referral.trim() || undefined,
        ageVerified: true,
      });
      setIdentifier(registeredEmail);
      setPassword('');
      setConfirmPassword('');
      setFullName('');
      setPhone('');
      setEmail('');
      setRegOtp('');
      setRegOtpSent(false);
      setRegEmailVerified(false);
      setReferral('');
      setMode('login-password');
      setInfo('Account registered successfully! Please sign in with your credentials.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!resetEmail.trim() || !resetEmail.includes('@')) {
      setError('Enter your registered email address.');
      return;
    }

    setBusy(true);
    try {
      if (!resetOtpSent) {
        const res = await forgotPasswordApi(resetEmail.trim());
        setResetOtpSent(true);
        setInfo(res.message);
      } else if (!resetOtpVerified) {
        if (resetOtp.trim().length < 6) {
          setError('Enter the 6-digit OTP sent to your email.');
          setBusy(false);
          return;
        }
        const res = await verifyResetOtpApi(resetEmail.trim(), resetOtp.trim());
        if (res.verified) {
          setResetOtpVerified(true);
          setInfo('OTP verified! Enter your new password below.');
        }
      } else {
        if (newResetPassword.length < 6) {
          setError('New password must be at least 6 characters.');
          setBusy(false);
          return;
        }
        if (newResetPassword !== confirmResetPassword) {
          setError('New Password and Confirm Password do not match.');
          setBusy(false);
          return;
        }
        const res = await resetPasswordApi({
          email: resetEmail.trim(),
          otp: resetOtp.trim(),
          newPassword: newResetPassword,
        });
        setResetOtpSent(false);
        setResetOtpVerified(false);
        setResetOtp('');
        setNewResetPassword('');
        setConfirmResetPassword('');
        setMode('login-password');
        setInfo(res.message || 'Password reset successful! Sign in with your new password.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process password reset.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="slv-app-backdrop">
      <div
        className="slv-app-shell"
        style={{
          padding: '20px 16px 28px',
          overflowY: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '8px 0 16px' }}>
          <img
            src="/slv333-logo-clean.png"
            alt="SLV333"
            style={{
              width: '138px',
              height: 'auto',
              display: 'block',
              filter: 'drop-shadow(0 6px 16px rgba(0, 0, 0, 0.45))',
              marginBottom: '8px',
            }}
          />
          <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#ffe484' }}>
            {mode === 'register'
              ? 'Create Account'
              : mode === 'forgot'
                ? 'Reset Password'
                : 'Welcome Back'}
          </h1>
          <p style={{ fontSize: '12px', color: '#fde8c8', textAlign: 'center' }}>
            {mode === 'register'
              ? 'Verify your email to set a password & register'
              : mode === 'forgot'
                ? 'Verify email OTP to set a new password'
                : 'Sign in with Email, Mobile, OTP or Password'}
          </p>
        </div>

        <div className="app-cream-card" style={{ padding: '18px' }}>
          {(mode === 'login-password' || mode === 'login-otp') && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '6px',
                background: '#f2e0be',
                padding: '4px',
                borderRadius: '12px',
                marginBottom: '14px',
              }}
            >
              <button
                type="button"
                onClick={() => switchMode('login-password')}
                style={{
                  padding: '8px',
                  borderRadius: '9px',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  background: mode === 'login-password' ? '#750b0b' : 'transparent',
                  color: mode === 'login-password' ? '#ffd046' : '#523b2c',
                }}
              >
                Email / Password
              </button>
              <button
                type="button"
                onClick={() => switchMode('login-otp')}
                style={{
                  padding: '8px',
                  borderRadius: '9px',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  background: mode === 'login-otp' ? '#750b0b' : 'transparent',
                  color: mode === 'login-otp' ? '#ffd046' : '#523b2c',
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
                padding: '8px 12px',
                borderRadius: '10px',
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
                color: '#15803d',
                padding: '8px 12px',
                borderRadius: '10px',
                fontSize: '12px',
                fontWeight: 600,
                marginBottom: '12px',
              }}
            >
              {info}
            </div>
          )}

          {(mode === 'login-password' || mode === 'login-otp') && (
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {mode === 'login-password' ? (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>
                      Email Address or Mobile Number
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                      <input
                        className="app-input"
                        style={{ paddingLeft: '36px' }}
                        type="text"
                        placeholder="Enter email or 10-digit mobile"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>
                      Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                      <input
                        className="app-input"
                        style={{ paddingLeft: '36px', paddingRight: '40px' }}
                        type={showPass ? 'text' : 'password'}
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((p) => !p)}
                        style={{ position: 'absolute', right: '12px', top: '12px', color: '#8f6b4e' }}
                      >
                        {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>
                      Mobile Number
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Phone size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                      <input
                        className="app-input"
                        style={{ paddingLeft: '36px' }}
                        type="tel"
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      />
                    </div>
                  </div>

                  {otpSent && (
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>
                        Enter 4-Digit OTP
                      </label>
                      <input
                        className="app-input"
                        type="text"
                        maxLength={6}
                        placeholder="Enter OTP (1234)"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      />
                    </div>
                  )}
                </>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  style={{ color: '#8f1111', fontWeight: 600 }}
                >
                  Forgot Password?
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  style={{ color: '#c25e00', fontWeight: 700 }}
                >
                  New User? Register
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="gold-gradient"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '9999px',
                  fontWeight: 800,
                  fontSize: '15px',
                  marginTop: '4px',
                  opacity: busy ? 0.7 : 1,
                }}
              >
                {busy
                  ? 'Please wait...'
                  : mode === 'login-otp' && !otpSent
                    ? 'Send OTP'
                    : 'Sign In'}
              </button>

              <button
                type="button"
                onClick={() => onSuccess({ name: 'Sathyanarayana N', phone: '+91 8519821491' })}
                style={{
                  fontSize: '12px',
                  color: '#750b0b',
                  fontWeight: 600,
                  textDecoration: 'underline',
                  marginTop: '2px',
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
                  placeholder="Mobile Number *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                />
              </div>

              {/* Email + OTP Verification Gate */}
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Mail size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                  <input
                    className="app-input"
                    style={{ paddingLeft: '36px' }}
                    type="email"
                    placeholder="Email Address *"
                    value={email}
                    disabled={regEmailVerified}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setRegOtpSent(false);
                    }}
                  />
                </div>
                {!regEmailVerified && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSendRegisterOtp}
                    style={{
                      padding: '11px 12px',
                      borderRadius: '12px',
                      background: '#750b0b',
                      color: '#ffd046',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {regOtpSent ? 'Resend' : 'Send OTP'}
                  </button>
                )}
              </div>

              {regOtpSent && !regEmailVerified && (
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <input
                    className="app-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit Email OTP"
                    value={regOtp}
                    onChange={(e) => setRegOtp(e.target.value.replace(/\D/g, ''))}
                  />
                  <button
                    type="button"
                    disabled={busy}
                    className="gold-gradient"
                    onClick={handleVerifyRegisterOtp}
                    style={{
                      padding: '11px 14px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 800,
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    Verify
                  </button>
                </div>
              )}

              {regEmailVerified && (
                <>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#15803d',
                    }}
                  >
                    <CheckCircle2 size={14} /> Email Verified — Set your password
                  </div>

                  <div style={{ position: 'relative' }}>
                    <Lock size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                    <input
                      className="app-input"
                      style={{ paddingLeft: '36px', paddingRight: '40px' }}
                      type={showPass ? 'text' : 'password'}
                      placeholder="Password * (min 6 chars)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      aria-label="Toggle password visibility"
                      style={{ position: 'absolute', right: '12px', top: '12px', color: '#8f6b4e' }}
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Lock size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                    <input
                      className="app-input"
                      style={{ paddingLeft: '36px', paddingRight: '40px' }}
                      type={showConfirmPass ? 'text' : 'password'}
                      placeholder="Confirm Password *"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass((p) => !p)}
                      aria-label="Toggle confirm password visibility"
                      style={{ position: 'absolute', right: '12px', top: '12px', color: '#8f6b4e' }}
                    >
                      {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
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
                    disabled={busy}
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
                    {busy ? 'Creating Account...' : 'Register Account'}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => switchMode('login-password')}
                style={{ fontSize: '12px', color: '#8f1111', fontWeight: 700, marginTop: '4px' }}
              >
                Already have an account? Login
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button
                type="button"
                onClick={() => switchMode('login-password')}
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
                placeholder="Enter registered email address"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                disabled={resetOtpSent}
              />

              {resetOtpSent && !resetOtpVerified && (
                <input
                  className="app-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit Email OTP"
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ''))}
                />
              )}

              {resetOtpVerified && (
                <>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#15803d',
                    }}
                  >
                    <CheckCircle2 size={14} /> OTP Verified — Set New Password
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Lock size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                    <input
                      className="app-input"
                      style={{ paddingLeft: '36px', paddingRight: '40px' }}
                      type={showResetPass ? 'text' : 'password'}
                      placeholder="Enter New Password (min 6 chars)"
                      value={newResetPassword}
                      onChange={(e) => setNewResetPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPass((p) => !p)}
                      aria-label="Toggle new password visibility"
                      style={{ position: 'absolute', right: '12px', top: '12px', color: '#8f6b4e' }}
                    >
                      {showResetPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Lock size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
                    <input
                      className="app-input"
                      style={{ paddingLeft: '36px', paddingRight: '40px' }}
                      type={showResetConfirmPass ? 'text' : 'password'}
                      placeholder="Confirm New Password"
                      value={confirmResetPassword}
                      onChange={(e) => setConfirmResetPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetConfirmPass((p) => !p)}
                      aria-label="Toggle confirm new password visibility"
                      style={{ position: 'absolute', right: '12px', top: '12px', color: '#8f6b4e' }}
                    >
                      {showResetConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={busy}
                className="gold-gradient"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '9999px',
                  fontWeight: 800,
                  fontSize: '14px',
                }}
              >
                {busy
                  ? 'Please wait...'
                  : !resetOtpSent
                    ? 'Send Reset OTP'
                    : !resetOtpVerified
                      ? 'Verify OTP'
                      : 'Reset Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
