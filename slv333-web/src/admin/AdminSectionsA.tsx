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
  Users as UsersIcon,
  Calendar,
  Trophy,
  XCircle,
  Layers,
  Info,
  TrendingUp,
  Wallet,
  Trash2,
} from 'lucide-react';
import { GoldCoinArt } from '../app/components/GoldCoinArt';
import {
  fetchAdminOverviewApi,
  fetchAdminUsersApi,
  fetchAdminUserDetailApi,
  updateAdminUserStatusApi,
  deleteAdminUserApi,
  fetchAdminCoinsApi,
  fetchAdminManualDepositsApi,
  actOnManualDepositApi,
  fetchAdminBidsApi,
  updateAdminBidApi,
  revertAdminBidApi,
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
            <span className="slv-admin-kpi-label">Total Deposits</span>
            <span className="slv-admin-kpi-val">{fmtCurrency(s.totalCoinsAdded)}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>Verified Deposits</span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Total User Wallet Balance</span>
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
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Today Bet Amount</span>
            <span className="slv-admin-kpi-val">{fmtCurrency(s.todayBetAmount)}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>Today&apos;s Total Stake</span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Today Deposit</span>
            <span className="slv-admin-kpi-val" style={{ color: '#15803d' }}>{fmtCurrency(s.todayDeposit)}</span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>Today&apos;s Verified Deposits</span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Today Winning / Profit</span>
            <span className="slv-admin-kpi-val" style={{ color: (s.todayProfit ?? 0) >= 0 ? '#15803d' : '#b91c1c' }}>
              {fmtCurrency(s.todayProfit)}
            </span>
            <span style={{ fontSize: '11px', color: '#7b604d' }}>
              Win Payout: {fmtCurrency(s.todayWinAmount)}
            </span>
          </div>
          <div className="slv-admin-kpi">
            <span className="slv-admin-kpi-label">Zero Balance / Banned</span>
            <span className="slv-admin-kpi-val">{s.zeroBalanceUsers ?? 0}</span>
            <span style={{ fontSize: '11px', color: '#b91c1c' }}>
              Banned / Suspended: {s.bannedUsers ?? 0}
            </span>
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
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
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

  const handleDeleteUser = async (u: any) => {
    if (
      !window.confirm(
        `Delete user "${u.fullName}" (${u.phone})? This will permanently delete their account, wallet, bids, and transaction history.`
      )
    ) {
      return;
    }
    try {
      await deleteAdminUserApi(u._id);
      if (selectedUser?.user?._id === u._id) setSelectedUser(null);
      onToast(`Deleted user ${u.fullName} and all their data.`);
      load();
    } catch (err: any) {
      onToast(err.message || 'Failed to delete user');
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

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayUsersCount = users.filter(
    (u) => u.createdAt && new Date(u.createdAt).toISOString().slice(0, 10) === todayStr
  ).length;
  const dateWiseUsersCount = users.filter(
    (u) => u.createdAt && new Date(u.createdAt).toISOString().slice(0, 10) === selectedDate
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top 3 KPI Cards in ONE row */}
      <div className="slv-kpi-row-3">
        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fff8eb' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#fde68a', color: '#78350f' }}>
            <UsersIcon size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#7b604d' }}>Total Users</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '22px', fontWeight: 900, color: '#3d0808' }}>{users.length}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#dcfce7', color: '#166534' }}>
            <Calendar size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#166534' }}>Today Users</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '22px', fontWeight: 900, color: '#15803d' }}>{todayUsersCount}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fff1f2', borderColor: '#fecdd3' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#ffe4e6', color: '#9f1239' }}>
            <Calendar size={17} />
          </div>
          <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#9f1239' }}>
              Date-wise: <strong style={{ color: '#881337' }}>{dateWiseUsersCount}</strong>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="slv-admin-input"
              style={{ width: '100%', maxWidth: '100%', marginTop: '3px', padding: '2px 4px', fontSize: '10px' }}
            />
          </div>
        </div>
      </div>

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
                <th>#</th>
                <th>User Details</th>
                <th>Wallet</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center' }}>Loading users...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#7b604d' }}>No users found.</td>
                </tr>
              ) : (
                users.map((u, idx) => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 700 }}>{idx + 1}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 700 }}>{u.fullName}</div>
                      <div style={{ fontSize: '11px', color: '#7b604d' }}>{u.phone}</div>
                      <div style={{ fontSize: '11px', color: '#7b604d' }}>{u.email || '—'}</div>
                    </td>
                    <td style={{ fontWeight: 800, color: '#540909', whiteSpace: 'nowrap' }}>{fmtCurrency(u.walletBalance)}</td>
                    <td>{statusBadge(u.accountStatus || 'Active')}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(u.lastLoginAt || u.updatedAt)}</td>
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
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          style={{
                            padding: '4px 8px',
                            fontSize: '11px',
                            borderRadius: '8px',
                            background: '#fee2e2',
                            color: '#b91c1c',
                            border: '1px solid #fecaca',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Trash2 size={13} /> Delete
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
              Wallet &amp; Withdrawal History ({selectedUser.transactions.length})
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

  const [manualDeposits, setManualDeposits] = useState<any[]>([]);

  const load = async () => {
    try {
      const [res, manualRes] = await Promise.all([
        fetchAdminCoinsApi('', 'All'),
        fetchAdminManualDepositsApi('All').catch(() => ({ deposits: [] })),
      ]);
      setData(res);
      setManualDeposits(manualRes?.deposits || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to load transaction history');
    }
  };

  useEffect(() => {
    load();
  }, []);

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
          Deposit
        </span>
      );
    }
    if (t.category === 'Withdrawals' && !titleLower.includes('admin')) {
      return (
        <span className="slv-badge slv-badge-red" style={{ marginBottom: '3px' }}>
          Withdrawal
        </span>
      );
    }
    if (titleLower.includes('admin')) {
      return (
        <span className="slv-badge slv-badge-green" style={{ marginBottom: '3px' }}>
          Added (By Admin)
        </span>
      );
    }
    if (t.category === 'Game Bets') {
      return (
        <span className="slv-badge slv-badge-red" style={{ marginBottom: '3px' }}>
          Bet Debited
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
      <div className="slv-coins-summary-grid">
        <div
          className="slv-admin-card slv-coins-summary-card"
          style={{
            background: 'linear-gradient(135deg, #fff8dc 0%, #faecd2 100%)',
            border: '1px solid #e6c690',
          }}
        >
          <div className="slv-coins-summary-left">
            <div
              className="slv-coins-summary-icon"
              style={{
                background: '#fffdf7',
                border: '1px solid #e6c690',
                color: '#750b0b',
              }}
            >
              <ShoppingCart size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="slv-coins-summary-label" style={{ color: '#540909' }}>Total Deposits</div>
              <div className="slv-coins-summary-val" style={{ color: '#3d0808' }}>
                {fmtCurrency(totalPurchased)}
              </div>
            </div>
          </div>
          <GoldCoinArt variant="stack" coins={500} size={52} className="slv-coins-summary-art" />
        </div>

        <div
          className="slv-admin-card slv-coins-summary-card"
          style={{
            background: 'linear-gradient(135deg, #fff5f5 0%, #fde8e8 100%)',
            border: '1px solid #f5bcbc',
          }}
        >
          <div className="slv-coins-summary-left">
            <div
              className="slv-coins-summary-icon"
              style={{
                background: '#fffdf7',
                border: '1px solid #f5bcbc',
                color: '#991b1b',
              }}
            >
              <ArrowUpCircle size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="slv-coins-summary-label" style={{ color: '#7f1d1d' }}>Total Withdrawals</div>
              <div className="slv-coins-summary-val" style={{ color: '#991b1b' }}>
                {fmtCurrency(totalWithdrawn)}
              </div>
            </div>
          </div>
          <GoldCoinArt variant="stack" coins={200} size={52} className="slv-coins-summary-art" />
        </div>
      </div>

      {/* Manual Deposit Requests (UPI / QR) */}
      {manualDeposits.length > 0 && (
        <div className="slv-admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909' }}>
                Manual Deposit Requests (UPI / QR)
              </h3>
              <p style={{ fontSize: '12px', color: '#7b604d' }}>
                Verify UTR / payment screenshot and approve to credit user wallet (+ Deposit Bonus &amp; Referral Reward if eligible).
              </p>
            </div>
            <button type="button" onClick={load} className="slv-admin-btn-outline" style={{ fontSize: '12px' }}>
              <RefreshCw size={13} /> Refresh
            </button>
          </div>
          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Amount</th>
                  <th>UTR / Ref</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {manualDeposits.slice(0, 20).map((d: any) => (
                  <tr key={d._id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{d.userId?.fullName || 'User'}</div>
                      <div style={{ fontSize: '11px', color: '#7b604d' }}>{d.userId?.phone}</div>
                    </td>
                    <td style={{ fontWeight: 800, color: '#15803d' }}>₹{d.amount}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{d.payoutDetails?.upiId || d.subtitle}</div>
                      {d.payoutDetails?.qrImage && (
                        <a href={d.payoutDetails.qrImage} target="_blank" rel="noreferrer" style={{ fontSize: '11px', color: '#0284c7', textDecoration: 'underline' }}>
                          View Screenshot
                        </a>
                      )}
                    </td>
                    <td>
                      <span
                        className={`slv-badge ${
                          d.status === 'Success'
                            ? 'slv-badge-green'
                            : d.status === 'Rejected'
                              ? 'slv-badge-red'
                              : 'slv-badge-gold'
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td>
                      {d.status === 'Pending' ? (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await actOnManualDepositApi(d._id, { action: 'approve' });
                                onToast(`Approved ₹${d.amount} manual deposit!`);
                                load();
                              } catch (err: any) {
                                onToast(err.message || 'Approval failed');
                              }
                            }}
                            className="slv-admin-btn-gold"
                            style={{ padding: '4px 10px', fontSize: '11.5px' }}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const reason = window.prompt('Rejection reason:', 'Invalid UTR / Payment not received');
                              if (!reason) return;
                              try {
                                await actOnManualDepositApi(d._id, { action: 'reject', reason });
                                onToast('Manual deposit rejected.');
                                load();
                              } catch (err: any) {
                                onToast(err.message || 'Rejection failed');
                              }
                            }}
                            className="slv-admin-btn-outline"
                            style={{ padding: '4px 10px', fontSize: '11.5px', color: '#dc2626', borderColor: '#fca5a5' }}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '11.5px', color: '#7b604d' }}>Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4 Sub-Tabs */}
      <div className="slv-one-line-row" style={{ justifyContent: 'space-between' }}>
        <div className="slv-one-line-row" style={{ gap: '6px' }}>
          {[
            { id: 'all', label: 'Transaction History', Icon: GoldCoinArt },
            { id: 'purchases', label: 'Deposit History', Icon: ShoppingCart },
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
              style={{ padding: '7px 11px', fontSize: '12px' }}
            >
              {id === 'all' ? <GoldCoinArt variant="single" size={16} /> : <Icon size={14} />}
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Transaction History Card */}
      <div className="slv-admin-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <GoldCoinArt variant="stack" coins={1000} size={42} />
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#540909', lineHeight: 1.15 }}>
                Transaction History
              </h3>
              <p style={{ fontSize: '12px', color: '#7b604d' }}>
                Complete record of deposits, withdrawals, game bets and rewards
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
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

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
            <select value={dateRange} onChange={(e) => { setDateRange(e.target.value as any); setPage(1); }} className="slv-admin-select" style={{ width: '100%', padding: '7px 10px', fontSize: '12px' }}>
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>

            <select value={txType} onChange={(e) => { setTxType(e.target.value); setPage(1); }} className="slv-admin-select" style={{ width: '100%', padding: '7px 10px', fontSize: '12px' }}>
              <option value="All">All Transactions</option>
              <option value="Deposits">Deposits</option>
              <option value="Withdrawals">Withdrawals</option>
              <option value="Game Bets">Game Bets</option>
              <option value="Rewards">Rewards / Admin</option>
            </select>

            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="slv-admin-select" style={{ width: '100%', padding: '7px 10px', fontSize: '12px' }}>
              <option value="All">All Status</option>
              <option value="Success">Successful</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select value={method} onChange={(e) => { setMethod(e.target.value); setPage(1); }} className="slv-admin-select" style={{ width: '100%', padding: '7px 10px', fontSize: '12px' }}>
              <option value="All">All Methods</option>
              <option value="Razorpay">Razorpay</option>
              <option value="Admin">Admin</option>
              <option value="Bank">Bank Transfer</option>
              <option value="Bid">Game Bid</option>
            </select>

            <button type="button" onClick={load} className="slv-admin-btn-maroon" style={{ gridColumn: '1 / -1', justifyContent: 'center', padding: '8px 12px', fontSize: '12.5px' }}>
              <Filter size={13} /> Apply Filter
            </button>
          </div>
        </div>

        {/* Table: User-wise vs Transactions */}
        {subTab === 'userwise' ? (
          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User Details</th>
                  <th>Total Deposits</th>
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
                    <th>Amount</th>
                    <th>Wallet Balance</th>
                    <th>Status</th>
                    <th>Date &amp; Time</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedTxs.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', color: '#7b604d' }}>
                        No transactions match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    pagedTxs.map((t: any, idx: number) => (
                      <tr key={t._id}>
                        <td style={{ fontWeight: 700 }}>{(safePage - 1) * pageSize + idx + 1}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ fontWeight: 700 }}>{t.userId?.fullName || 'User'}</div>
                          <div style={{ fontSize: '11px', color: '#7b604d' }}>{t.userId?.phone || '—'}</div>
                        </td>
                        <td style={{ minWidth: '185px', maxWidth: '240px' }}>
                          {txTypeBadge(t)}
                          <div style={{ fontSize: '11.5px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                            Txn ID: {t.referenceNo}
                          </div>
                          <div style={{ fontSize: '11px', color: '#7b604d', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={t.subtitle || t.title}>
                            {t.subtitle || t.title}
                          </div>
                        </td>
                        <td style={{ fontWeight: 800, fontSize: '14px', whiteSpace: 'nowrap', color: t.isCredit ? '#166534' : '#991b1b' }}>
                          {t.isCredit ? '+' : '-'}{Number(t.amount || 0).toLocaleString('en-IN')}
                        </td>
                        <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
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
 * 4. BIDS HISTORY
 * ========================================================================== */
export const BidsSection: React.FC<SectionProps> = ({ onToast }) => {
  const [subTab, setSubTab] = useState<'info' | 'datewise' | 'calendar'>('info');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'yesterday' | 'week' | 'month' | 'custom'>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [marketFilter, setMarketFilter] = useState('All');
  const [gameFilter, setGameFilter] = useState('All');
  const [sessionFilter, setSessionFilter] = useState('All');
  const [minAmount, setMinAmount] = useState('');
  const [page, setPage] = useState(1);
  const [bids, setBids] = useState<any[]>([]);

  const load = async () => {
    try {
      const res = await fetchAdminBidsApi('', 'All');
      setBids(res.bids || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to load bids');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSettle = async (id: string, result: 'Win' | 'Loss') => {
    try {
      await updateAdminBidApi(id, { result });
      onToast(`Bid marked as ${result}`);
      load();
    } catch (err: any) {
      onToast(err.message || 'Failed to update bid');
    }
  };

  const handleRevert = async (bid: any) => {
    if (!window.confirm(`Revert bid ${bid.bidNo} and refund ₹${bid.amount} to customer wallet?`)) return;
    try {
      await revertAdminBidApi(bid._id);
      onToast(`Bid ${bid.bidNo} reverted & ₹${bid.amount} refunded to wallet.`);
      load();
    } catch (err: any) {
      onToast(err.message || 'Failed to revert bid');
    }
  };

  const totalBids = bids.length;
  const winBids = bids.filter((b) => b.result === 'Win').length;
  const lossBids = bids.filter((b) => b.result === 'Loss').length;

  const todayStr = new Date().toISOString().slice(0, 10);
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  const marketOptions = Array.from(new Set(bids.map((b) => b.marketName).filter(Boolean))).sort();
  const gameOptions = Array.from(new Set(bids.map((b) => b.category).filter(Boolean))).sort();

  const filteredBids = bids.filter((b) => {
    if (status !== 'All' && b.result !== status) return false;
    if (marketFilter !== 'All' && b.marketName !== marketFilter) return false;
    if (gameFilter !== 'All' && b.category !== gameFilter) return false;
    const bSession = b.session || (String(b.category || '').toLowerCase().includes('close') ? 'Close' : 'Open');
    if (sessionFilter !== 'All' && bSession !== sessionFilter) return false;
    if (minAmount && Number(b.amount || 0) < Number(minAmount)) return false;
    const bDate = (b.bidDate || new Date(b.createdAt).toISOString().slice(0, 10)).slice(0, 10);
    if (dateFilter === 'today' && bDate !== todayStr) return false;
    if (dateFilter === 'yesterday' && bDate !== yesterdayStr) return false;
    if (dateFilter === 'week' && Date.now() - new Date(b.createdAt).getTime() > 7 * 86400000) return false;
    if (dateFilter === 'month' && Date.now() - new Date(b.createdAt).getTime() > 30 * 86400000) return false;
    if (dateFilter === 'custom') {
      if (customFrom && bDate < customFrom) return false;
      if (customTo && bDate > customTo) return false;
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${b.bidNo} ${b.marketName} ${b.bidNumber} ${b.category} ${b.userId?.fullName || ''} ${b.userId?.phone || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredBids.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedBids = filteredBids.slice((safePage - 1) * pageSize, safePage * pageSize);

  // Date-wise grouped summary
  const dateGroups = Array.from(
    filteredBids.reduce((map, b) => {
      const d = (b.bidDate || new Date(b.createdAt).toISOString().slice(0, 10)).slice(0, 10);
      const cur = map.get(d) || { date: d, count: 0, amount: 0, wins: 0, losses: 0, payout: 0 };
      cur.count += 1;
      cur.amount += b.amount || 0;
      cur.payout += b.payout || 0;
      if (b.result === 'Win') cur.wins += 1;
      if (b.result === 'Loss') cur.losses += 1;
      map.set(d, cur);
      return map;
    }, new Map<string, any>()).values()
  ).sort((a: any, b: any) => b.date.localeCompare(a.date));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top 3 KPI Cards in ONE row */}
      <div className="slv-kpi-row-3">
        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fff8eb' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#fde68a', color: '#78350f' }}>
            <Layers size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#7b604d' }}>Total Bids</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '22px', fontWeight: 900, color: '#3d0808' }}>{totalBids}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#dcfce7', color: '#166534' }}>
            <Trophy size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#166534' }}>Win Bids</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '22px', fontWeight: 900, color: '#15803d' }}>{winBids}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fff1f2', borderColor: '#fecdd3' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#ffe4e6', color: '#991b1b' }}>
            <XCircle size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#991b1b' }}>Loss Bids</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '22px', fontWeight: 900, color: '#991b1b' }}>{lossBids}</div>
          </div>
        </div>
      </div>

      {/* 3 Sub-Tabs + Export in ONE row */}
      <div className="slv-one-line-row" style={{ justifyContent: 'space-between' }}>
        <div className="slv-one-line-row" style={{ gap: '6px' }}>
          {[
            { id: 'info', label: 'Information', Icon: Info },
            { id: 'datewise', label: 'Date-wise History', Icon: TrendingUp },
            { id: 'calendar', label: 'Calendar View', Icon: Calendar },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id as any)}
              className={subTab === id ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
              style={{ padding: '7px 11px', fontSize: '12px' }}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            exportRowsToCsv(
              'slv333-bids-history.csv',
              ['BidID', 'User', 'Market', 'Category', 'Number', 'Amount', 'Date', 'Status', 'Payout'],
              filteredBids.map((b) => [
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
          style={{ padding: '7px 11px', fontSize: '12px' }}
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Information Banner */}
      <div className="slv-admin-card" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '9999px', background: '#fef3c7', color: '#92400e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Info size={18} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '14px', color: '#540909' }}>Information</div>
          <div style={{ fontSize: '12px', color: '#7b604d' }}>
            Complete history of all bids, win and loss details with market, digit, result and payout information.
          </div>
        </div>
      </div>

      {/* Main Bids History Card */}
      <div className="slv-admin-card">
        <div className="slv-one-line-row" style={{ gap: '6px', marginBottom: '12px' }}>
          {[
            { id: 'all', label: 'All Dates' },
            { id: 'today', label: 'Today' },
            { id: 'yesterday', label: 'Yesterday' },
            { id: 'week', label: 'Last Week' },
            { id: 'month', label: 'Last Month' },
            { id: 'custom', label: 'Custom Range' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => { setDateFilter(p.id as any); setPage(1); }}
              className={dateFilter === p.id ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
              style={{ padding: '6px 11px', fontSize: '11.5px', borderRadius: '9999px' }}
            >
              {p.label}
            </button>
          ))}
        </div>

        {dateFilter === 'custom' && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="slv-admin-input" />
            <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="slv-admin-input" />
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '210px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#7b604d' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search Customer, Mobile, Bid ID, Market, Number..."
              className="slv-admin-input"
              style={{ width: '100%', paddingLeft: '30px' }}
            />
          </div>
          <select value={marketFilter} onChange={(e) => { setMarketFilter(e.target.value); setPage(1); }} className="slv-admin-select">
            <option value="All">All Markets</option>
            {marketOptions.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={gameFilter} onChange={(e) => { setGameFilter(e.target.value); setPage(1); }} className="slv-admin-select">
            <option value="All">All Game Types</option>
            {gameOptions.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <select value={sessionFilter} onChange={(e) => { setSessionFilter(e.target.value); setPage(1); }} className="slv-admin-select">
            <option value="All">All Sessions</option>
            <option value="Open">Open</option>
            <option value="Close">Close</option>
          </select>
          <input
            type="number"
            value={minAmount}
            onChange={(e) => { setMinAmount(e.target.value); setPage(1); }}
            placeholder="Min ₹"
            className="slv-admin-input"
            style={{ width: '90px' }}
          />
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="slv-admin-select">
            <option value="All">All Statuses</option>
            <option value="Win">Win</option>
            <option value="Loss">Loss</option>
            <option value="Pending">Pending</option>
            <option value="Reverted">Reverted</option>
          </select>
        </div>

        {subTab === 'datewise' || subTab === 'calendar' ? (
          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Total Bids</th>
                  <th>Win Bids</th>
                  <th>Loss Bids</th>
                  <th>Total Bid Amount</th>
                  <th>Total Payout</th>
                </tr>
              </thead>
              <tbody>
                {dateGroups.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#7b604d' }}>No date records found.</td>
                  </tr>
                ) : (
                  dateGroups.map((g: any) => (
                    <tr key={g.date}>
                      <td style={{ fontWeight: 700 }}>{g.date}</td>
                      <td>{g.count}</td>
                      <td style={{ color: '#166534', fontWeight: 700 }}>{g.wins}</td>
                      <td style={{ color: '#991b1b', fontWeight: 700 }}>{g.losses}</td>
                      <td style={{ fontWeight: 700 }}>{fmtCurrency(g.amount)}</td>
                      <td style={{ fontWeight: 700, color: '#166534' }}>{fmtCurrency(g.payout)}</td>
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
                    <th>Bid Details</th>
                    <th>Amount</th>
                    <th>Result / Payout</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedBids.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: '#7b604d' }}>No bid records found.</td>
                    </tr>
                  ) : (
                    pagedBids.map((b, idx) => (
                      <tr key={b._id}>
                        <td style={{ fontWeight: 700 }}>{(safePage - 1) * pageSize + idx + 1}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-block', background: '#fef3c7', color: '#92400e', fontWeight: 800, fontSize: '11px', padding: '2px 7px', borderRadius: '6px', marginBottom: '3px' }}>
                            {b.bidNo}
                          </div>
                          <div style={{ fontWeight: 700, fontSize: '12px', color: '#540909' }}>
                            {b.userId?.fullName || 'User'} ({b.userId?.phone || '—'})
                          </div>
                          <div style={{ fontWeight: 700, fontSize: '12.5px' }}>Market: {b.marketName}</div>
                          <div style={{ fontSize: '11.5px', color: '#7b604d' }}>
                            {b.session || (String(b.category || '').toLowerCase().includes('close') ? 'Close' : 'Open')} &bull; {b.category} &bull; Number: <strong>{b.bidNumber}</strong>
                          </div>
                        </td>
                        <td style={{ fontWeight: 800, fontSize: '14px', whiteSpace: 'nowrap' }}>{fmtCurrency(b.amount)}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {statusBadge(b.result)}
                          <div style={{ fontSize: '12px', fontWeight: 800, color: b.payout > 0 ? '#166534' : '#7b604d', marginTop: '3px' }}>
                            {b.payout > 0 ? `+ ${fmtCurrency(b.payout)}` : '—'}
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {statusBadge(b.result === 'Pending' ? 'Pending' : 'Settled')}
                          <div style={{ fontSize: '11px', color: '#7b604d', marginTop: '3px' }}>{fmtDate(b.createdAt)}</div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                            <button type="button" onClick={() => handleSettle(b._id, 'Win')} className="slv-admin-btn-gold" style={{ padding: '4px 8px', fontSize: '11px' }}>
                              Win
                            </button>
                            <button type="button" onClick={() => handleSettle(b._id, 'Loss')} className="slv-admin-btn-outline" style={{ padding: '4px 8px', fontSize: '11px' }}>
                              Loss
                            </button>
                            {b.result !== 'Reverted' && (
                              <button
                                type="button"
                                onClick={() => handleRevert(b)}
                                style={{
                                  padding: '4px 8px',
                                  fontSize: '11px',
                                  borderRadius: '8px',
                                  background: '#fee2e2',
                                  color: '#b91c1c',
                                  fontWeight: 700,
                                  border: '1px solid #fecaca',
                                }}
                              >
                                Revert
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

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginTop: '12px', fontSize: '12px', color: '#7b604d' }}>
              <span>
                Showing {filteredBids.length === 0 ? 0 : (safePage - 1) * pageSize + 1} to{' '}
                {Math.min(safePage * pageSize, filteredBids.length)} of {filteredBids.length} Bids
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button type="button" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="slv-admin-btn-outline" style={{ padding: '4px 10px' }}>&lt;</button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((pNum) => (
                  <button key={pNum} type="button" onClick={() => setPage(pNum)} className={safePage === pNum ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'} style={{ padding: '4px 10px' }}>
                    {pNum}
                  </button>
                ))}
                <button type="button" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="slv-admin-btn-outline" style={{ padding: '4px 10px' }}>&gt;</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. REVENUE HISTORY
 * ========================================================================== */
export const RevenueSection: React.FC<SectionProps> = ({ onToast }) => {
  const [range, setRange] = useState('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [subTab, setSubTab] = useState<'overview' | 'history'>('history');
  const [chartMetric, setChartMetric] = useState<'bids' | 'deposits' | 'payouts'>('bids');
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<'all' | 'today' | '7d' | '30d'>('all');
  const [txType, setTxType] = useState('All');
  const [method, setMethod] = useState('All');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);
  const [txs, setTxs] = useState<any[]>([]);

  const load = async () => {
    try {
      const [revRes, coinsRes] = await Promise.all([
        fetchAdminRevenueApi(range, customFrom, customTo),
        fetchAdminCoinsApi('', 'All'),
      ]);
      setData(revRes);
      setTxs(coinsRes.transactions || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to load revenue');
    }
  };

  useEffect(() => {
    if (range !== 'custom') load();
  }, [range]);

  const sum = data?.summary || {};
  const rawSeries: any[] = data?.series || [];

  // Pad to at least 7 days so the Revenue Trend chart always draws a smooth curve
  const seriesMap = new Map(rawSeries.map((d) => [d.date, d]));
  const paddedSeries: any[] = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    paddedSeries.push(seriesMap.get(dt) || { date: dt, bids: 0, deposits: 0, payouts: 0 });
  }
  const series = rawSeries.length >= 7 ? rawSeries : paddedSeries;

  const maxVal = Math.max(100, ...series.map((d) => Number(d[chartMetric] || 0)));

  const now = Date.now();
  const filteredTxs = txs.filter((t) => {
    if (txType !== 'All' && t.category !== txType) return false;
    if (status !== 'All' && t.status !== status) return false;
    if (method !== 'All') {
      const hayM = `${t.title} ${t.subtitle} ${t.referenceNo}`.toLowerCase();
      if (!hayM.includes(method.toLowerCase())) return false;
    }
    if (dateRange !== 'all' && t.createdAt) {
      const ageMs = now - new Date(t.createdAt).getTime();
      if (dateRange === 'today' && ageMs > 24 * 3600 * 1000) return false;
      if (dateRange === '7d' && ageMs > 7 * 86400000) return false;
      if (dateRange === '30d' && ageMs > 30 * 86400000) return false;
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${t.referenceNo} ${t.title} ${t.userId?.fullName || ''} ${t.userId?.phone || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredTxs.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedTxs = filteredTxs.slice((safePage - 1) * pageSize, safePage * pageSize);

  // Smooth SVG Bezier curve for Revenue Trend
  const chartW = 640;
  const chartH = 165;
  const padL = 48;
  const padR = 24;
  const padT = 26;
  const padB = 24;
  const pts = series.map((d, i) => {
    const x = padL + (i / Math.max(1, series.length - 1)) * (chartW - padL - padR);
    const y = chartH - padB - (Number(d[chartMetric] || 0) / maxVal) * (chartH - padT - padB);
    return { x, y, val: Number(d[chartMetric] || 0), date: d.date };
  });

  let smoothPath = '';
  if (pts.length > 0) {
    smoothPath = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const cx = (pts[i].x + pts[i + 1].x) / 2;
      smoothPath += ` C ${cx} ${pts[i].y}, ${cx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
    }
  }
  const areaPath = pts.length
    ? `${smoothPath} L ${pts[pts.length - 1].x} ${chartH - padB} L ${pts[0].x} ${chartH - padB} Z`
    : '';
  const peakPt = pts.reduce((best, p) => (p.val > best.val ? p : best), pts[0] || { x: 0, y: 0, val: 0, date: '' });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Range Pills in ONE row + Custom */}
      <div className="slv-admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div className="slv-one-line-row" style={{ justifyContent: 'space-between' }}>
          <div className="slv-one-line-row" style={{ gap: '6px' }}>
            {[
              { id: 'all', label: 'All Time' },
              { id: 'daily', label: 'Daily' },
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
              { id: 'yearly', label: 'Yearly' },
              { id: 'custom', label: 'Custom' },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRange(r.id)}
                className={range === r.id ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
                style={{ borderRadius: '9999px', padding: '6px 11px', fontSize: '11.5px' }}
              >
                {r.id === 'custom' && <Calendar size={12} />} {r.label}
              </button>
            ))}
          </div>
          <div className="slv-one-line-row no-print" style={{ gap: '6px' }}>
            <button
              type="button"
              onClick={() =>
                exportRowsToCsv(
                  'slv333-revenue-history.csv',
                  ['Date', 'BidsVolume', 'Deposits', 'WinningPayouts'],
                  series.map((s: any) => [s.date, s.bids, s.deposits, s.payouts])
                )
              }
              className="slv-admin-btn-outline"
              style={{ padding: '6px 10px', fontSize: '11.5px' }}
            >
              <Download size={13} /> CSV
            </button>
            <button type="button" onClick={() => window.print()} className="slv-admin-btn-outline" style={{ padding: '6px 10px', fontSize: '11.5px' }}>
              <Printer size={13} /> PDF
            </button>
          </div>
        </div>

        {range === 'custom' && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="slv-admin-input" />
            <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="slv-admin-input" />
            <button type="button" onClick={load} className="slv-admin-btn-gold">Apply Custom</button>
          </div>
        )}
      </div>

      {/* 5 KPI Cards: 3 in first row, 2 in second row, with symbols */}
      <div className="slv-kpi-row-3">
        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fff8eb' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#fde68a', color: '#78350f' }}>
            <GoldCoinArt variant="single" size={22} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#7b604d' }}>Total Gross Revenue</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#3d0808' }}>{fmtCurrency(sum.grossRevenue)}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#dcfce7', color: '#166534' }}>
            <Wallet size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#166534' }}>Total Deposits</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#15803d' }}>{fmtCurrency(sum.totalDeposits)}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#eff6ff', borderColor: '#bfdbfe' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#dbeafe', color: '#1e40af' }}>
            <Trophy size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#1e40af' }}>Winning Payouts</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#1d4ed8' }}>{fmtCurrency(sum.totalWinningPayouts)}</div>
          </div>
        </div>
      </div>

      <div className="slv-kpi-row-2">
        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fff1f2', borderColor: '#fecdd3' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#ffe4e6', color: '#991b1b' }}>
            <ArrowUpCircle size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#991b1b' }}>Total Withdrawals</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#991b1b' }}>{fmtCurrency(sum.totalWithdrawals)}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#faf5ff', borderColor: '#e9d5ff' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#f3e8ff', color: '#6b21a8' }}>
            <Layers size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#6b21a8' }}>Gateway Fee (2%)</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#6b21a8' }}>{fmtCurrency(sum.gatewayCharges)}</div>
          </div>
        </div>
      </div>

      {/* Revenue Trend Chart */}
      <div className="slv-admin-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <TrendingUp size={17} /> Revenue Trend
          </h3>
          <div className="slv-one-line-row" style={{ gap: '6px' }}>
            {[
              { id: 'bids', label: 'Revenue' },
              { id: 'deposits', label: 'Deposits' },
              { id: 'payouts', label: 'Payouts' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setChartMetric(m.id as any)}
                className={chartMetric === m.id ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
                style={{ padding: '5px 11px', fontSize: '11.5px', borderRadius: '9999px' }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${chartW} ${chartH + 14}`} style={{ width: '100%', minWidth: '420px', height: '190px' }}>
            <defs>
              <linearGradient id="revAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b91c1c" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#b91c1c" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const gy = chartH - padB - frac * (chartH - padT - padB);
              const labelVal = Math.round(maxVal * frac);
              return (
                <g key={frac}>
                  <line x1={padL} y1={gy} x2={chartW - padR} y2={gy} stroke="#ebd3aa" strokeDasharray="3 3" strokeWidth="1" />
                  <text x={padL - 6} y={gy + 3} textAnchor="end" fontSize="9.5" fill="#7b604d">
                    ₹{labelVal.toLocaleString('en-IN')}
                  </text>
                </g>
              );
            })}
            <path d={areaPath} fill="url(#revAreaGrad)" />
            <path d={smoothPath} fill="none" stroke="#991b1b" strokeWidth="2.5" />
            {pts.map((p) => (
              <g key={p.date}>
                <circle cx={p.x} cy={p.y} r="4.5" fill="#991b1b" stroke="#fffdf7" strokeWidth="1.5" />
                <text x={p.x} y={chartH - 4} textAnchor="middle" fontSize="9.5" fill="#7b604d">
                  {p.date.slice(5)}
                </text>
              </g>
            ))}
            {peakPt && peakPt.val > 0 && (
              <g transform={`translate(${Math.min(chartW - 60, Math.max(padL + 20, peakPt.x))}, ${Math.max(18, peakPt.y - 16)})`}>
                <rect x="-28" y="-12" width="56" height="18" rx="6" fill="#590707" />
                <text x="0" y="0" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffe484">
                  {fmtCurrency(peakPt.val)}
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Sub-tabs: Revenue Overview vs Revenue History */}
      <div className="slv-one-line-row" style={{ gap: '8px' }}>
        <button
          type="button"
          onClick={() => setSubTab('overview')}
          className={subTab === 'overview' ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
          style={{ flex: 1, justifyContent: 'center', padding: '10px' }}
        >
          <TrendingUp size={15} /> Revenue Overview
        </button>
        <button
          type="button"
          onClick={() => setSubTab('history')}
          className={subTab === 'history' ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
          style={{ flex: 1, justifyContent: 'center', padding: '10px' }}
        >
          <Wallet size={15} /> Revenue History
        </button>
      </div>

      {subTab === 'overview' ? (
        <div className="slv-admin-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', background: '#590707', color: '#ffe484' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#fde8c8', fontWeight: 600 }}>NET REVENUE CALCULATION</div>
            <div style={{ fontSize: '26px', fontWeight: 900, color: '#ffd046' }}>{fmtCurrency(sum.netRevenue)}</div>
            <div style={{ fontSize: '11.5px', color: '#fde8c8' }}>
              Gross Bids ({fmtCurrency(sum.grossRevenue)}) &minus; Winning Payouts ({fmtCurrency(sum.totalWinningPayouts)}) &minus; Gateway Charges ({fmtCurrency(sum.gatewayCharges)})
            </div>
          </div>
        </div>
      ) : (
        <div className="slv-admin-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#faecd2', color: '#540909', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Wallet size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#540909', lineHeight: 1.15 }}>Revenue History</h3>
              <p style={{ fontSize: '12px', color: '#7b604d' }}>
                Complete record of all revenue transactions (deposits, payouts, withdrawals &amp; gateway fees).
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#7b604d' }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search by Transaction ID, User, Mobile..."
                  className="slv-admin-input"
                  style={{ width: '100%', paddingLeft: '30px' }}
                />
              </div>
              <select value={dateRange} onChange={(e) => { setDateRange(e.target.value as any); setPage(1); }} className="slv-admin-select">
                <option value="all">Select Date Range</option>
                <option value="today">Today</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>

            <div className="slv-one-line-row" style={{ gap: '6px' }}>
              <select value={txType} onChange={(e) => { setTxType(e.target.value); setPage(1); }} className="slv-admin-select" style={{ padding: '7px 10px', fontSize: '12px' }}>
                <option value="All">All Types</option>
                <option value="Deposits">Deposit</option>
                <option value="Withdrawals">Withdrawal</option>
                <option value="Game Bets">Game Bet</option>
                <option value="Rewards">Payout / Reward</option>
              </select>
              <select value={method} onChange={(e) => { setMethod(e.target.value); setPage(1); }} className="slv-admin-select" style={{ padding: '7px 10px', fontSize: '12px' }}>
                <option value="All">All Methods</option>
                <option value="Razorpay">Razorpay</option>
                <option value="Admin">Admin</option>
                <option value="Bank">Bank Transfer</option>
                <option value="Bid">Game Bid</option>
              </select>
              <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="slv-admin-select" style={{ padding: '7px 10px', fontSize: '12px' }}>
                <option value="All">All Status</option>
                <option value="Success">Success</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
              <button type="button" onClick={load} className="slv-admin-btn-maroon" style={{ padding: '7px 12px', fontSize: '12px' }}>
                <Filter size={13} /> Apply Filter
              </button>
            </div>
          </div>

          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Transaction Details</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date &amp; Time</th>
                </tr>
              </thead>
              <tbody>
                {pagedTxs.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: '#7b604d' }}>No revenue transactions found.</td>
                  </tr>
                ) : (
                  pagedTxs.map((t, idx) => (
                    <tr key={t._id}>
                      <td style={{ fontWeight: 700 }}>{(safePage - 1) * pageSize + idx + 1}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{t.userId?.fullName || 'System'}</div>
                        <div style={{ fontSize: '11px', color: '#7b604d' }}>Txn ID: {t.referenceNo}</div>
                      </td>
                      <td>{statusBadge(t.category)}</td>
                      <td style={{ fontWeight: 800, color: t.isCredit ? '#166534' : '#991b1b' }}>
                        {t.isCredit ? '+' : '-'}{fmtCurrency(t.amount)}
                      </td>
                      <td>{t.title}</td>
                      <td>{statusBadge(t.status)}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(t.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '12px', color: '#7b604d' }}>
            <span>
              Showing {filteredTxs.length === 0 ? 0 : (safePage - 1) * pageSize + 1} to{' '}
              {Math.min(safePage * pageSize, filteredTxs.length)} of {filteredTxs.length} Transactions
            </span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button type="button" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="slv-admin-btn-outline" style={{ padding: '4px 10px' }}>&lt;</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" onClick={() => setPage(n)} className={safePage === n ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'} style={{ padding: '4px 10px' }}>{n}</button>
              ))}
              <button type="button" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="slv-admin-btn-outline" style={{ padding: '4px 10px' }}>&gt;</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
