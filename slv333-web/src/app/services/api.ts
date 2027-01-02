import type { BidItem, MarketItem, NotificationItem, TransactionItem } from '../types';

let inMemoryToken: string | null = null;

export function getAuthToken(): string | null {
  if (inMemoryToken) return inMemoryToken;
  if (typeof document !== 'undefined') {
    const match = document.cookie.match(/(?:^|;\s*)slv333_client_token=([^;]+)/);
    if (match) {
      inMemoryToken = decodeURIComponent(match[1]);
      return inMemoryToken;
    }
  }
  return null;
}

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
  if (typeof document !== 'undefined') {
    if (token) {
      document.cookie = `slv333_client_token=${encodeURIComponent(token)}; Path=/; SameSite=Lax; Max-Age=604800`;
    } else {
      document.cookie = 'slv333_client_token=; Path=/; SameSite=Lax; Max-Age=0';
    }
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, { ...options, credentials: 'include', headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function logoutApi(): Promise<void> {
  setAuthToken(null);
  await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
}

export interface ApiUser {
  id?: string;
  _id?: string;
  fullName: string;
  phone: string;
  email?: string;
  referralCode?: string;
  referralCount?: number;
  referralEarnings?: number;
  walletBalance?: number;
  language?: string;
  profileImage?: string;
}

export async function loginApi(identifier: string, password: string): Promise<{ token: string; user: ApiUser }> {
  const data = await apiRequest<{ token: string; user: ApiUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });
  setAuthToken(data.token);
  return data;
}

export async function sendRegisterOtpApi(email: string, fullName?: string): Promise<{ ok: boolean; message: string }> {
  return apiRequest('/api/auth/send-register-otp', {
    method: 'POST',
    body: JSON.stringify({ email, fullName }),
  });
}

export async function verifyRegisterOtpApi(email: string, otp: string): Promise<{ ok: boolean; verified: boolean; message: string }> {
  return apiRequest('/api/auth/verify-register-otp', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  });
}

