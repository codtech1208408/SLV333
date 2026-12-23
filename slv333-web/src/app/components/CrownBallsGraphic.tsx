import React from 'react';

export const CrownBallsGraphic: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const width = compact ? 92 : 122;

  return (
    <div
      className="animate-float"
      style={{
        width,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <img
        src="/crown-balls.png"
        alt="SLV333 Crown and 5 7 3 Balls"
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          WebkitMaskImage:
            'radial-gradient(ellipse 88% 84% at 50% 52%, black 58%, transparent 96%)',
          maskImage:
            'radial-gradient(ellipse 88% 84% at 50% 52%, black 58%, transparent 96%)',
        }}
      />
    </div>
  );
};
