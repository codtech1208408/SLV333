import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  Wifi,
  AlertTriangle,
  Download,
  Save,
  Lock,
  Trophy,
  Store,
  Gavel,
  Users as UsersIcon,
  Calendar,
  Eye,
  Clock,
  FileText,
  TrendingUp,
  Search,
  Filter,
  Landmark,
} from 'lucide-react';
import {
  fetchAdminMarketsApi,
  updateAdminMarketApi,
  fetchAdminMatkaApiStatus,
  syncMatkaApiNow,
  fetchAdminResultsApi,
  publishAdminResultApi,
  fetchAdminWithdrawalsApi,
  actOnWithdrawalApi,
  fetchAdminSettingsApi,
  updateAdminSettingsApi,
  changeAdminPasswordApi,
  fetchAdminBidsApi,
  fetchAdminOverviewApi,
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
  if (['open', 'active', 'connected', 'synced', 'success', 'verified'].includes(s)) {
    return <span className="slv-badge slv-badge-green">{status}</span>;
  }
  if (['closed', 'rejected', 'disconnected', 'failed'].includes(s)) {
    return <span className="slv-badge slv-badge-red">{status}</span>;
  }
  return <span className="slv-badge slv-badge-amber">{status}</span>;
};

/* ============================================================================
 * 7. MATKA API MANAGEMENT
 * ========================================================================== */
