import React from 'react';
import { Gift, Sparkles, Wallet, Users, CheckCircle2 } from 'lucide-react';
import { LaurelTitle } from '../components/LaurelTitle';
import { BrandLogo } from '../components/BrandLogo';

interface OffersPageProps {
  onActionNotice: (msg: string) => void;
}

const OFFERS = [
  {
    id: 'welcome',
    badge: 'WELCOME OFFER',
    title: 'Welcome to SLV333 — ZERO REGISTRATION FEES',
    desc: 'Register on SLV333 with your mobile number with zero registration fees and start playing instantly.',
    Icon: Gift,
    dark: true,
  },
  {
    id: 'instant-upi',
    badge: 'INSTANT CASHBACK',
    title: 'Zero Fee UPI Deposits & Withdrawals',
    desc: 'Enjoy 24×7 instant deposits and fast withdrawals directly to your bank account or UPI with zero processing fees.',
    Icon: Wallet,
    dark: false,
  },
  {
    id: 'refer',
    badge: 'REFER & EARN',
    title: 'Invite Friends & Earn Rewards',
    desc: 'Share SLV333 with friends and earn bonus rewards on every successful registration and play.',
    Icon: Users,
    dark: false,
  },
];

export const OffersPage: React.FC<OffersPageProps> = ({ onActionNotice }) => {
  return (
    <div>
      <section className="bg-red-hero" style={{ padding: '28px 0 42px' }}>
        <div className="container animate-fade-up" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <BrandLogo size="md" />
          </div>
          <LaurelTitle
            theme="dark"
            subtitle="Exclusive Bonuses & Rewards on SLV333"
          >
            <h1 style={{ fontSize: 'clamp(28px, 5vw, 38px)', fontWeight: 800 }}>
              Offers &amp; <span style={{ color: '#ffd046' }}>Bonuses</span>
            </h1>
          </LaurelTitle>
        </div>
      </section>

      <section className="container reveal-on-scroll" style={{ marginTop: '-20px', marginBottom: '36px', position: 'relative', zIndex: 5 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {OFFERS.map(({ id, badge, title, desc, Icon, dark }) => (
            <div
              key={id}
              className={dark ? 'bg-red-card' : 'bg-cream-card'}
              style={{
                borderRadius: '20px',
                padding: '22px',
                boxShadow: 'var(--shadow-card)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', flex: '1 1 280px' }}>
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '14px',
                    background: dark ? 'rgba(255, 208, 70, 0.16)' : '#fff0d4',
                    border: dark ? '1px solid rgba(255, 208, 70, 0.4)' : '1px solid #f4d69e',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: dark ? '#ffd046' : '#d96b00',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={26} />
                </div>
                <div>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      fontSize: '11px',
                      fontWeight: 800,
                      letterSpacing: '0.06em',
                      color: dark ? '#ffd046' : '#b91c1c',
                      marginBottom: '4px',
                    }}
                  >
                    <Sparkles size={12} />
                    {badge}
                  </span>
                  <h2
                    style={{
                      fontSize: '20px',
                      fontWeight: 800,
                      color: dark ? '#ffffff' : 'var(--text-dark)',
                      marginBottom: '6px',
                    }}
                  >
                    {title}
                  </h2>
                  <p
                    style={{
                      fontSize: '13.5px',
                      lineHeight: 1.55,
                      color: dark ? '#fde8c8' : 'var(--text-body)',
                    }}
                  >
                    {desc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="gold-gradient btn-shimmer"
                onClick={() => onActionNotice(`${title} — Visual Preview Only`)}
                style={{
                  minWidth: '156px',
                  padding: '12px 24px',
                  borderRadius: '9999px',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px',
                  boxShadow: 'var(--shadow-gold)',
                  border: '1px solid #fff3bd',
                }}
              >
                <CheckCircle2 size={16} />
                <span>Claim Offer</span>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
