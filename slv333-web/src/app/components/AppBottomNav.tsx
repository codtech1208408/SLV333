import React from 'react';
import { Home, Ticket, BookOpen, Wallet, User } from 'lucide-react';
import type { AppLanguage, AppRoute } from '../types';
import { APP_TRANSLATIONS } from '../data/mockData';

interface AppBottomNavProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  language: AppLanguage;
}

export const AppBottomNav: React.FC<AppBottomNavProps> = ({
  currentRoute,
  onNavigate,
  language,
}) => {
  const t = APP_TRANSLATIONS[language];

  const items: { id: AppRoute; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
    { id: 'home', label: t.home, Icon: Home },
    { id: 'my-bids', label: t.myBids, Icon: Ticket },
    { id: 'passbook', label: t.passbook, Icon: BookOpen },
    { id: 'funds', label: t.funds, Icon: Wallet },
    { id: 'account', label: t.account, Icon: User },
  ];

  return (
    <nav className="app-bottom-nav" aria-label="App Bottom Navigation">
      {items.map(({ id, label, Icon }) => {
        const active = currentRoute === id;
        return (
          <button
            key={id}
            type="button"
            className={`app-bottom-item ${active ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
          >
            <Icon size={19} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
};