export async function registerApi(payload: {
  fullName: string;
  phone: string;
  email?: string;
  password: string;
  referralCode?: string;
  ageVerified: boolean;
}): Promise<{ token: string; user: ApiUser }> {
  return apiRequest<{ token: string; user: ApiUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchMeApi(): Promise<ApiUser> {
  const data = await apiRequest<{ user: ApiUser }>('/api/auth/me');
  return data.user;
}

export async function fetchLiveMarketsApi(): Promise<MarketItem[]> {
  const data = await apiRequest<{
    markets: Array<{
      _id: string;
      slug: string;
      name: string;
      type: 'Main Market' | 'Starline' | 'Jackpot';
      openTime: string;
      closeTime: string;
      status: 'Open' | 'Closed';
      latestResult: string;
      previousResult: string;
      categoriesLabel?: string;
      description?: string;
    }>;
  }>('/api/markets');

  return (data.markets || []).map((m) => ({
    id: m.slug || m._id,
    name: m.name,
    type: m.type,
    openTime: m.openTime,
    closeTime: m.closeTime,
    status: m.status,
    latestResult: m.latestResult || '***-**-***',
    previousResult: m.previousResult || '',
    categoriesLabel: m.categoriesLabel || 'Jodi | Panna | Sangam',
    description: m.description || `${m.name} live market`,
  }));
}

export interface LiveChartRecord {
  _id: string;
  marketName: string;
  resultDate: string;
  openPanna?: string;
  jodi?: string;
  closePanna?: string;
  fullResult: string;
}

export async function fetchResultChartsApi(
  marketName?: string,
  year?: number
): Promise<LiveChartRecord[]> {
  const params = new URLSearchParams();
  if (marketName) params.set('marketName', marketName);
  if (year) params.set('year', String(year));
  const qs = params.toString();
  const data = await apiRequest<{ charts: LiveChartRecord[] }>(
    `/api/markets/charts/all${qs ? `?${qs}` : ''}`
  );
  return data.charts || [];
}

export async function fetchMyBidsApi(): Promise<BidItem[]> {
  const data = await apiRequest<{
    bids: Array<{
      _id: string;
      bidNo: string;
      marketName: string;
      marketType: 'Main Market' | 'Starline' | 'Jackpot';
      category: string;
      createdAt?: string;
      bidDate: string;
      bidNumber: string;
      amount: number;
      result: 'Win' | 'Loss' | 'Pending';
      payout: number;
    }>;
  }>('/api/app/bids');

  return (data.bids || []).map((b) => ({
    id: b._id,
    bidNo: b.bidNo,
    marketName: b.marketName,
    marketType: b.marketType,
    category: b.category,
    time: b.createdAt ? new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
    date: b.bidDate,
    bidNumber: b.bidNumber,
    amount: `₹${b.amount}`,
    result: b.result,
    payout: b.payout ? `₹${b.payout}` : '-',
  }));
}

export async function submitBidApi(payload: {
  marketId: string;
  marketName: string;
  marketType: 'Main Market' | 'Starline' | 'Jackpot';
  category: string;
  bidNumber: string;
  amount: number;
}): Promise<void> {
  await apiRequest('/api/app/bids', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchTransactionsApi(): Promise<TransactionItem[]> {
  const data = await apiRequest<{
    transactions: Array<{
      _id: string;
      title: string;
      category: 'Deposits' | 'Withdrawals' | 'Game Bets' | 'Rewards';
      subtitle: string;
      createdAt?: string;
      amount: number;
      isCredit: boolean;
      status: 'Success' | 'Loss' | 'Win' | 'Credited' | 'Pending' | 'Rejected' | 'Failed';
    }>;
  }>('/api/app/transactions');

  return (data.transactions || []).map((tx) => ({
    id: tx._id,
    title: tx.title,
    category: tx.category,
    subtitle: tx.subtitle,
    dateTime: tx.createdAt ? new Date(tx.createdAt).toLocaleString() : '',
    amount: `${tx.isCredit ? '+' : '-'}₹${tx.amount}`,
    isCredit: tx.isCredit,
    status: tx.status,
  }));
}

export async function depositWalletApi(
  amount: number,
  isFailed = false,
  reason = ''
): Promise<{ walletBalance: number }> {
  return apiRequest('/api/app/wallet/deposit', {
    method: 'POST',
    body: JSON.stringify({ amount, isFailed, reason }),
  });
}

export interface CoinPackItem {
  coins: number;
  label: string;
  reward: string;
  price: number;
  active?: boolean;
}

export interface PublicAppSettings {
  minWithdrawal: number;
  minDeposit?: number;
  withdrawalStart: string;
  withdrawalEnd: string;
  maxWithdrawalsPerDay: number;
  coinPacks: CoinPackItem[];
  gameRates?: Array<{ id: string; name: string; rate: number }>;
  depositBonusPercent?: number;
  razorpayEnabled?: boolean;
  manualPaymentEnabled?: boolean;
  manualUpiId?: string;
  manualQrImage?: string;
  manualPaymentNote?: string;
  homePopupEnabled?: boolean;
  homePopupTitle?: string;
  homePopupMessage?: string;
  sliderImages?: Array<{ title?: string; imageUrl: string; active?: boolean }>;
  announcements?: string[];
}

export async function fetchAppSettingsApi(): Promise<PublicAppSettings> {
  const data = await apiRequest<{ settings: PublicAppSettings }>('/api/app/settings');
  return data.settings;
}

export async function submitManualDepositApi(payload: {
  amount: number;
  utr: string;
  screenshot?: string;
}): Promise<{ message: string; transaction: any }> {
  return apiRequest('/api/app/wallet/manual-deposit', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export interface WithdrawRequestPayload {
  amount: number;
  method: 'UPI' | 'Bank' | 'QR';
  upiId?: string;
  accountHolder?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  qrImage?: string;
}

export async function withdrawWalletApi(
  payload: WithdrawRequestPayload
): Promise<{ walletBalance: number }> {
  return apiRequest('/api/app/wallet/withdraw', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function syncLegacyActivityApi(payload: {
  walletAmount: number;
  bids: BidItem[];
  transactions: TransactionItem[];
}): Promise<void> {
  await apiRequest('/api/app/sync-legacy', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchNotificationsApi(): Promise<NotificationItem[]> {
  const data = await apiRequest<{
    notifications: Array<{
      _id: string;
      category: NotificationItem['category'];
      title: string;
      message: string;
      createdAt?: string;
      read: boolean;
    }>;
  }>('/api/app/notifications');

  return (data.notifications || []).map((n) => ({
    id: n._id,
    category: n.category,
    title: n.title,
    message: n.message,
    dateTime: n.createdAt ? new Date(n.createdAt).toLocaleString() : '',
    read: n.read,
  }));
}

export async function updateProfileApi(payload: {
  fullName?: string;
  email?: string;
  language?: string;
  profileImage?: string;
}): Promise<void> {
  await apiRequest('/api/app/account/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function forgotPasswordApi(email: string): Promise<{ ok: boolean; message: string }> {
  return apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function verifyResetOtpApi(email: string, otp: string): Promise<{ ok: boolean; verified: boolean; message: string }> {
  return apiRequest('/api/auth/verify-reset-otp', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  });
}

export async function resetPasswordApi(payload: {
  email: string;
  otp?: string;
  newPassword: string;
}): Promise<{ ok: boolean; message: string }> {
  return apiRequest('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function createImbOrderApi(amount: number, coins?: number): Promise<{
  ok: boolean;
  orderId: string;
  paymentUrl: string;
  paytmLink?: string;
  upiLink?: string;
}> {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://slv333.in';
  return apiRequest('/api/payments/imb/create-order', {
    method: 'POST',
    body: JSON.stringify({ amount, coins: coins ?? amount, origin }),
  });
}

export async function checkImbOrderStatusApi(orderId: string): Promise<{
  ok: boolean;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  amount: number;
  coins?: number;
  orderId: string;
  utr?: string;
}> {
  return apiRequest('/api/payments/imb/check-status', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  });
}

export async function markAllNotificationsReadApi(): Promise<void> {
  await apiRequest('/api/app/notifications/read-all', { method: 'POST' }).catch(() => {});
}
