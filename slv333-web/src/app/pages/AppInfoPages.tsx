import React, { useEffect, useRef, useState } from 'react';
import {
  Gift,
  Copy,
  Share2,
  Coins,
  CalendarDays,
  Megaphone,
  Bell,
  Headphones,
  MessageCircle,
  Phone,
  Send,
  Search,
  Trash2,
  ArrowLeft,
} from 'lucide-react';
import {
  ALL_MARKETS,
  APP_LANGUAGES,
  GAME_CATEGORIES,
  RESULT_CHARTS_LIST,
} from '../data/mockData';
import type { AppLanguage, MarketItem, NotificationItem } from '../types';
import { fetchAppSettingsApi, fetchNotificationsApi, fetchResultChartsApi, type LiveChartRecord } from '../services/api';

export const ReferEarnPage: React.FC<{
  referralCode: string;
  referralCount?: number;
  referralEarnings?: number;
  onToast: (msg: string) => void;
}> = ({ referralCode, referralCount = 0, referralEarnings = 0, onToast }) => {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://slv333.in';
  const refLink = `${origin}/app?ref=${referralCode}`;
  const shareText = `Join SLV333 using my referral link and get a welcome bonus! Sign up here: ${refLink} (Code: ${referralCode})`;

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div className="app-hero-banner" style={{ borderRadius: '16px', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', maxWidth: '64%' }}>
          <Gift size={32} color="#ffd046" style={{ flexShrink: 0 }} />
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Refer &amp; Earn</h1>
            <p style={{ fontSize: '11.5px', color: '#fde8c8', lineHeight: 1.35 }}>
              Invite friends &amp; earn bonus rewards when they buy coins
            </p>
          </div>
        </div>
      </div>

      <div className="app-cream-card" style={{ padding: '16px', marginBottom: '12px', textAlign: 'center' }}>
        <div style={{ fontSize: '11px', color: '#7b604d', marginBottom: '4px' }}>
          Your Unique Referral Code
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            background: '#fff0d4',
            border: '1.5px dashed #d97706',
            borderRadius: '12px',
            padding: '8px 18px',
            marginBottom: '12px',
          }}
        >
          <span style={{ fontSize: '20px', fontWeight: 900, color: '#750b0b', letterSpacing: '0.08em' }}>
            {referralCode}
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(referralCode);
              onToast(`Copied referral code ${referralCode}`);
            }}
            style={{ color: '#d97706' }}
            title="Copy referral code"
          >
            <Copy size={18} />
          </button>
        </div>

        <div style={{ fontSize: '11px', color: '#7b604d', marginBottom: '4px' }}>
          Your Referral Link
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            background: '#fffaf0',
            border: '1px solid #e6cca0',
            borderRadius: '10px',
            padding: '8px 10px',
            marginBottom: '12px',
          }}
        >
          <span style={{ fontSize: '11px', color: '#523b2c', wordBreak: 'break-all', textAlign: 'left', flex: 1 }}>
            {refLink}
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(refLink);
              onToast('Referral link copied!');
            }}
            style={{
              background: '#750b0b',
              color: '#ffd046',
              borderRadius: '8px',
              padding: '5px 10px',
              fontSize: '11px',
              fontWeight: 700,
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Copy size={13} /> Copy Link
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <button
            type="button"
            onClick={() => {
              window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
            }}
            style={{
              padding: '10px',
              borderRadius: '12px',
              background: '#169c2c',
              color: '#fff',
              fontWeight: 700,
              fontSize: '12.5px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <MessageCircle size={15} /> WhatsApp
          </button>
          <button
            type="button"
            onClick={() => {
              window.open(
                `https://t.me/share/url?url=${encodeURIComponent(refLink)}&text=${encodeURIComponent(shareText)}`,
                '_blank',
                'noopener,noreferrer'
              );
            }}
            style={{
              padding: '10px',
              borderRadius: '12px',
              background: '#0284c7',
              color: '#fff',
              fontWeight: 700,
              fontSize: '12.5px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <Share2 size={15} /> Telegram
          </button>
        </div>
      </div>

      <div
        className="app-cream-card"
        style={{ padding: '14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}
      >
        <div>
          <div style={{ fontSize: '11px', color: '#7b604d' }}>Total Referrals</div>
          <div style={{ fontSize: '20px', fontWeight: 900 }}>{referralCount} Friends</div>
        </div>
        <div style={{ borderLeft: '1px solid #e6cca0', paddingLeft: '12px' }}>
          <div style={{ fontSize: '11px', color: '#7b604d' }}>Referral Earnings</div>
          <div style={{ fontSize: '20px', fontWeight: 900, color: '#15803d' }}>₹{referralEarnings.toFixed(0)}</div>
        </div>
      </div>

      <div className="app-cream-card" style={{ padding: '14px', fontSize: '12px', lineHeight: 1.6 }}>
        <strong>Referral Instructions:</strong> Share your referral link or code with friends. When your friend signs up using your link/code and completes their first coin purchase, your referral reward is credited directly to your wallet!
      </div>
    </div>
  );
};

const RED_JODIS = new Set([
  '00', '11', '22', '33', '44', '55', '66', '77', '88', '99',
  '05', '50', '16', '61', '27', '72', '38', '83', '49', '94',
]);

function fmtDDMMYYYY(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function fmtYYYYMMDD(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${yyyy}-${mm}-${dd}`;
}

export const ResultChartsPage: React.FC<{
  markets?: MarketItem[];
  initialMarketName?: string;
  onBack?: () => void;
}> = ({ markets = ALL_MARKETS, initialMarketName, onBack }) => {
  const marketNames =
    markets.length > 0
      ? markets.map((m) => m.name)
      : RESULT_CHARTS_LIST.map((r) => r.replace(/ Panel Chart$/i, ''));

  const [selectedMarket, setSelectedMarket] = useState<string>(
    initialMarketName && marketNames.includes(initialMarketName)
      ? initialMarketName
      : marketNames[0] || 'KALYAN'
  );
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [liveCharts, setLiveCharts] = useState<LiveChartRecord[]>([]);
  const [loadingCharts, setLoadingCharts] = useState<boolean>(true);
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialMarketName && marketNames.includes(initialMarketName)) {
      setSelectedMarket(initialMarketName);
    }
  }, [initialMarketName]);

  useEffect(() => {
    setLoadingCharts(true);
    fetchResultChartsApi(selectedMarket, selectedYear)
      .then((charts) => {
        setLiveCharts(charts);
      })
      .catch(() => {})
      .finally(() => {
        setLoadingCharts(false);
      });
  }, [selectedMarket, selectedYear]);

  const years = Array.from({ length: currentYear - 2011 + 1 }, (_, i) => currentYear - i);

  // Build map of live DB results for selected market by YYYY-MM-DD
  const liveByDate = new Map<string, { open: string; jodi: string; close: string }>();
  for (const c of liveCharts) {
    if (c.marketName.toLowerCase() === selectedMarket.toLowerCase()) {
      const parts = String(c.fullResult || '').split('-');
      liveByDate.set(c.resultDate, {
        open: c.openPanna || parts[0] || '***',
        jodi: c.jodi || parts[1] || '**',
        close: c.closePanna || parts[2] || '***',
      });
    }
  }

  // Also overlay current market.latestResult for today
  const activeMarketObj = markets.find((m) => m.name.toLowerCase() === selectedMarket.toLowerCase());
  const todayStr = fmtYYYYMMDD(new Date());
  if (activeMarketObj?.latestResult && !liveByDate.has(todayStr)) {
    const parts = String(activeMarketObj.latestResult).split('-');
    if (parts.length === 3) {
      liveByDate.set(todayStr, { open: parts[0], jodi: parts[1], close: parts[2] });
    }
  }

  // Generate Monday-to-Saturday weeks for the selected year (2011..currentYear)
  const weeks: Array<{
    rangeLabel: string;
    days: Array<{ open: string; jodi: string; close: string }>;
  }> = [];

  const yearStart = new Date(selectedYear, 0, 1);
  const yearEnd = selectedYear === currentYear ? new Date() : new Date(selectedYear, 11, 31);
  // Find first Monday on or after Jan 1
  const cursor = new Date(yearStart);
  const dayOfWeek = cursor.getDay();
  const diffToMon = dayOfWeek === 1 ? 0 : dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
  cursor.setDate(cursor.getDate() + diffToMon);

  while (cursor <= yearEnd) {
    const mon = new Date(cursor);
    const sat = new Date(cursor);
    sat.setDate(sat.getDate() + 5);
    const days: Array<{ open: string; jodi: string; close: string }> = [];
    let hasRecordInWeek = false;

    for (let dIdx = 0; dIdx < 6; dIdx++) {
      const d = new Date(mon);
      d.setDate(d.getDate() + dIdx);
      const iso = fmtYYYYMMDD(d);
      if (d > new Date()) {
        days.push({ open: '***', jodi: '**', close: '***' });
      } else if (liveByDate.has(iso)) {
        hasRecordInWeek = true;
        days.push(liveByDate.get(iso)!);
      } else {
        days.push({ open: '***', jodi: '**', close: '***' });
      }
    }

    if (hasRecordInWeek) {
      weeks.push({
        rangeLabel: `${fmtDDMMYYYY(mon)}\nTo\n${fmtDDMMYYYY(sat)}`,
        days,
      });
    }
    cursor.setDate(cursor.getDate() + 7);
  }

  return (
    <div ref={topRef} style={{ padding: '10px 8px 26px', background: '#fff9ed', minHeight: '100%' }}>
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 4px 10px',
          borderBottom: '1px solid #e5cfa3',
          marginBottom: '10px',
        }}
      >
        <button
          type="button"
          onClick={() => onBack && onBack()}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#4a0000', fontWeight: 700, fontSize: '13px' }}
        >
          <ArrowLeft size={18} />
        </button>
        <span style={{ fontSize: '16px', fontWeight: 800, color: '#4a0000' }}>Panel Chart</span>
        <span style={{ width: '24px' }} />
      </div>

      {/* Market Selector + Year Selector (2011 - Present) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 96px', gap: '8px', marginBottom: '10px' }}>
        <select
          className="app-input"
          value={selectedMarket}
          onChange={(e) => setSelectedMarket(e.target.value)}
          style={{
            fontWeight: 700,
            fontSize: '13px',
            padding: '7px 10px',
            background: '#fffdf7',
            color: '#4a0000',
            border: '1.5px solid #d9b87c',
          }}
        >
          {marketNames.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          className="app-input"
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          style={{
            fontWeight: 700,
            fontSize: '13px',
            padding: '7px 8px',
            background: '#fffdf7',
            color: '#4a0000',
            border: '1.5px solid #d9b87c',
          }}
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      <h1 style={{ textAlign: 'center', fontSize: '18px', fontWeight: 900, color: '#4a0000', marginBottom: '10px' }}>
        {selectedMarket.toUpperCase()} Panel Chart
      </h1>

      <div style={{ textAlign: 'center', marginBottom: '12px' }}>
        <button
          type="button"
          onClick={() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' })}
          style={{
            background: 'linear-gradient(135deg, #5e0808 0%, #3d0404 100%)',
            color: '#ffd046',
            border: '1px solid #d49b00',
            boxShadow: '0 2px 6px rgba(74, 0, 0, 0.25)',
            padding: '8px 22px',
            borderRadius: '9999px',
            fontWeight: 800,
            fontSize: '11.5px',
            letterSpacing: '0.04em',
          }}
        >
          GO TO BOTTOM
        </button>
      </div>

      {/* Maroon & Gold Banner Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #4a0000 0%, #6b0c0c 100%)',
          color: '#ffd046',
          textAlign: 'center',
          fontWeight: 800,
          fontSize: '13.5px',
          padding: '10px 8px',
          border: '1px solid #c78d00',
          borderTopLeftRadius: '10px',
          borderTopRightRadius: '10px',
        }}
      >
        {selectedMarket} Panel Chart Records (2011 - {currentYear})
      </div>

      {/* Panel Table: Date | Mon | Tue | Wed | Thu | Fri | Sat */}
      <div
        style={{
          width: '100%',
          overflowX: 'auto',
          border: '1px solid #c78d00',
          borderTop: 'none',
          borderBottomLeftRadius: '10px',
          borderBottomRightRadius: '10px',
          background: '#fffdf7',
        }}
      >
        {loadingCharts ? (
          <div style={{ padding: '26px 12px', textAlign: 'center', color: '#4a0000', fontWeight: 700, fontSize: '13px' }}>
            Loading {selectedMarket} ({selectedYear}) chart...
          </div>
        ) : weeks.length === 0 ? (
          <div style={{ padding: '26px 14px', textAlign: 'center', color: '#4a0000' }}>
            <div style={{ fontWeight: 800, fontSize: '14px', marginBottom: '4px' }}>
              No official records for {selectedMarket} in {selectedYear}
            </div>
            <div style={{ fontSize: '12px', color: '#7b604d' }}>
              This market started in a later year. Please select a more recent year above.
            </div>
          </div>
        ) : (
        <table
          style={{
            width: '100%',
            tableLayout: 'fixed',
            borderCollapse: 'collapse',
            background: '#fffdf7',
            fontSize: '10px',
          }}
        >
          <thead>
            <tr style={{ background: 'linear-gradient(180deg, #f7c331 0%, #e5a400 100%)', color: '#3d0808' }}>
              {['Date', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((h) => (
                <th
                  key={h}
                  style={{
                    border: '1px solid #c78d00',
                    padding: '5px 2px',
                    textAlign: 'center',
                    fontWeight: 800,
                    fontSize: '10.5px',
                    width: h === 'Date' ? '56px' : undefined,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((w, wIdx) => (
              <tr key={wIdx} style={{ background: wIdx % 2 === 0 ? '#fffdf7' : '#fff6e3' }}>
                <td
                  style={{
                    border: '1px solid #e5cfa3',
                    background: '#fdf0d1',
                    padding: '3px 2px',
                    textAlign: 'center',
                    fontWeight: 700,
                    fontSize: '8px',
                    lineHeight: 1.2,
                    color: '#4a0000',
                    whiteSpace: 'pre-line',
                  }}
                >
                  {w.rangeLabel}
                </td>
                {w.days.map((cell, dIdx) => {
                  const isRed = RED_JODIS.has(cell.jodi) || cell.jodi === '**';
                  const cellColor = isRed ? '#dc2626' : '#3d0808';
                  const o = cell.open.padEnd(3, '*');
                  const c = cell.close.padEnd(3, '*');
                  return (
                    <td
                      key={dIdx}
                      style={{
                        border: '1px solid #e5cfa3',
                        padding: '2px 1px',
                        textAlign: 'center',
                        color: cellColor,
                      }}
                    >
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '8px 1fr 8px',
                          alignItems: 'center',
                          justifyItems: 'center',
                          gap: '0px',
                        }}
                      >
                        <div style={{ fontSize: '7.5px', fontWeight: 700, lineHeight: 1.05 }}>
                          <div>{o[0]}</div>
                          <div>{o[1]}</div>
                          <div>{o[2]}</div>
                        </div>
                        <div style={{ fontSize: '11.5px', fontWeight: 900, letterSpacing: '-0.02em' }}>
                          {cell.jodi}
                        </div>
                        <div style={{ fontSize: '7.5px', fontWeight: 700, lineHeight: 1.05 }}>
                          <div>{c[0]}</div>
                          <div>{c[1]}</div>
                          <div>{c[2]}</div>
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        )}
      </div>

      <div ref={bottomRef} style={{ textAlign: 'center', marginTop: '14px' }}>
        <button
          type="button"
          onClick={() => topRef.current?.scrollIntoView({ behavior: 'smooth' })}
          style={{
            background: 'linear-gradient(135deg, #5e0808 0%, #3d0404 100%)',
            color: '#ffd046',
            border: '1px solid #d49b00',
            boxShadow: '0 2px 6px rgba(74, 0, 0, 0.25)',
            padding: '8px 22px',
            borderRadius: '9999px',
            fontWeight: 800,
            fontSize: '11.5px',
            letterSpacing: '0.04em',
          }}
        >
          GO TO TOP
        </button>
      </div>
    </div>
  );
};

export const GameRateInfoPage: React.FC = () => {
  const [liveRates, setLiveRates] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchAppSettingsApi()
      .then((s) => {
        if (Array.isArray(s.gameRates)) {
          const map: Record<string, number> = {};
          for (const item of s.gameRates) {
            map[item.id] = item.rate;
          }
          setLiveRates(map);
        }
      })
      .catch(() => {});
  }, []);

  const resolveRate = (id: string, fallback: string) => {
    const val = liveRates[id];
    return typeof val === 'number' ? `₹ ${val.toFixed(2)}` : fallback;
  };

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <Coins size={22} color="#ffd046" />
        <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Game Rate &amp; Rules</h1>
      </div>
      <p style={{ fontSize: '12px', color: '#fde8c8', marginBottom: '12px' }}>
        Informational category rates for Main Market, Starline &amp; Jackpot.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {GAME_CATEGORIES.map((c) => (
          <div
            key={c.id}
            className="app-cream-card"
            style={{
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: '14px' }}>{c.name}</div>
              <div style={{ fontSize: '11px', color: '#7b604d' }}>{c.description}</div>
            </div>
            <span
              style={{
                background: '#ffefd1',
                color: '#d96b00',
                fontWeight: 800,
                fontSize: '13px',
                padding: '5px 12px',
                borderRadius: '9999px',
                whiteSpace: 'nowrap',
              }}
            >
              {resolveRate(c.id, c.rate)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TimeTablePage: React.FC<{ markets?: MarketItem[] }> = ({
  markets = ALL_MARKETS,
}) => {
  const [search, setSearch] = useState('');
  const filtered = markets.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <CalendarDays size={22} color="#ffd046" />
        <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Market Time Table</h1>
      </div>

      <div style={{ position: 'relative', marginBottom: '12px' }}>
        <Search size={14} style={{ position: 'absolute', left: '12px', top: '13px', color: '#8f6b4e' }} />
        <input
          className="app-input"
          style={{ paddingLeft: '34px' }}
          placeholder="Search market schedule..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="app-cream-card" style={{ padding: '12px', marginBottom: '12px', fontSize: '12px' }}>
        <strong>Schedule Note:</strong> Markets operate 7 days a week unless marked under special
        holiday announcements.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filtered.map((m) => (
          <div
            key={m.id}
            className="app-cream-card"
            style={{
              padding: '10px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: '14px' }}>{m.name}</div>
              <div style={{ fontSize: '11px', color: '#7b604d' }}>Daily • {m.type}</div>
            </div>
            <div style={{ textAlign: 'right', fontSize: '11.5px' }}>
              <div>Open: <strong>{m.openTime}</strong></div>
              <div>Close: <strong>{m.closeTime}</strong></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const NoticeBoardRulesPage: React.FC = () => {
  const [notices, setNotices] = useState<string[]>([]);

  useEffect(() => {
    fetchAppSettingsApi()
      .then((s) => {
        if (Array.isArray(s.announcements) && s.announcements.length > 0) {
          setNotices(s.announcements);
        }
      })
      .catch(() => {});
  }, []);

  const displayNotices =
    notices.length > 0
      ? notices
      : [
          'All market results shown in SLV333 are verified before publishing.',
          'Withdrawal window operates from 11:00 AM to 4:00 PM (Min ₹500, Max 2 per day).',
          'Bank verification is mandatory for account safety.',
        ];

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <Megaphone size={22} color="#ffd046" />
        <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Notice Board &amp; Rules</h1>
      </div>

      <div className="app-cream-card" style={{ padding: '14px', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '6px' }}>
          Important Announcements
        </h2>
        <div style={{ fontSize: '12.5px', color: '#523b2c', lineHeight: 1.65 }}>
          {displayNotices.map((item, idx) => (
            <div key={idx}>• {item}</div>
          ))}
        </div>
      </div>

      <div className="app-cream-card" style={{ padding: '14px' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '6px' }}>
          Platform Guidelines
        </h2>
        <p style={{ fontSize: '12.5px', color: '#523b2c', lineHeight: 1.6 }}>
          1. Users must be 18+ years old.
          <br />2. Keep your login password and OTP private.
          <br />3. Contact 24×7 Customer Support for any account or timing queries.
        </p>
      </div>
    </div>
  );
};

export const NotificationsPage: React.FC<{ onToast: (msg: string) => void }> = ({
  onToast,
}) => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [marketFilter, setMarketFilter] = useState('All');

  useEffect(() => {
    fetchNotificationsApi()
      .then((list) => setItems(list))
      .catch(() => onToast('Unable to load notifications right now.'))
      .finally(() => setLoading(false));
  }, []);

  const marketNames = Array.from(
    new Set(
      items
        .filter((n) => n.category === 'Market Result')
        .map((n) => n.title.replace(/\s*Result Declared$/i, '').trim())
        .filter(Boolean)
    )
  ).sort();

  const filtered =
    marketFilter === 'All'
      ? items
      : items.filter((n) => n.title.toLowerCase().includes(marketFilter.toLowerCase()));

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={22} color="#8f1111" />
          <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#3d0808' }}>Notifications</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setItems([]);
            onToast('Cleared notifications view');
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '12px',
            color: '#8f1111',
            fontWeight: 700,
          }}
        >
          <Trash2 size={13} /> Clear All
        </button>
      </div>

      {marketNames.length > 0 && (
        <div style={{ marginBottom: '12px' }}>
          <select
            className="app-input"
            value={marketFilter}
            onChange={(e) => setMarketFilter(e.target.value)}
          >
            <option value="All">All Games ({items.length})</option>
            {marketNames.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="app-cream-card" style={{ padding: '20px', textAlign: 'center', fontSize: '13px' }}>
          Loading result notifications...
        </div>
      ) : filtered.length === 0 ? (
        <div className="app-cream-card" style={{ padding: '20px', textAlign: 'center', fontSize: '13px' }}>
          No notifications right now.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map((n) => (
            <div
              key={n.id}
              className="app-cream-card"
              onClick={() =>
                setItems((prev) =>
                  prev.map((it) => (it.id === n.id ? { ...it, read: true } : it))
                )
              }
              style={{
                padding: '12px 14px',
                borderLeft: n.read ? '4px solid #e6c690' : '4px solid #169c2c',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: '#8f1111', fontWeight: 700 }}>
                <span>{n.category}</span>
                <span>{n.read ? 'Read' : 'New'}</span>
              </div>
              <div style={{ fontWeight: 800, fontSize: '14px', margin: '2px 0', color: '#3d0808' }}>{n.title}</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#540909', marginBottom: '4px' }}>{n.message}</div>
              <div style={{ fontSize: '10.5px', color: '#7b604d' }}>{n.dateTime}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const CustomerSupportPage: React.FC<{
  language: AppLanguage;
  onLanguageChange: (l: AppLanguage) => void;
  onToast: (msg: string) => void;
}> = ({ language, onLanguageChange, onToast }) => {
  const [messages, setMessages] = useState([
    { from: 'agent', text: 'Welcome to SLV333 VIP Support! How can we help you today?' },
  ]);
  const [input, setInput] = useState('');

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userText = input.trim();
    setMessages((prev) => [
      ...prev,
      { from: 'user', text: userText },
      {
        from: 'agent',
        text: 'Thank you for reaching out. Support ticket #SLV-2041 has been noted (Preview).',
      },
    ]);
    setInput('');
  };

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Headphones size={22} color="#ffd046" />
          <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Customer Support</h1>
        </div>
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as AppLanguage)}
          style={{
            borderRadius: '9999px',
            padding: '4px 10px',
            fontSize: '12px',
            fontWeight: 700,
          }}
        >
          {APP_LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.code}
            </option>
          ))}
        </select>
      </div>

      {/* Call & WhatsApp */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
        <button
          type="button"
          onClick={() => onToast('Please use Support Ticket or WhatsApp Support from Admin Settings.')}
          style={{
            padding: '10px',
            borderRadius: '12px',
            background: '#8f1111',
            color: '#fff',
            fontWeight: 700,
            fontSize: '13px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <Phone size={15} /> Call Support
        </button>
        <button
          type="button"
          onClick={() => onToast('Opening WhatsApp Support (Preview)')}
          style={{
            padding: '10px',
            borderRadius: '12px',
            background: '#169c2c',
            color: '#fff',
            fontWeight: 700,
            fontSize: '13px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <MessageCircle size={15} /> WhatsApp
        </button>
      </div>

      {/* In-App Chat */}
      <div className="app-cream-card" style={{ padding: '14px', marginBottom: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <strong style={{ fontSize: '14px' }}>Live Support Chat</strong>
          <button
            type="button"
            onClick={() =>
              setMessages([
                { from: 'agent', text: 'Chat restarted. How can we assist you?' },
              ])
            }
            style={{ fontSize: '11.5px', color: '#8f1111', fontWeight: 700 }}
          >
            Restart Chat
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            maxHeight: '210px',
            overflowY: 'auto',
            marginBottom: '10px',
          }}
        >
          {messages.map((m, idx) => (
            <div
              key={idx}
              style={{
                alignSelf: m.from === 'user' ? 'flex-end' : 'flex-start',
                background: m.from === 'user' ? '#750b0b' : '#fff0d4',
                color: m.from === 'user' ? '#ffffff' : '#3d0808',
                padding: '8px 12px',
                borderRadius: '12px',
                fontSize: '12.5px',
                maxWidth: '85%',
              }}
            >
              {m.text}
            </div>
          ))}
        </div>

        <form onSubmit={sendMessage} style={{ display: 'flex', gap: '8px' }}>
          <input
            className="app-input"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            className="gold-gradient"
            style={{
              padding: '0 14px',
              borderRadius: '12px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Send size={16} />
          </button>
        </form>
      </div>

      {/* Previous Ticket */}
      <div className="app-cream-card" style={{ padding: '12px 14px', fontSize: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <strong>Ticket #SLV-2019</strong>
          <span className="status-pill-green">Resolved</span>
        </div>
        <div style={{ color: '#523b2c' }}>Withdrawal timing inquiry — Answered on 19 Dec 2026</div>
      </div>
    </div>
  );
};
