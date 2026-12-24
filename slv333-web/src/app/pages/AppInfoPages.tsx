import React, { useEffect, useState } from 'react';
import {
  Gift,
  Copy,
  Share2,
  BarChart3,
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
} from 'lucide-react';
import {
  ALL_MARKETS,
  APP_LANGUAGES,
  GAME_CATEGORIES,
  MOCK_NOTIFICATIONS,
  RESULT_CHARTS_LIST,
} from '../data/mockData';
import type { AppLanguage, MarketItem, NotificationItem } from '../types';
import { fetchResultChartsApi, type LiveChartRecord } from '../services/api';

export const ReferEarnPage: React.FC<{
  referralCode: string;
  onToast: (msg: string) => void;
}> = ({ referralCode, onToast }) => {
  const refLink = `https://slv333.app/invite/${referralCode}`;
  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div className="app-hero-banner" style={{ borderRadius: '16px', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', maxWidth: '64%' }}>
          <Gift size={32} color="#ffd046" style={{ flexShrink: 0 }} />
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Refer &amp; Earn</h1>
            <p style={{ fontSize: '11.5px', color: '#fde8c8', lineHeight: 1.35 }}>
              Invite friends &amp; earn eligible reward points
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
          >
            <Copy size={18} />
          </button>
        </div>

        <div style={{ fontSize: '11px', color: '#523b2c', marginBottom: '12px', wordBreak: 'break-all' }}>
          {refLink}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <button
            type="button"
            onClick={() => onToast('Shared via WhatsApp (Preview)')}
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
            onClick={() => onToast('Shared via Telegram (Preview)')}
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
          <div style={{ fontSize: '20px', fontWeight: 900 }}>8 Friends</div>
        </div>
        <div style={{ borderLeft: '1px solid #e6cca0', paddingLeft: '12px' }}>
          <div style={{ fontSize: '11px', color: '#7b604d' }}>Reward Points</div>
          <div style={{ fontSize: '20px', fontWeight: 900, color: '#15803d' }}>408 Pts</div>
        </div>
      </div>

      <div className="app-cream-card" style={{ padding: '14px', fontSize: '12px', lineHeight: 1.6 }}>
        <strong>Referral Instructions:</strong> Share your referral code or link. When your friend
        registers and completes verification, eligible reward points are credited to your Passbook.
      </div>
    </div>
  );
};

export const ResultChartsPage: React.FC = () => {
  const [selectedChart, setSelectedChart] = useState(RESULT_CHARTS_LIST[0]);
  const [dateFilter, setDateFilter] = useState('All Dates');
  const [liveCharts, setLiveCharts] = useState<LiveChartRecord[]>([]);

  useEffect(() => {
    fetchResultChartsApi()
      .then((charts) => {
        if (charts.length > 0) setLiveCharts(charts);
      })
      .catch(() => {
        // Fallback to static preview rows if offline
      });
  }, []);

  const fallbackRows = [
    { date: '20 Dec 2026', open: '789', jodi: '44', close: '590' },
    { date: '19 Dec 2026', open: '348', jodi: '52', close: '110' },
    { date: '18 Dec 2026', open: '246', jodi: '28', close: '350' },
    { date: '17 Dec 2026', open: '129', jodi: '21', close: '470' },
    { date: '16 Dec 2026', open: '468', jodi: '81', close: '560' },
  ];

  const matchingLive = liveCharts
    .filter((c) =>
      selectedChart.toLowerCase().includes(c.marketName.toLowerCase().split(' ')[0])
    )
    .map((c) => ({
      date: c.resultDate,
      open: c.openPanna || '***',
      jodi: c.jodi || c.fullResult,
      close: c.closePanna || '***',
    }));

  const rows = matchingLive.length > 0 ? matchingLive : fallbackRows;

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <BarChart3 size={22} color="#ffd046" />
        <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Result Charts</h1>
      </div>

      <div className="app-pill-row" style={{ padding: '0 0 10px' }}>
        {RESULT_CHARTS_LIST.map((c) => (
          <button
            key={c}
            type="button"
            className={`app-filter-pill ${selectedChart === c ? 'active' : ''}`}
            onClick={() => setSelectedChart(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: '12px' }}>
        <select
          className="app-input"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        >
          <option value="All Dates">All Verified Dates (Dec 2026)</option>
          <option value="This Week">This Week</option>
        </select>
      </div>

      <div className="app-cream-card" style={{ padding: '14px' }}>
        <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '4px' }}>{selectedChart}</div>
        <div style={{ fontSize: '11px', color: '#7b604d', marginBottom: '10px' }}>
          Verified results published via Admin Panel
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
          <thead>
            <tr style={{ background: '#fff0d4', textAlign: 'left' }}>
              <th style={{ padding: '8px' }}>Date</th>
              <th style={{ padding: '8px' }}>Open</th>
              <th style={{ padding: '8px' }}>Jodi</th>
              <th style={{ padding: '8px' }}>Close</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.date} style={{ borderBottom: '1px solid #f0dec0' }}>
                <td style={{ padding: '8px', fontWeight: 600 }}>{r.date}</td>
                <td style={{ padding: '8px' }}>{r.open}</td>
                <td style={{ padding: '8px', fontWeight: 900, color: '#b91c1c' }}>{r.jodi}</td>
                <td style={{ padding: '8px' }}>{r.close}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const GameRateInfoPage: React.FC = () => (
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
            {c.rate}
          </span>
        </div>
      ))}
    </div>
  </div>
);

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

export const NoticeBoardRulesPage: React.FC = () => (
  <div style={{ padding: '14px 12px 24px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
      <Megaphone size={22} color="#ffd046" />
      <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Notice Board &amp; Rules</h1>
    </div>

    <div className="app-cream-card" style={{ padding: '14px', marginBottom: '12px' }}>
      <h2 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '6px' }}>
        Important Announcements
      </h2>
      <p style={{ fontSize: '12.5px', color: '#523b2c', lineHeight: 1.6 }}>
        • All market results shown in SLV333 are verified before publishing.
        <br />• Withdrawal window operates from 11:00 AM to 4:00 PM (Min ₹500, Max 2 per day).
        <br />• Bank verification is mandatory for account safety.
      </p>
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

export const NotificationsPage: React.FC<{ onToast: (msg: string) => void }> = ({
  onToast,
}) => {
  const [items, setItems] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={22} color="#ffd046" />
          <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Notifications</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setItems([]);
            onToast('Cleared all notifications');
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '12px',
            color: '#ffe484',
            fontWeight: 600,
          }}
        >
          <Trash2 size={13} /> Clear All
        </button>
      </div>

      {items.length === 0 ? (
        <div className="app-cream-card" style={{ padding: '20px', textAlign: 'center', fontSize: '13px' }}>
          No notifications right now.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {items.map((n) => (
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
                <span>{n.read ? 'Read' : 'Unread'}</span>
              </div>
              <div style={{ fontWeight: 800, fontSize: '14px', margin: '2px 0' }}>{n.title}</div>
              <div style={{ fontSize: '12px', color: '#523b2c', marginBottom: '4px' }}>{n.message}</div>
              <div style={{ fontSize: '10px', color: '#7b604d' }}>{n.dateTime}</div>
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
          onClick={() => onToast('Calling VIP Support +91 98765 43210 (Preview)')}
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
