import React from 'react';
import {
  Zap,
  ShieldCheck,
  Bell,
  Smartphone,
  Download,
  Diamond,
  RefreshCw,
  Headphones,
  Settings,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { LaurelTitle } from '../components/LaurelTitle';
import { PhoneMockup } from '../components/PhoneMockup';
import { triggerPwaInstall } from '../utils/pwaInstall';

interface DownloadPageProps {
  onActionNotice: (msg: string) => void;
}

const APP_FEATURES = [
  {
    title: 'Fast & Lightweight',
    desc: 'Smooth and quick experience',
    Icon: Zap,
  },
  {
    title: '100% Safe & Secure',
    desc: 'Your data is protected',
    Icon: ShieldCheck,
  },
  {
    title: 'Instant Updates',
    desc: 'Get live results & notifications',
    Icon: Bell,
  },
  {
    title: 'Easy to Use',
    desc: 'Simple, clean and user-friendly',
    Icon: Smartphone,
  },
];

export const DownloadPage: React.FC<DownloadPageProps> = ({ onActionNotice }) => {
  return (
    <div>
      {/* DOWNLOAD HERO (Image 3) */}
      <section className="bg-red-hero" style={{ padding: '36px 0 44px' }}>
        <div className="container animate-fade-up">
          <div style={{ marginBottom: '26px' }}>
            <LaurelTitle
              theme="dark"
              subtitle="Play Matka Online Anytime, Anywhere"
            >
              <h1 style={{ fontSize: 'clamp(26px, 5vw, 38px)', fontWeight: 800 }}>
                Download <span style={{ color: '#ffd046' }}>SLV333</span> App
              </h1>
            </LaurelTitle>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              alignItems: 'center',
              gap: '24px',
            }}
          >
            {/* Left Features */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {APP_FEATURES.map(({ title, desc, Icon }) => (
                <div
                  key={title}
                  style={{ display: 'flex', alignItems: 'center', gap: '14px' }}
                >
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      background: 'rgba(255, 208, 70, 0.14)',
                      border: '1.5px solid #ffd046',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffd046',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '15px', color: '#ffffff' }}>
                      {title}
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#fde8c8' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Phone Mockup */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <PhoneMockup />
            </div>
          </div>

          {/* Download APK CTA (Visual Preview Only) */}
          <div style={{ marginTop: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="gold-gradient btn-shimmer"
              onClick={async () => {
                const res = await triggerPwaInstall();
                onActionNotice(res.message);
              }}
              style={{
                width: '100%',
                maxWidth: '480px',
                padding: '15px 28px',
                borderRadius: '9999px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '14px',
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.38)',
                border: '1.5px solid #fff3bd',
              }}
            >
              <Download size={28} strokeWidth={2.4} />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '19px', fontWeight: 800, lineHeight: 1.15 }}>
                  Install SLV333 App
                </div>
                <div style={{ fontSize: '12px', fontWeight: 600, opacity: 0.88 }}>
                  One-Tap Install • Works on Mobile &amp; Desktop
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* WHY DOWNLOAD OUR APP? (Image 3) */}
      <section className="container reveal-on-scroll" style={{ marginTop: '24px' }}>
        <div
          className="bg-cream-card"
          style={{ borderRadius: '20px', padding: '20px 16px' }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginBottom: '18px',
            }}
          >
            <ShieldCheck size={22} color="#e08d00" fill="#ffd046" />
            <h2 style={{ fontSize: '19px', fontWeight: 800, color: 'var(--text-dark)' }}>
              Why Download Our App?
            </h2>
          </div>

          <div className="grid-4">
            {[
              { label: 'Premium Experience', Icon: Diamond },
              { label: 'Faster Access', Icon: RefreshCw },
              { label: 'Live Alerts', Icon: Bell },
              { label: '24×7 Support', Icon: Headphones },
            ].map(({ label, Icon }) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: '8px',
                  padding: '6px',
                }}
              >
                <div className="quick-icon-box" style={{ width: 48, height: 48 }}>
                  <Icon size={23} />
                </div>
                <span
                  style={{
                    fontSize: '12.5px',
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
        </div>
      </section>

      {/* HOW TO INSTALL? (Image 3) */}
      <section className="container reveal-on-scroll" style={{ marginTop: '22px', marginBottom: '36px' }}>
        <div
          className="bg-red-card"
          style={{
            borderRadius: '20px',
            padding: '22px 18px',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '18px',
            }}
          >
            <Smartphone size={22} color="#ffd046" />
            <h2 style={{ fontSize: '20px', fontWeight: 800 }}>
              How to <span style={{ color: '#ffd046' }}>Install?</span>
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '14px',
              alignItems: 'stretch',
            }}
          >
            {[
              {
                step: 1,
                title: 'Download APK',
                Icon: Download,
              },
              {
                step: 2,
                title: "Allow 'Install from Unknown Sources'",
                Icon: Settings,
              },
              {
                step: 3,
                title: 'Install & Open SLV333',
                Icon: CheckCircle2,
              },
            ].map(({ step, title, Icon }, idx) => (
              <div
                key={step}
                style={{
                  position: 'relative',
                  background: 'rgba(176, 24, 24, 0.45)',
                  border: '1px solid rgba(255, 208, 70, 0.3)',
                  borderRadius: '16px',
                  padding: '22px 14px 16px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: '-11px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: '#ffd046',
                    color: '#3d0808',
                    fontSize: '12px',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {step}
                </span>

                <Icon size={26} color="#ffe484" />
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff6e0' }}>
                  {title}
                </div>

                {idx < 2 && (
                  <ArrowRight
                    size={16}
                    color="#ffd046"
                    style={{
                      position: 'absolute',
                      right: '-11px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      display: 'none',
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
