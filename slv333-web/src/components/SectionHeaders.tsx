import React from 'react';
import { Home } from 'lucide-react';

export const PillHeader: React.FC<{ title: string }> = ({ title }) => (
  <div className="section-pill-header">
    <span className="section-pill-badge">{title}</span>
  </div>
);

export const LinedHeader: React.FC<{
  title: string;
  icon?: React.ReactNode;
}> = ({ title, icon }) => (
  <div className="section-lined-header">
    <span className="line" />
    <h2>
      {icon}
      <span>{title}</span>
    </h2>
    <span className="line" />
  </div>
);

export const HomeSectionBadge: React.FC<{ label?: string }> = ({
  label = 'Home',
}) => (
  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '5px 16px',
        borderRadius: '9999px',
        background: '#fff3d6',
        border: '1px solid #ecd09c',
        color: '#6b120b',
        fontSize: '13px',
        fontWeight: 700,
        boxShadow: '0 2px 8px rgba(89, 7, 7, 0.06)',
      }}
    >
      <Home size={14} color="#8f1111" />
      <span>{label}</span>
    </span>
  </div>
);
