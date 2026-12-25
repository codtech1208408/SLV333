import React, { useState, useRef, useEffect } from 'react';
import { Menu, Globe, ChevronDown, Download, LogIn } from 'lucide-react';
import type { LanguageCode, PageRoute } from '../types';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenDrawer: () => void;
}

const LANGUAGES: LanguageCode[] = [
  'English',
  'Hindi',
  'Telugu',
  'Tamil',
  'Kannada',
  'Malayalam',
  'Marathi',
  'Gujarati',
  'Bengali',
  'Punjabi',
  'Odia',
];

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'download', label: 'Download' },
  { id: 'about', label: 'About Us' },
  { id: 'offers', label: 'Offers' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  language,
  onLanguageChange,
  onOpenDrawer,
}) => {
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="site-header header-dark">
      <div className="container header-inner">
        <div className="header-left">
          <button
            type="button"
            className="hamburger-btn"
            onClick={onOpenDrawer}
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
          <BrandLogo size="sm" onClick={() => onNavigate('home')} />
        </div>

        <nav className="desktop-nav" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`desktop-nav-link ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <div ref={langRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className="lang-btn"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-expanded={langOpen}
              aria-label="Select language"
            >
              <Globe size={14} />
              <span className="lang-btn-label">{language}</span>
              <ChevronDown size={13} />
            </button>

            {langOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  minWidth: '150px',
                  maxHeight: '260px',
                  overflowY: 'auto',
                  background: '#fffdf8',
                  border: '1px solid var(--border-warm)',
                  borderRadius: '14px',
                  boxShadow: '0 12px 28px rgba(0, 0, 0, 0.25)',
                  padding: '6px',
                  zIndex: 80,
                }}
              >
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      onLanguageChange(lang);
                      setLangOpen(false);
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      fontSize: '13px',
                      fontWeight: language === lang ? 700 : 500,
                      color: language === lang ? '#3d0808' : '#523b2c',
                      background:
                        language === lang
                          ? 'linear-gradient(180deg, #ffe169 0%, #f7b519 100%)'
                          : 'transparent',
                    }}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="header-login-btn"
            onClick={() => {
              window.location.assign('/app?login=1');
            }}
          >
            <LogIn size={14} />
            <span>Login</span>
          </button>

          <button
            type="button"
            className="header-cta-btn"
            onClick={() => onNavigate('download')}
          >
            <Download size={14} />
            <span className="header-cta-text-full">Download App</span>
            <span className="header-cta-text-short">Download</span>
          </button>
        </div>
      </div>
    </header>
  );
};
