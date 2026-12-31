import React, { useRef, useState } from 'react';
import {
  User,
  Lock,
  Landmark,
  Bell,
  Languages,
  Headphones,
  ShieldCheck,
  FileText,
  LogOut,
  ChevronRight,
  Copy,
  Gift,
  Wallet,
  Phone,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import type { AppLanguage, AppRoute } from '../types';
import { APP_LANGUAGES } from '../data/mockData';
import { updateProfileApi } from '../services/api';

interface AppAccountPageProps {
  userName: string;
  userPhone: string;
  profileImage?: string;
  walletBalance: string;
  referralCode: string;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  onUpdateProfile: (name: string) => void;
  onUpdateProfileImage?: (img: string) => void;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => void;
  onToast: (msg: string) => void;
}

export const AppAccountPage: React.FC<AppAccountPageProps> = ({
  userName,
  userPhone,
  profileImage = '',
  walletBalance,
  referralCode,
  language,
  onLanguageChange,
  onUpdateProfile,
  onUpdateProfileImage,
  onNavigate,
  onLogout,
  onToast,
}) => {
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [subModal, setSubModal] = useState<'none' | 'edit' | 'password' | 'privacy' | 'terms'>('none');
  const [editName, setEditName] = useState(userName);
  const [editEmail, setEditEmail] = useState('user@slv333.app');
  const [editDob, setEditDob] = useState('1996-05-15');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        const size = 240;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        setUploadingAvatar(true);
        try {
          await updateProfileApi({ profileImage: dataUrl });
          onUpdateProfileImage?.(dataUrl);
          onToast('Profile photo updated!');
        } catch (err) {
          onToast(err instanceof Error ? err.message : 'Failed to upload profile photo');
        } finally {
          setUploadingAvatar(false);
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  if (subModal !== 'none') {
    return (
      <div style={{ padding: '14px 12px 24px' }}>
        <button
          type="button"
          onClick={() => setSubModal('none')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: '#ffe484',
            fontSize: '13px',
            fontWeight: 700,
            marginBottom: '12px',
          }}
        >
          <ArrowLeft size={16} /> Back to My Account
        </button>

        <div className="app-cream-card" style={{ padding: '18px' }}>
          {subModal === 'edit' && (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '12px' }}>
                Edit Profile
              </h2>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                style={{ display: 'none' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    background: '#ffefd1',
                    border: '2px solid #d97706',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: '20px',
                    color: '#590707',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  {profileImage ? (
                    <img src={profileImage} alt={userName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    userName.charAt(0).toUpperCase()
                  )}
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                    className="gold-gradient"
                    style={{ padding: '7px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: 800 }}
                  >
                    {uploadingAvatar ? 'Uploading...' : profileImage ? 'Change Photo' : 'Upload Photo'}
                  </button>
                  {profileImage && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateProfileApi({ profileImage: '' }).catch(() => {});
                        onUpdateProfileImage?.('');
                        onToast('Profile photo removed');
                      }}
                      style={{ padding: '7px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: 700, color: '#dc2626', border: '1px solid #fca5a5' }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                <input
                  className="app-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Full Name"
                />
                <input className="app-input" value={userPhone} disabled />
                <input
                  className="app-input"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="Email Address"
                />
                <input
                  className="app-input"
                  type="date"
                  value={editDob}
                  onChange={(e) => setEditDob(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="gold-gradient"
                onClick={() => {
                  onUpdateProfile(editName.trim() || userName);
                  setSubModal('none');
                  onToast('Profile changes saved');
                }}
                style={{ width: '100%', padding: '12px', borderRadius: '9999px', fontWeight: 800 }}
              >
                Save Changes
              </button>
              <div style={{ textAlign: 'center', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => onToast('Account deletion request requires OTP verification (Preview)')}
                  style={{ fontSize: '11.5px', color: '#b91c1c', textDecoration: 'underline' }}
                >
                  Request Account Deletion
                </button>
              </div>
            </>
          )}

          {subModal === 'password' && (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '12px' }}>
                Change Password
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                <input className="app-input" type="password" placeholder="Current Password" />
                <input className="app-input" type="password" placeholder="New Password" />
                <input className="app-input" type="password" placeholder="Confirm New Password" />
              </div>
              <button
                type="button"
                className="gold-gradient"
                onClick={() => {
                  setSubModal('none');
                  onToast('Password updated (Preview)');
                }}
                style={{ width: '100%', padding: '12px', borderRadius: '9999px', fontWeight: 800 }}
              >
                Update Password
              </button>
            </>
          )}

          {(subModal === 'privacy' || subModal === 'terms') && (
            <>
              <h2 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '8px' }}>
                {subModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
              </h2>
              <p style={{ fontSize: '12.5px', lineHeight: 1.65, color: '#523b2c' }}>
                SLV333 protects your personal account information and requires verification for
                sensitive profile updates. All baseline game categories are informational and
                free-play simulation only until authorized.
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: '4px' }}>
      {/* Hero Header (Seamless continuous blend) */}
      <div style={{ overflow: 'hidden' }}>
        <img
          src="/hero-account.jpg"
          alt="My Account - Manage your profile, settings & more"
          className="app-hero-img-seamless"
        />
      </div>

      {/* Profile Summary Card (no overlap) */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarFileChange}
        style={{ display: 'none' }}
      />
      <div style={{ padding: '0 12px', marginTop: '4px', position: 'relative', zIndex: 5 }}>
        <div
          className="app-cream-card"
          style={{
            padding: '6px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ position: 'relative', paddingRight: '10px', borderRight: '1px solid #ecd2a4' }}>
              <div
                onClick={() => avatarInputRef.current?.click()}
                role="button"
                tabIndex={0}
                aria-label="Upload profile photo"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: '#ffefd1',
                  border: '2px solid #d97706',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '18px',
                  color: '#590707',
                  flexShrink: 0,
                  overflow: 'hidden',
                  cursor: 'pointer',
                }}
              >
                {profileImage ? (
                  <img src={profileImage} alt={userName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  userName.charAt(0).toUpperCase()
                )}
              </div>
              <span
                onClick={() => avatarInputRef.current?.click()}
                role="button"
                tabIndex={0}
                aria-label="Edit avatar"
                style={{
                  position: 'absolute',
                  right: '6px',
                  bottom: '-2px',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontSize: '10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1.5px solid #fffdf9',
                  cursor: 'pointer',
                }}
              >
                ✎
              </span>
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '13.5px' }}>{userName}</div>
              <div
                style={{
                  fontSize: '11px',
                  color: '#523b2c',
                  marginBottom: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Phone size={11} color="#7f1d1d" strokeWidth={2.3} />
                <span>{userPhone}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ShieldCheck size={14} color="#dc2626" fill="#fed7aa" strokeWidth={2.2} />
                <span
                  className="status-pill-green"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '9.5px', padding: '1px 8px' }}
                >
                  Verified Account <CheckCircle2 size={10} />
                </span>
              </div>
            </div>
          </div>

          <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg
              width="66"
              height="58"
              viewBox="0 0 116 98"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Member"
            >
              <defs>
                <linearGradient id="slvMemberGold" x1="0" y1="0" x2="116" y2="98" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF099" />
                  <stop offset="45%" stopColor="#F5B81D" />
                  <stop offset="100%" stopColor="#C97E04" />
                </linearGradient>
                <linearGradient id="slvMemberRibbon" x1="58" y1="50" x2="58" y2="80" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFE87C" />
                  <stop offset="55%" stopColor="#F8B91A" />
                  <stop offset="100%" stopColor="#DC8E07" />
                </linearGradient>
                <radialGradient id="slvMemberMaroon" cx="50%" cy="40%" r="55%">
                  <stop offset="0%" stopColor="#850B0B" />
                  <stop offset="100%" stopColor="#4A0404" />
                </radialGradient>
                <filter id="slvMemberShadow" x="-10%" y="-10%" width="120%" height="125%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#3b0800" floodOpacity="0.32" />
                </filter>
              </defs>

              {/* Scalloped outer gold seal */}
              <g filter="url(#slvMemberShadow)">
                <path
                  d="M58 6 L63 10 L69 8 L73 13 L80 12 L82 18 L89 20 L89 26 L95 30 L93 36 L97 42 L94 48 L96 55 L91 60 L91 67 L85 70 L83 77 L76 78 L72 84 L65 83 L58 88 L51 83 L44 84 L40 78 L33 77 L31 70 L25 67 L25 60 L20 55 L22 48 L19 42 L23 36 L21 30 L27 26 L27 20 L34 18 L36 12 L43 13 L47 8 L53 10 Z"
                  fill="url(#slvMemberGold)"
                  stroke="#B57203"
                  strokeWidth="1.2"
                />
                <circle cx="58" cy="47" r="34" fill="url(#slvMemberGold)" stroke="#A86600" strokeWidth="1.2" />
                <circle cx="58" cy="47" r="30.5" fill="url(#slvMemberMaroon)" stroke="#FFD86B" strokeWidth="1.4" />
              </g>

              {/* Golden Crown */}
              <g filter="url(#slvMemberShadow)">
                <path
                  d="M42 45 L39 30 L50 38 L58 25 L66 38 L77 30 L74 45 Z"
                  fill="url(#slvMemberGold)"
                  stroke="#9C5D00"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                <rect x="42" y="45" width="32" height="4" rx="1.5" fill="url(#slvMemberGold)" stroke="#9C5D00" strokeWidth="0.9" />
                <circle cx="38.5" cy="28.5" r="2.4" fill="#FFE87C" stroke="#9C5D00" strokeWidth="0.8" />
                <circle cx="58" cy="23.5" r="2.8" fill="#FFE87C" stroke="#9C5D00" strokeWidth="0.8" />
                <circle cx="77.5" cy="28.5" r="2.4" fill="#FFE87C" stroke="#9C5D00" strokeWidth="0.8" />
              </g>

              {/* Swallowtail Ribbon Ends */}
              <polygon points="8,56 26,56 26,79 8,79 14,67.5" fill="#E69B0B" stroke="#9C5D00" strokeWidth="1" strokeLinejoin="round" />
              <polygon points="108,56 90,56 90,79 108,79 102,67.5" fill="#E69B0B" stroke="#9C5D00" strokeWidth="1" strokeLinejoin="round" />
              <polygon points="21,74 26,79 26,74" fill="#7A4500" />
              <polygon points="95,74 90,79 90,74" fill="#7A4500" />

              {/* Center Ribbon Banner */}
              <g filter="url(#slvMemberShadow)">
                <rect
                  x="20"
                  y="50"
                  width="76"
                  height="25"
                  rx="4"
                  fill="url(#slvMemberRibbon)"
                  stroke="#B36E02"
                  strokeWidth="1.2"
                />
                <line x1="23" y1="53" x2="93" y2="53" stroke="#FFF4B8" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
              </g>

              {/* Member Label */}
              <text
                x="58"
                y="67.5"
                textAnchor="middle"
                fill="#2E0804"
                fontSize="14.5"
                fontWeight="800"
                fontFamily="system-ui, -apple-system, sans-serif"
                letterSpacing="0.2"
              >
                Member
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Wallet & Referral 2-Col */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px',
          padding: '8px 12px',
        }}
      >
        <button
          type="button"
          onClick={() => onNavigate('funds')}
          style={{
            background: 'rgba(117, 11, 11, 0.72)',
            border: '1px solid rgba(255, 208, 70, 0.3)',
            borderRadius: '12px',
            padding: '7px 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#ffffff',
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Wallet size={18} color="#ffd046" />
            <div>
              <div style={{ fontSize: '9.5px', color: '#fde8c8' }}>Wallet Balance</div>
              <div style={{ fontSize: '14px', fontWeight: 800 }}>{walletBalance}</div>
            </div>
          </div>
          <ChevronRight size={15} color="#fde8c8" />
        </button>

        <div
          style={{
            background: 'rgba(117, 11, 11, 0.72)',
            border: '1px solid rgba(255, 208, 70, 0.3)',
            borderRadius: '12px',
            padding: '7px 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Gift size={18} color="#ffd046" />
            <div>
              <div style={{ fontSize: '9.5px', color: '#fde8c8' }}>Referral Code</div>
              <div style={{ fontSize: '13.5px', fontWeight: 800 }}>{referralCode}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(referralCode);
              onToast(`Copied ${referralCode}`);
            }}
            style={{ color: '#fde8c8' }}
          >
            <Copy size={14} />
          </button>
        </div>
      </div>

      {/* Cream Settings Menu (compact — fits all 9 items on one screen like image copy 12.png) */}
      <div style={{ padding: '0 12px' }}>
        <div className="app-cream-card" style={{ padding: '2px 10px' }}>
          {[
            { title: 'Edit Profile', sub: 'Update your personal details', Icon: User, action: () => setSubModal('edit') },
            { title: 'Change Password', sub: 'Update your login password', Icon: Lock, action: () => setSubModal('password') },
            { title: 'Bank Details', sub: 'Manage your bank account', Icon: Landmark, action: () => onNavigate('funds') },
          ].map(({ title, sub, Icon, action }) => (
            <button
              key={title}
              type="button"
              onClick={action}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6.5px 0',
                borderBottom: '1px solid #f0dec0',
                textAlign: 'left',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <span
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '7px',
                    background: '#fff0d4',
                    color: '#8f1111',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={14} />
                </span>
                <span>
                  <div style={{ fontWeight: 700, fontSize: '12px', lineHeight: 1.15 }}>{title}</div>
                  <div style={{ fontSize: '9.5px', color: '#7b604d' }}>{sub}</div>
                </span>
              </span>
              <ChevronRight size={14} color="#8f6b4e" />
            </button>
          ))}

          {/* Notification Toggle */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6.5px 0',
              borderBottom: '1px solid #f0dec0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
              <span
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '7px',
                  background: '#fff0d4',
                  color: '#8f1111',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Bell size={14} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '12px', lineHeight: 1.15 }}>Notification Settings</div>
                <div style={{ fontSize: '9.5px', color: '#7b604d' }}>Manage app notifications</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setNotifyEnabled((p) => !p);
                onToast(`Notifications ${!notifyEnabled ? 'enabled' : 'disabled'}`);
              }}
              style={{
                width: '38px',
                height: '20px',
                borderRadius: '9999px',
                background: notifyEnabled ? '#f59e0b' : '#d6c3a5',
                padding: '2px',
                display: 'flex',
                justifyContent: notifyEnabled ? 'flex-end' : 'flex-start',
                transition: 'all 0.2s',
              }}
            >
              <span
                style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: '#ffffff',
                }}
              />
            </button>
          </div>

          {/* Language Selector */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6.5px 0',
              borderBottom: '1px solid #f0dec0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
              <span
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '7px',
                  background: '#fff0d4',
                  color: '#8f1111',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Languages size={14} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '12px', lineHeight: 1.15 }}>Language</div>
                <div style={{ fontSize: '9.5px', color: '#7b604d' }}>Choose your preferred language</div>
              </div>
            </div>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as AppLanguage)}
              style={{
                border: '1px solid #e2c28e',
                borderRadius: '9999px',
                padding: '2px 8px',
                fontSize: '11px',
                fontWeight: 700,
                background: '#fff6e0',
                color: '#3d0808',
              }}
            >
              {APP_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code}
                </option>
              ))}
            </select>
          </div>

          {[
            { title: 'Customer Support', sub: 'Get help from our support team', Icon: Headphones, action: () => onNavigate('support') },
            { title: 'Privacy Policy', sub: 'Read our privacy policy', Icon: ShieldCheck, action: () => setSubModal('privacy') },
            { title: 'Terms & Conditions', sub: 'Read our terms and rules', Icon: FileText, action: () => setSubModal('terms') },
          ].map(({ title, sub, Icon, action }) => (
            <button
              key={title}
              type="button"
              onClick={action}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6.5px 0',
                borderBottom: '1px solid #f0dec0',
                textAlign: 'left',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <span
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '7px',
                    background: '#fff0d4',
                    color: '#8f1111',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={14} />
                </span>
                <span>
                  <div style={{ fontWeight: 700, fontSize: '12px', lineHeight: 1.15 }}>{title}</div>
                  <div style={{ fontSize: '9.5px', color: '#7b604d' }}>{sub}</div>
                </span>
              </span>
              <ChevronRight size={14} color="#8f6b4e" />
            </button>
          ))}

          <button
            type="button"
            onClick={onLogout}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6.5px 0',
              textAlign: 'left',
              color: '#b91c1c',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
              <span
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '7px',
                  background: '#fee2e2',
                  color: '#b91c1c',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LogOut size={14} />
              </span>
              <span>
                <div style={{ fontWeight: 700, fontSize: '12px', lineHeight: 1.15 }}>Logout</div>
                <div style={{ fontSize: '9.5px', color: '#7b604d' }}>Sign out from your account</div>
              </span>
            </span>
            <ChevronRight size={14} color="#b91c1c" />
          </button>
        </div>
      </div>
    </div>
  );
};
