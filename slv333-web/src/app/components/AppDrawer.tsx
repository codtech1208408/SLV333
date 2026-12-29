import React from 'react';
import {
  X,
  Home,
  Ticket,
  BookOpen,
  Wallet,
  BarChart3,
  Coins,
  CalendarDays,
  Megaphone,
  Gift,
  Bell,
  Headphones,
  Languages,
  ShieldCheck,
  FileText,
  LogOut,
  ChevronRight,
  Copy,
  UserCheck,
  ShoppingCart,
} from 'lucide-react';
import type { AppLanguage, AppRoute } from '../types';
import { APP_LANGUAGES } from '../data/mockData';

interface AppDrawerProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
  userName: string;
  userPhone: string;
  walletBalance: string;
  referralCode: string;
  unreadNotifications: number;
  cartCount?: number;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  onLogout: () => void;
  onToast: (msg: string) => void;
}

export const AppDrawer: React.FC<AppDrawerProps> = ({
  open,
  onClose,
  onNavigate,
  userName,
  userPhone,
  walletBalance,
  referralCode,
  unreadNotifications,
  cartCount = 0,
  language,
  onLanguageChange,
  onLogout,
  onToast,
}) => {
  if (!open) return null;

  const menuItems: Array<{
    route?: AppRoute;
    label: string;
    Icon: React.ComponentType<{ size?: number }>;
    badge?: number;
    action?: () => void;
  }> = [
    { route: 'home', label: 'Home', Icon: Home },
    { route: 'my-bids', label: 'My Bids', Icon: Ticket },
    { route: 'passbook', label: 'Passbook', Icon: BookOpen },
    { route: 'funds', label: 'Funds', Icon: Wallet },
    { route: 'cart', label: 'Cart', Icon: ShoppingCart, badge: cartCount > 0 ? cartCount : undefined },
    { route: 'charts', label: 'Result Charts', Icon: BarChart3 },
    { route: 'game-rate', label: 'Game Rate', Icon: Coins },
    { route: 'timetable', label: 'Time Table', Icon: CalendarDays },
    { route: 'rules', label: 'Notice Board / Rules', Icon: Megaphone },
    { route: 'refer', label: 'Refer & Earn', Icon: Gift },
    {
      route: 'notifications',
      label: 'Notifications',
      Icon: Bell,
      badge: unreadNotifications,
    },
    { route: 'support', label: 'Customer Support', Icon: Headphones },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 100,
        background: 'rgba(15, 2, 2, 0.72)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
        }}
      >
        <aside
          style={{
            width: '84%',
            maxWidth: '320px',
            height: '100%',
            background: 'linear-gradient(180deg, #6b0909 0%, #4b0505 38%, #4b0505 100%)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'hidden',
            scrollbarWidth: 'none',
            borderTopRightRadius: '20px',
            borderBottomRightRadius: '20px',
            boxShadow: '12px 0 36px rgba(0,0,0,0.5)',
            padding: 0,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Maroon Profile Header (uniform edge-to-edge background) */}
          <div
            style={{
              background: 'transparent',
              color: '#ffffff',
              padding: '8px 14px 8px',
              flexShrink: 0,
              position: 'relative',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '6px',
                position: 'relative',
              }}
            >
              <img
                src="/slv333-logo-clean.png"
                alt="SLV333"
                style={{
                  height: '44px',
                  width: 'auto',
                  display: 'block',
                  filter: 'drop-shadow(0 3px 8px rgba(0, 0, 0, 0.45))',
                }}
              />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                style={{
                  color: '#ffffff',
                  padding: '2px',
                  position: 'absolute',
                  right: 0,
                  top: '4px',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: '#fff3d6',
                    border: '2px solid #ffd046',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#590707',
                    fontWeight: 800,
                    fontSize: '18px',
                  }}
                >
                  {userName.charAt(0).toUpperCase()}
                </div>
                <span
                  style={{
                    position: 'absolute',
                    right: '-2px',
                    bottom: '-2px',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    background: '#dc2626',
                    color: '#ffffff',
                    fontSize: '9px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1.5px solid #5e0707',
                  }}
                >
                  ✎
                </span>
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '13.5px', lineHeight: 1.2 }}>{userName}</div>
                <div style={{ fontSize: '11px', color: '#fde8c8', marginBottom: '3px' }}>
                  {userPhone}
                </div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: '#169c2c',
                    color: '#ffffff',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    padding: '1px 8px',
                    borderRadius: '9999px',
                  }}
                >
                  <UserCheck size={10} /> Verified Account
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '6px',
                background: 'rgba(0,0,0,0.28)',
                border: '1px solid rgba(255, 208, 70, 0.25)',
                borderRadius: '10px',
                padding: '6px 10px',
              }}
            >
              <div>
                <div style={{ fontSize: '9.5px', color: '#fde8c8' }}>Wallet Balance</div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#ffffff' }}>
                  {walletBalance}
                </div>
              </div>
              <div
                style={{
                  borderLeft: '1px solid rgba(255,255,255,0.18)',
                  paddingLeft: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: '9.5px', color: '#fde8c8' }}>Referral Code</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#ffd046' }}>
                    {referralCode}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Copy referral code"
                  onClick={() => {
                    navigator.clipboard?.writeText(referralCode);
                    onToast(`Copied referral code ${referralCode}`);
                  }}
                  style={{ color: '#fde8c8' }}
                >
                  <Copy size={13} />
                </button>
              </div>
            </div>
          </div>

          {/* Cream Menu List (Rounded card with bottom breathing room) */}
          <div
            style={{
              background: '#fffdf8',
              borderRadius: '18px',
              margin: '0 8px 14px',
              padding: '4px 10px 6px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              flex: 1,
            }}
          >
            {menuItems.map(({ route, label, Icon, badge }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (route) onNavigate(route);
                  onClose();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '2.5px 4px',
                  borderBottom: '1px solid #f2e2c4',
                  color: '#3d0808',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '6px',
                      background: '#750b0b',
                      color: '#ffd046',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={13} />
                  </span>
                  <span style={{ fontSize: '12.5px', fontWeight: 600 }}>{label}</span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {badge && badge > 0 ? (
                    <span
                      style={{
                        background: '#dc2626',
                        color: '#ffffff',
                        fontSize: '10px',
                        fontWeight: 700,
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {badge}
                    </span>
                  ) : null}
                  <ChevronRight size={14} color="#8f6b4e" />
                </span>
              </button>
            ))}

            {/* Language Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '2.5px 4px',
                borderBottom: '1px solid #f2e2c4',
                color: '#3d0808',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    background: '#750b0b',
                    color: '#ffd046',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Languages size={13} />
                </span>
                <span style={{ fontSize: '12.5px', fontWeight: 600 }}>Language</span>
              </span>
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as AppLanguage)}
                style={{
                  border: '1px solid #e2c28e',
                  borderRadius: '9999px',
                  padding: '2px 8px',
                  fontSize: '11.5px',
                  fontWeight: 600,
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
              { label: 'Privacy Policy', Icon: ShieldCheck },
              { label: 'Terms & Conditions', Icon: FileText },
            ].map(({ label, Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  onNavigate('account');
                  onClose();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '2.5px 4px',
                  borderBottom: '1px solid #f2e2c4',
                  color: '#3d0808',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '6px',
                      background: '#750b0b',
                      color: '#ffd046',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={13} />
                  </span>
                  <span style={{ fontSize: '12.5px', fontWeight: 600 }}>{label}</span>
                </span>
                <ChevronRight size={14} color="#8f6b4e" />
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '2.5px 4px',
                color: '#b91c1c',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    background: '#750b0b',
                    color: '#ffd046',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <LogOut size={13} />
                </span>
                <span style={{ fontSize: '12.5px', fontWeight: 700 }}>Logout</span>
              </span>
              <ChevronRight size={14} color="#b91c1c" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
