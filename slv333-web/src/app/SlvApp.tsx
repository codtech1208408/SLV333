import React, { useEffect, useState } from 'react';
import './styles/app.css';
import type { AppLanguage, AppRoute, GameCategoryItem, MarketItem } from './types';
import { ALL_MARKETS } from './data/mockData';
import { CategoryPlayView } from './components/CategoryPlayView';
import { AppHeader } from './components/AppHeader';
import { AppBottomNav } from './components/AppBottomNav';
import { AppDrawer } from './components/AppDrawer';
import { AuthScreens, SplashScreen } from './components/AuthScreens';
import { AppHome } from './pages/AppHome';
import {
  AllMarketsPage,
  GameCategoriesGrid,
  MarketDetailsPage,
} from './pages/AppMarkets';
import { AppJackpotPage, AppStarlinePage } from './pages/AppStarlineJackpot';
import { MyBidsPage, PassbookPage } from './pages/AppActivity';
import { AppFundsPage } from './pages/AppFunds';
import {
  CustomerSupportPage,
  GameRateInfoPage,
  NoticeBoardRulesPage,
  NotificationsPage,
  ReferEarnPage,
  ResultChartsPage,
  TimeTablePage,
} from './pages/AppInfoPages';
import { AppAccountPage } from './pages/AppAccount';
import { ArrowLeft } from 'lucide-react';

export const SlvApp: React.FC = () => {
  const [stage, setStage] = useState<'splash' | 'auth' | 'app'>('splash');
  const [route, setRoute] = useState<AppRoute>('home');
  const [language, setLanguage] = useState<AppLanguage>('English');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedMarket, setSelectedMarket] = useState<MarketItem>(ALL_MARKETS[0]);
  const [activeCategory, setActiveCategory] = useState<GameCategoryItem | null>(null);
  const [userName, setUserName] = useState('Sathyanarayana N');
  const [userPhone, setUserPhone] = useState('+91 8519821491');
  const [toast, setToast] = useState<string | null>(null);

  const walletBalance = '₹0.00';
  const referralCode = 'P695726';

  useEffect(() => {
    if (stage !== 'splash') return;
    const t = window.setTimeout(() => setStage('app'), 1600);
    return () => window.clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const scrollRef = React.useRef<HTMLElement>(null);

  const navigate = (next: AppRoute) => {
    setRoute(next);
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (stage === 'splash') {
    return <SplashScreen onSkip={() => setStage('app')} />;
  }

  if (stage === 'auth') {
    return (
      <AuthScreens
        onSuccess={(u) => {
          setUserName(u.name);
          setUserPhone(u.phone);
          setStage('app');
          setToast(`Welcome, ${u.name}!`);
        }}
      />
    );
  }

  return (
    <div className="slv-app-backdrop">
      <div className="slv-app-shell">
        <AppHeader
          onOpenDrawer={() => setDrawerOpen(true)}
          onNavigate={navigate}
          language={language}
          onLanguageChange={(l) => {
            setLanguage(l);
            setToast(`Language switched to ${l}`);
          }}
          walletBalance={walletBalance}
        />

        <AppDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          onNavigate={navigate}
          userName={userName}
          userPhone={userPhone}
          walletBalance={walletBalance}
          referralCode={referralCode}
          unreadNotifications={3}
          language={language}
          onLanguageChange={(l) => {
            setLanguage(l);
            setToast(`Language switched to ${l}`);
          }}
          onLogout={() => {
            setStage('auth');
            setToast('Signed out');
          }}
          onToast={(m) => setToast(m)}
        />

        {toast && (
          <div className="toast-banner" role="status" aria-live="polite">
            {toast}
          </div>
        )}

        <main ref={scrollRef} className="slv-app-scroll">
          {route === 'home' && (
            <AppHome
              language={language}
              onNavigate={navigate}
              onSelectMarket={(m) => {
                setSelectedMarket(m);
                navigate('market-details');
              }}
            />
          )}

          {route === 'markets' && (
            <AllMarketsPage
              onNavigate={navigate}
              onSelectMarket={(m) => {
                setSelectedMarket(m);
                navigate('market-details');
              }}
            />
          )}

          {route === 'market-details' && (
            <MarketDetailsPage
              market={selectedMarket}
              language={language}
              onLanguageChange={setLanguage}
              onBack={() => navigate('markets')}
              onNavigate={navigate}
              onToast={(m) => setToast(m)}
            />
          )}

          {route === 'categories' && (
            <div style={{ padding: '14px 12px 24px' }}>
              <button
                type="button"
                onClick={() => navigate('markets')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#ffe484',
                  fontSize: '13px',
                  fontWeight: 700,
                  marginBottom: '12px',
                }}
              >
                <ArrowLeft size={16} /> Back to Markets
              </button>
              <h1 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '4px' }}>
                Game Categories
              </h1>
              <p style={{ fontSize: '12px', color: '#fde8c8', marginBottom: '14px' }}>
                All 16 categories — informational &amp; free-play simulation only.
              </p>
              <GameCategoriesGrid
                onSelectCategory={(c) => {
                  setSelectedMarket(ALL_MARKETS[0]);
                  setActiveCategory(c);
                }}
              />
              {activeCategory && (
                <CategoryPlayView
                  category={activeCategory}
                  market={selectedMarket}
                  language={language}
                  onLanguageChange={setLanguage}
                  onClose={() => setActiveCategory(null)}
                  onToast={(m) => setToast(m)}
                />
              )}
            </div>
          )}

          {route === 'starline' && <AppStarlinePage onToast={(m) => setToast(m)} />}
          {route === 'jackpot' && <AppJackpotPage onToast={(m) => setToast(m)} />}
          {route === 'my-bids' && <MyBidsPage onToast={(m) => setToast(m)} />}
          {route === 'passbook' && <PassbookPage walletBalance={walletBalance} />}
          {route === 'funds' && (
            <AppFundsPage
              walletBalance={walletBalance}
              onNavigate={navigate}
              onToast={(m) => setToast(m)}
            />
          )}
          {route === 'refer' && (
            <ReferEarnPage referralCode={referralCode} onToast={(m) => setToast(m)} />
          )}
          {route === 'charts' && <ResultChartsPage />}
          {route === 'game-rate' && <GameRateInfoPage />}
          {route === 'timetable' && <TimeTablePage />}
          {route === 'rules' && <NoticeBoardRulesPage />}
          {route === 'notifications' && (
            <NotificationsPage onToast={(m) => setToast(m)} />
          )}
          {route === 'support' && (
            <CustomerSupportPage
              language={language}
              onLanguageChange={setLanguage}
              onToast={(m) => setToast(m)}
            />
          )}
          {route === 'account' && (
            <AppAccountPage
              userName={userName}
              userPhone={userPhone}
              walletBalance={walletBalance}
              referralCode={referralCode}
              language={language}
              onLanguageChange={(l) => {
                setLanguage(l);
                setToast(`Language switched to ${l}`);
              }}
              onUpdateProfile={(name) => setUserName(name)}
              onNavigate={navigate}
              onLogout={() => {
                setStage('auth');
                setToast('Signed out');
              }}
              onToast={(m) => setToast(m)}
            />
          )}
        </main>

        <AppBottomNav
          currentRoute={route}
          onNavigate={navigate}
          language={language}
        />
      </div>
    </div>
  );
};
