import React from 'react';
import {
  ShieldCheck,
  Zap,
  Star,
  Wallet,
  ArrowUpFromLine,
  Dices,
  BarChart3,
  CalendarDays,
  Gift,
  Handshake,
  Trophy,
  UserPlus,
  CheckCircle2,
  Crown,
  Headphones,
  Phone,
  MessageCircle,
  ArrowUp,
  Bell,
} from 'lucide-react';
import type { GameRateItem, PageRoute } from '../types';
import { LaurelTitle } from '../components/LaurelTitle';
import { GameRateCard } from '../components/GameRateCard';
import { PillHeader } from '../components/SectionHeaders';
import { BrandLogo } from '../components/BrandLogo';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onActionNotice: (msg: string) => void;
}

const LIVE_GAMES: GameRateItem[] = [
  { id: 'single-digit', name: 'Single Digit', rate: '₹110', icon: 'diamond' },
  { id: 'jodi-digit', name: 'Jodi Digit', rate: '₹220', icon: 'link' },
  { id: 'single-pana', name: 'Single Pana', rate: '₹450', icon: 'star' },
  { id: 'double-pana', name: 'Double Pana', rate: '₹900', icon: 'layers' },
];

const HOW_TO_PLAY_STEPS = [
  {
    id: 'account',
    title: 'Create Your Account',
    description:
      'Register on SLV333 with your mobile number in just a few seconds. Get a welcome bonus up to ',
    highlight: '₹5,000.',
    Icon: UserPlus,
  },
  {
    id: 'wallet',
    title: 'Add Money to Wallet',
    description:
      'Add cash to your SLV333 wallet instantly using UPI, Net Banking, or other secure payment options.',
    Icon: Wallet,
  },
  {
    id: 'choose',
    title: 'Choose Your Game',
    description:
      'Select your preferred Matka market, view the latest results and place your bid easily.',
    Icon: Dices,
  },
  {
    id: 'withdraw',
    title: 'Win & Withdraw',
    description:
      'Check results in real time, win big and withdraw your winnings directly to your bank account.',
    Icon: Trophy,
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onActionNotice,
}) => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* SECTION 1: HERO (Image 1) */}
      <section className="bg-red-hero" style={{ padding: '38px 0 64px' }}>
        {/* Decorative Gold Wave Curves */}
        <svg
          className="hero-swoosh"
          viewBox="0 0 1200 420"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,340 C320,270 680,410 1200,260 L1200,420 L0,420 Z"
            fill="rgba(245, 173, 22, 0.16)"
          />
          <path
            d="M0,80 C400,160 800,10 1200,130"
            stroke="rgba(255, 224, 130, 0.35)"
            strokeWidth="2"
            fill="none"
          />
        </svg>

          <div
            className="container"
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              alignItems: 'center',
              gap: '24px',
            }}
          >
          <div className="animate-fade-up" style={{ textAlign: 'center' }}>
            <div
              style={{
                fontSize: '17px',
                fontWeight: 600,
                letterSpacing: '0.04em',
                color: '#fff4d4',
                marginBottom: '4px',
              }}
            >
              Welcome to
            </div>

            <LaurelTitle theme="dark">
              <h1
                className="gold-text-gradient animate-glow"
                style={{
                  fontSize: 'clamp(42px, 6.5vw, 60px)',
                  fontWeight: 900,
                  lineHeight: 1.05,
                  letterSpacing: '0.03em',
                }}
              >
                SLV333
              </h1>
            </LaurelTitle>

            <div style={{ margin: '14px 0' }}>
              <span
                className="gold-ribbon btn-shimmer"
                style={{
                  fontSize: '16px',
                  padding: '8px 30px',
                  borderRadius: '9999px',
                  border: '1px solid #fff3bd',
                }}
              >
                Play Matka Online
              </span>
            </div>

            <p
              style={{
                fontSize: '15.5px',
                color: '#fff2d6',
                fontWeight: 500,
                marginBottom: '14px',
              }}
            >
              Play, Win &amp; Withdraw Instantly
            </p>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#ffe484',
                background: 'rgba(0, 0, 0, 0.22)',
                border: '1px solid rgba(255, 208, 70, 0.28)',
                padding: '7px 18px',
                borderRadius: '9999px',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <ShieldCheck size={15} /> Fast
              </span>
              <span style={{ opacity: 0.4 }}>|</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Zap size={15} /> Secure
              </span>
              <span style={{ opacity: 0.4 }}>|</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Star size={15} fill="#ffe484" /> Trusted
              </span>
            </div>
          </div>

          {/* Right-side Festive Brand Showcase Card */}
          <div
            className="animate-float"
            style={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                background:
                  'radial-gradient(circle at 50% 40%, rgba(255, 208, 70, 0.25) 0%, rgba(61, 4, 4, 0.65) 80%)',
                border: '1.5px solid rgba(255, 208, 70, 0.45)',
                borderRadius: '24px',
                padding: '24px 28px',
                textAlign: 'center',
                boxShadow: '0 16px 36px rgba(0, 0, 0, 0.38)',
                maxWidth: '340px',
                width: '100%',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
                <BrandLogo size="lg" />
              </div>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#ffe484',
                  marginBottom: '4px',
                }}
              >
                India&apos;s Trusted Matka Platform
              </div>
              <div style={{ fontSize: '12px', color: '#fde8c8', marginBottom: '14px' }}>
                Instant UPI Withdrawals • Live Market Rates • 24×7 Support
              </div>
              <button
                type="button"
                className="gold-gradient btn-shimmer"
                onClick={() => onNavigate('download')}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  borderRadius: '9999px',
                  fontWeight: 700,
                  fontSize: '14px',
                  boxShadow: 'var(--shadow-gold)',
                }}
              >
                Download Our App
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAR (Image 1) */}
      <div className="container reveal-on-scroll">
        <div className="stats-bar">
          <div className="stat-item">
            <div className="quick-icon-box" style={{ width: 38, height: 38 }}>
              <Wallet size={20} />
            </div>
            <div>
              <div className="stat-label">Min Deposit</div>
              <div className="stat-value">₹100</div>
            </div>
          </div>

          <div className="stat-item">
            <div className="quick-icon-box" style={{ width: 38, height: 38 }}>
              <ArrowUpFromLine size={20} />
            </div>
            <div>
              <div className="stat-label">Min Withdraw</div>
              <div className="stat-value">₹500</div>
            </div>
          </div>

          <div className="stat-item">
            <div className="quick-icon-box" style={{ width: 38, height: 38 }}>
              <Zap size={20} fill="#f5ad16" />
            </div>
            <div>
              <div className="stat-value-highlight">
                Instant
                <br />
                Withdrawal
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS (Image 1) */}
      <section className="container reveal-on-scroll" style={{ marginTop: '22px' }}>
        <div className="grid-4">
          <button
            type="button"
            className="quick-action-card"
            onClick={() => scrollToSection('live-games')}
          >
            <div className="quick-icon-box" style={{ background: '#b91c1c', color: '#fff' }}>
              <Dices size={22} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-dark)' }}>
              Game Results
            </span>
          </button>

          <button
            type="button"
            className="quick-action-card"
            onClick={() => onNavigate('about')}
          >
            <div className="quick-icon-box">
              <BarChart3 size={22} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-dark)' }}>
              Full Rate
            </span>
          </button>

          <button
            type="button"
            className="quick-action-card"
            onClick={() => scrollToSection('how-to-play')}
          >
            <div className="quick-icon-box">
              <CalendarDays size={22} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-dark)' }}>
              Today&apos;s Events
            </span>
          </button>

          <button
            type="button"
            className="quick-action-card"
            onClick={() => onNavigate('offers')}
          >
            <div className="quick-icon-box">
              <Gift size={22} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-dark)' }}>
              Offers &amp; Bonuses
            </span>
          </button>
        </div>
      </section>

      {/* TODAY'S LIVE GAMES (Image 1) */}
      <section id="live-games" className="container reveal-on-scroll" style={{ marginTop: '28px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                width: '5px',
                height: '24px',
                borderRadius: '999px',
                background: 'linear-gradient(180deg, #ffd046, #d96b00)',
              }}
            />
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-dark)' }}>
              Today&apos;s Live Games
            </h2>
          </div>

          <span className="live-pill">
            <span className="live-dot" />
            LIVE
          </span>
        </div>

        <div className="grid-2">
          {LIVE_GAMES.map((game) => (
            <GameRateCard
              key={game.id}
              item={game}
              onClick={() =>
                onActionNotice(`${game.name}: ${game.rate} — Live market preview`)
              }
            />
          ))}
        </div>
      </section>

      {/* WHY CHOOSE SLV333 PILL SECTION (Image 1) */}
      <section className="container reveal-on-scroll" style={{ marginTop: '32px' }}>
        <PillHeader title="Why Choose SLV333?" />
        <div className="why-pill-grid">
          {[
            { label: '100% Secure & Safe', Icon: ShieldCheck },
            { label: 'Fast Results', Icon: Zap },
            { label: 'Trusted Platform', Icon: Handshake },
            { label: 'High Winnings', Icon: Trophy },
          ].map(({ label, Icon }) => (
            <div key={label} className="why-pill-item">
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  background: '#fff3d6',
                  border: '1px solid #f1d096',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#d96b00',
                  flexShrink: 0,
                }}
              >
                <Icon size={24} />
              </div>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: 'var(--text-dark)',
                  lineHeight: 1.3,
                }}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* HOW TO PLAY? (Image 5 - Additional Home Section 1) */}
      <section id="how-to-play" className="container reveal-on-scroll" style={{ marginTop: '44px' }}>
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <h2 style={{ fontSize: '30px', fontWeight: 800, color: 'var(--text-dark)' }}>
            How to <span style={{ color: '#d96b00' }}>Play?</span>
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-body)', marginTop: '4px' }}>
            Play on <strong style={{ color: '#8f1111' }}>SLV333</strong> in just a few simple steps:
          </p>
        </div>

        <div className="grid-2">
          {HOW_TO_PLAY_STEPS.map(({ id, title, description, highlight, Icon }, idx) => (
            <div
              key={id}
              className="bg-cream-card"
              style={{
                borderRadius: '18px',
                padding: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                height: '100%',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  background: '#ffefd1',
                  border: '1px solid #f4d69e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#d95300',
                  flexShrink: 0,
                  position: 'relative',
                }}
              >
                <Icon size={26} />
                <span
                  style={{
                    position: 'absolute',
                    top: '-7px',
                    left: '-7px',
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    background: '#750b0b',
                    color: '#ffe484',
                    fontSize: '11px',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1.5px solid #fffdf9',
                  }}
                >
                  {idx + 1}
                </span>
              </div>

              <div
                style={{
                  width: '1.5px',
                  alignSelf: 'stretch',
                  background: '#ecd2a7',
                }}
              />

              <div>
                <h3
                  style={{
                    fontSize: '17px',
                    fontWeight: 800,
                    color: '#6b0a0a',
                    marginBottom: '4px',
                  }}
                >
                  {title}
                </h3>
                <p style={{ fontSize: '13.5px', color: 'var(--text-body)', lineHeight: 1.55 }}>
                  {description}
                  {highlight && (
                    <strong style={{ color: '#d95300' }}>{highlight}</strong>
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE SLV333? DETAILED CARDS (Image 7 - Additional Home Section 2) */}
      <section className="container reveal-on-scroll" style={{ marginTop: '48px' }}>
        <div style={{ marginBottom: '22px' }}>
          <LaurelTitle subtitle="A Simple, Safe & Fast Matka Platform">
            <h2 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-dark)' }}>
              Why Choose <span style={{ color: '#8f1111' }}>SLV333?</span>
            </h2>
          </LaurelTitle>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Card 1: Instant Results */}
          <div
            className="bg-cream-card"
            style={{
              borderRadius: '18px',
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div className="quick-icon-box" style={{ width: 54, height: 54, flexShrink: 0 }}>
                <Zap size={26} />
              </div>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#6b0a0a' }}>
                  Instant Results
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-body)', marginTop: '2px' }}>
                  Get live Matka results quickly and accurately.
                </p>
              </div>
            </div>
            <div
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #fff1c2, #ffd046)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#750b0b',
                flexShrink: 0,
              }}
            >
              <Dices size={34} />
            </div>
          </div>

          {/* Card 2: Full Rates */}
          <div
            className="bg-cream-card"
            style={{
              borderRadius: '18px',
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div className="quick-icon-box" style={{ width: 54, height: 54, flexShrink: 0 }}>
                <BarChart3 size={26} />
              </div>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#6b0a0a' }}>
                  Full Rates
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-body)', marginTop: '2px' }}>
                  View all market rates – Open and Close – in one place.
                </p>
              </div>
            </div>
            <div
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #ffe2a8, #f5ad16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#750b0b',
                flexShrink: 0,
              }}
            >
              <BarChart3 size={34} />
            </div>
          </div>

          {/* Card 3: Fast Updates */}
          <div
            className="bg-cream-card"
            style={{
              borderRadius: '18px',
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div className="quick-icon-box" style={{ width: 54, height: 54, flexShrink: 0 }}>
                <Bell size={26} />
              </div>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#6b0a0a' }}>
                  Fast Updates
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-body)', marginTop: '2px' }}>
                  Get instant notifications for results, rate changes and offers.
                </p>
              </div>
            </div>
            <div
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #a51414, #590707)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffd046',
                flexShrink: 0,
              }}
            >
              <Bell size={32} />
            </div>
          </div>

          {/* Card 4: Safe & Secure */}
          <div
            className="bg-cream-card"
            style={{
              borderRadius: '18px',
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div className="quick-icon-box" style={{ width: 54, height: 54, flexShrink: 0 }}>
                <ShieldCheck size={26} />
              </div>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#6b0a0a' }}>
                  Safe &amp; Secure
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-body)', marginTop: '2px' }}>
                  Your data and transactions are completely protected with a secure platform.
                </p>
              </div>
            </div>
            <div
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #9b1111, #4a0404)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffd046',
                flexShrink: 0,
              }}
            >
              <ShieldCheck size={34} />
            </div>
          </div>
        </div>
      </section>

      {/* WITHDRAWAL & 24x7 VIP SUPPORT (Image 2) */}
      <section className="container reveal-on-scroll" style={{ marginTop: '40px', marginBottom: '36px' }}>
        <div className="grid-2">
          {/* Withdrawal Card */}
          <div
            className="bg-red-card"
            style={{
              borderRadius: '22px',
              padding: '26px 24px',
              boxShadow: 'var(--shadow-card)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: '#ffd046',
                    fontSize: '14px',
                    fontWeight: 600,
                    marginBottom: '8px',
                  }}
                >
                  <Wallet size={18} />
                  <span>Withdraw</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 800, lineHeight: 1.2 }}>
                  Simple &amp; Fast
                  <br />
                  Withdrawal Process
                </h2>
              </div>

              <div
                style={{
                  color: '#ffd046',
                  filter: 'drop-shadow(0 6px 14px rgba(255, 208, 70, 0.45))',
                }}
              >
                <Crown size={54} strokeWidth={1.8} fill="rgba(255, 208, 70, 0.25)" />
              </div>
            </div>

            <ul
              style={{
                listStyle: 'none',
                marginTop: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '11px',
              }}
            >
              {[
                'Instant Withdrawals',
                'Available 24×7, All 365 Days',
                'Safe Transactions & UPI Supported',
                'Withdraw Your Winnings Easily & Anytime',
              ].map((point) => (
                <li
                  key={point}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '14px',
                    color: '#fff6e0',
                  }}
                >
                  <CheckCircle2 size={18} color="#ffd046" style={{ flexShrink: 0 }} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 24x7 VIP Support Card */}
          <div
            className="bg-cream-card"
            style={{
              borderRadius: '22px',
              padding: '26px 24px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#8f1111',
                  fontSize: '14px',
                  fontWeight: 600,
                  marginBottom: '6px',
                }}
              >
                <Headphones size={18} />
                <span>Support</span>
              </div>

              <h2
                style={{
                  fontSize: '24px',
                  fontWeight: 800,
                  color: 'var(--text-dark)',
                  marginBottom: '16px',
                }}
              >
                24×7 VIP Support
              </h2>

              <ul
                style={{
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                {[
                  'Dedicated 24×7 Customer Support',
                  'Help with Deposits & Withdrawals',
                  'English, Hindi, Marathi & Gujarati',
                  'Call & WhatsApp Support Available',
                ].map((point) => (
                  <li
                    key={point}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '14px',
                      color: 'var(--text-body)',
                    }}
                  >
                    <CheckCircle2 size={18} color="#e08d00" style={{ flexShrink: 0 }} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginTop: '20px',
              }}
            >
              <button
                type="button"
                onClick={() =>
                  onActionNotice('VIP Support Call: +91 98765 43210 (Visual Preview)')
                }
                style={{
                  flex: 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '12px 16px',
                  borderRadius: '14px',
                  background: 'linear-gradient(180deg, #8f1111 0%, #590707 100%)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '15px',
                }}
              >
                <Phone size={17} />
                <span>Call</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onActionNotice('WhatsApp VIP Support connected (Visual Preview)')
                }
                style={{
                  flex: 1.25,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '12px 16px',
                  borderRadius: '14px',
                  background:
                    'linear-gradient(180deg, #1db936 0%, var(--green-whatsapp-dark) 100%)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '15px',
                }}
              >
                <MessageCircle size={17} />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                aria-label="Scroll to top"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: '#590707',
                  color: '#ffe484',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ArrowUp size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
