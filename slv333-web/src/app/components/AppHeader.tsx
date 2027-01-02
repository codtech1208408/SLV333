import React, { useState } from 'react';
import { Menu, Headphones, Bell, Globe, ChevronDown, Wallet, ShoppingCart } from 'lucide-react';
import type { AppLanguage, AppRoute } from '../types';
import { APP_LANGUAGES } from '../data/mockData';

interface AppHeaderProps {
  onOpenDrawer: () => void;
  onNavigate: (route: AppRoute) => void;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  walletBalance: string;
  cartCount?: number;
  unreadNotifications?: number;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  onOpenDrawer,
  onNavigate,
  language,
  onLanguageChange,
  walletBalance,
  cartCount = 0,
  unreadNotifications = 0,
}) => {
  const [langOpen, setLangOpen] = useState(false);

  return (
    <header className="app-top-header">
      <div className="app-header-left">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Open menu"
          style={{ color: '#ffffff', display: 'inline-flex', padding: '4px' }}
        >
          <Menu size={24} />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="SLV333 Home"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: 0,
            background: 'transparent',
            border: 'none',
          }}
        >
          <img
            src="/slv333-logo-clean.png"
            alt="SLV333"
            style={{
              height: '46px',
              width: 'auto',
              display: 'block',
              filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.4))',
            }}
          />
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        {cartCount > 0 && (
          <button
            type="button"
            className="app-icon-circle"
            onClick={() => onNavigate('cart')}
            aria-label="Open Cart"
            style={{ width: '31px', height: '31px', position: 'relative' }}
          >
            <ShoppingCart size={15} />
            <span
              style={{
                position: 'absolute',
                top: '-3px',
                right: '-4px',
                minWidth: '15px',
                height: '15px',
                borderRadius: '9999px',
                background: '#dc2626',
                color: '#ffffff',
                fontSize: '9.5px',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 3px',
              }}
            >
              {cartCount}
            </span>
          </button>
        )}
        <button
          type="button"
          className="app-icon-circle"
          onClick={() => onNavigate('notifications')}
          aria-label="Notifications"
          style={{ width: '31px', height: '31px', position: 'relative' }}
        >
          <Bell size={15} />
          {unreadNotifications > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '-3px',
                right: '-4px',
                minWidth: '15px',
                height: '15px',
                borderRadius: '9999px',
                background: '#dc2626',
                color: '#ffffff',
                fontSize: '9.5px',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 3px',
              }}
            >
              {unreadNotifications > 99 ? '99+' : unreadNotifications}
            </span>
          )}
        </button>

        <button
          type="button"
          className="app-icon-circle"
          onClick={() => onNavigate('support')}
          aria-label="Customer Support"
          style={{ width: '31px', height: '31px' }}
        >
          <Headphones size={15} />
        </button>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setLangOpen((p) => !p)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 8px',
              borderRadius: '9999px',
              border: '1px solid rgba(255,255,255,0.28)',
              background: 'rgba(0,0,0,0.25)',
              color: '#ffffff',
              fontSize: '11.5px',
              fontWeight: 500,
            }}
          >
            <Globe size={12} />
            <span>{language}</span>
            <ChevronDown size={11} />
          </button>

          {langOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                background: '#fffdf8',
                borderRadius: '12px',
                padding: '4px',
                minWidth: '150px',
                maxHeight: '260px',
                overflowY: 'auto',
                boxShadow: '0 10px 24px rgba(0,0,0,0.4)',
                zIndex: 90,
              }}
            >
              {APP_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    onLanguageChange(l.code);
                    setLangOpen(false);
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '7px 10px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: language === l.code ? 700 : 500,
                    color: '#3d0808',
                    background:
                      language === l.code
                        ? 'linear-gradient(180deg, #ffe169, #f5ad16)'
                        : 'transparent',
                  }}
                >
                  {l.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className="app-wallet-pill"
          onClick={() => onNavigate('funds')}
        >
          <Wallet size={14} />
          <span>{walletBalance}</span>
          <span className="app-wallet-plus">+</span>
        </button>
      </div>
    </header>
  );
};
