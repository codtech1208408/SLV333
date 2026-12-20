import React from 'react';
import { Diamond, Link2, Star, Layers, Hash, ChevronRight } from 'lucide-react';
import type { GameRateItem } from '../types';

interface GameRateCardProps {
  item: GameRateItem;
  variant?: 'compact' | 'detailed';
  onClick?: () => void;
}

const renderIcon = (icon: GameRateItem['icon']) => {
  const props = { size: 22, color: '#d96b00', strokeWidth: 2.2 };
  switch (icon) {
    case 'diamond':
      return <Diamond {...props} />;
    case 'link':
      return <Link2 {...props} />;
    case 'star':
      return <Star {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'hash':
      return <Hash {...props} />;
  }
};

export const GameRateCard: React.FC<GameRateCardProps> = ({
  item,
  variant = 'compact',
  onClick,
}) => {
  if (variant === 'detailed') {
    return (
      <div
        className="game-rate-card"
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        style={{ cursor: onClick ? 'pointer' : 'default' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: '#fff0d4',
              border: '1px solid #f4d69e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {renderIcon(item.icon)}
          </div>
          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: '15px',
                color: 'var(--text-dark)',
              }}
            >
              {item.name}
            </div>
            {item.subtitle && (
              <div
                style={{
                  fontSize: '11.5px',
                  color: 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.subtitle}
              </div>
            )}
          </div>
        </div>

        <div className="price-pill">
          <span>{item.rate}</span>
          <ChevronRight size={16} />
        </div>
      </div>
    );
  }

  return (
    <div
      className="game-rate-card"
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: '#fff0d4',
            border: '1px solid #f4d69e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {renderIcon(item.icon)}
        </div>
        <div>
          <div
            style={{
              fontWeight: 700,
              fontSize: '14px',
              color: 'var(--text-dark)',
            }}
          >
            {item.name}
          </div>
          <div
            style={{
              fontWeight: 800,
              fontSize: '16px',
              color: 'var(--text-price)',
            }}
          >
            {item.rate}
          </div>
        </div>
      </div>
      <ChevronRight size={18} color="#d98300" />
    </div>
  );
};
