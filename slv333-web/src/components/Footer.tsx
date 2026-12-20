import React from 'react';
import type { PageRoute } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="site-footer">
      <div className="container">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
            paddingBottom: '20px',
            borderBottom: '1px solid rgba(255, 208, 70, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <BrandLogo size="sm" onClick={() => onNavigate('home')} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '15px', color: '#ffe484' }}>
                SLV333 Official
              </div>
              <div style={{ fontSize: '12px', color: '#f3d4a0' }}>
                Fast • Secure • Trusted Online Matka Platform
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              className="footer-nav-link"
              onClick={() => onNavigate('home')}
            >
              Home
            </button>
            <button
              type="button"
              className="footer-nav-link"
              onClick={() => onNavigate('download')}
            >
              Download App
            </button>
            <button
              type="button"
              className="footer-nav-link"
              onClick={() => onNavigate('about')}
            >
              About Us
            </button>
            <button
              type="button"
              className="footer-nav-link"
              onClick={() => onNavigate('offers')}
            >
              Offers &amp; Bonuses
            </button>
          </div>
        </div>

        <div
          style={{
            paddingTop: '16px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '10px',
            fontSize: '12px',
            color: '#d9b88c',
          }}
        >
          <span>© 2026 SLV333. All rights reserved.</span>
          <span>24×7 VIP Support • English, Hindi, Marathi &amp; Gujarati</span>
        </div>
      </div>
    </footer>
  );
};
