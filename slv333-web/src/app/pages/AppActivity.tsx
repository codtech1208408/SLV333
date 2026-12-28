import React, { useState } from 'react';
import {
  Ticket,
  Copy,
  Clock,
  CheckCircle2,
  XCircle,
  Hourglass,
  ArrowDownLeft,
  Landmark,
  Gift,
  Wallet,
  CalendarDays,
  ChevronDown,
  SlidersHorizontal,
  ArrowUpCircle,
  ArrowDownCircle,
} from 'lucide-react';
import { MOCK_BIDS } from '../data/mockData';
import type { BidItem, TransactionItem } from '../types';

const formatBidDate = (isoDate: string): string => {
  if (!isoDate) return 'All Dates';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(d).padStart(2, '0')} ${months[m - 1] ?? ''} ${y}`;
};

interface MyBidsPageProps {
  bids?: BidItem[];
  onCheckResults?: () => void;
  onSimulateDemoResult?: () => void;
  onToast: (msg: string) => void;
}

export const MyBidsPage: React.FC<MyBidsPageProps> = ({
  bids = MOCK_BIDS,
  onCheckResults,
  onSimulateDemoResult,
  onToast,
}) => {
  const [tab, setTab] = useState<'All' | 'Main Market' | 'Starline' | 'Jackpot'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Win' | 'Loss' | 'Pending'>('All');
  const [dateFilter, setDateFilter] = useState('2026-12-20');

  const filtered = bids.filter((b) => {
    const matchTab = tab === 'All' || b.marketType === tab;
    const matchStatus = statusFilter === 'All' || b.result === statusFilter;
    return matchTab && matchStatus;
  });

  const hasPending = bids.some((b) => b.result === 'Pending');

  return (
    <div style={{ paddingBottom: '20px' }}>
      {/* Hero Header (Seamless continuous blend) */}
      <div style={{ overflow: 'hidden' }}>
        <img
          src="/hero-mybids.jpg"
          alt="My Bids - View your all market bids & results"
          className="app-hero-img-seamless"
        />
      </div>

      {/* Category Filter Pills (full width row matching image copy 9.png) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '0.7fr 1.3fr 1fr 1fr',
          gap: '6px',
          padding: '10px 12px 8px',
        }}
      >
        {(['All', 'Main Market', 'Starline', 'Jackpot'] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={`app-filter-pill ${tab === t ? 'active' : ''}`}
            style={{ textAlign: 'center', padding: '6px 8px' }}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Date & Status Filter Pills (left & right pill buttons matching image copy 9.png) */}
      <div
        style={{
          padding: '0 12px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <label
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: '#fffdf8',
            borderRadius: '9999px',
            padding: '5px 12px',
            color: '#3d0808',
            cursor: 'pointer',
          }}
        >
          <CalendarDays size={13} color="#590707" />
          <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#3d0808', whiteSpace: 'nowrap' }}>
            {formatBidDate(dateFilter)}
          </span>
          <ChevronDown size={13} color="#3d0808" strokeWidth={2.5} />
          <input
            type="date"
            value={dateFilter}
            aria-label="Select bid date"
            onClick={(e) => {
              try {
                (e.currentTarget as HTMLInputElement).showPicker?.();
              } catch {
                // Fallback to native focus/click on browsers without showPicker
              }
            }}
            onChange={(e) => {
              const val = e.target.value;
              setDateFilter(val);
              if (val) {
                onToast(`Showing bids for ${formatBidDate(val)}`);
              }
            }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              opacity: 0,
              cursor: 'pointer',
              border: 'none',
            }}
          />
        </label>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: '#fffdf8',
            borderRadius: '9999px',
            padding: '5px 12px',
            color: '#3d0808',
          }}
        >
          <SlidersHorizontal size={13} color="#590707" />
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'All' | 'Win' | 'Loss' | 'Pending')
            }
            style={{
              border: 'none',
              background: 'transparent',
              fontSize: '11.5px',
              fontWeight: 700,
              color: '#3d0808',
              outline: 'none',
            }}
          >
            <option value="All">All Status</option>
            <option value="Win">Win</option>
            <option value="Loss">Loss</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
      </div>

      {/* 4 Summary Boxes */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '6px',
          padding: '0 12px 8px',
        }}
      >
        {[
          { label: 'Total Bids', val: String(bids.length), bg: '#f3e8ff', color: '#6b21a8', Icon: Ticket },
          { label: 'Win', val: String(bids.filter((b) => b.result === 'Win').length), bg: '#dcfce7', color: '#15803d', Icon: CheckCircle2 },
          { label: 'Loss', val: String(bids.filter((b) => b.result === 'Loss').length), bg: '#fee2e2', color: '#b91c1c', Icon: XCircle },
          { label: 'Pending', val: String(bids.filter((b) => b.result === 'Pending').length), bg: '#fef3c7', color: '#b45309', Icon: Hourglass },
        ].map(({ label, val, bg, color, Icon }) => (
          <div
            key={label}
            style={{
              background: bg,
              color: '#1e1b18',
              borderRadius: '11px',
              padding: '6px 4px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: '9.5px',
                fontWeight: 700,
                color,
              }}
            >
              <Icon size={11} />
              <span>{label}</span>
            </div>
            <div style={{ fontSize: '17px', fontWeight: 900, lineHeight: 1.1 }}>{val}</div>
          </div>
        ))}
      </div>

      {hasPending && (onCheckResults || onSimulateDemoResult) && (
        <div style={{ padding: '0 12px 8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {onCheckResults && (
            <button
              type="button"
              className="gold-gradient"
              onClick={onCheckResults}
              style={{
                width: '100%',
                padding: '9px 14px',
                borderRadius: '10px',
                fontWeight: 800,
                fontSize: '12px',
              }}
            >
              Check Live API Results &amp; Settle Pending Bids
            </button>
          )}
          {onSimulateDemoResult && (
            <button
              type="button"
              onClick={onSimulateDemoResult}
              style={{
                width: '100%',
                padding: '8px 14px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '11.5px',
                background: 'rgba(255, 243, 218, 0.14)',
                border: '1px solid rgba(255, 208, 70, 0.45)',
                color: '#ffe484',
              }}
            >
              Demo: Simulate Winning Result Now
            </button>
          )}
        </div>
      )}

      {/* Bid Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', padding: '0 12px' }}>
        {filtered.length === 0 && (
          <div className="app-cream-card" style={{ padding: '18px 14px', textAlign: 'center', fontSize: '12.5px', color: '#7b604d' }}>
            No bids submitted yet. Open any market &amp; game category to place your first bid!
          </div>
        )}
        {filtered.map((b) => {
          const stripeColor =
            b.result === 'Win'
              ? '#169c2c'
              : b.result === 'Loss'
                ? '#dc2626'
                : '#d97706';

          return (
            <div
              key={b.id}
              className="app-cream-card"
              style={{
                padding: '9px 11px',
                borderLeft: `4px solid ${stripeColor}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                <div style={{ fontWeight: 800, fontSize: '14.5px' }}>{b.marketName}</div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(b.bidNo);
                    onToast(`Copied ${b.bidNo}`);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '10.5px',
                    color: '#7b604d',
                  }}
                >
                  <span>Bid No. {b.bidNo}</span>
                  <Copy size={11} />
                </button>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.25fr repeat(4, 1fr)',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                }}
              >
                <div style={{ borderRight: '1px solid #f0dec0', paddingRight: '6px' }}>
                  <div style={{ fontWeight: 700, color: '#590707', marginBottom: '2px' }}>{b.category}</div>
                  <div
                    style={{
                      fontSize: '9.5px',
                      color: '#590707',
                      fontWeight: 700,
                      background: '#ffefd1',
                      padding: '1px 6px',
                      borderRadius: '9999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      marginBottom: '2px',
                    }}
                  >
                    <Clock size={9} /> {b.time}
                  </div>
                  <div style={{ fontSize: '9.5px', color: '#7b604d' }}>{b.date}</div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '9.5px', color: '#7b604d' }}>Bid Number</div>
                  <div style={{ fontWeight: 800, fontSize: '14px', color: '#8f1111' }}>{b.bidNumber}</div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '9.5px', color: '#7b604d' }}>Amount</div>
                  <div style={{ fontWeight: 800, fontSize: '13px' }}>{b.amount}</div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '9.5px', color: '#7b604d' }}>Result</div>
                  <span
                    className={
                      b.result === 'Win'
                        ? 'status-pill-green'
                        : b.result === 'Loss'
                          ? 'status-pill-red'
                          : 'status-pill-gold'
                    }
                    style={{ fontSize: '10px', padding: '2px 8px' }}
                  >
                    {b.result}
                  </span>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '9.5px', color: '#7b604d' }}>Payout</div>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: '13px',
                      color: b.result === 'Win' ? '#15803d' : '#3d0808',
                    }}
                  >
                    {b.payout}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface PassbookPageProps {
  walletBalance: string;
  transactions?: TransactionItem[];
}

