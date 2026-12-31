import React, { useState } from 'react';
import {
  Wallet,
  ArrowDownToLine,
  Gift,
  BarChart3,
  Headphones,
  Crown,
  Star,
  Trophy,
  Clock,
  Play,
  TrendingUp,
  CalendarDays,
  Coins,
  FileText,
  Megaphone,
  History,
} from 'lucide-react';
import type { AppLanguage, AppRoute, MarketItem } from '../types';
import { ALL_MARKETS, APP_TRANSLATIONS, JACKPOT_SLOTS, STARLINE_SLOTS } from '../data/mockData';

interface AppHomeProps {
  language: AppLanguage;
  markets?: MarketItem[];
  sliderImages?: Array<{ title?: string; imageUrl: string; active?: boolean }>;
  onNavigate: (route: AppRoute) => void;
  onSelectMarket: (market: MarketItem) => void;
  onSelectChart?: (market: MarketItem) => void;
}

const MarketThumb: React.FC<{ marketId: string }> = ({ marketId }) => {
  const src =
    marketId === 'kalyan'
      ? '/thumb-kalyan.jpg'
      : marketId === 'milan-day'
        ? '/thumb-milan.jpg'
        : '/thumb-rajdhani.jpg';

  return (
    <div
      style={{
        width: '66px',
        height: '56px',
        borderRadius: '10px',
        flexShrink: 0,
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid rgba(117, 11, 11, 0.2)',
      }}
    >
      <img
        src={src}
        alt={marketId}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'left bottom',
          transform: 'scale(1.16)',
          display: 'block',
        }}
      />
    </div>
  );
};

const MARKET_SEQUENCE = [
  'sita morning',
  'sridevi day',
  'time bazar',
  'madhur day',
  'rajdhani day',
  'milan day',
  'supreme day',
  'kalyan',
  'sridevi night',
  'madhur night',
  'supreme night',
  'milan night',
  'rajdhani night',
  'kalyan night',
  'main bazar',
];

function parseTimeMinutes(t: string): number {
  const m = String(t || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return 9999;
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const ap = (m[3] || '').toUpperCase();
  if (ap === 'PM' && hh < 12) hh += 12;
  if (ap === 'AM' && hh === 12) hh = 0;
  return hh * 60 + mm;
}

function getMarketOrderIndex(name: string, openTime?: string): number {
  const norm = name
    .toLowerCase()
    .replace(/sitha/g, 'sita')
    .replace(/madur/g, 'madhur')
    .replace(/razadani|rajadani/g, 'rajdhani')
    .replace(/supreem/g, 'supreme')
    .replace(/kalyani/g, 'kalyan')
    .trim();

  if (norm === 'main bazar') return 9999;

  const normalized =
    norm === 'kalyan day'
      ? 'kalyan'
      : norm === 'sridevi'
      ? 'sridevi day'
      : norm;
  const exactIdx = MARKET_SEQUENCE.indexOf(normalized);
  if (exactIdx !== -1) return exactIdx;

  // Place any extra morning/day markets before Night Markets, and never after Main Bazar
  const openMins = parseTimeMinutes(openTime || '');
  if (norm.includes('morning') || openMins < 17 * 60) return 0.5;
  return 500;
}

function getIstMinutesNow(): number {
  const istStr = new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });
  const [hh, mm] = istStr.split(':').map(Number);
  return (hh || 0) * 60 + (mm || 0);
}

