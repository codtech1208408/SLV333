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
 * 6. PLATFORM MANAGEMENT
 * ========================================================================== */
export const PlatformSection: React.FC<SectionProps> = ({ onToast }) => {
  const [markets, setMarkets] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [newAnnouncement, setNewAnnouncement] = useState('');
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSub, setBannerSub] = useState('');

  const load = async () => {
    try {
      const [mRes, sRes] = await Promise.all([fetchAdminMarketsApi(), fetchAdminSettingsApi()]);
      setMarkets(mRes.markets || []);
      setSettings(sRes.settings || {});
    } catch (err: any) {
      onToast(err.message || 'Failed to load platform management');
    }
  };

  useEffect(() => {
    load();
  }, []);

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

  const savePlatformFlags = async (patch: any) => {
    try {
      const res = await updateAdminSettingsApi(patch);
      setSettings(res.settings);
      onToast('Platform setting updated');
    } catch (err: any) {
      onToast(err.message || 'Failed to update settings');
    }
  };

  const addAnnouncement = async () => {
    if (!newAnnouncement.trim()) return;
    const updated = [newAnnouncement.trim(), ...(settings?.announcements || [])];
    await savePlatformFlags({ announcements: updated });
    setNewAnnouncement('');
  };

  const addBanner = async () => {
    if (!bannerTitle.trim()) return;
    const updated = [
      { title: bannerTitle.trim(), subtitle: bannerSub.trim(), active: true },
      ...(settings?.banners || []),
    ];
    await savePlatformFlags({ banners: updated });
    setBannerTitle('');
    setBannerSub('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Maintenance & App Status */}
      <div className="slv-admin-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909' }}>
            Customer Application &amp; Maintenance Controls
          </h3>
          <p style={{ fontSize: '12px', color: '#7b604d' }}>
            Toggle live app availability or enable scheduled maintenance mode.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => savePlatformFlags({ customerAppEnabled: !settings?.customerAppEnabled })}
            className={settings?.customerAppEnabled ? 'slv-admin-btn-gold' : 'slv-admin-btn-outline'}
          >
            Customer App: {settings?.customerAppEnabled ? 'ONLINE' : 'PAUSED'}
          </button>
          <button
            type="button"
            onClick={() => savePlatformFlags({ maintenanceMode: !settings?.maintenanceMode })}
            className={settings?.maintenanceMode ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
          >
            Maintenance Mode: {settings?.maintenanceMode ? 'ENABLED' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Banners & Announcements */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
        <div className="slv-admin-card">
          <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#540909', marginBottom: '8px' }}>
            Announcements Management
          </h3>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <input
              type="text"
              value={newAnnouncement}
              onChange={(e) => setNewAnnouncement(e.target.value)}
              placeholder="Add ticker announcement..."
              className="slv-admin-input"
              style={{ flex: 1 }}
            />
            <button type="button" onClick={addAnnouncement} className="slv-admin-btn-gold">Add</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {(settings?.announcements || []).map((a: string, i: number) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', background: '#fdf6e9', padding: '7px 10px', borderRadius: '8px' }}>
                <span>{a}</span>
                <button
                  type="button"
                  onClick={() =>
                    savePlatformFlags({
                      announcements: (settings?.announcements || []).filter((_: any, idx: number) => idx !== i),
                    })
                  }
                  style={{ color: '#991b1b', fontWeight: 700, fontSize: '11px' }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="slv-admin-card">
          <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#540909', marginBottom: '8px' }}>
            Platform Banners Management
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
            <input
              type="text"
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              placeholder="Banner title..."
              className="slv-admin-input"
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={bannerSub}
                onChange={(e) => setBannerSub(e.target.value)}
                placeholder="Subtitle..."
                className="slv-admin-input"
                style={{ flex: 1 }}
              />
              <button type="button" onClick={addBanner} className="slv-admin-btn-gold">Add</button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {(settings?.banners || []).map((b: any, i: number) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', background: '#fdf6e9', padding: '7px 10px', borderRadius: '8px' }}>
                <div>
                  <strong>{b.title}</strong>
                  <div style={{ fontSize: '11px', color: '#7b604d' }}>{b.subtitle}</div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    savePlatformFlags({
                      banners: (settings?.banners || []).filter((_: any, idx: number) => idx !== i),
                    })
                  }
                  style={{ color: '#991b1b', fontWeight: 700, fontSize: '11px' }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Markets Table */}
      <div className="slv-admin-card">
        <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909', marginBottom: '10px' }}>
          Markets Schedule &amp; Market-Wise Activity ({markets.length})
        </h3>
        <div className="slv-admin-table-wrap">
          <table className="slv-admin-table">
            <thead>
              <tr>
                <th>Market Name</th>
                <th>Type</th>
                <th>Schedule (Open - Close)</th>
                <th>Latest Result</th>
                <th>Bids / Coins</th>
                <th>Status</th>
                <th>Visibility</th>
              </tr>
            </thead>
            <tbody>
              {markets.map((m) => (
                <tr key={m._id}>
                  <td style={{ fontWeight: 700 }}>{m.name}</td>
                  <td>{m.type}</td>
                  <td>{m.openTime} - {m.closeTime}</td>
                  <td style={{ fontWeight: 800, color: '#8f1111' }}>{m.latestResult}</td>
                  <td>{m.totalBids} bids &bull; {fmtCurrency(m.totalCoins)}</td>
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
                      style={{ padding: '4px 9px', fontSize: '11px' }}
                    >
                      {m.isActive ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 7. MATKA API MANAGEMENT
 * ========================================================================== */
export const MatkaApiSection: React.FC<SectionProps> = ({ onToast }) => {
  const [data, setData] = useState<any>(null);
  const [syncing, setSyncing] = useState(false);

  const load = async () => {
    try {
      const res = await fetchAdminMatkaApiStatus();
      setData(res);
    } catch (err: any) {
      onToast(err.message || 'Failed to load Matka API status');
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
    </div>
  );
};

/* ============================================================================
 * 8. RESULTS MANAGEMENT
 * ========================================================================== */
export const ResultsSection: React.FC<SectionProps> = ({ onToast }) => {
  const [dateFilter, setDateFilter] = useState('');
  const [charts, setCharts] = useState<any[]>([]);
  const [markets, setMarkets] = useState<any[]>([]);

  const [marketId, setMarketId] = useState('');
  const [resultDate, setResultDate] = useState(new Date().toISOString().slice(0, 10));
  const [openPanna, setOpenPanna] = useState('');
  const [jodi, setJodi] = useState('');
  const [closePanna, setClosePanna] = useState('');

  const load = async () => {
    try {
      const res = await fetchAdminResultsApi(dateFilter);
      setCharts(res.charts || []);
      setMarkets(res.markets || []);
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
      load();
    } catch (err: any) {
      onToast(err.message || 'Failed to publish result');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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

      <div className="slv-admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909' }}>
            Market-Wise &amp; Date-Wise Results
          </h3>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="slv-admin-input" />
            {dateFilter && (
              <button type="button" onClick={() => setDateFilter('')} className="slv-admin-btn-outline">
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="slv-admin-table-wrap">
          <table className="slv-admin-table">
            <thead>
              <tr>
                <th>Market</th>
                <th>Result Date</th>
                <th>Full Result</th>
                <th>Verification Status</th>
                <th>Published Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {charts.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: '#7b604d' }}>No results found.</td>
                </tr>
              ) : (
                charts.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 700 }}>{c.marketName}</td>
                    <td>{c.resultDate}</td>
                    <td style={{ fontWeight: 800, color: '#8f1111' }}>{c.fullResult}</td>
                    <td>{statusBadge(c.verifiedBy ? 'Verified' : 'API Synced')}</td>
                    <td>{fmtDate(c.updatedAt)}</td>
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
 * 9. WITHDRAWAL MANAGEMENT
 * ========================================================================== */
export const WithdrawalsSection: React.FC<SectionProps> = ({ onToast }) => {
  const [status, setStatus] = useState('All');
  const [withdrawals, setWithdrawals] = useState<any[]>([]);

  const load = async () => {
    try {
      const res = await fetchAdminWithdrawalsApi(status);
      setWithdrawals(res.withdrawals || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to load withdrawals');
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      if (action === 'approve') {
        const payoutRef = window.prompt('Enter bank/UPI payout reference ID (optional):') || '';
        await actOnWithdrawalApi(id, { action: 'approve', payoutRef });
        onToast('Withdrawal approved & marked paid');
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="slv-admin-card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {['All', 'Pending', 'Success', 'Rejected'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={status === s ? 'slv-admin-btn-gold' : 'slv-admin-btn-outline'}
            >
              {s === 'Success' ? 'Approved / Completed' : s}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            exportRowsToCsv(
              'slv333-withdrawals.csv',
              ['RefID', 'User', 'Bank', 'Account', 'Amount', 'KYC', 'Status', 'Date'],
              withdrawals.map((w) => [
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
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div className="slv-admin-card">
        <div className="slv-admin-table-wrap">
          <table className="slv-admin-table">
            <thead>
              <tr>
                <th>Tx Ref ID</th>
                <th>User</th>
                <th>Masked Bank / UPI</th>
                <th>KYC</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Requested At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {withdrawals.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: '#7b604d' }}>No withdrawal requests.</td>
                </tr>
              ) : (
                withdrawals.map((w) => (
                  <tr key={w._id}>
                    <td style={{ fontWeight: 700 }}>{w.referenceNo}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{w.userId?.fullName || 'User'}</div>
                      <div style={{ fontSize: '11px', color: '#7b604d' }}>{w.userId?.phone}</div>
                    </td>
                    <td>
                      <div>{w.maskedBank?.bankName} ({w.maskedBank?.ifscCode})</div>
                      <div style={{ fontSize: '11px', color: '#7b604d' }}>A/C: {w.maskedBank?.accountNumber}</div>
                    </td>
                    <td>{statusBadge(w.kycStatus)}</td>
                    <td style={{ fontWeight: 800, color: '#540909' }}>{fmtCurrency(w.amount)}</td>
                    <td>{statusBadge(w.status)}</td>
                    <td>{fmtDate(w.createdAt)}</td>
                    <td>
                      {w.status === 'Pending' ? (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button type="button" onClick={() => handleAction(w._id, 'approve')} className="slv-admin-btn-gold" style={{ padding: '4px 8px', fontSize: '11px' }}>
                            <CheckCircle2 size={13} /> Approve
                          </button>
                          <button type="button" onClick={() => handleAction(w._id, 'reject')} className="slv-admin-btn-maroon" style={{ padding: '4px 8px', fontSize: '11px' }}>
                            <XCircle size={13} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '11px', color: '#7b604d' }}>{w.subtitle || 'Completed'}</span>
                      )}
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
 * 10. SETTINGS
 * ========================================================================== */
export const SettingsSection: React.FC<SectionProps> = ({ onToast }) => {
  const [settings, setSettings] = useState<any>({});
  const [adminProfile, setAdminProfile] = useState<any>({});
  const [razorpayKeyId, setRazorpayKeyId] = useState('');
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const load = async () => {
    try {
      const res = await fetchAdminSettingsApi();
      setSettings(res.settings || {});
      setAdminProfile(res.adminProfile || {});
      setRazorpayKeyId(res.razorpayKeyId || '');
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
      const res = await updateAdminSettingsApi(settings);
      setSettings(res.settings);
      onToast('Platform settings saved successfully');
    } catch (err: any) {
      onToast(err.message || 'Failed to save settings');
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
            <label style={{ fontSize: '11.5px', fontWeight: 700 }}>Razorpay Key ID (Configured)</label>
            <input type="text" readOnly value={razorpayKeyId} className="slv-admin-input" style={{ width: '100%', opacity: 0.8 }} />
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
