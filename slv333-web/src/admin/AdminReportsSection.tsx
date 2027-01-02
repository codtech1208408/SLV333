import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Layers,
  Trophy,
  IndianRupee,
  Landmark,
  Search,
} from 'lucide-react';
import {
  fetchAdminMarketsApi,
  fetchAdminMarketPnlApi,
  fetchAdminLoadCheckApi,
  fetchAdminWinnerPredictionApi,
  fetchAdminFinanceSummaryApi,
  searchAdminUserBankApi,
} from './adminApi';

interface SectionProps {
  onToast: (msg: string) => void;
}

const fmtCurrency = (n: number | undefined) =>
  `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const GAME_TYPES = [
  'All',
  'Single Digit',
  'Jodi Digit',
  'Single Panna',
  'Double Panna',
  'Triple Panna',
  'Half Sangam',
  'Full Sangam',
];

export const AdminReportsSection: React.FC<SectionProps> = ({ onToast }) => {
  const [tab, setTab] = useState<'pnl' | 'load' | 'predict' | 'finance' | 'bank'>('pnl');
  const [marketsList, setMarketsList] = useState<any[]>([]);

  // Market P&L
  const [pnlFrom, setPnlFrom] = useState('');
  const [pnlTo, setPnlTo] = useState('');
  const [pnlRows, setPnlRows] = useState<any[]>([]);
  const [pnlLoading, setPnlLoading] = useState(false);

  // Load Check / OC Cutting
  const [loadDate, setLoadDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [loadMarket, setLoadMarket] = useState('All');
  const [loadSession, setLoadSession] = useState('All');
  const [loadCategory, setLoadCategory] = useState('All');
  const [loadRows, setLoadRows] = useState<any[]>([]);
  const [loadLoading, setLoadLoading] = useState(false);

  // Winner Prediction
  const [predDate, setPredDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [predMarket, setPredMarket] = useState('');
  const [predCategory, setPredCategory] = useState('All');
  const [predNumber, setPredNumber] = useState('');
  const [predData, setPredData] = useState<{ winners: any[]; summary: any }>({
    winners: [],
    summary: { count: 0, totalStake: 0, totalPayout: 0 },
  });
  const [predLoading, setPredLoading] = useState(false);

  // Deposit & Withdraw Summary
  const [finFrom, setFinFrom] = useState('');
  const [finTo, setFinTo] = useState('');
  const [finData, setFinData] = useState<any>(null);
  const [finLoading, setFinLoading] = useState(false);

  // Bank Search
  const [bankQuery, setBankQuery] = useState('');
  const [bankResults, setBankResults] = useState<any[]>([]);
  const [bankLoading, setBankLoading] = useState(false);

  useEffect(() => {
    fetchAdminMarketsApi()
      .then((res) => {
        const list = res.markets || [];
        setMarketsList(list);
        if (list.length > 0 && !predMarket) setPredMarket(list[0].name);
      })
      .catch(() => {});
  }, []);

  const loadPnl = async () => {
    setPnlLoading(true);
    try {
      const res = await fetchAdminMarketPnlApi(pnlFrom, pnlTo);
      setPnlRows(res.markets || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to load Market P&L');
    } finally {
      setPnlLoading(false);
    }
  };

  const loadCutting = async () => {
    setLoadLoading(true);
    try {
      const res = await fetchAdminLoadCheckApi({
        date: loadDate,
        market: loadMarket,
        session: loadSession,
        category: loadCategory,
      });
      setLoadRows(res.items || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to load OC Cutting report');
    } finally {
      setLoadLoading(false);
    }
  };

  const runPrediction = async () => {
    if (!predMarket || !predNumber.trim()) {
      onToast('Select a market and enter a bid number to predict winners.');
      return;
    }
    setPredLoading(true);
    try {
      const res = await fetchAdminWinnerPredictionApi({
        date: predDate,
        market: predMarket,
        bidNumber: predNumber.trim(),
        category: predCategory,
      });
      setPredData(res);
    } catch (err: any) {
      onToast(err.message || 'Failed to predict winners');
    } finally {
      setPredLoading(false);
    }
  };

  const loadFinance = async () => {
    setFinLoading(true);
    try {
      const res = await fetchAdminFinanceSummaryApi(finFrom, finTo);
      setFinData(res);
    } catch (err: any) {
      onToast(err.message || 'Failed to load finance summary');
    } finally {
      setFinLoading(false);
    }
  };

  const runBankSearch = async () => {
    if (!bankQuery.trim()) {
      onToast('Enter customer name, mobile, or email to search bank details.');
      return;
    }
    setBankLoading(true);
    try {
      const res = await searchAdminUserBankApi(bankQuery.trim());
      setBankResults(res.results || []);
    } catch (err: any) {
      onToast(err.message || 'Failed to search bank details');
    } finally {
      setBankLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'pnl') loadPnl();
    if (tab === 'load') loadCutting();
    if (tab === 'finance') loadFinance();
  }, [tab]);

  const pnlTotals = pnlRows.reduce(
    (acc, r) => ({
      totalBids: acc.totalBids + (r.totalBids || 0),
      bidAmount: acc.bidAmount + (r.bidAmount || 0),
      winAmount: acc.winAmount + (r.winAmount || 0),
      profitLoss: acc.profitLoss + (r.profitLoss || 0),
    }),
    { totalBids: 0, bidAmount: 0, winAmount: 0, profitLoss: 0 }
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="slv-admin-card" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {[
          { id: 'pnl', label: 'Market Profit & Loss', Icon: TrendingUp },
          { id: 'load', label: 'OC Cutting / Load Check', Icon: Layers },
          { id: 'predict', label: 'Winner Prediction', Icon: Trophy },
          { id: 'finance', label: 'Deposit & Withdraw Summary', Icon: IndianRupee },
          { id: 'bank', label: 'Customer Bank Search', Icon: Landmark },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as any)}
            className={tab === id ? 'slv-admin-btn-maroon' : 'slv-admin-btn-outline'}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 13px', fontSize: '12.5px' }}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {tab === 'pnl' && (
        <div className="slv-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909' }}>Market-wise Profit &amp; Loss</h3>
              <p style={{ fontSize: '12px', color: '#7b604d' }}>Net profit or loss across every market for selected dates.</p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <input type="date" value={pnlFrom} onChange={(e) => setPnlFrom(e.target.value)} className="slv-admin-input" />
              <input type="date" value={pnlTo} onChange={(e) => setPnlTo(e.target.value)} className="slv-admin-input" />
              <button type="button" onClick={loadPnl} className="slv-admin-btn-maroon" style={{ padding: '7px 14px', fontSize: '12px' }}>
                {pnlLoading ? 'Loading...' : 'Filter'}
              </button>
            </div>
          </div>

          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Market</th>
                  <th>Total Bids</th>
                  <th>Bid Amount</th>
                  <th>Win Amount</th>
                  <th>Profit / Loss</th>
                </tr>
              </thead>
              <tbody>
                {pnlRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#7b604d' }}>No market bid records found.</td>
                  </tr>
                ) : (
                  <>
                    {pnlRows.map((r, i) => (
                      <tr key={r.marketName}>
                        <td>{i + 1}</td>
                        <td style={{ fontWeight: 700 }}>{r.marketName}</td>
                        <td>{r.totalBids}</td>
                        <td style={{ fontWeight: 700 }}>{fmtCurrency(r.bidAmount)}</td>
                        <td style={{ fontWeight: 700, color: '#b91c1c' }}>{fmtCurrency(r.winAmount)}</td>
                        <td style={{ fontWeight: 800, color: r.profitLoss >= 0 ? '#15803d' : '#b91c1c' }}>
                          {r.profitLoss >= 0 ? '+' : ''}
                          {fmtCurrency(r.profitLoss)}
                        </td>
                      </tr>
                    ))}
                    <tr style={{ background: '#fff7e6', fontWeight: 900 }}>
                      <td colSpan={2}>TOTAL</td>
                      <td>{pnlTotals.totalBids}</td>
                      <td>{fmtCurrency(pnlTotals.bidAmount)}</td>
                      <td style={{ color: '#b91c1c' }}>{fmtCurrency(pnlTotals.winAmount)}</td>
                      <td style={{ color: pnlTotals.profitLoss >= 0 ? '#15803d' : '#b91c1c' }}>
                        {pnlTotals.profitLoss >= 0 ? '+' : ''}
                        {fmtCurrency(pnlTotals.profitLoss)}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'load' && (
        <div className="slv-admin-card">
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909' }}>OC Cutting / Number Load Check</h3>
            <p style={{ fontSize: '12px', color: '#7b604d' }}>See which numbers carry the highest total bet load before results.</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
            <input type="date" value={loadDate} onChange={(e) => setLoadDate(e.target.value)} className="slv-admin-input" />
            <select value={loadMarket} onChange={(e) => setLoadMarket(e.target.value)} className="slv-admin-select">
              <option value="All">All Markets</option>
              {marketsList.map((m) => (
                <option key={m._id} value={m.name}>{m.name}</option>
              ))}
            </select>
            <select value={loadSession} onChange={(e) => setLoadSession(e.target.value)} className="slv-admin-select">
              <option value="All">All Sessions</option>
              <option value="Open">Open</option>
              <option value="Close">Close</option>
            </select>
            <select value={loadCategory} onChange={(e) => setLoadCategory(e.target.value)} className="slv-admin-select">
              {GAME_TYPES.map((g) => (
                <option key={g} value={g}>{g === 'All' ? 'All Game Types' : g}</option>
              ))}
            </select>
            <button type="button" onClick={loadCutting} className="slv-admin-btn-maroon" style={{ padding: '7px 14px', fontSize: '12px' }}>
              {loadLoading ? 'Loading...' : 'Submit'}
            </button>
          </div>

          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Number</th>
                  <th>Game Type</th>
                  <th>Market</th>
                  <th>Bid Count</th>
                  <th>Total Load Amount</th>
                </tr>
              </thead>
              <tbody>
                {loadRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#7b604d' }}>No load records found for selected filters.</td>
                  </tr>
                ) : (
                  loadRows.map((r, i) => (
                    <tr key={`${r.marketName}-${r.category}-${r.bidNumber}-${i}`}>
                      <td>{i + 1}</td>
                      <td style={{ fontWeight: 900, fontSize: '15px', color: '#540909' }}>{r.bidNumber}</td>
                      <td>{r.category}</td>
                      <td>{r.marketName}</td>
                      <td style={{ fontWeight: 700 }}>{r.bidCount}</td>
                      <td style={{ fontWeight: 800, color: '#b45309' }}>{fmtCurrency(r.totalAmount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'predict' && (
        <div className="slv-admin-card">
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909' }}>Winner Prediction (Show Winners)</h3>
            <p style={{ fontSize: '12px', color: '#7b604d' }}>Check which users will win and total payout liability for any digit/panna.</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
            <input type="date" value={predDate} onChange={(e) => setPredDate(e.target.value)} className="slv-admin-input" />
            <select value={predMarket} onChange={(e) => setPredMarket(e.target.value)} className="slv-admin-select">
              {marketsList.map((m) => (
                <option key={m._id} value={m.name}>{m.name}</option>
              ))}
            </select>
            <select value={predCategory} onChange={(e) => setPredCategory(e.target.value)} className="slv-admin-select">
              {GAME_TYPES.map((g) => (
                <option key={g} value={g}>{g === 'All' ? 'All Game Types' : g}</option>
              ))}
            </select>
            <input
              type="text"
              value={predNumber}
              onChange={(e) => setPredNumber(e.target.value)}
              placeholder="Enter Digit / Jodi / Panna"
              className="slv-admin-input"
              style={{ minWidth: '170px' }}
            />
            <button type="button" onClick={runPrediction} className="slv-admin-btn-maroon" style={{ padding: '7px 14px', fontSize: '12px' }}>
              {predLoading ? 'Checking...' : 'Show Winners'}
            </button>
          </div>

          <div className="slv-kpi-row-3" style={{ marginBottom: '12px' }}>
            <div className="slv-admin-kpi">
              <span className="slv-admin-kpi-label">Matching Winners</span>
              <span className="slv-admin-kpi-val">{predData.summary?.count ?? 0}</span>
            </div>
            <div className="slv-admin-kpi">
              <span className="slv-admin-kpi-label">Total Stake</span>
              <span className="slv-admin-kpi-val">{fmtCurrency(predData.summary?.totalStake)}</span>
            </div>
            <div className="slv-admin-kpi">
              <span className="slv-admin-kpi-label">Estimated Payout</span>
              <span className="slv-admin-kpi-val" style={{ color: '#b91c1c' }}>{fmtCurrency(predData.summary?.totalPayout)}</span>
            </div>
          </div>

          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>Bid No</th>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Game</th>
                  <th>Number</th>
                  <th>Stake</th>
                  <th>Est. Payout</th>
                </tr>
              </thead>
              <tbody>
                {predData.winners.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: '#7b604d' }}>No matching pending bids found.</td>
                  </tr>
                ) : (
                  predData.winners.map((w) => (
                    <tr key={w._id}>
                      <td style={{ fontWeight: 700 }}>{w.bidNo}</td>
                      <td style={{ fontWeight: 700 }}>{w.userName}</td>
                      <td>{w.phone}</td>
                      <td>{w.category}</td>
                      <td style={{ fontWeight: 800 }}>{w.bidNumber}</td>
                      <td>{fmtCurrency(w.amount)}</td>
                      <td style={{ fontWeight: 800, color: '#b91c1c' }}>{fmtCurrency(w.estimatedPayout)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'finance' && (
        <div className="slv-admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909' }}>Deposit &amp; Withdraw Summary</h3>
              <p style={{ fontSize: '12px', color: '#7b604d' }}>Verified deposits (IMB PG vs Manual) and withdrawal breakdown.</p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <input type="date" value={finFrom} onChange={(e) => setFinFrom(e.target.value)} className="slv-admin-input" />
              <input type="date" value={finTo} onChange={(e) => setFinTo(e.target.value)} className="slv-admin-input" />
              <button type="button" onClick={loadFinance} className="slv-admin-btn-maroon" style={{ padding: '7px 14px', fontSize: '12px' }}>
                {finLoading ? 'Loading...' : 'Apply'}
              </button>
            </div>
          </div>

          <div className="slv-admin-kpi-grid" style={{ marginBottom: '14px' }}>
            <div className="slv-admin-kpi">
              <span className="slv-admin-kpi-label">Total Deposits ({finData?.summary?.depositCount ?? 0})</span>
              <span className="slv-admin-kpi-val" style={{ color: '#15803d' }}>{fmtCurrency(finData?.summary?.totalDeposits)}</span>
              <span style={{ fontSize: '11px', color: '#7b604d' }}>
                IMB: {fmtCurrency(finData?.summary?.imbDeposits)} &bull; Manual: {fmtCurrency(finData?.summary?.manualDeposits)}
              </span>
            </div>
            <div className="slv-admin-kpi">
              <span className="slv-admin-kpi-label">Total Withdrawals ({finData?.summary?.withdrawCount ?? 0})</span>
              <span className="slv-admin-kpi-val">{fmtCurrency(finData?.summary?.totalWithdrawals)}</span>
              <span style={{ fontSize: '11px', color: '#15803d' }}>
                Success: {fmtCurrency(finData?.summary?.successfulWithdrawals)}
              </span>
            </div>
            <div className="slv-admin-kpi">
              <span className="slv-admin-kpi-label">Pending Withdrawals</span>
              <span className="slv-admin-kpi-val" style={{ color: '#b45309' }}>{fmtCurrency(finData?.summary?.pendingWithdrawals)}</span>
            </div>
            <div className="slv-admin-kpi">
              <span className="slv-admin-kpi-label">Cancelled / Rejected</span>
              <span className="slv-admin-kpi-val" style={{ color: '#b91c1c' }}>{fmtCurrency(finData?.summary?.cancelledWithdrawals)}</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'bank' && (
        <div className="slv-admin-card">
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#540909' }}>Customer Bank Search</h3>
            <p style={{ fontSize: '12px', color: '#7b604d' }}>Search by customer name, mobile number, or email to inspect saved bank/UPI details.</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#7b604d' }} />
              <input
                type="text"
                value={bankQuery}
                onChange={(e) => setBankQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && runBankSearch()}
                placeholder="Enter customer name or mobile..."
                className="slv-admin-input"
                style={{ width: '100%', paddingLeft: '30px' }}
              />
            </div>
            <button type="button" onClick={runBankSearch} className="slv-admin-btn-maroon" style={{ padding: '7px 16px', fontSize: '12.5px' }}>
              {bankLoading ? 'Searching...' : 'Search'}
            </button>
          </div>

          <div className="slv-admin-table-wrap">
            <table className="slv-admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Account Holder</th>
                  <th>Bank Name</th>
                  <th>Account No</th>
                  <th>IFSC</th>
                  <th>UPI ID</th>
                </tr>
              </thead>
              <tbody>
                {bankResults.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: '#7b604d' }}>Search for a user to view bank details.</td>
                  </tr>
                ) : (
                  bankResults.map((u) => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 700 }}>{u.fullName}</td>
                      <td>{u.phone}</td>
                      <td>{u.bankDetails?.bankHolder || '—'}</td>
                      <td>{u.bankDetails?.bankName || '—'}</td>
                      <td style={{ fontWeight: 700 }}>{u.bankDetails?.accountNo || '—'}</td>
                      <td>{u.bankDetails?.ifsc || '—'}</td>
                      <td>{u.bankDetails?.upiId || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
