import React, { useEffect, useState } from 'react';
import {
  Search,
  Download,
  Printer,
  Eye,
  CheckCircle2,
  Ban,
  ShieldAlert,
  RefreshCw,
  Wifi,
  X,
  ShoppingCart,
  ArrowUpCircle,
  User as UserIcon,
  Filter,
  PlusCircle,
} from 'lucide-react';
import { GoldCoinArt } from '../app/components/GoldCoinArt';
import {
  fetchAdminOverviewApi,
  fetchAdminUsersApi,
  fetchAdminUserDetailApi,
  updateAdminUserStatusApi,
  fetchAdminCoinsApi,
  adjustAdminWalletApi,
  fetchAdminBidsApi,
  updateAdminBidApi,
  fetchAdminRevenueApi,
  exportRowsToCsv,
} from './adminApi';

interface SectionProps {
  onToast: (msg: string) => void;
}

const fmtCurrency = (n: number | undefined) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const fmtDate = (d?: string | Date | null) =>
  d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

const statusBadge = (status: string) => {
  const s = String(status || '').toLowerCase();
  if (['active', 'success', 'win', 'verified', 'credited', 'connected'].includes(s)) {
    return <span className="slv-badge slv-badge-green">{status}</span>;
  }
  if (['failed', 'rejected', 'loss', 'blocked', 'disconnected'].includes(s)) {
    return <span className="slv-badge slv-badge-red">{status}</span>;
  }
  return <span className="slv-badge slv-badge-amber">{status}</span>;
};

/* ============================================================================
 * 1. DASHBOARD
 * ========================================================================== */