export const PassbookPage: React.FC<PassbookPageProps> = ({
  walletBalance,
  transactions = [],
}) => {
  const [cat, setCat] = useState<'All Transactions' | 'Deposits' | 'Withdrawals' | 'Game Bets' | 'Rewards'>(
    'All Transactions'
  );

  const filtered = transactions.filter(
    (tx) => cat === 'All Transactions' || tx.category === cat
  );

  const sumByCat = (targetCat: TransactionItem['category']) =>
    transactions
      .filter(
        (tx) =>
          tx.category === targetCat &&
          tx.status !== 'Failed' &&
          tx.status !== 'Rejected'
      )
      .reduce((acc, tx) => acc + (Number(tx.amount.replace(/\D/g, '')) || 0), 0);

  const totalDeposits = sumByCat('Deposits');
  const totalWithdrawals = sumByCat('Withdrawals');

  return (
    <div style={{ paddingBottom: '20px' }}>
      {/* Hero Header (Seamless continuous blend) */}
      <div style={{ overflow: 'hidden' }}>
        <img
          src="/hero-passbook.jpg"
          alt="Passbook - All your transactions in one place"
          className="app-hero-img-seamless"
        />
      </div>

      {/* Summary Card (matching image copy 10.png) */}
      <div style={{ padding: '0 12px', marginTop: '8px', position: 'relative', zIndex: 5 }}>
        <div
          className="app-cream-card"
          style={{
            padding: '9px 10px',
            display: 'grid',
            gridTemplateColumns: '1.05fr 1fr 1fr',
            gap: '6px',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '9px',
                background: '#ffd046',
                color: '#590707',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Wallet size={16} />
            </div>
            <div>
              <div style={{ fontSize: '9.5px', color: '#7b604d' }}>Wallet Balance</div>
              <div style={{ fontSize: '14.5px', fontWeight: 900 }}>{walletBalance}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', borderLeft: '1px solid #e6cca0', paddingLeft: '7px' }}>
            <ArrowUpCircle size={18} color="#169c2c" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '9px', color: '#7b604d' }}>Total Deposits</div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#15803d' }}>
                ₹{totalDeposits.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', borderLeft: '1px solid #e6cca0', paddingLeft: '7px' }}>
            <ArrowDownCircle size={18} color="#dc2626" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '9px', color: '#7b604d' }}>Total Withdrawals</div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#b91c1c' }}>
                ₹{totalWithdrawals.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs (all 5 visible cleanly without clipping) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '4px',
          padding: '9px 12px 7px',
        }}
      >
        {(['All Transactions', 'Deposits', 'Withdrawals', 'Game Bets', 'Rewards'] as const).map(
          (t) => (
            <button
              key={t}
              type="button"
              className={`app-filter-pill ${cat === t ? 'active' : ''}`}
              style={{ padding: '4px 6px', fontSize: '9.5px', flexShrink: 0 }}
              onClick={() => setCat(t)}
            >
              {t}
            </button>
          )
        )}
      </div>

      {/* Date Range & Market Filter Row (matching image copy 10.png) */}
      <div
        style={{
          padding: '0 12px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            background: '#fffdf8',
            borderRadius: '9999px',
            padding: '5px 10px',
            color: '#3d0808',
          }}
        >
          <CalendarDays size={12} color="#590707" />
          <select
            style={{
              border: 'none',
              background: 'transparent',
              fontSize: '10.5px',
              fontWeight: 700,
              color: '#3d0808',
              outline: 'none',
            }}
          >
            <option>20 Dec 2026 - 27 Dec 2026</option>
            <option>Last 30 Days</option>
          </select>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            background: '#fffdf8',
            borderRadius: '9999px',
            padding: '5px 10px',
            color: '#3d0808',
          }}
        >
          <SlidersHorizontal size={12} color="#590707" />
          <select
            style={{
              border: 'none',
              background: 'transparent',
              fontSize: '10.5px',
              fontWeight: 700,
              color: '#3d0808',
              outline: 'none',
            }}
          >
            <option>All Markets</option>
            <option>Kalyan</option>
            <option>Rajdhani Day</option>
          </select>
        </div>
      </div>

      {/* Transaction Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '0 12px' }}>
        {filtered.length === 0 && (
          <div className="app-cream-card" style={{ padding: '16px 14px', textAlign: 'center', fontSize: '12px', color: '#7b604d' }}>
            No transactions yet. Submit a bid or add demo points in Funds to see your transactions here.
          </div>
        )}
        {filtered.map((tx) => {
          const Icon =
            tx.category === 'Deposits'
              ? ArrowDownLeft
              : tx.category === 'Withdrawals'
                ? Landmark
                : tx.category === 'Rewards'
                  ? Gift
                  : Ticket;

          return (
            <div
              key={tx.id}
              className="app-cream-card"
              style={{
                padding: '7px 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '9px',
                    background:
                      tx.category === 'Deposits'
                        ? '#dcfce7'
                        : tx.category === 'Withdrawals'
                          ? '#fee2e2'
                          : tx.category === 'Rewards'
                            ? '#fef3c7'
                            : '#f3e8ff',
                    color:
                      tx.category === 'Deposits'
                        ? '#15803d'
                        : tx.category === 'Withdrawals'
                          ? '#b91c1c'
                          : tx.category === 'Rewards'
                            ? '#d97706'
                            : '#7c3aed',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={17} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: '13px', lineHeight: 1.2 }}>{tx.title}</div>
                  <div style={{ fontSize: '10.5px', color: '#523b2c' }}>{tx.subtitle}</div>
                  <div style={{ fontSize: '9.5px', color: '#7b604d', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <CalendarDays size={9} /> {tx.dateTime}
                  </div>
                </div>
              </div>

              <div
                style={{
                  textAlign: 'right',
                  flexShrink: 0,
                  borderLeft: '1px solid #f0dec0',
                  paddingLeft: '10px',
                }}
              >
                <div
                  style={{
                    fontWeight: 900,
                    fontSize: '13.5px',
                    color: tx.isCredit ? '#15803d' : '#b91c1c',
                    marginBottom: '2px',
                  }}
                >
                  {tx.amount}
                </div>
                <span
                  className={
                    tx.status === 'Loss' || tx.status === 'Rejected' || tx.status === 'Failed'
                      ? 'status-pill-red'
                      : tx.status === 'Pending'
                        ? 'status-pill-gold'
                        : 'status-pill-green'
                  }
                  style={{ fontSize: '9.5px', padding: '1px 8px' }}
                >
                  {tx.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
