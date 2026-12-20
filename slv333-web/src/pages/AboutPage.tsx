import React from 'react';
import {
  ShieldCheck,
  Zap,
  Smartphone,
  Headphones,
  Target,
  Eye,
  Crown,
} from 'lucide-react';
import type { GameRateItem } from '../types';
import { LaurelTitle } from '../components/LaurelTitle';
import { BrandLogo } from '../components/BrandLogo';
import { LinedHeader } from '../components/SectionHeaders';
import { PhoneMockup } from '../components/PhoneMockup';
import { GameRateCard } from '../components/GameRateCard';

interface AboutPageProps {
  onActionNotice: (msg: string) => void;
}

const GAME_RATES: GameRateItem[] = [
  {
    id: 'odd-even',
    name: 'Odd Even',
    subtitle: 'Open • Close • Result',
    rate: '₹ 9.50',
    icon: 'link',
  },
  {
    id: 'single-digit-rate',
    name: 'Single Digit',
    subtitle: 'Open • Close • Result',
    rate: '₹ 9.50',
    icon: 'hash',
  },
  {
    id: 'jodi-digit-rate',
    name: 'Jodi Digit',
    subtitle: 'Open • Close • Result',
    rate: '₹ 9.50',
    icon: 'link',
  },
  {
    id: 'single-pana-rate',
    name: 'Single Pana',
    subtitle: 'Open • Close • Result',
    rate: '₹ 95.00',
    icon: 'star',
  },
  {
    id: 'double-pana-rate',
    name: 'Double Pana',
    subtitle: 'Open • Close • Result',
    rate: '₹ 390.00',
    icon: 'star',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onActionNotice }) => {
  return (
    <div>
      {/* ABOUT HERO (Image 4) */}
      <section className="bg-red-hero" style={{ padding: '28px 0 46px' }}>
        <div
          className="container animate-fade-up"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
          }}
        >
          <div style={{ flex: '1 1 280px', textAlign: 'center' }}>
            <LaurelTitle theme="dark">
              <h1 style={{ fontSize: 'clamp(30px, 5vw, 42px)', fontWeight: 800 }}>
                About Us
              </h1>
            </LaurelTitle>
            <p style={{ marginTop: '6px', fontSize: '15px', color: '#fde8c8' }}>
              Know More About <strong style={{ color: '#ffd046' }}>SLV333</strong>
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              flex: '0 1 auto',
              margin: '0 auto',
            }}
          >
            <Crown size={64} color="rgba(255, 208, 70, 0.55)" strokeWidth={1.6} />
          </div>
        </div>
      </section>

      {/* WELCOME TO SLV333 CARD (Image 4) */}
      <section className="container reveal-on-scroll" style={{ marginTop: '-26px', position: 'relative', zIndex: 5 }}>
          <div
            className="bg-cream-card"
            style={{
              borderRadius: '20px',
              padding: '20px 18px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
              alignItems: 'center',
              gap: '18px',
            }}
          >
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <BrandLogo size="lg" />
          </div>

          <div>
            <h2
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: 'var(--text-dark)',
                marginBottom: '8px',
              }}
            >
              Welcome to <span style={{ color: '#b91c1c' }}>SLV333</span>
            </h2>
            <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text-body)' }}>
              SLV333 is a trusted and user-friendly online Matka platform that brings you a fast,
              secure and seamless gaming experience anytime, anywhere. We provide real-time results,
              smooth access and quick withdrawal services for a better and reliable play experience.
            </p>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE SLV333? (Image 4) */}
      <section className="container reveal-on-scroll" style={{ marginTop: '30px' }}>
        <LinedHeader title="Why Choose SLV333?" />
        <div className="grid-4">
          {[
            { label: '100% Secure', Icon: ShieldCheck },
            { label: 'Fast Results', Icon: Zap },
            { label: 'Easy to Use', Icon: Smartphone },
            { label: '24×7 Support', Icon: Headphones },
          ].map(({ label, Icon }) => (
            <div key={label} className="quick-action-card" style={{ padding: '16px 10px' }}>
              <div className="quick-icon-box" style={{ width: 46, height: 46 }}>
                <Icon size={22} />
              </div>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: 'var(--text-dark)',
                }}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* MISSION & VISION (Image 4) */}
      <section className="container reveal-on-scroll" style={{ marginTop: '24px' }}>
        <div className="grid-2">
          {/* Our Mission */}
          <div
            className="bg-red-card"
            style={{
              borderRadius: '20px',
              padding: '24px',
              boxShadow: 'var(--shadow-card)',
              height: '100%',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '12px',
              }}
            >
              <Target size={26} color="#ffd046" />
              <h3 style={{ fontSize: '21px', fontWeight: 800, color: '#ffd046' }}>
                Our Mission
              </h3>
            </div>
            <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#fff6e0' }}>
              To provide a safe, fair and transparent Matka gaming platform with real-time
              information and the best user experience.
            </p>
          </div>

          {/* Our Vision */}
          <div
            className="bg-cream-card"
            style={{
              borderRadius: '20px',
              padding: '24px',
              height: '100%',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '12px',
              }}
            >
              <Eye size={26} color="#b91c1c" />
              <h3 style={{ fontSize: '21px', fontWeight: 800, color: '#6b0a0a' }}>
                Our Vision
              </h3>
            </div>
            <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text-body)' }}>
              To be a leading and most trusted online Matka platform, known for reliability, speed
              and customer satisfaction across India.
            </p>
          </div>
        </div>
      </section>

      {/* PLAY MATKA ONLINE & TODAY'S GAME RATES (Image 6) */}
      <section className="container reveal-on-scroll" style={{ marginTop: '44px', marginBottom: '36px' }}>
        <div style={{ marginBottom: '20px' }}>
          <LaurelTitle subtitle="Fast Results • Safe & Secure • Instant Withdrawals">
            <h2 style={{ fontSize: 'clamp(26px, 5vw, 34px)', fontWeight: 800, color: 'var(--text-dark)' }}>
              Play Matka <span style={{ color: '#b91c1c' }}>Online</span>
            </h2>
          </LaurelTitle>
        </div>

        {/* Dark Red Banner */}
        <div
          className="bg-red-card"
          style={{
            borderRadius: '22px',
            padding: '22px 20px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            alignItems: 'center',
            gap: '16px',
            boxShadow: 'var(--shadow-card)',
            marginBottom: '18px',
          }}
        >
          <div>
            <div
              style={{
                fontSize: 'clamp(20px, 3.5vw, 26px)',
                fontWeight: 700,
                lineHeight: 1.25,
                color: '#ffffff',
                marginBottom: '6px',
              }}
            >
              Play, Win &amp;
              <br />
              Earn More with
            </div>
            <div
              className="gold-text-gradient"
              style={{ fontSize: 'clamp(34px, 5vw, 44px)', fontWeight: 900, lineHeight: 1.05 }}
            >
              SLV333
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <PhoneMockup compact />
          </div>
        </div>

        {/* 4 Small Feature Cards */}
        <div className="grid-4" style={{ marginBottom: '28px' }}>
          {[
            { label: 'Fast Results', Icon: Target },
            { label: '100% Secure', Icon: ShieldCheck },
            { label: 'Instant Games', Icon: Zap },
            { label: '24×7 Support', Icon: Headphones },
          ].map(({ label, Icon }) => (
            <div key={label} className="quick-action-card">
              <div className="quick-icon-box" style={{ width: 42, height: 42 }}>
                <Icon size={20} />
              </div>
              <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-dark)' }}>
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Today's Game Rates */}
        <LinedHeader
          title="Today's Game Rates"
          icon={<Crown size={22} color="#d96b00" fill="#ffd046" />}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {GAME_RATES.map((rate) => (
            <GameRateCard
              key={rate.id}
              item={rate}
              variant="detailed"
              onClick={() =>
                onActionNotice(`${rate.name} (${rate.subtitle}): ${rate.rate}`)
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
};
