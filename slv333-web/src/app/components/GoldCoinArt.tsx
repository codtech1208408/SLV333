import React, { useId } from 'react';

interface GoldCoinArtProps {
  variant?: 'single' | 'stack' | 'hero' | 'bag';
  size?: number;
  coins?: number;
  className?: string;
}

/**
 * Rich 3D-shaded SVG gold coin, coin-stack, hero-cluster, and coin-bag artwork
 * with unique per-instance gradient IDs.
 */
export const GoldCoinArt: React.FC<GoldCoinArtProps> = ({
  variant = 'single',
  size = 48,
  coins = 100,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gFace = `gface-${uid}`;
  const gRim = `grim-${uid}`;
  const gInner = `ginner-${uid}`;
  const gEdge = `gedge-${uid}`;
  const gCrown = `gcrown-${uid}`;
  const gShine = `gshine-${uid}`;
  const gBag = `gbag-${uid}`;
  const gGlow = `gglow-${uid}`;

  const sharedDefs = (
    <defs>
      <radialGradient id={gFace} cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFF7B2" />
        <stop offset="35%" stopColor="#FFD84D" />
        <stop offset="78%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </radialGradient>
      <linearGradient id={gRim} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="45%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
      <radialGradient id={gInner} cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="65%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#92400E" />
      </radialGradient>
      <linearGradient id={gEdge} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#92400E" />
        <stop offset="30%" stopColor="#FBBF24" />
        <stop offset="55%" stopColor="#FEF08A" />
        <stop offset="85%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#78350F" />
      </linearGradient>
      <linearGradient id={gCrown} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="50%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id={gShine} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
        <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={gBag} cx="38%" cy="32%" r="72%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="45%" stopColor="#F59E0B" />
        <stop offset="85%" stopColor="#B45309" />
        <stop offset="100%" stopColor="#78350F" />
      </radialGradient>
      <radialGradient id={gGlow} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FDE047" stopOpacity="0.55" />
        <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.15" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
      </radialGradient>
    </defs>
  );

  // Reusable 3D flat-ish stacked coin disc
  const renderDisc = (cx: number, cy: number, rx: number, ry: number, h: number, key?: string) => (
    <g key={key}>
      <path
        d={`M ${cx - rx} ${cy} L ${cx - rx} ${cy + h} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy + h} L ${cx + rx} ${cy} Z`}
        fill={`url(#${gEdge})`}
        stroke="#78350F"
        strokeWidth="0.7"
      />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${gFace})`} stroke={`url(#${gRim})`} strokeWidth="1.2" />
      <ellipse cx={cx} cy={cy} rx={rx * 0.76} ry={ry * 0.72} fill={`url(#${gInner})`} opacity="0.55" />
      <ellipse cx={cx - rx * 0.25} cy={cy - ry * 0.25} rx={rx * 0.42} ry={ry * 0.26} fill={`url(#${gShine})`} />
    </g>
  );

  // Reusable upright 3D crown coin
  const renderCrownCoin = (cx: number, cy: number, r: number) => {
    const s = r / 24;
    return (
      <g>
        {/* Drop shadow */}
        <ellipse cx={cx} cy={cy + r * 0.98} rx={r * 0.85} ry={r * 0.18} fill="rgba(0,0,0,0.28)" />
        {/* 3D thickness edge */}
        <circle cx={cx + 1.8 * s} cy={cy + 2 * s} r={r} fill="#92400E" />
        {/* Outer rim */}
        <circle cx={cx} cy={cy} r={r} fill={`url(#${gRim})`} stroke="#78350F" strokeWidth={0.8 * s} />
        {/* Main gold face */}
        <circle cx={cx} cy={cy} r={r * 0.88} fill={`url(#${gFace})`} />
        {/* Embossed inner ring */}
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.74}
          fill={`url(#${gInner})`}
          stroke="#FEF08A"
          strokeWidth={0.8 * s}
          strokeOpacity="0.75"
        />
        {/* Crown silhouette */}
        <path
          d={`M ${cx - 9.5 * s} ${cy + 5.5 * s}
              L ${cx - 11.2 * s} ${cy - 4.5 * s}
              L ${cx - 5.2 * s} ${cy + 0.5 * s}
              L ${cx} ${cy - 7.5 * s}
              L ${cx + 5.2 * s} ${cy + 0.5 * s}
              L ${cx + 11.2 * s} ${cy - 4.5 * s}
              L ${cx + 9.5 * s} ${cy + 5.5 * s} Z`}
          fill={`url(#${gCrown})`}
          stroke="#92400E"
          strokeWidth={0.9 * s}
          strokeLinejoin="round"
        />
        {/* Crown base bar */}
        <rect
          x={cx - 9.5 * s}
          y={cy + 6.3 * s}
          width={19 * s}
          height={2.3 * s}
          rx={1.1 * s}
          fill={`url(#${gCrown})`}
          stroke="#92400E"
          strokeWidth={0.7 * s}
        />
        {/* Specular highlight */}
        <ellipse
          cx={cx - r * 0.28}
          cy={cy - r * 0.34}
          rx={r * 0.42}
          ry={r * 0.22}
          transform={`rotate(-25 ${cx - r * 0.28} ${cy - r * 0.34})`}
          fill={`url(#${gShine})`}
        />
      </g>
    );
  };

  if (variant === 'single') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {sharedDefs}
        {renderCrownCoin(31, 31, 26)}
      </svg>
    );
  }

  if (variant === 'hero') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 96"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {sharedDefs}
        <circle cx="62" cy="46" r="46" fill={`url(#${gGlow})`} />
        {/* Left stack */}
        {[0, 1, 2, 3].map((i) => renderDisc(26, 74 - i * 6.5, 16, 5.5, 5.5, `l-${i}`))}
        {/* Right stack */}
        {[0, 1, 2].map((i) => renderDisc(94, 76 - i * 6.5, 15, 5.2, 5.5, `r-${i}`))}
        {/* Center foreground stack */}
        {[0, 1].map((i) => renderDisc(60, 80 - i * 6.5, 20, 6.2, 6, `c-${i}`))}
        {/* Hero upright crown coin */}
        {renderCrownCoin(60, 41, 27)}
        {/* Sparkles */}
        <path d="M24 20 L26 26 L32 28 L26 30 L24 36 L22 30 L16 28 L22 26 Z" fill="#FFFBEB" opacity="0.9" />
        <path d="M97 16 L98.5 20.5 L103 22 L98.5 23.5 L97 28 L95.5 23.5 L91 22 L95.5 20.5 Z" fill="#FDE047" opacity="0.9" />
        <circle cx="88" cy="36" r="2" fill="#FFFBEB" opacity="0.85" />
      </svg>
    );
  }

  if (variant === 'bag') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 72"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {sharedDefs}
        {/* Shadow */}
        <ellipse cx="40" cy="65" rx="30" ry="5" fill="rgba(0,0,0,0.22)" />
        {/* Pouch top ruffle */}
        <path
          d="M27 16 C25 9, 32 7, 37 11 C40 6, 44 6, 46 11 C51 7, 57 9, 53 16 L49 23 L31 23 Z"
          fill={`url(#${gBag})`}
          stroke="#92400E"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Pouch body */}
        <path
          d="M31 22 C17 28, 14 48, 22 57 C28 63, 52 63, 58 57 C66 48, 63 28, 49 22 Z"
          fill={`url(#${gBag})`}
          stroke="#92400E"
          strokeWidth="1.3"
        />
        {/* Pouch tie ribbon */}
        <rect x="29" y="20" width="22" height="4.5" rx="2.2" fill="#D97706" stroke="#78350F" strokeWidth="1" />
        {/* Pouch shine */}
        <ellipse cx="32" cy="36" rx="7" ry="11" transform="rotate(-18 32 36)" fill={`url(#${gShine})`} />
        {/* Crown emblem on pouch */}
        <path
          d="M32 47 L30.5 38 L35.5 42 L40 35 L44.5 42 L49.5 38 L48 47 Z"
          fill="#78350F"
          opacity="0.72"
        />
        <rect x="32" y="48.2" width="16" height="2.2" rx="1" fill="#78350F" opacity="0.72" />
        {/* Spilled coins at front */}
        {renderDisc(18, 61, 10, 3.6, 3.8, 'bag-l1')}
        {renderDisc(62, 60, 10, 3.6, 3.8, 'bag-r1')}
        {renderDisc(45, 62, 10.5, 3.8, 4, 'bag-c1')}
      </svg>
    );
  }

  // variant === 'stack': vary coin stack richness by pack amount
  if (coins >= 1000) {
    return (
      <svg width={size} height={size} viewBox="0 0 80 72" fill="none" className={className} aria-hidden="true">
        {sharedDefs}
        <ellipse cx="40" cy="64" rx="30" ry="5" fill="rgba(0,0,0,0.2)" />
        {[0, 1, 2].map((i) => renderDisc(22, 57 - i * 5.5, 13, 4.5, 4.6, `1k-l-${i}`))}
        {[0, 1, 2, 3].map((i) => renderDisc(58, 57 - i * 5.5, 13, 4.5, 4.6, `1k-r-${i}`))}
        {[0, 1].map((i) => renderDisc(40, 60 - i * 5.5, 14, 4.8, 4.8, `1k-c-${i}`))}
        {renderCrownCoin(40, 32, 17)}
      </svg>
    );
  }

  if (coins >= 500) {
    return (
      <svg width={size} height={size} viewBox="0 0 80 72" fill="none" className={className} aria-hidden="true">
        {sharedDefs}
        <ellipse cx="40" cy="64" rx="28" ry="4.5" fill="rgba(0,0,0,0.2)" />
        {[0, 1, 2, 3, 4].map((i) => renderDisc(52, 58 - i * 5.5, 14, 4.8, 4.8, `500-r-${i}`))}
        {[0, 1].map((i) => renderDisc(28, 60 - i * 5.5, 13, 4.5, 4.6, `500-l-${i}`))}
        {renderCrownCoin(29, 36, 17)}
      </svg>
    );
  }

  if (coins >= 200) {
    return (
      <svg width={size} height={size} viewBox="0 0 80 72" fill="none" className={className} aria-hidden="true">
        {sharedDefs}
        <ellipse cx="40" cy="64" rx="26" ry="4.5" fill="rgba(0,0,0,0.2)" />
        {[0, 1, 2, 3].map((i) => renderDisc(48, 58 - i * 5.5, 14, 4.8, 4.8, `200-r-${i}`))}
        {renderCrownCoin(29, 41, 18)}
      </svg>
    );
  }

  // 100 Gold Coins default
  return (
    <svg width={size} height={size} viewBox="0 0 80 72" fill="none" className={className} aria-hidden="true">
      {sharedDefs}
      <ellipse cx="40" cy="64" rx="24" ry="4.5" fill="rgba(0,0,0,0.2)" />
      {[0, 1].map((i) => renderDisc(49, 59 - i * 5.5, 13, 4.5, 4.6, `100-r-${i}`))}
      {renderCrownCoin(32, 40, 19)}
    </svg>
  );
};
