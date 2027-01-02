let inMemoryAdminToken: string | null = null;

function getAdminToken(): string | null {
  if (inMemoryAdminToken) return inMemoryAdminToken;
  if (typeof document !== 'undefined') {
    const match = document.cookie.match(/(?:^|;\s*)slv333_admin_token=([^;]+)/);
    if (match) {
      inMemoryAdminToken = decodeURIComponent(match[1]);
      return inMemoryAdminToken;
    }
  }
  return null;
}

function setAdminToken(token: string | null): void {
  inMemoryAdminToken = token;
  if (typeof document !== 'undefined') {
    if (token) {
      document.cookie = `slv333_admin_token=${encodeURIComponent(token)}; Path=/; SameSite=Lax; Max-Age=604800`;
    } else {
      document.cookie = 'slv333_admin_token=; Path=/; SameSite=Lax; Max-Age=0';
    }
  }
}

async function adminRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, { ...options, credentials: 'include', headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function adminLoginApi(identifier: string, password: string) {
  const data = await adminRequest<{
    token: string;
    user: { id: string; fullName: string; email?: string; phone: string; role?: string };
  }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password, portal: 'admin' }),
  });
  if (data.user?.role !== 'admin' || data.user?.email?.toLowerCase() !== 'contact@slv333.in') {
    throw new Error('Not an admin');
  }
  setAdminToken(data.token);
  return data;
}

export async function fetchAdminMeApi() {
  return adminRequest<{ user: { _id: string; fullName: string; email?: string; phone: string; role?: string } }>(
    '/api/auth/me'
  );
}

export async function adminLogoutApi() {
  setAdminToken(null);
  await adminRequest('/api/auth/logout', {
    method: 'POST',
    body: JSON.stringify({ portal: 'admin' }),
  }).catch(() => {});
}

export async function fetchAdminOverviewApi(range = 'all', from = '', to = '') {
  const q = new URLSearchParams({ range });
  if (from) q.set('from', from);
  if (to) q.set('to', to);
  return adminRequest<any>(`/api/admin/overview?${q.toString()}`);
}

export async function fetchAdminUsersApi(search = '', status = 'All') {
  const q = new URLSearchParams({ search, status });
  return adminRequest<{ users: any[] }>(`/api/admin/users?${q.toString()}`);
}

export async function fetchAdminUserDetailApi(id: string) {
  return adminRequest<{ user: any; transactions: any[]; bids: any[] }>(`/api/admin/users/${id}`);
}

