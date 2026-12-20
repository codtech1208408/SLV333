import React from 'react';
import { BrandLogo } from './BrandLogo';

interface PhoneMockupProps {
  compact?: boolean;
}

const GoldenDice: React.FC<{ size?: number; style?: React.CSSProperties }> = ({
  size = 44,
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    style={style}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="diceGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffe885" />
        <stop offset="55%" stopColor="#f5ad16" />
        <stop offset="100%" stopColor="#b86600" />
      </linearGradient>
    </defs>
    <rect
      x="6"
      y="6"
      width="52"
      height="52"
      rx="12"
      fill="url(#diceGold)"
      stroke="#fff2b2"
      strokeWidth="2"
    />
    <circle cx="21" cy="21" r="4.2" fill="#4a1000" />
    <circle cx="43" cy="21" r="4.2" fill="#4a1000" />
    <circle cx="32" cy="32" r="4.2" fill="#4a1000" />
    <circle cx="21" cy="43" r="4.2" fill="#4a1000" />
    <circle cx="43" cy="43" r="4.2" fill="#4a1000" />
  </svg>
);

export const PhoneMockup: React.FC<PhoneMockupProps> = ({ compact = false }) => {
  const width = compact ? 132 : 162;
  const height = compact ? 210 : 258;

  return (
    <div
      className="animate-float"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: '10px 18px 16px',
      }}
    >
      {/* Glowing Golden Pedestal */}
      <div
        style={{
          position: 'absolute',
          bottom: '4px',
          width: width + 44,
          height: '28px',
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(255, 208, 70, 0.85) 0%, rgba(224, 141, 0, 0.4) 55%, transparent 80%)',
          filter: 'blur(2px)',
        }}
      />

      {/* Phone Frame */}
      <div
        style={{
          width,
          height,
          borderRadius: '26px',
          background: 'linear-gradient(145deg, #f3e6d0 0%, #9b8870 50%, #3d2c1c 100%)',
          padding: '6px',
          boxShadow: '0 18px 36px rgba(0, 0, 0, 0.45)',
          position: 'relative',
          zIndex: 2,
          transform: 'rotate(3deg)',
        }}
      >
        {/* Screen */}
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '20px',
            background:
              'radial-gradient(circle at 50% 45%, #b51a12 0%, #6b0808 60%, #330202 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
            padding: '10px',
          }}
        >
          {/* Dynamic Island */}
          <div
            style={{
              position: 'absolute',
              top: '10px',
              width: '44px',
              height: '10px',
              borderRadius: '999px',
              background: '#160404',
            }}
          />

          <BrandLogo size={compact ? 'sm' : 'md'} />

          <span
            style={{
              marginTop: '10px',
              fontSize: '10px',
              fontWeight: 700,
              color: '#ffe484',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Official App
          </span>
        </div>
      </div>

      {/* Golden Dice */}
      <div
        style={{
          position: 'absolute',
          left: '-4px',
          bottom: '10px',
          zIndex: 3,
          display: 'flex',
          alignItems: 'flex-end',
        }}
      >
        <GoldenDice
          size={compact ? 38 : 46}
          style={{
            transform: 'rotate(-14deg)',
            filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.45))',
          }}
        />
        <GoldenDice
          size={compact ? 30 : 36}
          style={{
            marginLeft: '-12px',
            marginBottom: '-4px',
            transform: 'rotate(16deg)',
            filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.45))',
          }}
        />
      </div>
    </div>
  );
};
