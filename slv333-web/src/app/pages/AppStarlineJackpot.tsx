import React, { useState } from 'react';
import { Star, Trophy, Clock, Bell, Play } from 'lucide-react';
import { JACKPOT_SLOTS, STARLINE_SLOTS } from '../data/mockData';

interface StarlinePageProps {
  onToast: (msg: string) => void;
}

export const AppStarlinePage: React.FC<StarlinePageProps> = ({ onToast }) => {
  const [alerts, setAlerts] = useState(true);
  const categories = ['Single Digit', 'Single Panna', 'Double Panna', 'Triple Panna'];

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div className="app-hero-banner" style={{ borderRadius: '16px', marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', maxWidth: '65%' }}>
            <Star size={26} color="#ffd046" fill="#ffd046" style={{ flexShrink: 0 }} />
            <div>
              <h1 style={{ fontSize: '19px', fontWeight: 800 }}>SLV333 Starline</h1>
              <p style={{ fontSize: '11.5px', color: '#fde8c8' }}>
                Hourly Markets • Single Digit &amp; Panna
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setAlerts((p) => !p);
              onToast(`Starline notifications ${!alerts ? 'enabled' : 'disabled'}`);
            }}
            className="app-filter-pill active"
            style={{ flexShrink: 0 }}
          >
            <Bell size={12} /> {alerts ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      <div className="app-pill-row" style={{ padding: '0 0 12px' }}>
        {categories.map((c) => (
          <span key={c} className="app-filter-pill active">
            {c}
          </span>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {STARLINE_SLOTS.map((slot) => (
          <div key={slot.id} className="app-cream-card" style={{ padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '15px' }}>{slot.name}</div>
                <div style={{ fontSize: '11.5px', color: '#7b604d', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={12} /> Timing: {slot.time} • Prev: {slot.prev}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 900, fontSize: '16px', color: '#b91c1c' }}>
                  {slot.result}
                </div>
                <span className={slot.status === 'Open' ? 'status-pill-green' : 'status-pill-red'}>
                  {slot.status}
                </span>
              </div>
            </div>
            <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="app-play-btn"
                onClick={() => onToast(`Opened ${slot.name} simulation`)}
              >
                <Play size={11} fill="#fff" /> Simulate Play
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AppJackpotPage: React.FC<StarlinePageProps> = ({ onToast }) => {
  const [alerts, setAlerts] = useState(true);

  return (
    <div style={{ padding: '14px 12px 24px' }}>
      <div className="app-hero-banner" style={{ borderRadius: '16px', marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', maxWidth: '65%' }}>
            <Trophy size={26} color="#ffd046" style={{ flexShrink: 0 }} />
            <div>
              <h1 style={{ fontSize: '19px', fontWeight: 800 }}>SLV333 Jackpot</h1>
              <p style={{ fontSize: '11.5px', color: '#fde8c8' }}>
                Hourly Jodi 1–100 Markets &amp; Results
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setAlerts((p) => !p);
              onToast(`Jackpot notifications ${!alerts ? 'enabled' : 'disabled'}`);
            }}
            className="app-filter-pill active"
            style={{ flexShrink: 0 }}
          >
            <Bell size={12} /> {alerts ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {JACKPOT_SLOTS.map((slot) => (
          <div key={slot.id} className="app-cream-card" style={{ padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '15px' }}>{slot.name}</div>
                <div style={{ fontSize: '11.5px', color: '#7b604d' }}>
                  Open: {slot.open} • Close: {slot.close} • Prev: {slot.prev}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 900, fontSize: '18px', color: '#b91c1c' }}>
                  {slot.result}
                </div>
                <span className={slot.status === 'Open' ? 'status-pill-green' : 'status-pill-red'}>
                  {slot.status}
                </span>
              </div>
            </div>
            <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#8f1111' }}>
                Category: Jodi 1–100
              </span>
              <button
                type="button"
                className="app-play-btn"
                onClick={() => onToast(`Opened ${slot.name} Jodi 1–100 simulation`)}
              >
                <Play size={11} fill="#fff" /> Simulate Play
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
