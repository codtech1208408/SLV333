import React from 'react';
import { X, Home, Download, Info, Gift, Phone, MessageCircle } from 'lucide-react';
import type { PageRoute } from '../types';
import { BrandLogo } from './BrandLogo';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onActionNotice: (msg: string) => void;
}

const LINKS: { id: PageRoute; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'download', label: 'Download App', Icon: Download },
  { id: 'about', label: 'About Us', Icon: Info },
  { id: 'offers', label: 'Offers & Bonuses', Icon: Gift },
];

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  open,
  onClose,
  currentPage,
  onNavigate,
  onActionNotice,
}) => {
  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(20, 2, 2, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
      }}
      onClick={onClose}
    >
      <aside
        style={{
          width: '280px',
          maxWidth: '84vw',
          height: '100%',
          background: 'linear-gradient(180deg, #590707 0%, #380303 100%)',
          color: '#ffffff',
          padding: '20px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderRight: '1px solid rgba(255, 208, 70, 0.3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '24px',
              paddingBottom: '14px',
              borderBottom: '1px solid rgba(255, 208, 70, 0.2)',
            }}
          >
            <BrandLogo size="sm" onClick={() => { onNavigate('home'); onClose(); }} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              style={{
                color: '#ffe484',
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(255,255,255,0.08)',
              }}
            >
              <X size={20} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {LINKS.map(({ id, label, Icon }) => {
              const active = currentPage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onNavigate(id);
                    onClose();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 14px',
                    borderRadius: '14px',
                    fontSize: '15px',
                    fontWeight: active ? 700 : 500,
                    background: active
                      ? 'linear-gradient(180deg, #ffe169 0%, #f7b519 100%)'
                      : 'rgba(255, 255, 255, 0.06)',
                    color: active ? '#3d0808' : '#fde8c8',
                    textAlign: 'left',
                  }}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255, 208, 70, 0.2)',
            paddingTop: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <p style={{ fontSize: '12px', color: '#ffe484', fontWeight: 600 }}>
            24×7 VIP Support
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              type="button"
              onClick={() => {
                onActionNotice('VIP Support Call line: +91 98765 43210 (Preview)');
                onClose();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px',
                borderRadius: '12px',
                background: '#8f1111',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 600,
              }}
            >
              <Phone size={14} />
              Call
            </button>
            <button
              type="button"
              onClick={() => {
                onActionNotice('Opening WhatsApp VIP Support (Preview)');
                onClose();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px',
                borderRadius: '12px',
                background: 'var(--green-whatsapp)',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 600,
              }}
            >
              <MessageCircle size={14} />
              WhatsApp
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
