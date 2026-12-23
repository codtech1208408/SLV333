import React, { useState } from 'react';
import {
  Search,
  Clock,
  TrendingUp,
  Play,
  ArrowLeft,
  Hash,
  LayoutGrid,
  Bell,
  Info,
} from 'lucide-react';
import type { AppRoute, GameCategoryItem, MarketItem } from '../types';
import { ALL_MARKETS, GAME_CATEGORIES } from '../data/mockData';

interface AllMarketsPageProps {
  onSelectMarket: (m: MarketItem) => void;
  onNavigate: (r: AppRoute) => void;
}

export const AllMarketsPage: React.FC<AllMarketsPageProps> = ({
  onSelectMarket,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | 'Open' | 'Closed'>('All');

  const filtered = ALL_MARKETS.filter((m) => {
    const matchText = m.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filter === 'All' || m.status === filter;
    return matchText && matchStatus;
  });

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 800 }}>All Matka Markets</h1>
          <p style={{ fontSize: '12px', color: '#fde8c8' }}>
            {ALL_MARKETS.length} Markets • Live Timings &amp; Results
          </p>
        </div>
        <button
          type="button"
          className="app-filter-pill active"
          onClick={() => onNavigate('categories')}
        >
          16 Categories
        </button>
      </div>

      <div style={{ position: 'relative', marginBottom: '10px' }}>
        <Search size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
        <input
          className="app-input"
          style={{ paddingLeft: '36px' }}
          placeholder="Search Kalyan, Milan, Rajdhani, Sridevi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        {(['All', 'Open', 'Closed'] as const).map((st) => (
          <button
            key={st}
            type="button"
            className={`app-filter-pill ${filter === st ? 'active' : ''}`}
            onClick={() => setFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {filtered.map((m) => (
          <div key={m.id} className="app-cream-card" style={{ padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '15px' }}>{m.name}</div>
                <div style={{ fontSize: '11px', color: '#7b604d' }}>
                  Prev: {m.previousResult} • {m.type}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 900, fontSize: '15px', color: '#b91c1c' }}>
                  {m.latestResult}
                </div>
                <span className={m.status === 'Open' ? 'status-pill-green' : 'status-pill-red'}>
                  {m.status}
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '8px',
                paddingTop: '8px',
                borderTop: '1px solid #f0dec0',
              }}
            >
              <span style={{ fontSize: '11px', color: '#523b2c', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} color="#15803d" /> {m.openTime} – {m.closeTime}
              </span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="app-chart-btn"
                  onClick={() => onNavigate('charts')}
                >
                  <TrendingUp size={12} /> Chart
                </button>
                <button
                  type="button"
                  className="app-play-btn"
                  onClick={() => onSelectMarket(m)}
                >
                  <Play size={11} fill="#fff" /> Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface GameCategoriesSectionProps {
  onSelectCategory: (cat: GameCategoryItem) => void;
}

export const GameCategoriesGrid: React.FC<GameCategoriesSectionProps> = ({
  onSelectCategory,
}) => (
  <div className="app-cat-grid">
    {GAME_CATEGORIES.map((cat) => (
      <button
        key={cat.id}
        type="button"
        className="app-cat-card"
        onClick={() => onSelectCategory(cat)}
      >
        <div className="app-cat-icon">
          {cat.iconType === 'hash' ? <Hash size={20} /> : <LayoutGrid size={20} />}
        </div>
        <div style={{ fontSize: '13px', fontWeight: 700 }}>{cat.name}</div>
      </button>
    ))}
  </div>
);

interface MarketDetailsPageProps {
  market: MarketItem;
  onBack: () => void;
  onNavigate: (r: AppRoute) => void;
  onToast: (msg: string) => void;
}

export const MarketDetailsPage: React.FC<MarketDetailsPageProps> = ({
  market,
  onBack,
  onNavigate,
  onToast,
}) => {
  const [notifyOn, setNotifyOn] = useState(true);
  const [selectedCat, setSelectedCat] = useState<GameCategoryItem | null>(null);
  const [simDigit, setSimDigit] = useState('');
  const [simPoints, setSimPoints] = useState('100');

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <button
        type="button"
        onClick={onBack}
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

      <div className="app-cream-card" style={{ padding: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 800 }}>{market.name}</h1>
          <span className={market.status === 'Open' ? 'status-pill-green' : 'status-pill-red'}>
            {market.status}
          </span>
        </div>
        <p style={{ fontSize: '12.5px', color: '#523b2c', marginBottom: '10px' }}>
          {market.description}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px',
            background: '#fff3da',
            padding: '10px',
            borderRadius: '12px',
            marginBottom: '10px',
          }}
        >
          <div>
            <div style={{ fontSize: '10.5px', color: '#7b604d' }}>Published Result</div>
            <div style={{ fontSize: '17px', fontWeight: 900, color: '#b91c1c' }}>
              {market.latestResult}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10.5px', color: '#7b604d' }}>Previous Result</div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#3d0808' }}>
              {market.previousResult}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '12px' }}>
          <span>Open: <strong>{market.openTime}</strong></span>
          <span>Close: <strong>{market.closeTime}</strong></span>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            className="app-chart-btn"
            onClick={() => onNavigate('charts')}
          >
            <TrendingUp size={13} /> View Result Chart
          </button>
          <button
            type="button"
            onClick={() => {
              setNotifyOn((p) => !p);
              onToast(`Notifications ${!notifyOn ? 'enabled' : 'muted'} for ${market.name}`);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '12px',
              fontWeight: 700,
              color: notifyOn ? '#15803d' : '#7b604d',
            }}
          >
            <Bell size={14} /> {notifyOn ? 'Alerts On' : 'Alerts Off'}
          </button>
        </div>
      </div>

      {/* Game Categories Grid (matching user's screenshot) */}
      <h2 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '4px' }}>
        Game Categories
      </h2>
      <p style={{ fontSize: '11.5px', color: '#fde8c8', marginBottom: '12px' }}>
        Free-play simulation &amp; informational categories (no real-money wagering).
      </p>

      <GameCategoriesGrid onSelectCategory={(cat) => setSelectedCat(cat)} />

      {/* Rules */}
      <div className="app-cream-card" style={{ padding: '14px', marginTop: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, fontSize: '14px', marginBottom: '6px' }}>
          <Info size={16} color="#b91c1c" /> Market Rules &amp; Timetable
        </div>
        <ul style={{ paddingLeft: '18px', fontSize: '12px', color: '#523b2c', lineHeight: 1.6 }}>
          <li>Results are published daily at {market.openTime} (Open) and {market.closeTime} (Close).</li>
          <li>Only verified results from the admin panel appear in charts.</li>
          <li>Categories are provided for informational &amp; free-play simulation only.</li>
        </ul>
      </div>

      {/* Free-Play Simulation Modal */}
      {selectedCat && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 110,
            background: 'rgba(15, 2, 2, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
          onClick={() => setSelectedCat(null)}
        >
          <div
            className="app-cream-card"
            style={{ width: '100%', maxWidth: '380px', padding: '18px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '4px' }}>
              {selectedCat.name} — {market.name}
            </h3>
            <p style={{ fontSize: '12px', color: '#7b604d', marginBottom: '12px' }}>
              {selectedCat.description} (Rate: {selectedCat.rate} • Free-Play Simulation)
            </p>
            <input
              className="app-input"
              placeholder="Enter Digit / Panna (e.g. 4 or 128)"
              value={simDigit}
              onChange={(e) => setSimDigit(e.target.value)}
              style={{ marginBottom: '10px' }}
            />
            <input
              className="app-input"
              placeholder="Simulation Points"
              value={simPoints}
              onChange={(e) => setSimPoints(e.target.value.replace(/\D/g, ''))}
              style={{ marginBottom: '14px' }}
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setSelectedCat(null)}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '9999px',
                  border: '1px solid #d6b680',
                  fontWeight: 700,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="gold-gradient"
                onClick={() => {
                  onToast(
                    `Simulated ${selectedCat.name} (${simDigit || 'Demo'}) on ${market.name}`
                  );
                  setSelectedCat(null);
                  setSimDigit('');
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '9999px',
                  fontWeight: 800,
                }}
              >
                Simulate Play
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