export const AppHome: React.FC<AppHomeProps> = ({
  language,
  markets = ALL_MARKETS,
  sliderImages = [],
  onNavigate,
  onSelectMarket,
  onSelectChart,
}) => {
  const t = APP_TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'Main Market' | 'Starline' | 'Jackpot'>('Main Market');
  const activeSlides = sliderImages.filter((s) => s.active !== false && s.imageUrl);
  const [slideIdx, setSlideIdx] = useState(0);
  const [nowMinutes, setNowMinutes] = useState<number>(() => getIstMinutesNow());

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMinutes(getIstMinutesNow());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  React.useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % activeSlides.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [activeSlides.length]);

  const mainMarkets = markets
    .filter((m) => !m.type || m.type === 'Main Market')
    .slice()
    .sort((a, b) => {
      const idxA = getMarketOrderIndex(a.name, a.openTime);
      const idxB = getMarketOrderIndex(b.name, b.openTime);
      if (idxA !== idxB) return idxA - idxB;
      return parseTimeMinutes(a.openTime) - parseTimeMinutes(b.openTime);
    });

  return (
    <div style={{ paddingBottom: '8px' }}>
      {/* Hero Banner / Dynamic Image Slider */}
      <section style={{ position: 'relative', borderBottom: '1px solid rgba(255, 208, 70, 0.25)' }}>
        {activeSlides.length > 0 ? (
          <>
            <img
              src={activeSlides[slideIdx % activeSlides.length].imageUrl}
              alt={activeSlides[slideIdx % activeSlides.length].title || 'SLV333 Banner'}
              style={{ width: '100%', height: '140px', objectFit: 'cover', display: 'block' }}
            />
            {activeSlides.length > 1 && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '6px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  display: 'flex',
                  gap: '5px',
                }}
              >
                {activeSlides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    aria-label={`Slide ${i + 1}`}
                    style={{
                      width: i === slideIdx % activeSlides.length ? '16px' : '7px',
                      height: '7px',
                      borderRadius: '9999px',
                      background: i === slideIdx % activeSlides.length ? '#ffd046' : 'rgba(255,255,255,0.55)',
                      transition: 'all 0.2s',
                    }}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <img
            src="/hero-strip-bg.jpg"
            alt="Welcome to SLV333 - India's Trusted Matka Platform"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        )}
      </section>

      {/* 5 Quick Action Tiles */}
      <div className="app-quick-5">
        {[
          { label: 'Add Fund', Icon: Wallet, route: 'funds' as AppRoute },
          { label: 'Withdraw', Icon: ArrowDownToLine, route: 'funds' as AppRoute },
          { label: 'Refer & Earn', Icon: Gift, route: 'refer' as AppRoute },
          { label: 'Charts', Icon: BarChart3, route: 'charts' as AppRoute },
          { label: 'Support', Icon: Headphones, route: 'support' as AppRoute },
        ].map(({ label, Icon, route }) => (
          <button
            key={label}
            type="button"
            className="app-quick-tile"
            onClick={() => onNavigate(route)}
          >
            <Icon size={21} color="#a51414" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Segmented Tabs: Main Market / Starline / Jackpot */}
      <div className="app-seg-tabs" style={{ marginTop: '12px' }}>
        <button
          type="button"
          className={`app-seg-tab ${activeTab === 'Main Market' ? 'active' : ''}`}
          onClick={() => setActiveTab('Main Market')}
        >
          <Crown size={14} />
          <span>{t.mainMarket}</span>
        </button>
        <button
          type="button"
          className={`app-seg-tab ${activeTab === 'Starline' ? 'active' : ''}`}
          onClick={() => setActiveTab('Starline')}
        >
          <Star size={14} />
          <span>{t.starline}</span>
        </button>
        <button
          type="button"
          className={`app-seg-tab ${activeTab === 'Jackpot' ? 'active' : ''}`}
          onClick={() => setActiveTab('Jackpot')}
        >
          <Trophy size={14} />
          <span>{t.jackpot}</span>
        </button>
      </div>

      {/* Today's Markets Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px 5px',
        }}
      >
        <h2 style={{ fontSize: '15.5px', fontWeight: 800, color: '#ffffff' }}>
          {activeTab === 'Main Market'
            ? t.todaysMarkets
            : activeTab === 'Starline'
              ? 'Starline Hourly Markets'
              : 'Jackpot Jodi 1–100'}
        </h2>
      </div>

      {/* Market Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '0 12px' }}>
        {activeTab === 'Main Market' &&
          mainMarkets.map((market) => {
            const closeMins = parseTimeMinutes(market.closeTime);
            const isClosedForToday = closeMins < 9999 && nowMinutes >= closeMins;
            return (
            <div
              key={market.id}
              className="app-cream-card"
              style={{ padding: '7px 9px', display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}
            >
              <MarketThumb marketId={market.id} />

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '4px',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '13.5px', color: '#3d0808', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {market.name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    <span style={{ fontWeight: 900, fontSize: '12.5px', color: '#b91c1c', whiteSpace: 'nowrap' }}>
                      {market.latestResult}
                    </span>
                    <button
                      type="button"
                      className="app-chart-btn"
                      style={{ padding: '3px 7px', fontSize: '10px' }}
                      onClick={() => {
                        if (onSelectChart) onSelectChart(market);
                        else onNavigate('charts');
                      }}
                    >
                      <TrendingUp size={10} /> {t.chart}
                    </button>
                  </div>
                </div>

                <div style={{ fontSize: '10.5px', color: '#7b604d', marginBottom: '3px' }}>
                  {market.categoriesLabel}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                  }}
                >
                  <div style={{ fontSize: '9.5px', color: '#15803d', fontWeight: 600, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1px 6px', minWidth: 0, flex: 1, lineHeight: 1.25 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', whiteSpace: 'nowrap' }}>
                      <Clock size={10} /> Open: {market.openTime}
                    </span>
                    <span style={{ color: '#b91c1c', whiteSpace: 'nowrap' }}>Close: {market.closeTime}</span>
                  </div>

                  {isClosedForToday ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', flexShrink: 0 }}>
                      <button
                        type="button"
                        disabled
                        className="app-play-btn"
                        style={{
                          padding: '4px 9px',
                          fontSize: '10.5px',
                          whiteSpace: 'nowrap',
                          opacity: 0.45,
                          cursor: 'not-allowed',
                          filter: 'grayscale(40%)',
                        }}
                      >
                        <Play size={10} fill="#fff" /> {t.playNow}
                      </button>
                      <span style={{ fontSize: '9px', fontWeight: 800, color: '#b91c1c', whiteSpace: 'nowrap' }}>
                        Closed for Today
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="app-play-btn"
                      style={{ padding: '4px 9px', fontSize: '10.5px', flexShrink: 0, whiteSpace: 'nowrap' }}
                      onClick={() => onSelectMarket(market)}
                    >
                      <Play size={10} fill="#fff" /> {t.playNow}
                    </button>
                  )}
                </div>
              </div>
            </div>
            );
          })}

        {activeTab === 'Starline' &&
          STARLINE_SLOTS.slice(0, 3).map((slot) => (
            <div
              key={slot.id}
              className="app-cream-card"
              style={{
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div>
                <div style={{ fontWeight: 800, fontSize: '14.5px', color: '#3d0808' }}>
                  {slot.name}
                </div>
                <div style={{ fontSize: '11px', color: '#7b604d' }}>
                  Single Digit • Panna • Result: <strong style={{ color: '#b91c1c' }}>{slot.result}</strong>
                </div>
              </div>
              <button
                type="button"
                className="app-play-btn"
                onClick={() => onNavigate('starline')}
              >
                <Play size={11} fill="#fff" /> Open
              </button>
            </div>
          ))}

        {activeTab === 'Jackpot' &&
          JACKPOT_SLOTS.slice(0, 3).map((slot) => (
            <div
              key={slot.id}
              className="app-cream-card"
              style={{
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div>
                <div style={{ fontWeight: 800, fontSize: '14.5px', color: '#3d0808' }}>
                  {slot.name}
                </div>
                <div style={{ fontSize: '11px', color: '#7b604d' }}>
                  Jodi 1–100 • Result: <strong style={{ color: '#b91c1c' }}>{slot.result}</strong>
                </div>
              </div>
              <button
                type="button"
                className="app-play-btn"
                onClick={() => onNavigate('jackpot')}
              >
                <Play size={11} fill="#fff" /> Open
              </button>
            </div>
          ))}
      </div>

      {/* Bottom 5 Dark Maroon Shortcut Tiles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '5px',
          padding: '7px 12px 0',
        }}
      >
        {[
          { label: 'Time Table', Icon: CalendarDays, route: 'timetable' as AppRoute },
          { label: 'Game Rate', Icon: Coins, route: 'game-rate' as AppRoute },
          { label: 'Rules', Icon: FileText, route: 'rules' as AppRoute },
          { label: 'Notice Board', Icon: Megaphone, route: 'rules' as AppRoute },
          { label: 'Result History', Icon: History, route: 'charts' as AppRoute },
        ].map(({ label, Icon, route }) => (
          <button
            key={label}
            type="button"
            className="app-dark-tile"
            onClick={() => onNavigate(route)}
          >
            <Icon size={20} color="#ffd046" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
