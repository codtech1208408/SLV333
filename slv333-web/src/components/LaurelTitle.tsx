import React from 'react';

interface LaurelSvgProps {
  flip?: boolean;
  color?: string;
}

const LaurelSvg: React.FC<LaurelSvgProps> = ({ flip = false, color = '#f5ad16' }) => (
  <svg
    width="28"
    height="46"
    viewBox="0 0 36 60"
    fill="none"
    style={{
      transform: flip ? 'scaleX(-1)' : undefined,
      flexShrink: 0,
    }}
    aria-hidden="true"
  >
    <path
      d="M28 54C16 45 10 31 13 10"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <ellipse cx="10" cy="14" rx="4.5" ry="2.4" transform="rotate(-35 10 14)" fill={color} />
    <ellipse cx="8" cy="23" rx="5" ry="2.5" transform="rotate(-25 8 23)" fill={color} />
    <ellipse cx="9" cy="32" rx="5" ry="2.5" transform="rotate(-10 9 32)" fill={color} />
    <ellipse cx="13" cy="41" rx="5" ry="2.5" transform="rotate(10 13 41)" fill={color} />
    <ellipse cx="19" cy="49" rx="4.8" ry="2.4" transform="rotate(28 19 49)" fill={color} />
    <ellipse cx="17" cy="18" rx="4.2" ry="2.2" transform="rotate(30 17 18)" fill={color} />
    <ellipse cx="16" cy="27" rx="4.5" ry="2.3" transform="rotate(35 16 27)" fill={color} />
    <ellipse cx="18" cy="36" rx="4.5" ry="2.3" transform="rotate(42 18 36)" fill={color} />
  </svg>
);

interface LaurelTitleProps {
  children: React.ReactNode;
  subtitle?: string;
  theme?: 'dark' | 'light';
}

export const LaurelTitle: React.FC<LaurelTitleProps> = ({
  children,
  subtitle,
  theme = 'light',
}) => {
  const leafColor = theme === 'dark' ? '#ffd046' : '#e08d00';
  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
        }}
      >
        <LaurelSvg color={leafColor} />
        <div>{children}</div>
        <LaurelSvg flip color={leafColor} />
      </div>
      {subtitle && (
        <p
          style={{
            marginTop: '6px',
            fontSize: '14px',
            color: theme === 'dark' ? '#fde8c8' : 'var(--text-body)',
            fontWeight: 500,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
