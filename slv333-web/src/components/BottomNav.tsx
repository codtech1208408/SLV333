import React from 'react';
import { Home, Download, Info, Gift } from 'lucide-react';
import type { PageRoute } from '../types';

interface BottomNavProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

const ITEMS: { id: PageRoute; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'download', label: 'Download', Icon: Download },
  { id: 'about', label: 'About Us', Icon: Info },
  { id: 'offers', label: 'Offers', Icon: Gift },
];

export const BottomNav: React.FC<BottomNavProps> = ({ currentPage, onNavigate }) => {
  return (
    <nav className="bottom-nav" aria-label="Mobile Navigation">
      {ITEMS.map(({ id, label, Icon }) => {
        const active = currentPage === id;
        return (
          <button
            key={id}
            type="button"
            className={`bottom-nav-item ${active ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
};
