import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Coins,
  Ticket,
  TrendingUp,
  Layers,
  Wifi,
  Trophy,
  ArrowDownToLine,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import './admin.css';
import { fetchAdminMeApi, adminLogoutApi } from './adminApi';
import { AdminAuth } from './AdminAuth';
import {
  DashboardSection,
  UsersSection,
  CoinsSection,
  BidsSection,
  RevenueSection,
} from './AdminSectionsA';
import {
  PlatformSection,
  MatkaApiSection,
  ResultsSection,
  WithdrawalsSection,
  SettingsSection,
} from './AdminSectionsB';

type AdminTab =
  | 'dashboard'
  | 'users'
  | 'coins'
  | 'bids'
  | 'revenue'
  | 'platform'
  | 'matka-api'
  | 'results'
  | 'withdrawals'
  | 'settings';

const NAV_ITEMS: { id: AdminTab; label: string; Icon: React.ComponentType<any> }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'users', label: 'Users Management', Icon: Users },
  { id: 'coins', label: 'Coins Management', Icon: Coins },
  { id: 'bids', label: 'Bids Management', Icon: Ticket },
  { id: 'revenue', label: 'Revenue', Icon: TrendingUp },
  { id: 'platform', label: 'Platform Management', Icon: Layers },
  { id: 'matka-api', label: 'Matka API Status', Icon: Wifi },
  { id: 'results', label: 'Results', Icon: Trophy },
  { id: 'withdrawals', label: 'Withdrawals', Icon: ArrowDownToLine },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export const AdminPanel: React.FC = () => {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminUser, setAdminUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const checkSession = async () => {
    setCheckingAuth(true);
    try {
      const res = await fetchAdminMeApi();
      if (res.user?.role === 'admin') {
        setAdminUser(res.user);
      } else {
        setAdminUser(null);
      }
    } catch {
      setAdminUser(null);
    } finally {
      setCheckingAuth(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const handleLogout = async () => {
    await adminLogoutApi();
    setAdminUser(null);
    showToast('Signed out of Admin Panel');
  };

  if (checkingAuth) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#2d0202',
          color: '#ffe484',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
        }}
      >
        Loading SLV333 Admin Panel...
      </div>
    );
  }

  if (!adminUser) {
    return <AdminAuth onSuccess={checkSession} />;
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab);

  return (
    <div className="slv-admin-shell">
      {/* Mobile Backdrop */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            zIndex: 35,
          }}
        />
      )}

      {/* Sidebar */}
      <aside className={`slv-admin-sidebar ${drawerOpen ? 'open' : ''}`}>
        <div className="slv-admin-brand">
          <img src="/slv333-logo-clean.png" alt="SLV333 Crown Logo" style={{ width: '64px', height: 'auto' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: '15px', color: '#ffe484', lineHeight: 1.1 }}>
              SLV333
            </div>
            <div style={{ fontSize: '10.5px', color: '#fde8c8', fontWeight: 600 }}>
              Admin Control Panel
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="slv-admin-mobile-menu-btn"
            style={{ color: '#ffe484' }}
            aria-label="Close Menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="slv-admin-nav">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                setDrawerOpen(false);
              }}
              className={`slv-admin-nav-btn ${activeTab === id ? 'active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div style={{ padding: '12px', borderTop: '1px solid rgba(255,208,70,0.18)' }}>
          <div style={{ fontSize: '11.5px', color: '#fde8c8', marginBottom: '8px', padding: '0 4px' }}>
            <div style={{ fontWeight: 700, color: '#ffe484' }}>{adminUser.fullName}</div>
            <div style={{ fontSize: '10.5px', opacity: 0.85 }}>{adminUser.email}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="slv-admin-btn-outline"
            style={{ width: '100%', justifyContent: 'center', background: 'rgba(255,255,255,0.08)', color: '#ffe484', borderColor: 'rgba(255,208,70,0.35)' }}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="slv-admin-main">
        <header className="slv-admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="slv-admin-mobile-menu-btn"
              style={{ color: '#ffe484', padding: '4px' }}
              aria-label="Open Menu"
            >
              <Menu size={22} />
            </button>
            <h1 style={{ fontSize: '17px', fontWeight: 800, color: '#ffe484' }}>
              {currentNav?.label || 'Dashboard'}
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <a
              href="/app"
              className="slv-admin-btn-outline"
              style={{ padding: '5px 10px', fontSize: '11.5px' }}
            >
              Open App
            </a>
            <a
              href="/"
              className="slv-admin-btn-gold"
              style={{ padding: '5px 10px', fontSize: '11.5px' }}
            >
              Website
            </a>
          </div>
        </header>

        {toast && (
          <div
            style={{
              position: 'fixed',
              bottom: '20px',
              right: '20px',
              zIndex: 80,
              background: '#3d0404',
              color: '#ffe484',
              border: '1px solid #ffd046',
              padding: '10px 16px',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            }}
          >
            {toast}
          </div>
        )}

        <main className="slv-admin-content">
          {activeTab === 'dashboard' && <DashboardSection onToast={showToast} />}
          {activeTab === 'users' && <UsersSection onToast={showToast} />}
          {activeTab === 'coins' && <CoinsSection onToast={showToast} />}
          {activeTab === 'bids' && <BidsSection onToast={showToast} />}
          {activeTab === 'revenue' && <RevenueSection onToast={showToast} />}
          {activeTab === 'platform' && <PlatformSection onToast={showToast} />}
          {activeTab === 'matka-api' && <MatkaApiSection onToast={showToast} />}
          {activeTab === 'results' && <ResultsSection onToast={showToast} />}
          {activeTab === 'withdrawals' && <WithdrawalsSection onToast={showToast} />}
          {activeTab === 'settings' && <SettingsSection onToast={showToast} />}
        </main>
      </div>
    </div>
  );
};
