import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'sm',
  className = '',
  onClick,
}) => {
  return (
    <div
      className={`brand-logo-wrap size-${size} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') onClick();
            }
          : undefined
      }
      style={{ cursor: onClick ? 'pointer' : 'default' }}
      aria-label="SLV333 Logo"
    >
      <img
        src="/slv333-logo.png"
        alt="SLV333 Crown Logo"
        className="brand-logo-img"
      />
    </div>
  );
};