export const MatkaApiSection: React.FC<SectionProps> = ({ onToast }) => {
  const [subTab, setSubTab] = useState<'status' | 'markets'>('status');
  const [data, setData] = useState<any>(null);
  const [markets, setMarkets] = useState<any[]>([]);
  const [marketSearch, setMarketSearch] = useState('');
  const [marketFilter, setMarketFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [syncing, setSyncing] = useState(false);

  const load = async () => {
    try {
      const [res, mRes] = await Promise.all([
        fetchAdminMatkaApiStatus(),
        fetchAdminMarketsApi().catch(() => ({ markets: [] })),
      ]);
      setData(res);
      setMarkets(mRes.markets || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to load Matka API status');
    }
  };

  const toggleMarket = async (m: any, field: 'status' | 'isActive') => {
    try {
      const payload =
        field === 'status'
          ? { status: m.status === 'Open' ? 'Closed' : 'Open' }
          : { isActive: !m.isActive };
      await updateAdminMarketApi(m._id, payload);
      onToast(`Updated ${m.name}`);
      load();
    } catch (err: any) {
      onToast(err.message || 'Failed to update market');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await syncMatkaApiNow();
      onToast(res.message);
      load();
    } catch (err: any) {
      onToast(err.message || 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const p = data?.provider || {};
  const history = data?.syncHistory || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="slv-one-line-row" style={{ gap: '8px' }}>
        <button
          type="button"
          onClick={() => setSubTab('status')}
          className={subTab === 'status' ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
          style={{ padding: '8px 14px', fontSize: '12.5px' }}
        >
          <Wifi size={14} /> API Status &amp; Sync
        </button>
        <button
          type="button"
          onClick={() => setSubTab('markets')}
          className={subTab === 'markets' ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
          style={{ padding: '8px 14px', fontSize: '12.5px' }}
        >
          <Store size={14} /> Manage Markets ({markets.length})
        </button>
      </div>

      {subTab === 'status' && (
        <>
          <div className="slv-admin-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#540909' }}>
            {p.name || 'SLV333 Live Matka Feed'}
          </h3>
          <div style={{ fontSize: '12px', color: '#7b604d' }}>
            Endpoint: {p.baseUrl} &bull; API Key: <strong>{p.maskedApiKey}</strong> &bull; Interval: {p.syncIntervalMinutes || 5} mins
          </div>
          <div style={{ fontSize: '12px', color: '#7b604d', marginTop: '2px' }}>
            Last Successful Sync: <strong>{fmtDate(p.lastSuccessfulSync)}</strong>
          </div>
        </div>
        <button type="button" disabled={syncing} onClick={handleSync} className="slv-admin-btn-gold">
          <RefreshCw size={15} /> {syncing ? 'Synchronizing...' : 'Sync Matka API Now'}
        </button>
      </div>

      {/* API Status Indicators */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
        <div className="slv-admin-card" style={{ borderLeft: '4px solid #16a34a' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Wifi size={16} color="#16a34a" /> Connected
            </strong>
            {statusBadge(p.status === 'Connected' ? 'Active' : 'Standby')}
          </div>
          <p style={{ fontSize: '11.5px', color: '#7b604d', marginTop: '4px' }}>
            API connection working normally ({p.activeMarketsCount || 0} markets synced)
          </p>
        </div>

        <div className="slv-admin-card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <strong style={{ fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <RefreshCw size={16} color="#d97706" /> Synchronization Pending
          </strong>
          <p style={{ fontSize: '11.5px', color: '#7b604d', marginTop: '4px' }}>
            Waiting for next scheduled provider response
          </p>
        </div>

        <div className="slv-admin-card" style={{ borderLeft: '4px solid #dc2626' }}>
          <strong style={{ fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <AlertTriangle size={16} color="#dc2626" /> Disconnected
          </strong>
          <p style={{ fontSize: '11.5px', color: '#7b604d', marginTop: '4px' }}>
            API connection failed / 0 errors logged today
          </p>
        </div>
      </div>

      {/* Sync History */}
      <div className="slv-admin-card">
        <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909', marginBottom: '10px' }}>
          Result Synchronization History
        </h3>
        <div className="slv-admin-table-wrap">
          <table className="slv-admin-table">
            <thead>
              <tr>
                <th>Market</th>
                <th>Result Date</th>
                <th>Synced Result</th>
                <th>Status</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: '#7b604d' }}>No sync records yet.</td>
                </tr>
              ) : (
                history.map((h: any) => (
                  <tr key={h.id}>
                    <td style={{ fontWeight: 700 }}>{h.marketName}</td>
                    <td>{h.resultDate}</td>
                    <td style={{ fontWeight: 800, color: '#8f1111' }}>{h.fullResult}</td>
                    <td>{statusBadge(h.status)}</td>
                    <td>{fmtDate(h.syncedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}

      {/* Markets Activation & Schedule */}
      {subTab === 'markets' && (
      <div className="slv-admin-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909' }}>
              Manage Markets (Activate / Hide &amp; Open / Close) — {markets.length}
            </h3>
            <p style={{ fontSize: '11.5px', color: '#7b604d' }}>
              Inactive/Hidden markets ని Active చేయడానికి Visibility button click చేయండి.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={marketSearch}
              onChange={(e) => setMarketSearch(e.target.value)}
              placeholder="Search market name..."
              className="slv-admin-input"
            />
            <select
              value={marketFilter}
              onChange={(e) => setMarketFilter(e.target.value as 'all' | 'active' | 'inactive')}
              className="slv-admin-select"
            >
              <option value="all">All Markets ({markets.length})</option>
              <option value="active">Active Only ({markets.filter((m) => m.isActive).length})</option>
              <option value="inactive">Inactive / Hidden ({markets.filter((m) => !m.isActive).length})</option>
            </select>
          </div>
        </div>

        <div className="slv-admin-table-wrap">
          <table className="slv-admin-table">
            <thead>
              <tr>
                <th>Market Name</th>
                <th>Type</th>
                <th>Schedule</th>
                <th>Latest Result</th>
                <th>Status</th>
                <th>Visibility</th>
              </tr>
            </thead>
            <tbody>
              {markets
                .filter((m) => {
                  if (marketFilter === 'active' && !m.isActive) return false;
                  if (marketFilter === 'inactive' && m.isActive) return false;
                  if (marketSearch.trim()) {
                    return String(m.name || '')
                      .toLowerCase()
                      .includes(marketSearch.trim().toLowerCase());
                  }
                  return true;
                })
                .map((m) => (
                  <tr key={m._id}>
                    <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{m.name}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{m.type}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{m.openTime} - {m.closeTime}</td>
                    <td style={{ fontWeight: 800, color: '#8f1111', whiteSpace: 'nowrap' }}>{m.latestResult}</td>
                    <td>
                      <button type="button" onClick={() => toggleMarket(m, 'status')}>
                        {statusBadge(m.status)}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleMarket(m, 'isActive')}
                        className={m.isActive ? 'slv-admin-btn-gold' : 'slv-admin-btn-outline'}
                        style={{ padding: '4px 10px', fontSize: '11px' }}
                      >
                        {m.isActive ? 'Active' : 'Hidden (Activate)'}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 8. RESULTS MANAGEMENT
 * ========================================================================== */
export const ResultsSection: React.FC<SectionProps> = ({ onToast }) => {
  const [subTab, setSubTab] = useState<'results' | 'bidding' | 'market' | 'total'>('results');
  const [dateFilter, setDateFilter] = useState('');
  const [marketFilter, setMarketFilter] = useState('All');
  const [dateQuick, setDateQuick] = useState<'all' | 'today' | 'yesterday' | 'week' | 'month' | 'custom'>('all');
  const [page, setPage] = useState(1);
  const [showPublish, setShowPublish] = useState(false);

  const [charts, setCharts] = useState<any[]>([]);
  const [markets, setMarkets] = useState<any[]>([]);
  const [bids, setBids] = useState<any[]>([]);
  const [overviewStats, setOverviewStats] = useState<any>({});

  const [marketId, setMarketId] = useState('');
  const [resultDate, setResultDate] = useState(new Date().toISOString().slice(0, 10));
  const [openPanna, setOpenPanna] = useState('');
  const [jodi, setJodi] = useState('');
  const [closePanna, setClosePanna] = useState('');

  const load = async () => {
    try {
      const [res, bidsRes, ovRes] = await Promise.all([
        fetchAdminResultsApi(dateFilter),
        fetchAdminBidsApi('', 'All'),
        fetchAdminOverviewApi('all'),
      ]);
      setCharts(res.charts || []);
      setMarkets(res.markets || []);
      setBids(bidsRes.bids || []);
      setOverviewStats(ovRes.stats || {});
      if (!marketId && res.markets?.length) setMarketId(res.markets[0]._id);
    } catch (err: any) {
      onToast(err.message || 'Failed to load results');
    }
  };

  useEffect(() => {
    load();
  }, [dateFilter]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await publishAdminResultApi({ marketId, resultDate, openPanna, jodi, closePanna });
      onToast('Result published & verified with audit log');
      setOpenPanna('');
      setJodi('');
      setClosePanna('');
      setShowPublish(false);
      load();
    } catch (err: any) {
      onToast(err.message || 'Failed to publish result');
    }
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  const filteredCharts = charts.filter((c) => {
    if (marketFilter !== 'All' && c.marketName !== marketFilter) return false;
    if (dateQuick === 'today' && c.resultDate !== todayStr) return false;
    if (dateQuick === 'yesterday' && c.resultDate !== yesterdayStr) return false;
    if (dateQuick === 'week' && Date.now() - new Date(c.resultDate).getTime() > 7 * 86400000) return false;
    if (dateQuick === 'month' && Date.now() - new Date(c.resultDate).getTime() > 30 * 86400000) return false;
    return true;
  });

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredCharts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedCharts = filteredCharts.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top 4 Sub-Tabs in ONE row */}
      <div className="slv-one-line-row" style={{ gap: '6px' }}>
        {[
          { id: 'results', label: 'Results', Icon: Trophy },
          { id: 'bidding', label: 'Bidding History', Icon: Gavel },
          { id: 'market', label: 'Market History', Icon: TrendingUp },
          { id: 'total', label: 'Total Results', Icon: Calendar },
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

      {/* Collapsible Publish Form */}
      {showPublish && (
        <form onSubmit={handlePublish} className="slv-admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909' }}>
            Publish / Correct Market Result (Audited)
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
            <select value={marketId} onChange={(e) => setMarketId(e.target.value)} className="slv-admin-select">
              {markets.map((m) => (
                <option key={m._id} value={m._id}>{m.name}</option>
              ))}
            </select>
            <input type="date" value={resultDate} onChange={(e) => setResultDate(e.target.value)} className="slv-admin-input" />
            <input type="text" maxLength={3} placeholder="Open Panna (e.g. 128)" value={openPanna} onChange={(e) => setOpenPanna(e.target.value)} className="slv-admin-input" />
            <input type="text" maxLength={2} placeholder="Jodi (e.g. 15)" value={jodi} onChange={(e) => setJodi(e.target.value)} className="slv-admin-input" />
            <input type="text" maxLength={3} placeholder="Close Panna (e.g. 249)" value={closePanna} onChange={(e) => setClosePanna(e.target.value)} className="slv-admin-input" />
            <button type="submit" className="slv-admin-btn-gold" style={{ justifyContent: 'center' }}>
              Publish Result
            </button>
          </div>
        </form>
      )}

      {/* 4 KPI Cards in ONE row */}
      <div className="slv-kpi-row-4">
        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fff8eb' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#fde68a', color: '#78350f' }}>
            <TrendingUp size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#7b604d' }}>Total Results</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#3d0808' }}>{charts.length}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#dcfce7', color: '#166534' }}>
            <Store size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#166534' }}>Total Markets</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#15803d' }}>{markets.length}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fffbeb', borderColor: '#fde68a' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#fef3c7', color: '#92400e' }}>
            <Gavel size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#92400e' }}>Total Bids</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#78350f' }}>{bids.length}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fff1f2', borderColor: '#fecdd3' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#ffe4e6', color: '#9f1239' }}>
            <UsersIcon size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#9f1239' }}>Total Players</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#881337' }}>{overviewStats.totalUsers ?? 0}</div>
          </div>
        </div>
      </div>

      {/* API Results Status Banner */}
      <div className="slv-admin-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div style={{ width: '34px', height: '34px', borderRadius: '9999px', background: '#dcfce7', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '11px', flexShrink: 0 }}>
            API
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: '13px', color: '#166534' }}>API Results (Auto Update)</div>
            <div style={{ fontSize: '11px', color: '#7b604d' }}>
              Results are automatically updated from the connected API.
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0 }}>
          <span className="slv-badge slv-badge-green" style={{ padding: '4px 10px' }}>
            <CheckCircle2 size={13} /> API Status: Active
          </span>
          <button type="button" onClick={() => setShowPublish((v) => !v)} className="slv-admin-btn-gold" style={{ padding: '4px 9px', fontSize: '10.5px' }}>
            {showPublish ? 'Close Form' : 'Publish Result'}
          </button>
        </div>
      </div>

      {/* Content by SubTab */}
      {subTab === 'bidding' ? (
        <div className="slv-admin-card">
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909', marginBottom: '10px' }}>
            Bidding History ({bids.length})
          </h3>
          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>Bid No</th>
                  <th>Market</th>
                  <th>Category</th>
                  <th>Digit</th>
                  <th>Coins</th>
                  <th>Result</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {bids.slice(0, 25).map((b) => (
                  <tr key={b._id}>
                    <td style={{ fontWeight: 700 }}>{b.bidNo}</td>
                    <td>{b.marketName}</td>
                    <td>{b.category}</td>
                    <td style={{ fontWeight: 700 }}>{b.bidNumber}</td>
                    <td>{fmtCurrency(b.amount)}</td>
                    <td>{statusBadge(b.result)}</td>
                    <td>{b.bidDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="slv-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <TrendingUp size={16} /> Market-Wise Results
            </h3>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <select value={marketFilter} onChange={(e) => { setMarketFilter(e.target.value); setPage(1); }} className="slv-admin-select">
                <option value="All">All Markets</option>
                {markets.map((m) => (
                  <option key={m._id} value={m.name}>{m.name}</option>
                ))}
              </select>
              <input type="date" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1); }} className="slv-admin-input" />
              {dateFilter && (
                <button type="button" onClick={() => setDateFilter('')} className="slv-admin-btn-outline">Clear</button>
              )}
            </div>
          </div>

          <div className="slv-one-line-row" style={{ gap: '6px', marginBottom: '12px' }}>
            {[
              { id: 'all', label: 'All Results' },
              { id: 'today', label: 'Today' },
              { id: 'yesterday', label: 'Yesterday' },
              { id: 'week', label: 'Last Week' },
              { id: 'month', label: 'Last Month' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => { setDateQuick(p.id as any); setPage(1); }}
                className={dateQuick === p.id ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
                style={{ padding: '5px 11px', fontSize: '11.5px', borderRadius: '9999px' }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Market</th>
                  <th>Result Date</th>
                  <th>Open Panna</th>
                  <th>Jodi</th>
                  <th>Close Panna</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedCharts.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: '#7b604d' }}>No results found.</td>
                  </tr>
                ) : (
                  pagedCharts.map((c, idx) => {
                    const parts = String(c.fullResult || '').split('-');
                    return (
                      <tr key={c._id}>
                        <td style={{ fontWeight: 700 }}>{(safePage - 1) * pageSize + idx + 1}</td>
                        <td style={{ fontWeight: 700 }}>{c.marketName}</td>
                        <td>{c.resultDate}</td>
                        <td style={{ fontWeight: 800, color: '#8f1111' }}>{c.openPanna || parts[0] || '***'}</td>
                        <td style={{ fontWeight: 800, color: '#540909' }}>{c.jodi || parts[1] || '**'}</td>
                        <td style={{ fontWeight: 800, color: '#8f1111' }}>{c.closePanna || parts[2] || '***'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'nowrap' }}>
                            <button type="button" onClick={() => setSubTab('bidding')} className="slv-admin-btn-outline" style={{ padding: '4px 8px', fontSize: '11px', whiteSpace: 'nowrap' }}>
                              <Eye size={12} /> View Bids
                            </button>
                            <button type="button" onClick={() => setMarketFilter(c.marketName)} className="slv-admin-btn-outline" style={{ padding: '4px 8px', fontSize: '11px', whiteSpace: 'nowrap' }}>
                              <Clock size={12} /> History
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '12px', color: '#7b604d' }}>
            <span>Showing {pagedCharts.length} of {filteredCharts.length} Results</span>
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

      {/* Bottom 4 Quick Switch Cards: 2 per row on mobile, 4 on desktop */}
      <div className="slv-results-quick-grid">
        {[
          { id: 'total', title: 'Total Results', sub: '(Date-wise)', Icon: TrendingUp },
          { id: 'market', title: 'Market History', sub: '(All Results)', Icon: Store },
          { id: 'bidding', title: 'Bidding History', sub: '(Market-wise)', Icon: Gavel },
          { id: 'results', title: 'Calendar View', sub: '(Result History)', Icon: Calendar },
        ].map(({ id, title, sub, Icon }) => (
          <button
            key={title}
            type="button"
            onClick={() => setSubTab(id as any)}
            className="slv-admin-card"
            style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', padding: '14px' }}
          >
            <Icon size={20} color="#540909" />
            <div style={{ fontWeight: 800, fontSize: '13px', color: '#540909' }}>{title}</div>
            <div style={{ fontSize: '11px', color: '#7b604d' }}>{sub}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 9. WITHDRAWAL REQUESTS
 * ========================================================================== */
export const WithdrawalsSection: React.FC<SectionProps> = ({ onToast }) => {
  const [subTab, setSubTab] = useState<'requests' | 'history' | 'earnings' | 'reports'>('requests');
  const [dateQuick, setDateQuick] = useState<'all' | 'today' | 'yesterday' | 'week' | 'month'>('all');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [previewPayout, setPreviewPayout] = useState<any>(null);

  const load = async () => {
    try {
      const res = await fetchAdminWithdrawalsApi('All');
      setWithdrawals(res.withdrawals || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to load withdrawals');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      if (action === 'approve') {
        const payoutRef = window.prompt('Enter bank/UPI payout Txn No (optional):') || '';
        await actOnWithdrawalApi(id, { action: 'approve', payoutRef });
        onToast('Withdrawal approved & marked Paid');
      } else {
        const reason = window.prompt('Enter rejection reason (mandatory):');
        if (!reason || reason.trim().length < 3) {
          onToast('Rejection cancelled: reason is required.');
          return;
        }
        await actOnWithdrawalApi(id, { action: 'reject', reason });
        onToast('Withdrawal rejected & coins refunded to user wallet');
      }
      load();
    } catch (err: any) {
      onToast(err.message || 'Withdrawal action failed');
    }
  };

  const totalRequests = withdrawals.length;
  const totalPaid = withdrawals.filter((w) => w.status === 'Success').length;
  const totalPending = withdrawals.filter((w) => w.status === 'Pending').length;
  const totalRejected = withdrawals.filter((w) => w.status === 'Rejected').length;

  const todayStr = new Date().toISOString().slice(0, 10);
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  const filtered = withdrawals.filter((w) => {
    if (subTab === 'requests' && status !== 'All' && w.status !== status) return false;
    if (subTab === 'history' && w.status === 'Pending') return false;
    if (status !== 'All' && w.status !== status) return false;

    const wDate = new Date(w.createdAt).toISOString().slice(0, 10);
    if (dateQuick === 'today' && wDate !== todayStr) return false;
    if (dateQuick === 'yesterday' && wDate !== yesterdayStr) return false;
    if (dateQuick === 'week' && Date.now() - new Date(w.createdAt).getTime() > 7 * 86400000) return false;
    if (dateQuick === 'month' && Date.now() - new Date(w.createdAt).getTime() > 30 * 86400000) return false;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${w.referenceNo} ${w.userId?.fullName || ''} ${w.userId?.phone || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top 4 KPI Cards in ONE row */}
      <div className="slv-kpi-row-4">
        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fff8eb' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#fde68a', color: '#78350f' }}>
            <FileText size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#7b604d' }}>Total Requests</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#3d0808' }}>{totalRequests}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#dcfce7', color: '#166534' }}>
            <CheckCircle2 size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#166534' }}>Total Paid</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#15803d' }}>{totalPaid}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fffbeb', borderColor: '#fde68a' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#fef3c7', color: '#92400e' }}>
            <Clock size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#92400e' }}>Pending</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#78350f' }}>{totalPending}</div>
          </div>
        </div>

        <div className="slv-admin-card slv-kpi-compact" style={{ background: '#fff1f2', borderColor: '#fecdd3' }}>
          <div className="slv-kpi-compact-icon" style={{ background: '#ffe4e6', color: '#991b1b' }}>
            <XCircle size={17} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="slv-kpi-compact-label" style={{ fontSize: '11px', fontWeight: 700, color: '#991b1b' }}>Rejected</div>
            <div className="slv-kpi-compact-val" style={{ fontSize: '20px', fontWeight: 900, color: '#991b1b' }}>{totalRejected}</div>
          </div>
        </div>
      </div>

      {/* 4 Sub-Tabs + Export in ONE row */}
      <div className="slv-one-line-row" style={{ justifyContent: 'space-between' }}>
        <div className="slv-one-line-row" style={{ gap: '6px' }}>
          {[
            { id: 'requests', label: 'Withdrawal Requests', Icon: FileText },
            { id: 'history', label: 'Withdrawal History', Icon: Clock },
            { id: 'earnings', label: 'Earning History', Icon: TrendingUp },
            { id: 'reports', label: 'Reports', Icon: Download },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => { setSubTab(id as any); setPage(1); }}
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
              'slv333-withdrawals.csv',
              ['ReqID', 'User', 'Bank', 'Account', 'Amount', 'KYC', 'Status', 'Date'],
              filtered.map((w) => [
                w.referenceNo,
                w.userId?.fullName || 'User',
                w.maskedBank?.bankName || 'N/A',
                w.maskedBank?.accountNumber || 'N/A',
                w.amount,
                w.kycStatus,
                w.status,
                fmtDate(w.createdAt),
              ])
            )
          }
          className="slv-admin-btn-outline"
          style={{ padding: '7px 11px', fontSize: '12px' }}
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Filters + Table Card */}
      <div className="slv-admin-card">
        <div className="slv-one-line-row" style={{ gap: '6px', marginBottom: '10px' }}>
          {[
            { id: 'all', label: 'All Dates' },
            { id: 'today', label: 'Today' },
            { id: 'yesterday', label: 'Yesterday' },
            { id: 'week', label: 'Last Week' },
            { id: 'month', label: 'Last Month' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => { setDateQuick(p.id as any); setPage(1); }}
              className={dateQuick === p.id ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
              style={{ padding: '5px 11px', fontSize: '11.5px', borderRadius: '9999px' }}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#7b604d' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by User, Mobile or Request ID..."
              className="slv-admin-input"
              style={{ width: '100%', paddingLeft: '30px' }}
            />
          </div>
          <div className="slv-one-line-row" style={{ gap: '8px' }}>
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="slv-admin-select" style={{ padding: '7px 10px', fontSize: '12px' }}>
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Success">Paid / Approved</option>
              <option value="Rejected">Rejected</option>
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
                <th>User &amp; Request Info</th>
                <th>Amount Requested</th>
                <th>Payment Details</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#7b604d' }}>No withdrawal requests found.</td>
                </tr>
              ) : (
                paged.map((w, idx) => (
                  <tr key={w._id}>
                    <td style={{ fontWeight: 700 }}>{(safePage - 1) * pageSize + idx + 1}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 700 }}>{w.userId?.fullName || 'User'}</div>
                      <div style={{ fontSize: '11px', color: '#7b604d' }}>{w.userId?.phone}</div>
                      <div style={{ fontSize: '11px', color: '#540909', fontWeight: 600 }}>Req ID: {w.referenceNo}</div>
                      <div style={{ fontSize: '10.5px', color: '#7b604d' }}>{fmtDate(w.createdAt)}</div>
                    </td>
                    <td style={{ fontWeight: 800, fontSize: '14px', color: '#540909', whiteSpace: 'nowrap' }}>
                      {Number(w.amount || 0).toLocaleString('en-IN')}
                      <div style={{ fontSize: '11px', color: '#7b604d', fontWeight: 600 }}>({fmtCurrency(w.amount)})</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {w.payoutDetails?.method === 'UPI' ? (
                        <div>
                          <span className="slv-badge slv-badge-green" style={{ marginBottom: '3px' }}>UPI ID</span>
                          <div style={{ fontWeight: 700, fontSize: '12px' }}>{w.payoutDetails.upiId}</div>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(w.payoutDetails.upiId);
                              onToast('UPI ID copied');
                            }}
                            className="slv-admin-btn-outline"
                            style={{ padding: '2px 7px', fontSize: '10px', marginTop: '3px' }}
                          >
                            Copy UPI
                          </button>
                        </div>
                      ) : w.payoutDetails?.method === 'QR' && w.payoutDetails?.qrImage ? (
                        <div>
                          <span className="slv-badge slv-badge-amber" style={{ marginBottom: '3px' }}>QR Code</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <img
                              src={w.payoutDetails.qrImage}
                              alt="User QR"
                              style={{ width: '36px', height: '36px', objectFit: 'contain', borderRadius: '6px', border: '1px solid #d9b67e', background: '#fff' }}
                            />
                            <button
                              type="button"
                              onClick={() => setPreviewPayout(w)}
                              className="slv-admin-btn-outline"
                              style={{ padding: '3px 8px', fontSize: '10.5px' }}
                            >
                              <Eye size={12} /> View QR
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Landmark size={13} /> {w.maskedBank?.bankName || 'N/A'}
                          </div>
                          <div style={{ fontSize: '11px', color: '#7b604d' }}>A/C: {w.maskedBank?.accountNumber}</div>
                          <div style={{ fontSize: '11px', color: '#7b604d' }}>IFSC: {w.maskedBank?.ifscCode}</div>
                          {w.maskedBank?.fullAccountNumber && (
                            <button
                              type="button"
                              onClick={() => setPreviewPayout(w)}
                              className="slv-admin-btn-outline"
                              style={{ padding: '2px 7px', fontSize: '10px', marginTop: '3px' }}
                            >
                              <Eye size={11} /> View Full Bank
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{statusBadge(w.status === 'Success' ? 'Paid' : w.status)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {w.status === 'Pending' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                          <button type="button" onClick={() => handleAction(w._id, 'approve')} className="slv-admin-btn-maroon" style={{ padding: '5px 10px', fontSize: '11px', justifyContent: 'center' }}>
                            Process Payment
                          </button>
                          <button type="button" onClick={() => handleAction(w._id, 'reject')} className="slv-admin-btn-outline" style={{ padding: '4px 10px', fontSize: '11px', justifyContent: 'center' }}>
                            Reject
                          </button>
                        </div>
                      ) : (
                        <div style={{ fontSize: '11px', color: '#7b604d' }}>
                          {w.subtitle || 'Completed'}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '12px', color: '#7b604d' }}>
          <span>Showing {paged.length} of {filtered.length} Requests</span>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button type="button" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="slv-admin-btn-outline" style={{ padding: '4px 10px' }}>&lt;</button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" onClick={() => setPage(n)} className={safePage === n ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'} style={{ padding: '4px 10px' }}>{n}</button>
            ))}
            <button type="button" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="slv-admin-btn-outline" style={{ padding: '4px 10px' }}>&gt;</button>
          </div>
        </div>
      </div>

      {previewPayout && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            zIndex: 70,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
          onClick={() => setPreviewPayout(null)}
        >
          <div
            className="slv-admin-card"
            style={{ width: '100%', maxWidth: '380px', textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#540909', marginBottom: '6px' }}>
              Payout Details — {previewPayout.userId?.fullName}
            </h3>
            <p style={{ fontSize: '12px', color: '#7b604d', marginBottom: '12px' }}>
              Amount: <strong>{fmtCurrency(previewPayout.amount)}</strong> &bull; Ref: {previewPayout.referenceNo}
            </p>
            {previewPayout.payoutDetails?.qrImage ? (
              <img
                src={previewPayout.payoutDetails.qrImage}
                alt="Client Payment QR"
                style={{ width: '240px', height: '240px', objectFit: 'contain', margin: '0 auto 12px', borderRadius: '12px', border: '1px solid #d9b67e', background: '#fff' }}
              />
            ) : (
              <div style={{ textAlign: 'left', background: '#fdf6e9', padding: '12px', borderRadius: '10px', fontSize: '12.5px', lineHeight: 1.7, marginBottom: '12px' }}>
                <div><strong>Holder:</strong> {previewPayout.maskedBank?.accountHolder}</div>
                <div><strong>Bank:</strong> {previewPayout.maskedBank?.bankName}</div>
                <div><strong>A/C No:</strong> {previewPayout.maskedBank?.fullAccountNumber}</div>
                <div><strong>IFSC:</strong> {previewPayout.maskedBank?.ifscCode}</div>
              </div>
            )}
            <button type="button" onClick={() => setPreviewPayout(null)} className="slv-admin-btn-maroon" style={{ width: '100%', justifyContent: 'center' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 10. SETTINGS
 * ========================================================================== */
const DEFAULT_GAME_RATES = [
  { id: 'single-digit', name: 'Single Digit', rate: 9.5 },
  { id: 'jodi-digit', name: 'Jodi Digit', rate: 95 },
  { id: 'single-panna', name: 'Single Panna', rate: 140 },
  { id: 'double-panna', name: 'Double Panna', rate: 280 },
  { id: 'triple-panna', name: 'Triple Panna', rate: 600 },
  { id: 'half-sangam', name: 'Half Sangam', rate: 1000 },
  { id: 'full-sangam', name: 'Full Sangam', rate: 10000 },
  { id: 'single-digit-bulk', name: 'Single Digit Bulk', rate: 9.5 },
  { id: 'jodi-digit-bulk', name: 'Jodi Digit Bulk', rate: 95 },
  { id: 'single-panna-bulk', name: 'Single Panna Bulk', rate: 140 },
  { id: 'double-panna-bulk', name: 'Double Panna Bulk', rate: 280 },
  { id: 'triple-panna-bulk', name: 'Triple Panna Bulk', rate: 600 },
  { id: 'sp-motor', name: 'SP Motor', rate: 140 },
  { id: 'dp-motor', name: 'DP Motor', rate: 280 },
  { id: 'red-bracket', name: 'Red Bracket', rate: 95 },
  { id: 'jodi-1-100', name: 'Jodi 1–100', rate: 95 },
];

export const SettingsSection: React.FC<SectionProps> = ({ onToast }) => {
  const [settings, setSettings] = useState<any>({});
  const [gameRates, setGameRates] = useState<Array<{ id: string; name: string; rate: number }>>(DEFAULT_GAME_RATES);
  const [adminProfile, setAdminProfile] = useState<any>({});
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const [newNotice, setNewNotice] = useState('');
  const [newSlideTitle, setNewSlideTitle] = useState('');
  const [newSlideUrl, setNewSlideUrl] = useState('');

  const load = async () => {
    try {
      const res = await fetchAdminSettingsApi();
      const s = res.settings || {};
      setSettings(s);
      if (Array.isArray(s.gameRates) && s.gameRates.length > 0) {
        const merged = DEFAULT_GAME_RATES.map((def) => {
          const found = s.gameRates.find((r: any) => r.id === def.id);
          return found ? { ...def, rate: Number(found.rate) } : def;
        });
        setGameRates(merged);
      }
      setAdminProfile(res.adminProfile || {});
    } catch (err: any) {
      onToast(err.message || 'Failed to load settings');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await updateAdminSettingsApi({ ...settings, gameRates });
      setSettings(res.settings);
      onToast('Platform settings saved successfully');
    } catch (err: any) {
      onToast(err.message || 'Failed to save settings');
    }
  };

  const saveGameRates = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const sanitized = gameRates.map((r) => ({ ...r, rate: Math.max(0, Number(r.rate) || 0) }));
      const res = await updateAdminSettingsApi({ gameRates: sanitized });
      setSettings(res.settings);
      if (Array.isArray(res.settings?.gameRates) && res.settings.gameRates.length > 0) {
        setGameRates(res.settings.gameRates);
      }
      onToast('Game rates updated successfully');
    } catch (err: any) {
      onToast(err.message || 'Failed to update game rates');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await changeAdminPasswordApi(currPass, newPass);
      onToast(res.message);
      setCurrPass('');
      setNewPass('');
    } catch (err: any) {
      onToast(err.message || 'Password update failed');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <form onSubmit={saveAll} className="slv-admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src="/slv333-logo-clean.png" alt="SLV333" style={{ width: '62px', height: 'auto' }} />
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#540909' }}>Platform &amp; Compliance Settings</h3>
              <p style={{ fontSize: '12px', color: '#7b604d' }}>
                Admin: {adminProfile.fullName} ({adminProfile.email})
              </p>
            </div>
          </div>
          <button type="submit" className="slv-admin-btn-gold">
            <Save size={15} /> Save Settings
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Platform Name</label>
            <input
              type="text"
              value={settings.platformName || ''}
              onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Support Email</label>
            <input
              type="email"
              value={settings.supportEmail || ''}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Support Phone / WhatsApp</label>
            <input
              type="text"
              value={settings.supportPhone || ''}
              onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Min Withdrawal (₹)</label>
            <input
              type="number"
              value={settings.minWithdrawal || 500}
              onChange={(e) => setSettings({ ...settings, minWithdrawal: Number(e.target.value) })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Min Deposit / Add Money (₹)</label>
            <input
              type="number"
              min={1}
              value={settings.minDeposit ?? 100}
              onChange={(e) => setSettings({ ...settings, minDeposit: Math.max(1, Number(e.target.value) || 1) })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Google Search Console Verification Code</label>
            <input
              type="text"
              placeholder="Paste google-site-verification token"
              value={settings.googleSiteVerification || ''}
              onChange={(e) => setSettings({ ...settings, googleSiteVerification: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
            <span style={{ fontSize: '10.5px', color: '#7b604d' }}>
              Sitemap: <strong>https://slv333.in/sitemap.xml</strong> &bull; Robots: <strong>https://slv333.in/robots.txt</strong>
            </span>
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Withdrawal Timing Start</label>
            <input
              type="text"
              value={settings.withdrawalStart || '11:00'}
              onChange={(e) => setSettings({ ...settings, withdrawalStart: e.target.value })}
              placeholder="e.g. 11:00"
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Withdrawal Timing End</label>
            <input
              type="text"
              value={settings.withdrawalEnd || '16:00'}
              onChange={(e) => setSettings({ ...settings, withdrawalEnd: e.target.value })}
              placeholder="e.g. 16:00"
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Max Withdrawals / Day</label>
            <input
              type="number"
              min={1}
              value={settings.maxWithdrawalsPerDay || 2}
              onChange={(e) => setSettings({ ...settings, maxWithdrawalsPerDay: Number(e.target.value) })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>New User Signup Bonus (₹)</label>
            <input
              type="number"
              min={0}
              value={settings.signupBonusAmount ?? 0}
              onChange={(e) => setSettings({ ...settings, signupBonusAmount: Math.max(0, Number(e.target.value) || 0) })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Referral Reward Bonus (₹)</label>
            <input
              type="number"
              min={0}
              value={settings.referralBonusAmount ?? 0}
              onChange={(e) => setSettings({ ...settings, referralBonusAmount: Math.max(0, Number(e.target.value) || 0) })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Deposit Bonus (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={settings.depositBonusPercent ?? 0}
              onChange={(e) => setSettings({ ...settings, depositBonusPercent: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Minimum Age Eligibility</label>
            <input
              type="number"
              min={18}
              value={settings.minAge || 18}
              onChange={(e) => setSettings({ ...settings, minAge: Number(e.target.value) })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Allowed Locations / Regions</label>
            <input
              type="text"
              value={settings.allowedRegions || ''}
              onChange={(e) => setSettings({ ...settings, allowedRegions: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Payment Gateway</label>
            <input type="text" readOnly value="IMB PG (https://api.imbpay.in/)" className="slv-admin-input" style={{ width: '100%', opacity: 0.8 }} />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Matka API Provider</label>
            <input
              type="text"
              value={settings.apiProviderName || ''}
              onChange={(e) => setSettings({ ...settings, apiProviderName: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Responsible Gaming Controls</label>
            <textarea
              rows={2}
              value={settings.responsibleGamingNote || ''}
              onChange={(e) => setSettings({ ...settings, responsibleGamingNote: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Terms &amp; Conditions</label>
            <textarea
              rows={2}
              value={settings.termsText || ''}
              onChange={(e) => setSettings({ ...settings, termsText: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Privacy Policy</label>
            <textarea
              rows={2}
              value={settings.privacyText || ''}
              onChange={(e) => setSettings({ ...settings, privacyText: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
        </div>
      </form>

      {/* Payment Gateway & Manual Payment Mode */}
      <form onSubmit={saveAll} className="slv-admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#540909' }}>Payment Gateway &amp; Manual Payment Mode</h3>
            <p style={{ fontSize: '12px', color: '#7b604d' }}>
              Toggle IMB PG online payments and configure Manual UPI / QR deposit mode.
            </p>
          </div>
          <button type="submit" className="slv-admin-btn-gold">
            <Save size={15} /> Save Payment Settings
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff9ec', border: '1px solid #ebd3aa', borderRadius: '10px', padding: '10px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={settings.razorpayEnabled !== false}
              onChange={(e) => setSettings({ ...settings, razorpayEnabled: e.target.checked })}
            />
            IMB PG Gateway Enabled (ON / OFF)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff9ec', border: '1px solid #ebd3aa', borderRadius: '10px', padding: '10px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={Boolean(settings.manualPaymentEnabled)}
              onChange={(e) => setSettings({ ...settings, manualPaymentEnabled: e.target.checked })}
            />
            Manual Payment Mode Enabled (UPI / QR)
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Manual UPI ID</label>
            <input
              type="text"
              placeholder="e.g. slv333@okaxis"
              value={settings.manualUpiId || ''}
              onChange={(e) => setSettings({ ...settings, manualUpiId: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Manual Payment Instructions</label>
            <input
              type="text"
              value={settings.manualPaymentNote || ''}
              onChange={(e) => setSettings({ ...settings, manualPaymentNote: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Manual QR Code (Upload or Image URL)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => setSettings({ ...settings, manualQrImage: String(reader.result || '') });
                reader.readAsDataURL(file);
              }}
              className="slv-admin-input"
              style={{ width: '100%', padding: '6px' }}
            />
          </div>
        </div>
        {settings.manualQrImage && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img src={settings.manualQrImage} alt="Manual QR" style={{ width: '80px', height: '80px', objectFit: 'contain', border: '1px solid #ebd3aa', borderRadius: '8px', background: '#fff' }} />
            <button type="button" onClick={() => setSettings({ ...settings, manualQrImage: '' })} className="slv-admin-btn-outline" style={{ fontSize: '11.5px' }}>
              Remove QR
            </button>
          </div>
        )}
      </form>

      {/* Home Popup Message */}
      <form onSubmit={saveAll} className="slv-admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#540909' }}>Home Popup Message</h3>
            <p style={{ fontSize: '12px', color: '#7b604d' }}>
              Show an announcement or offer popup when users open the App.
            </p>
          </div>
          <button type="submit" className="slv-admin-btn-gold">
            <Save size={15} /> Save Popup
          </button>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={Boolean(settings.homePopupEnabled)}
            onChange={(e) => setSettings({ ...settings, homePopupEnabled: e.target.checked })}
          />
          Enable Home Popup Message in App
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Popup Title</label>
            <input
              type="text"
              value={settings.homePopupTitle || ''}
              onChange={(e) => setSettings({ ...settings, homePopupTitle: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Popup Message</label>
            <textarea
              rows={2}
              placeholder="e.g. Today 10% Deposit Bonus Offer!"
              value={settings.homePopupMessage || ''}
              onChange={(e) => setSettings({ ...settings, homePopupMessage: e.target.value })}
              className="slv-admin-input"
              style={{ width: '100%' }}
            />
          </div>
        </div>
      </form>

      {/* Notice Management */}
      <form onSubmit={saveAll} className="slv-admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#540909' }}>Notice Management</h3>
            <p style={{ fontSize: '12px', color: '#7b604d' }}>
              Manage notices displayed in the App&apos;s Notice Board page.
            </p>
          </div>
          <button type="submit" className="slv-admin-btn-gold">
            <Save size={15} /> Save Notices
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Enter new notice text..."
            value={newNotice}
            onChange={(e) => setNewNotice(e.target.value)}
            className="slv-admin-input"
            style={{ flex: 1, minWidth: '220px' }}
          />
          <button
            type="button"
            onClick={() => {
              const txt = newNotice.trim();
              if (!txt) return;
              setSettings({ ...settings, announcements: [...(settings.announcements || []), txt] });
              setNewNotice('');
            }}
            className="slv-admin-btn-outline"
          >
            + Add Notice
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {(settings.announcements || []).map((n: string, idx: number) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', background: '#fff9ec', border: '1px solid #ebd3aa', borderRadius: '8px', padding: '8px 10px' }}>
              <span style={{ fontSize: '12.5px', color: '#540909', fontWeight: 600 }}>{n}</span>
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    announcements: (settings.announcements || []).filter((_: string, i: number) => i !== idx),
                  })
                }
                style={{ color: '#dc2626', fontSize: '12px', fontWeight: 700 }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </form>

      {/* App Image Slider */}
      <form onSubmit={saveAll} className="slv-admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#540909' }}>Image Slider (App Home Banner)</h3>
            <p style={{ fontSize: '12px', color: '#7b604d' }}>
              Add promotional banner images shown as a slider on App Home.
            </p>
          </div>
          <button type="submit" className="slv-admin-btn-gold">
            <Save size={15} /> Save Slider
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Banner Title (optional)"
            value={newSlideTitle}
            onChange={(e) => setNewSlideTitle(e.target.value)}
            className="slv-admin-input"
            style={{ width: '180px' }}
          />
          <input
            type="text"
            placeholder="Image URL (or upload below)"
            value={newSlideUrl}
            onChange={(e) => setNewSlideUrl(e.target.value)}
            className="slv-admin-input"
            style={{ flex: 1, minWidth: '200px' }}
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => setNewSlideUrl(String(reader.result || ''));
              reader.readAsDataURL(file);
            }}
            className="slv-admin-input"
            style={{ width: '190px', padding: '5px' }}
          />
          <button
            type="button"
            onClick={() => {
              const url = newSlideUrl.trim();
              if (!url) return;
              const next = [...(settings.sliderImages || []), { title: newSlideTitle.trim(), imageUrl: url, active: true }];
              setSettings({ ...settings, sliderImages: next });
              setNewSlideTitle('');
              setNewSlideUrl('');
            }}
            className="slv-admin-btn-outline"
          >
            + Add Slide
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
          {(settings.sliderImages || []).map((slide: any, idx: number) => (
            <div key={idx} style={{ background: '#fff9ec', border: '1px solid #ebd3aa', borderRadius: '10px', padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <img src={slide.imageUrl} alt={slide.title || 'Slide'} style={{ width: '100%', height: '84px', objectFit: 'cover', borderRadius: '6px' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                <span style={{ fontWeight: 700, color: '#540909' }}>{slide.title || `Slide ${idx + 1}`}</span>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      sliderImages: (settings.sliderImages || []).filter((_: any, i: number) => i !== idx),
                    })
                  }
                  style={{ color: '#dc2626', fontWeight: 700 }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </form>

      {/* Game Rates Management */}
      <form onSubmit={saveGameRates} className="slv-admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#540909' }}>Game Rates Management</h3>
            <p style={{ fontSize: '12px', color: '#7b604d' }}>
              Edit payout rates shown in the App&apos;s Game Rate &amp; Rules page.
            </p>
          </div>
          <button type="submit" className="slv-admin-btn-gold">
            <Save size={15} /> Save Game Rates
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '10px' }}>
          {gameRates.map((item, idx) => (
            <div key={item.id} style={{ background: '#fff9ec', border: '1px solid #ebd3aa', borderRadius: '10px', padding: '10px' }}>
              <label style={{ fontSize: '12px', fontWeight: 800, color: '#540909', display: 'block', marginBottom: '5px' }}>
                {item.name} (₹)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={item.rate}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setGameRates((prev) =>
                    prev.map((g, i) => (i === idx ? { ...g, rate: Number.isNaN(val) ? 0 : val } : g))
                  );
                }}
                className="slv-admin-input"
                style={{ width: '100%', fontWeight: 700 }}
              />
            </div>
          ))}
        </div>
      </form>

      {/* Admin Password Change */}
      <form onSubmit={handlePasswordChange} className="slv-admin-card">
        <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909', marginBottom: '10px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Lock size={15} /> Change Admin Password
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <input
            type="password"
            required
            placeholder="Current password"
            value={currPass}
            onChange={(e) => setCurrPass(e.target.value)}
            className="slv-admin-input"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New password (min 6 chars)"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            className="slv-admin-input"
          />
          <button type="submit" className="slv-admin-btn-maroon">Update Password</button>
        </div>
      </form>

      {/* Security & Activity Logs */}
      <div className="slv-admin-card">
        <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909', marginBottom: '10px' }}>
          Admin Security &amp; Activity Logs
        </h3>
        <div className="slv-admin-table-wrap">
          <table className="slv-admin-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Actor</th>
                <th>Detail</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {(settings.adminActivityLogs || []).length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: '#7b604d' }}>No activity logs recorded yet.</td>
                </tr>
              ) : (
                (settings.adminActivityLogs || []).slice(0, 25).map((log: any, idx: number) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 700 }}>{log.action}</td>
                    <td>{log.actor}</td>
                    <td>{log.detail}</td>
                    <td>{fmtDate(log.createdAt)}</td>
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