export async function updateAdminUserStatusApi(
  id: string,
  payload: { accountStatus?: string; kycStatus?: string }
) {
  return adminRequest<{ user: any }>(`/api/admin/users/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminUserApi(id: string) {
  return adminRequest<{ ok: boolean; deletedUserId: string }>(`/api/admin/users/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminCoinsApi(search = '', status = 'All') {
  const q = new URLSearchParams({ search, status });
  return adminRequest<{ summary: any; transactions: any[]; users: any[] }>(
    `/api/admin/coins?${q.toString()}`
  );
}

export async function adjustAdminWalletApi(payload: {
  userId: string;
  type: 'credit' | 'debit';
  amount: number;
  reason: string;
}) {
  return adminRequest<{ transaction: any; walletBalance: number }>('/api/admin/coins/adjust', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminBidsApi(search = '', status = 'All', market = 'All') {
  const q = new URLSearchParams({ search, status, market });
  return adminRequest<{ bids: any[] }>(`/api/admin/bids?${q.toString()}`);
}

export async function updateAdminBidApi(id: string, payload: { result?: string; payout?: number }) {
  return adminRequest<{ bid: any }>(`/api/admin/bids/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function revertAdminBidApi(id: string) {
  return adminRequest<{ bid: any; walletBalance: number }>(`/api/admin/bids/${id}/revert`, {
    method: 'POST',
  });
}

export async function fetchAdminMarketPnlApi(from = '', to = '') {
  const q = new URLSearchParams();
  if (from) q.set('from', from);
  if (to) q.set('to', to);
  return adminRequest<{ markets: any[] }>(`/api/admin/reports/market-pnl?${q.toString()}`);
}

export async function fetchAdminLoadCheckApi(params: {
  date?: string;
  market?: string;
  session?: string;
  category?: string;
}) {
  const q = new URLSearchParams();
  if (params.date) q.set('date', params.date);
  if (params.market) q.set('market', params.market);
  if (params.session) q.set('session', params.session);
  if (params.category) q.set('category', params.category);
  return adminRequest<{ items: any[] }>(`/api/admin/reports/load-check?${q.toString()}`);
}

export async function fetchAdminWinnerPredictionApi(params: {
  date?: string;
  market: string;
  bidNumber: string;
  category?: string;
}) {
  const q = new URLSearchParams();
  if (params.date) q.set('date', params.date);
  q.set('market', params.market);
  q.set('bidNumber', params.bidNumber);
  if (params.category) q.set('category', params.category);
  return adminRequest<{ winners: any[]; summary: { count: number; totalStake: number; totalPayout: number } }>(
    `/api/admin/reports/winner-prediction?${q.toString()}`
  );
}

export async function fetchAdminFinanceSummaryApi(from = '', to = '') {
  const q = new URLSearchParams();
  if (from) q.set('from', from);
  if (to) q.set('to', to);
  return adminRequest<{ summary: any; deposits: any[]; withdrawals: any[] }>(
    `/api/admin/reports/finance-summary?${q.toString()}`
  );
}

export async function searchAdminUserBankApi(query: string) {
  const q = new URLSearchParams({ q: query });
  return adminRequest<{ results: any[] }>(`/api/admin/users/bank-search?${q.toString()}`);
}

export async function fetchAdminRevenueApi(range = 'all', from = '', to = '') {
  const q = new URLSearchParams({ range });
  if (from) q.set('from', from);
  if (to) q.set('to', to);
  return adminRequest<{ summary: any; series: any[] }>(`/api/admin/revenue?${q.toString()}`);
}

export async function fetchAdminMarketsApi() {
  return adminRequest<{ markets: any[] }>('/api/admin/markets');
}

export async function updateAdminMarketApi(id: string, payload: any) {
  return adminRequest<{ market: any }>(`/api/admin/markets/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminMatkaApiStatus() {
  return adminRequest<{ provider: any; syncHistory: any[]; errorLogs: any[] }>('/api/admin/matka-api');
}

export async function syncMatkaApiNow() {
  return adminRequest<{ ok: boolean; syncedAt: string; message: string }>('/api/admin/matka-api/sync', {
    method: 'POST',
  });
}

export async function fetchAdminResultsApi(date = '') {
  const q = date ? `?date=${encodeURIComponent(date)}` : '';
  return adminRequest<{ charts: any[]; markets: any[] }>(`/api/admin/results${q}`);
}

export async function publishAdminResultApi(payload: {
  marketId: string;
  resultDate: string;
  openPanna: string;
  jodi: string;
  closePanna: string;
}) {
  return adminRequest<{ chart: any }>('/api/admin/results', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminWithdrawalsApi(status = 'All') {
  const q = new URLSearchParams({ status });
  return adminRequest<{ withdrawals: any[] }>(`/api/admin/withdrawals?${q.toString()}`);
}

export async function actOnWithdrawalApi(
  id: string,
  payload: { action: 'approve' | 'reject'; reason?: string; payoutRef?: string }
) {
  return adminRequest<{ withdrawal: any }>(`/api/admin/withdrawals/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminManualDepositsApi(status = 'All') {
  const qs = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
  return adminRequest<{ deposits: any[] }>(`/api/admin/manual-deposits${qs}`);
}

export async function actOnManualDepositApi(
  id: string,
  payload: { action: 'approve' | 'reject'; reason?: string }
) {
  return adminRequest<{ deposit: any }>(`/api/admin/manual-deposits/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminSettingsApi() {
  return adminRequest<{ settings: any; adminProfile: any; razorpayKeyId: string }>('/api/admin/settings');
}

export async function updateAdminSettingsApi(payload: any) {
  return adminRequest<{ settings: any }>('/api/admin/settings', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function changeAdminPasswordApi(currentPassword: string, newPassword: string) {
  return adminRequest<{ ok: boolean; message: string }>('/api/admin/settings/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export function exportRowsToCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
