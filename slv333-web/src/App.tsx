import { useState, useEffect } from 'react';
import type { LanguageCode, PageRoute } from './types';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { MobileDrawer } from './components/MobileDrawer';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { DownloadPage } from './pages/DownloadPage';
import { AboutPage } from './pages/AboutPage';
import { OffersPage } from './pages/OffersPage';
import { SlvApp } from './app/SlvApp';
import { AdminPanel } from './admin/AdminPanel';

export function App() {
  const pathname =
    typeof window !== 'undefined' ? window.location.pathname.toLowerCase() : '';
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const seoMap: Record<string, { title: string; desc: string; canonical: string; robots: string }> = {
      admin: {
        title: 'SLV333 Admin Control Panel',
        desc: 'SLV333 Administration Portal',
        canonical: 'https://slv333.in/admin',
        robots: 'noindex, nofollow',
      },
      app: {
        title: 'SLV333 App — Live Matka Markets, Charts & Wallet',
        desc: 'Open the SLV333 web app for live Kalyan, Sridevi, Milan, Rajdhani markets, Jodi & Panel charts, and instant wallet access.',
        canonical: 'https://slv333.in/app',
        robots: 'index, follow',
      },
      download: {
        title: 'Download SLV333 App — Install on Mobile & Desktop',
        desc: 'Install the official SLV333 app on Android, iOS, or Desktop for instant Matka results and fast access.',
        canonical: 'https://slv333.in/download',
        robots: 'index, follow',
      },
      about: {
        title: 'About SLV333 — Trusted Online Matka Platform',
        desc: 'Learn about SLV333, our fair play standards, live market coverage, and 24x7 support.',
        canonical: 'https://slv333.in/about',
        robots: 'index, follow',
      },
      offers: {
        title: 'SLV333 Offers — Welcome Bonus & Referral Rewards',
        desc: 'Explore SLV333 signup bonuses, deposit offers, and Refer & Earn rewards.',
        canonical: 'https://slv333.in/offers',
        robots: 'index, follow',
      },
      home: {
        title: 'SLV333 — Play Matka Online | Fast, Secure & Trusted',
        desc: "SLV333 — India's trusted online Matka platform. Live Kalyan, Sridevi, Milan, Rajdhani results, historical charts from 2011, and instant withdrawals.",
        canonical: 'https://slv333.in/',
        robots: 'index, follow',
      },
    };
    const key = pathname.startsWith('/admin')
      ? 'admin'
      : pathname.startsWith('/app')
        ? 'app'
        : currentPage;
    const cfg = seoMap[key] || seoMap.home;
    document.title = cfg.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', cfg.desc);
    const robotsEl = document.querySelector('meta[name="robots"]');
    if (robotsEl) robotsEl.setAttribute('content', cfg.robots);
    const canonEl = document.querySelector('link[rel="canonical"]');
    if (canonEl) canonEl.setAttribute('href', cfg.canonical);
  }, [pathname, currentPage]);

  if (pathname.startsWith('/admin')) {
    return <AdminPanel />;
  }

  if (pathname.startsWith('/app')) {
    return <SlvApp />;
  }
  const [language, setLanguage] = useState<LanguageCode>('English');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const targets = document.querySelectorAll('.reveal-on-scroll');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentPage]);

  const handleNavigate = (page: PageRoute) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLanguageChange = (lang: LanguageCode) => {
    setLanguage(lang);
    showNotice(`Language switched to ${lang} (UI Preview)`);
  };

  return (
    <div className="app-shell">
      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        language={language}
        onLanguageChange={handleLanguageChange}
        onOpenDrawer={() => setDrawerOpen(true)}
      />

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onActionNotice={showNotice}
      />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <main style={{ flex: 1 }}>
        {currentPage === 'home' && (
          <HomePage onNavigate={handleNavigate} onActionNotice={showNotice} />
        )}
        {currentPage === 'download' && (
          <DownloadPage onActionNotice={showNotice} />
        )}
        {currentPage === 'about' && <AboutPage onActionNotice={showNotice} />}
        {currentPage === 'offers' && <OffersPage onActionNotice={showNotice} />}
      </main>

      <Footer onNavigate={handleNavigate} />

      <BottomNav currentPage={currentPage} onNavigate={handleNavigate} />
    </div>
  );
}

export default App;
