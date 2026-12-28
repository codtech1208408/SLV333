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

  if (pathname.startsWith('/admin')) {
    return <AdminPanel />;
  }

  if (pathname.startsWith('/app')) {
    return <SlvApp />;
  }
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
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