export const DashboardSection: React.FC<SectionProps> = ({ onToast }) => {
  const [range, setRange] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminOverviewApi(range, from, to);
      setData(res);
    } catch (err: any) {
      onToast(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [range]);

  const s = data?.stats || {};
  const api = data?.matkaApi || {};
  const recent = data?.recentTransactions || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Filters */}
      <div className="slv-admin-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {[
            { id: 'all', label: 'All Time' },
            { id: 'daily', label: 'Daily' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
            { id: 'yearly', label: 'Yearly' },
            { id: 'custom', label: 'Custom Dates' },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={range === r.id ? 'slv-admin-btn-gold' : 'slv-admin-btn-outline'}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          {range === 'custom' && (
            <>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="slv-admin-input" />
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="slv-admin-input" />
              <button type="button" onClick={load} className="slv-admin-btn-maroon">
                Apply
              </button>
            </>
          )}
          <button type="button" onClick={load} className="slv-admin-btn-outline">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Matka API Live Status Strip */}
      <div
        className="slv-admin-card"
        style={{
          background: 'linear-gradient(90deg, #590707 0%, #3d0404 100%)',
          color: '#fffdf7',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Wifi size={20} color="#ffd046" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '14px', color: '#ffe484' }}>
              Matka API Status: {api.providerName || 'SLV333 Live Matka Feed'}
            </div>
            <div style={{ fontSize: '11.5px', color: '#fde8c8' }}>
              Active Markets: {s.activeMarkets ?? 0} &bull; Last Synced: {fmtDate(api.lastSyncedAt)}
            </div>
          </div>
        </div>
        {statusBadge(api.status || 'Connected')}
      </div>

      {/* KPI Grid */}
      {loading && !data ? (
        <div className="slv-admin-card">Loading real-time statistics...</div>
      ) : (
        <div className="slv-admin-kpi-grid">
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Registered Users</span>
            <span className="slv-admin-kpi-val">{s.totalUsers ?? 0}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>
              Active: {s.activeUsers ?? 0} &bull; Inactive: {s.inactiveUsers ?? 0}
            </span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Total Coins Added</span>
            <span className="slv-admin-kpi-val">{fmtCurrency(s.totalCoinsAdded)}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>Verified Deposits</span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Coins in User Wallets</span>
            <span className="slv-admin-kpi-val">{fmtCurrency(s.coinsInWallets)}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>Current Liability</span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Total Bids Placed</span>
            <span className="slv-admin-kpi-val">{s.totalBids ?? 0}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>
              Win: {s.winningBids ?? 0} &bull; Loss: {s.losingBids ?? 0} &bull; Pending: {s.pendingBids ?? 0}
            </span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Total Revenue (Bids)</span>
            <span className="slv-admin-kpi-val">{fmtCurrency(s.totalRevenue)}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>Gross Bid Volume</span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Winning Payouts</span>
            <span className="slv-admin-kpi-val">{fmtCurrency(s.totalWinningPayouts)}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>Settled Winnings</span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Total Withdrawals</span>
            <span className="slv-admin-kpi-val">{fmtCurrency(s.totalWithdrawals)}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>Completed Payouts</span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Pending Withdrawals</span>
            <span className="slv-admin-kpi-val" style={{ color: '#b45b00' }}>{s.pendingWithdrawals ?? 0}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>Awaiting Approval</span>
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      <div className="slv-admin-card">
        <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909', marginBottom: '10px' }}>
          Recent Transactions
        </h3>
        <div className="slv-admin-table-wrap">
          <table className="slv-admin-table">
            <thead>
              <tr>
                <th>Ref ID</th>
                <th>User</th>
                <th>Category</th>
                <th>Title</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#7b604d' }}>
                    No transactions in selected period.
                  </td>
                </tr>
              ) : (
                recent.map((tx: any) => (
                  <tr key={tx._id}>
                    <td style={{ fontWeight: 700 }}>{tx.referenceNo}</td>
                    <td>{tx.userId?.fullName || 'User'}</td>
                    <td>{tx.category}</td>
                    <td>{tx.title}</td>
                    <td style={{ fontWeight: 700, color: tx.isCredit ? '#166534' : '#991b1b' }}>
                      {tx.isCredit ? '+' : '-'}
                      {fmtCurrency(tx.amount)}
                    </td>
                    <td>{statusBadge(tx.status)}</td>
                    <td>{fmtDate(tx.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. USERS MANAGEMENT
 * ========================================================================== */
export const UsersSection: React.FC<SectionProps> = ({ onToast }) => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminUsersApi(search, status);
      setUsers(res.users || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const openProfile = async (id: string) => {
    try {
      const detail = await fetchAdminUserDetailApi(id);
      setSelectedUser(detail);
    } catch (err: any) {
      onToast(err.message || 'Failed to load user profile');
    }
  };

  const handleStatusChange = async (id: string, payload: { accountStatus?: string; kycStatus?: string }) => {
    try {
      await updateAdminUserStatusApi(id, payload);
      onToast('User status updated');
      load();
      if (selectedUser?.user?._id === id) {
        openProfile(id);
      }
    } catch (err: any) {
      onToast(err.message || 'Update failed');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="slv-admin-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#7b604d' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
              placeholder="Search name, mobile, email..."
              className="slv-admin-input"
              style={{ paddingLeft: '30px', minWidth: '230px' }}
            />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="slv-admin-select">
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
            <option value="Blocked">Blocked</option>
          </select>
          <button type="button" onClick={load} className="slv-admin-btn-gold">
            Search
          </button>
        </div>
        <span style={{ fontSize: '12px', fontWeight: 700, color: '#540909' }}>
          Total Found: {users.length}
        </span>
      </div>

      <div className="slv-admin-card">
        <div className="slv-admin-table-wrap">
          <table className="slv-admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Mobile / Email</th>
                <th>Wallet Balance</th>
                <th>KYC</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center' }}>Loading users...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#7b604d' }}>No users found.</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{u.fullName}</div>
                      <div style={{ fontSize: '11px', color: '#7b604d' }}>Code: {u.referralCode}</div>
                    </td>
                    <td>
                      <div>{u.phone}</div>
                      <div style={{ fontSize: '11px', color: '#7b604d' }}>{u.email || '—'}</div>
                    </td>
                    <td style={{ fontWeight: 800, color: '#540909' }}>{fmtCurrency(u.walletBalance)}</td>
                    <td>{statusBadge(u.kycStatus || (u.isVerified ? 'Verified' : 'Pending'))}</td>
                    <td>{statusBadge(u.accountStatus || 'Active')}</td>
                    <td>{fmtDate(u.lastLoginAt || u.updatedAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button type="button" onClick={() => openProfile(u._id)} className="slv-admin-btn-outline" style={{ padding: '4px 8px', fontSize: '11px' }}>
                          <Eye size={13} /> Profile
                        </button>
                        {u.accountStatus !== 'Active' ? (
                          <button type="button" onClick={() => handleStatusChange(u._id, { accountStatus: 'Active' })} className="slv-admin-btn-gold" style={{ padding: '4px 8px', fontSize: '11px' }}>
                            <CheckCircle2 size={13} /> Activate
                          </button>
                        ) : (
                          <button type="button" onClick={() => handleStatusChange(u._id, { accountStatus: 'Suspended' })} className="slv-admin-btn-outline" style={{ padding: '4px 8px', fontSize: '11px' }}>
                            <ShieldAlert size={13} /> Suspend
                          </button>
                        )}
                        {u.accountStatus !== 'Blocked' && (
                          <button type="button" onClick={() => handleStatusChange(u._id, { accountStatus: 'Blocked' })} className="slv-admin-btn-maroon" style={{ padding: '4px 8px', fontSize: '11px' }}>
                            <Ban size={13} /> Block
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual User Profile Modal */}
      {selectedUser && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            zIndex: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div className="slv-admin-card" style={{ width: '100%', maxWidth: '820px', maxHeight: '88vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#540909' }}>
                  {selectedUser.user.fullName} — Profile &amp; Activity
                </h3>
                <div style={{ fontSize: '12px', color: '#7b604d' }}>
                  {selectedUser.user.phone} &bull; {selectedUser.user.email || 'No email'} &bull; Wallet:{' '}
                  <strong>{fmtCurrency(selectedUser.user.walletBalance)}</strong>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedUser(null)} className="slv-admin-btn-outline">
                <X size={16} /> Close
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
              <button type="button" onClick={() => handleStatusChange(selectedUser.user._id, { kycStatus: 'Verified' })} className="slv-admin-btn-gold">
                Verify KYC
              </button>
              <button type="button" onClick={() => handleStatusChange(selectedUser.user._id, { kycStatus: 'Rejected' })} className="slv-admin-btn-outline">
                Reject KYC
              </button>
            </div>

            <h4 style={{ fontSize: '13.5px', fontWeight: 700, marginBottom: '6px' }}>
              Login Activity ({selectedUser.user.loginHistory?.length || 0})
            </h4>
            <div style={{ fontSize: '12px', background: '#fdf6e9', padding: '8px 10px', borderRadius: '10px', marginBottom: '12px' }}>
              {selectedUser.user.loginHistory?.length
                ? selectedUser.user.loginHistory.slice(0, 5).map((l: any, idx: number) => (
                    <div key={idx}>
                      {fmtDate(l.loggedAt)} &bull; IP: {l.ip || 'Unknown'}
                    </div>
                  ))
                : 'No recent login records.'}
            </div>

            <h4 style={{ fontSize: '13.5px', fontWeight: 700, marginBottom: '6px' }}>
              Coin &amp; Withdrawal History ({selectedUser.transactions.length})
            </h4>
            <div className="slv-admin-table-wrap" style={{ marginBottom: '12px' }}>
              <table className="slv-admin-table">
                <thead>
                  <tr>
                    <th>Ref</th>
                    <th>Category</th>
                    <th>Title</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedUser.transactions.slice(0, 15).map((t: any) => (
                    <tr key={t._id}>
                      <td>{t.referenceNo}</td>
                      <td>{t.category}</td>
                      <td>{t.title}</td>
                      <td>{fmtCurrency(t.amount)}</td>
                      <td>{statusBadge(t.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h4 style={{ fontSize: '13.5px', fontWeight: 700, marginBottom: '6px' }}>
              Bidding &amp; Win/Loss History ({selectedUser.bids.length})
            </h4>
            <div className="slv-admin-table-wrap">
              <table className="slv-admin-table">
                <thead>
                  <tr>
                    <th>Bid No</th>
                    <th>Market</th>
                    <th>Game</th>
                    <th>Number</th>
                    <th>Amount</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedUser.bids.slice(0, 15).map((b: any) => (
                    <tr key={b._id}>
                      <td>{b.bidNo}</td>
                      <td>{b.marketName}</td>
                      <td>{b.category}</td>
                      <td>{b.bidNumber}</td>
                      <td>{fmtCurrency(b.amount)}</td>
                      <td>{statusBadge(b.result)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. COINS HISTORY
 * ========================================================================== */
export const CoinsSection: React.FC<SectionProps> = ({ onToast }) => {
  const [subTab, setSubTab] = useState<'all' | 'purchases' | 'withdrawals' | 'userwise'>('all');
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<'all' | 'today' | '7d' | '30d'>('all');
  const [txType, setTxType] = useState('All');
  const [status, setStatus] = useState('All');
  const [method, setMethod] = useState('All');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);

  const [showAdjust, setShowAdjust] = useState(false);
  const [adjUserId, setAdjUserId] = useState('');
  const [adjType, setAdjType] = useState<'credit' | 'debit'>('credit');
  const [adjAmount, setAdjAmount] = useState('');
  const [adjReason, setAdjReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const res = await fetchAdminCoinsApi('', 'All');
      setData(res);
      if (!adjUserId && res.users?.length) setAdjUserId(res.users[0]._id);
    } catch (err: any) {
      onToast(err.message || 'Failed to load coins history');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adjustAdminWalletApi({
        userId: adjUserId,
        type: adjType,
        amount: Number(adjAmount),
        reason: adjReason,
      });
      onToast('Wallet adjustment recorded with audit log');
      setAdjAmount('');
      setAdjReason('');
      setShowAdjust(false);
      load();
    } catch (err: any) {
      onToast(err.message || 'Adjustment failed');
    } finally {
      setSubmitting(false);
    }
  };

  const allTxs: any[] = data?.transactions || [];
  const allUsers: any[] = data?.users || [];

  const totalPurchased = allTxs
    .filter((t) => t.category === 'Deposits' && (t.status === 'Success' || t.status === 'Credited'))
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalWithdrawn = allTxs
    .filter((t) => t.category === 'Withdrawals' && (t.status === 'Success' || t.status === 'Credited'))
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const now = Date.now();
  const filteredTxs = allTxs.filter((t) => {
    if (subTab === 'purchases' && t.category !== 'Deposits') return false;
    if (subTab === 'withdrawals' && t.category !== 'Withdrawals') return false;
    if (txType !== 'All' && t.category !== txType) return false;
    if (status !== 'All' && t.status !== status) return false;

    if (method !== 'All') {
      const hay = `${t.title} ${t.subtitle} ${t.referenceNo}`.toLowerCase();
      if (!hay.includes(method.toLowerCase())) return false;
    }

    if (dateRange !== 'all' && t.createdAt) {
      const ageMs = now - new Date(t.createdAt).getTime();
      if (dateRange === 'today' && ageMs > 24 * 3600 * 1000) return false;
      if (dateRange === '7d' && ageMs > 7 * 24 * 3600 * 1000) return false;
      if (dateRange === '30d' && ageMs > 30 * 24 * 3600 * 1000) return false;
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${t.referenceNo} ${t.title} ${t.subtitle} ${t.userId?.fullName || ''} ${t.userId?.phone || ''} ${t.userId?.email || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredTxs.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedTxs = filteredTxs.slice((safePage - 1) * pageSize, safePage * pageSize);

  const userWiseRows = allUsers
    .map((u) => {
      const uTxs = allTxs.filter((t) => String(t.userId?._id || t.userId) === String(u._id));
      const purchased = uTxs
        .filter((t) => t.category === 'Deposits' && (t.status === 'Success' || t.status === 'Credited'))
        .reduce((s, t) => s + (t.amount || 0), 0);
      const withdrawn = uTxs
        .filter((t) => t.category === 'Withdrawals' && (t.status === 'Success' || t.status === 'Credited'))
        .reduce((s, t) => s + (t.amount || 0), 0);
      return { ...u, purchased, withdrawn, txCount: uTxs.length };
    })
    .filter((u) => {
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return `${u.fullName} ${u.phone} ${u.email || ''}`.toLowerCase().includes(q);
    });

  const txTypeBadge = (t: any) => {
    const titleLower = String(t.title || '').toLowerCase();
    if (t.category === 'Deposits') {
      return (
        <span className="slv-badge slv-badge-green" style={{ marginBottom: '3px' }}>
          Coins Purchased
        </span>
      );
    }
    if (t.category === 'Withdrawals' && !titleLower.includes('admin')) {
      return (
        <span className="slv-badge slv-badge-red" style={{ marginBottom: '3px' }}>
          Coins Withdrawn
        </span>
      );
    }
    if (titleLower.includes('admin')) {
      return (
        <span className="slv-badge slv-badge-green" style={{ marginBottom: '3px' }}>
          Coins Added (By Admin)
        </span>
      );
    }
    if (t.category === 'Game Bets') {
      return (
        <span className="slv-badge slv-badge-red" style={{ marginBottom: '3px' }}>
          Coins Debited (Usage)
        </span>
      );
    }
    return (
      <span className="slv-badge slv-badge-amber" style={{ marginBottom: '3px' }}>
        {t.category}
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top 2 Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
        <div
          className="slv-admin-card"
          style={{
            background: 'linear-gradient(135deg, #fff8dc 0%, #faecd2 100%)',
            border: '1px solid #e6c690',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                background: '#fffdf7',
                border: '1px solid #e6c690',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#750b0b',
              }}
            >
              <ShoppingCart size={22} />
            </div>
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#540909' }}>Total Coins Purchased</div>
              <div style={{ fontSize: '26px', fontWeight: 900, color: '#3d0808', lineHeight: 1.1 }}>
                {fmtCurrency(totalPurchased)}
              </div>
            </div>
          </div>
          <GoldCoinArt variant="stack" coins={500} size={58} />
        </div>

        <div
          className="slv-admin-card"
          style={{
            background: 'linear-gradient(135deg, #fff5f5 0%, #fde8e8 100%)',
            border: '1px solid #f5bcbc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                background: '#fffdf7',
                border: '1px solid #f5bcbc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#991b1b',
              }}
            >
              <ArrowUpCircle size={22} />
            </div>
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#7f1d1d' }}>Total Coins Withdrawn</div>
              <div style={{ fontSize: '26px', fontWeight: 900, color: '#991b1b', lineHeight: 1.1 }}>
                {fmtCurrency(totalWithdrawn)}
              </div>
            </div>
          </div>
          <GoldCoinArt variant="stack" coins={200} size={58} />
        </div>
      </div>

      {/* 4 Sub-Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'all', label: 'Coins History', Icon: GoldCoinArt },
            { id: 'purchases', label: 'Purchase History', Icon: ShoppingCart },
            { id: 'withdrawals', label: 'Withdrawal History', Icon: ArrowUpCircle },
            { id: 'userwise', label: 'User-wise History', Icon: UserIcon },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSubTab(id as any);
                setPage(1);
              }}
              className={subTab === id ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
              style={{ padding: '9px 14px', fontSize: '13px' }}
            >
              {id === 'all' ? <GoldCoinArt variant="single" size={18} /> : <Icon size={15} />}
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAdjust((v) => !v)}
          className="slv-admin-btn-gold no-print"
        >
          <PlusCircle size={15} /> {showAdjust ? 'Close Correction' : 'Wallet Correction'}
        </button>
      </div>

      {/* Collapsible Authorized Wallet Correction */}
      {showAdjust && (
        <form onSubmit={handleAdjust} className="slv-admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h3 style={{ fontSize: '14.5px', fontWeight: 800, color: '#540909' }}>
            Authorized Wallet Correction (With Mandatory Audit Reason)
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
            <select value={adjUserId} onChange={(e) => setAdjUserId(e.target.value)} className="slv-admin-select">
              {allUsers.map((u: any) => (
                <option key={u._id} value={u._id}>
                  {u.fullName} ({fmtCurrency(u.walletBalance)})
                </option>
              ))}
            </select>
            <select value={adjType} onChange={(e) => setAdjType(e.target.value as 'credit' | 'debit')} className="slv-admin-select">
              <option value="credit">Credit (+ Coins)</option>
              <option value="debit">Debit (- Coins)</option>
            </select>
            <input
              type="number"
              min={1}
              required
              placeholder="Coins amount"
              value={adjAmount}
              onChange={(e) => setAdjAmount(e.target.value)}
              className="slv-admin-input"
            />
            <input
              type="text"
              required
              placeholder="Mandatory audit reason..."
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
              className="slv-admin-input"
            />
            <button type="submit" disabled={submitting} className="slv-admin-btn-gold" style={{ justifyContent: 'center' }}>
              {submitting ? 'Applying...' : 'Apply Correction'}
            </button>
          </div>
        </form>
      )}

      {/* Main Coins History Card */}
      <div className="slv-admin-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <GoldCoinArt variant="stack" coins={1000} size={42} />
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#540909', lineHeight: 1.15 }}>
                Coins History
              </h3>
              <p style={{ fontSize: '12px', color: '#7b604d' }}>
                Complete record of coins added, deducted, purchased and withdrawn by users
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }} className="no-print">
            <button type="button" onClick={() => window.print()} className="slv-admin-btn-outline">
              <Printer size={14} /> Export PDF
            </button>
            <button
              type="button"
              onClick={() =>
                exportRowsToCsv(
                  'slv333-coins-history.csv',
                  ['TxnID', 'User', 'Phone', 'Category', 'Title', 'Coins', 'WalletBalance', 'Status', 'Date'],
                  filteredTxs.map((t: any) => [
                    t.referenceNo,
                    t.userId?.fullName || 'User',
                    t.userId?.phone || '',
                    t.category,
                    t.title,
                    `${t.isCredit ? '+' : '-'}${t.amount}`,
                    t.userId?.walletBalance ?? 0,
                    t.status,
                    fmtDate(t.createdAt),
                  ])
                )
              }
              className="slv-admin-btn-outline"
            >
              <Download size={14} /> Export Excel
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '8px', marginBottom: '14px' }}>
          <div style={{ position: 'relative', gridColumn: 'span 2' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#7b604d' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by User Name, Mobile Number or Txn ID"
              className="slv-admin-input"
              style={{ width: '100%', paddingLeft: '30px' }}
            />
          </div>

          <select value={dateRange} onChange={(e) => { setDateRange(e.target.value as any); setPage(1); }} className="slv-admin-select">
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          <select value={txType} onChange={(e) => { setTxType(e.target.value); setPage(1); }} className="slv-admin-select">
            <option value="All">All Transactions</option>
            <option value="Deposits">Coins Purchased</option>
            <option value="Withdrawals">Coins Withdrawn</option>
            <option value="Game Bets">Coins Debited (Bids)</option>
            <option value="Rewards">Rewards / Admin</option>
          </select>

          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="slv-admin-select">
            <option value="All">All Status</option>
            <option value="Success">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select value={method} onChange={(e) => { setMethod(e.target.value); setPage(1); }} className="slv-admin-select">
            <option value="All">All Methods</option>
            <option value="Razorpay">Razorpay</option>
            <option value="Admin">Admin</option>
            <option value="Bank">Bank Transfer</option>
            <option value="Bid">Game Bid</option>
          </select>

          <button type="button" onClick={load} className="slv-admin-btn-maroon" style={{ justifyContent: 'center' }}>
            <Filter size={14} /> Apply Filter
          </button>
        </div>

        {/* Table: User-wise vs Transactions */}
        {subTab === 'userwise' ? (
          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User Details</th>
                  <th>Total Purchased</th>
                  <th>Total Withdrawn</th>
                  <th>Transactions</th>
                  <th>Current Wallet</th>
                </tr>
              </thead>
              <tbody>
                {userWiseRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#7b604d' }}>No matching users found.</td>
                  </tr>
                ) : (
                  userWiseRows.map((u, idx) => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 700 }}>{idx + 1}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{u.fullName}</div>
                        <div style={{ fontSize: '11px', color: '#7b604d' }}>
                          {u.phone} {u.email ? `• ${u.email}` : ''}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: '#166534' }}>+{fmtCurrency(u.purchased)}</td>
                      <td style={{ fontWeight: 700, color: '#991b1b' }}>-{fmtCurrency(u.withdrawn)}</td>
                      <td>{u.txCount} txns</td>
                      <td style={{ fontWeight: 800, color: '#540909' }}>{fmtCurrency(u.walletBalance)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <div className="slv-admin-table-wrap">
              <table className="slv-admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User Details</th>
                    <th>Transaction Details</th>
                    <th>Coins</th>
                    <th>Wallet Balance</th>
                    <th>Status</th>
                    <th>Date &amp; Time</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedTxs.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', color: '#7b604d' }}>
                        No coin transactions match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    pagedTxs.map((t: any, idx: number) => (
                      <tr key={t._id}>
                        <td style={{ fontWeight: 700 }}>{(safePage - 1) * pageSize + idx + 1}</td>
                        <td>
                          <div style={{ fontWeight: 700 }}>{t.userId?.fullName || 'User'}</div>
                          <div style={{ fontSize: '11px', color: '#7b604d' }}>{t.userId?.phone || '—'}</div>
                        </td>
                        <td>
                          {txTypeBadge(t)}
                          <div style={{ fontSize: '11.5px', fontWeight: 700 }}>Txn ID: {t.referenceNo}</div>
                          <div style={{ fontSize: '11px', color: '#7b604d' }}>{t.subtitle || t.title}</div>
                        </td>
                        <td style={{ fontWeight: 800, fontSize: '14px', color: t.isCredit ? '#166534' : '#991b1b' }}>
                          {t.isCredit ? '+' : '-'}{Number(t.amount || 0).toLocaleString('en-IN')}
                        </td>
                        <td style={{ fontWeight: 700 }}>
                          {fmtCurrency(t.userId?.walletBalance ?? 0)}
                        </td>
                        <td>{statusBadge(t.status === 'Success' ? 'Successful' : t.status)}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(t.createdAt)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginTop: '12px', fontSize: '12px', color: '#7b604d' }}>
              <span>
                Showing {filteredTxs.length === 0 ? 0 : (safePage - 1) * pageSize + 1} to{' '}
                {Math.min(safePage * pageSize, filteredTxs.length)} of {filteredTxs.length} Transactions
              </span>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="slv-admin-btn-outline"
                  style={{ padding: '4px 10px' }}
                >
                  &lt;
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((pNum) => (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => setPage(pNum)}
                    className={safePage === pNum ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
                    style={{ padding: '4px 10px' }}
                  >
                    {pNum}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="slv-admin-btn-outline"
                  style={{ padding: '4px 10px' }}
                >
                  &gt;
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. BIDS MANAGEMENT
 * ========================================================================== */
export const BidsSection: React.FC<SectionProps> = ({ onToast }) => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [bids, setBids] = useState<any[]>([]);

  const load = async () => {
    try {
      const res = await fetchAdminBidsApi(search, status);
      setBids(res.bids || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to load bids');
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const handleSettle = async (id: string, result: 'Win' | 'Loss') => {
    try {
      await updateAdminBidApi(id, { result });
      onToast(`Bid marked as ${result}`);
      load();
    } catch (err: any) {
      onToast(err.message || 'Failed to update bid');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="slv-admin-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search Bid ID, Market, Digit..."
            className="slv-admin-input"
          />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="slv-admin-select">
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Win">Win</option>
            <option value="Loss">Loss</option>
          </select>
          <button type="button" onClick={load} className="slv-admin-btn-gold">Filter</button>
        </div>

        <button
          type="button"
          onClick={() =>
            exportRowsToCsv(
              'slv333-bids-report.csv',
              ['BidID', 'User', 'Market', 'Category', 'Number', 'Coins', 'Date', 'Status', 'Payout'],
              bids.map((b) => [
                b.bidNo,
                b.userId?.fullName || 'User',
                b.marketName,
                b.category,
                b.bidNumber,
                b.amount,
                b.bidDate,
                b.result,
                b.payout,
              ])
            )
          }
          className="slv-admin-btn-outline"
        >
          <Download size={14} /> Export Bids CSV
        </button>
      </div>

      <div className="slv-admin-card">
        <div className="slv-admin-table-wrap">
          <table className="slv-admin-table">
            <thead>
              <tr>
                <th>Bid ID</th>
                <th>User</th>
                <th>Market</th>
                <th>Bid Details</th>
                <th>Coins</th>
                <th>Date &amp; Time</th>
                <th>Status</th>
                <th>Result / Payout</th>
                <th>Audit Action</th>
              </tr>
            </thead>
            <tbody>
              {bids.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#7b604d' }}>No bid records found.</td>
                </tr>
              ) : (
                bids.map((b) => (
                  <tr key={b._id}>
                    <td style={{ fontWeight: 700 }}>{b.bidNo}</td>
                    <td>{b.userId?.fullName || 'User'}</td>
                    <td>{b.marketName}</td>
                    <td>{b.category} &bull; <strong>{b.bidNumber}</strong></td>
                    <td style={{ fontWeight: 700 }}>{fmtCurrency(b.amount)}</td>
                    <td>{fmtDate(b.createdAt)}</td>
                    <td>{statusBadge(b.result)}</td>
                    <td>{b.payout > 0 ? fmtCurrency(b.payout) : '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button type="button" onClick={() => handleSettle(b._id, 'Win')} className="slv-admin-btn-gold" style={{ padding: '4px 8px', fontSize: '11px' }}>
                          Win
                        </button>
                        <button type="button" onClick={() => handleSettle(b._id, 'Loss')} className="slv-admin-btn-outline" style={{ padding: '4px 8px', fontSize: '11px' }}>
                          Loss
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. REVENUE MANAGEMENT
 * ========================================================================== */
export const RevenueSection: React.FC<SectionProps> = ({ onToast }) => {
  const [range, setRange] = useState('all');
  const [data, setData] = useState<any>(null);

  const load = async () => {
    try {
      const res = await fetchAdminRevenueApi(range);
      setData(res);
    } catch (err: any) {
      onToast(err.message || 'Failed to load revenue');
    }
  };

  useEffect(() => {
    load();
  }, [range]);

  const sum = data?.summary || {};
  const series = data?.series || [];
  const maxBar = Math.max(1, ...series.map((d: any) => Math.max(d.bids, d.deposits, d.payouts)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="slv-admin-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {['all', 'daily', 'weekly', 'monthly', 'yearly'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={range === r ? 'slv-admin-btn-gold' : 'slv-admin-btn-outline'}
              style={{ textTransform: 'capitalize' }}
            >
              {r === 'all' ? 'All Time' : r}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '8px' }} className="no-print">
          <button
            type="button"
            onClick={() =>
              exportRowsToCsv(
                'slv333-revenue-report.csv',
                ['Date', 'BidsVolume', 'Deposits', 'WinningPayouts'],
                series.map((s: any) => [s.date, s.bids, s.deposits, s.payouts])
              )
            }
            className="slv-admin-btn-outline"
          >
            <Download size={14} /> Export CSV
          </button>
          <button type="button" onClick={() => window.print()} className="slv-admin-btn-outline">
            <Printer size={14} /> Print PDF
          </button>
        </div>
      </div>

      <div className="slv-admin-kpi-grid">
        <div className="slv-admin-kpi">
          <span className="slv-admin-kpi-label">Total Gross Revenue</span>
          <span className="slv-admin-kpi-val">{fmtCurrency(sum.grossRevenue)}</span>
        </div>
        <div className="slv-admin-kpi">
          <span className="slv-admin-kpi-label">Total Deposits</span>
          <span className="slv-admin-kpi-val">{fmtCurrency(sum.totalDeposits)}</span>
        </div>
        <div className="slv-admin-kpi">
          <span className="slv-admin-kpi-label">Winning Payouts</span>
          <span className="slv-admin-kpi-val">{fmtCurrency(sum.totalWinningPayouts)}</span>
        </div>
        <div className="slv-admin-kpi">
          <span className="slv-admin-kpi-label">Total Withdrawals</span>
          <span className="slv-admin-kpi-val">{fmtCurrency(sum.totalWithdrawals)}</span>
        </div>
        <div className="slv-admin-kpi">
          <span className="slv-admin-kpi-label">Gateway Charges (Est 2%)</span>
          <span className="slv-admin-kpi-val">{fmtCurrency(sum.gatewayCharges)}</span>
        </div>
        <div className="slv-admin-kpi" style={{ background: '#590707', color: '#ffe484' }}>
          <span className="slv-admin-kpi-label" style={{ color: '#fde8c8' }}>Net Revenue</span>
          <span className="slv-admin-kpi-val" style={{ color: '#ffd046' }}>{fmtCurrency(sum.netRevenue)}</span>
        </div>
      </div>

      <div className="slv-admin-card">
        <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909', marginBottom: '12px' }}>
          Daily Revenue &amp; Deposits Graph
        </h3>
        {series.length === 0 ? (
          <div style={{ fontSize: '13px', color: '#7b604d' }}>No financial data for the selected range.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {series.map((d: any) => (
              <div key={d.date} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 110px', gap: '10px', alignItems: 'center', fontSize: '12px' }}>
                <span style={{ fontWeight: 700 }}>{d.date}</span>
                <div style={{ background: '#faecd2', borderRadius: '8px', height: '16px', overflow: 'hidden', display: 'flex' }}>
                  <div
                    style={{
                      width: `${Math.min(100, Math.round((d.bids / maxBar) * 100))}%`,
                      background: 'linear-gradient(90deg, #8f1111 0%, #f5ad16 100%)',
                    }}
                    title={`Bids: ${fmtCurrency(d.bids)}`}
                  />
                </div>
                <span style={{ textAlign: 'right', fontWeight: 700 }}>{fmtCurrency(d.bids)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
