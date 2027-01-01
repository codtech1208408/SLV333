import React, { useEffect, useState } from 'react';
import {
  Wallet,
  PlusCircle,
  ArrowDownToLine,
  Landmark,
  History,
  CheckCircle2,
  Clock,
  RefreshCw,
  ArrowLeft,
  ShieldCheck,
  ArrowDownLeft,
  Ticket,
  Gift,
  ArrowUpCircle,
  ArrowDownCircle,
  Gamepad2,
  ShoppingCart,
  Zap,
  Bell,
  QrCode,
  Smartphone,
  Upload,
} from 'lucide-react';
import { GoldCoinArt } from '../components/GoldCoinArt';
import type { AppRoute, TransactionItem } from '../types';
import {
  checkImbOrderStatusApi,
  createImbOrderApi,
  fetchAppSettingsApi,
  submitManualDepositApi,
  type CoinPackItem,
  type WithdrawRequestPayload,
} from '../services/api';

interface AppFundsPageProps {
  walletBalance: string;
  transactions?: TransactionItem[];
  cartCoins?: number[];
  onAddToCart?: (coins: number) => void;
  onClearCart?: () => void;
  onAddFunds?: (amount: number, fromRazorpay?: boolean) => void;
  onRefreshAccount?: () => void;
  onFailedDeposit?: (amount: number, reason: string) => void;
  onWithdrawFunds?: (amount: number, details: Omit<WithdrawRequestPayload, 'amount'>) => boolean;
  onNavigate: (route: AppRoute) => void;
  onToast: (msg: string) => void;
}

type FundsSubView = 'overview' | 'add' | 'withdraw' | 'bank' | 'buy-coins';

const GOLD_COIN_PACKS = [
  { coins: 100, label: '100 Gold Coins', reward: '+ 100 Reward Coins', price: 100 },
  { coins: 200, label: '200 Gold Coins', reward: '+ 200 Reward Coins', price: 200 },
  { coins: 500, label: '500 Gold Coins', reward: '+ 500 Reward Coins', price: 500 },
  { coins: 1000, label: '1,000 Gold Coins', reward: '+ 1,000 Reward Coins', price: 1000 },
  { coins: 2000, label: '2,000 Gold Coins', reward: '+ 2,000 Reward Coins', price: 2000 },
];

export const AppFundsPage: React.FC<AppFundsPageProps> = ({
  walletBalance,
  transactions = [],
  cartCoins: propCartCoins,
  onAddToCart,
  onRefreshAccount,
  onWithdrawFunds,
  onNavigate,
  onToast,
}) => {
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
  const totalGameBets = sumByCat('Game Bets');
  const [subView, setSubView] = useState<FundsSubView>('overview');
  const [amount, setAmount] = useState('');
  const [localCartCoins, setLocalCartCoins] = useState<number[]>([]);
  const cartCoins = propCartCoins ?? localCartCoins;
  const addPackToCart = (coins: number) => {
    if (onAddToCart) onAddToCart(coins);
    else setLocalCartCoins((prev) => [...prev, coins]);
  };
  const [paying, setPaying] = useState(false);

  // Live settings & Buy Gold Coins packs from Admin
  const [coinPacks, setCoinPacks] = useState<CoinPackItem[]>(GOLD_COIN_PACKS);
  const [minWithdrawal, setMinWithdrawal] = useState(500);
  const [minDeposit, setMinDeposit] = useState(100);
  const [withdrawTiming, setWithdrawTiming] = useState('11:00 AM – 4:00 PM');
  const [maxWithdrawalsPerDay, setMaxWithdrawalsPerDay] = useState(2);
  const [depositBonusPercent, setDepositBonusPercent] = useState(0);
  const [razorpayEnabled, setRazorpayEnabled] = useState(true);
  const [manualPaymentEnabled, setManualPaymentEnabled] = useState(false);
  const [manualUpiId, setManualUpiId] = useState('');
  const [manualQrImage, setManualQrImage] = useState('');
  const [manualPaymentNote, setManualPaymentNote] = useState('');
  const [addTab, setAddTab] = useState<'online' | 'manual'>('online');
  const [manualUtr, setManualUtr] = useState('');
  const [manualScreenshot, setManualScreenshot] = useState('');
  const [submittingManual, setSubmittingManual] = useState(false);
  const [imbCheckout, setImbCheckout] = useState<{
    orderId: string;
    amount: number;
    paymentUrl: string;
    paytmLink: string;
    upiLink: string;
  } | null>(null);
  const [showOtherUpiApps, setShowOtherUpiApps] = useState(false);
  const [checkingImbStatus, setCheckingImbStatus] = useState(false);
  const [qrSecondsLeft, setQrSecondsLeft] = useState(300);

  useEffect(() => {
    const fmt24to12 = (t: string) => {
      const [hh, mm] = String(t || '').split(':').map(Number);
      if (Number.isNaN(hh)) return t;
      const suffix = hh >= 12 ? 'PM' : 'AM';
      const h12 = hh % 12 || 12;
      return `${h12}:${String(mm || 0).padStart(2, '0')} ${suffix}`;
    };
    fetchAppSettingsApi()
      .then((s) => {
        if (s.coinPacks?.length) {
          const activeOnly = s.coinPacks.filter((p) => p.active !== false);
          if (activeOnly.length) setCoinPacks(activeOnly);
        }
        if (s.minWithdrawal) setMinWithdrawal(s.minWithdrawal);
        if (s.minDeposit) setMinDeposit(s.minDeposit);
        if (s.withdrawalStart && s.withdrawalEnd) {
          setWithdrawTiming(`${fmt24to12(s.withdrawalStart)} – ${fmt24to12(s.withdrawalEnd)}`);
        }
        if (s.maxWithdrawalsPerDay) setMaxWithdrawalsPerDay(s.maxWithdrawalsPerDay);
        if (typeof s.depositBonusPercent === 'number') setDepositBonusPercent(s.depositBonusPercent);
        if (typeof s.razorpayEnabled === 'boolean') setRazorpayEnabled(s.razorpayEnabled);
        if (typeof s.manualPaymentEnabled === 'boolean') {
          setManualPaymentEnabled(s.manualPaymentEnabled);
          if (s.manualPaymentEnabled && s.razorpayEnabled === false) setAddTab('manual');
        }
        if (s.manualUpiId) setManualUpiId(s.manualUpiId);
        if (s.manualQrImage) setManualQrImage(s.manualQrImage);
        if (s.manualPaymentNote) setManualPaymentNote(s.manualPaymentNote);
      })
      .catch(() => {});
  }, []);

  // Withdrawal form states (UPI / Bank / QR)
  const [withdrawMethod, setWithdrawMethod] = useState<'UPI' | 'Bank' | 'QR'>('UPI');
  const [upiId, setUpiId] = useState('');
  const [qrImage, setQrImage] = useState('');
  const [qrFileName, setQrFileName] = useState('');

  const handleImbPay = async (overrideAmount?: number, overrideCoins?: number) => {
    if (!razorpayEnabled) {
      onToast('IMB PG is currently disabled by Admin. Please use Manual UPI/QR Payment.');
      return;
    }
    const num = Number(overrideAmount ?? amount);
    if (!num || num < minDeposit) {
      onToast(`Enter a valid amount (minimum ₹${minDeposit})`);
      return;
    }
    setPaying(true);
    try {
      const res = await createImbOrderApi(num, overrideCoins ?? num);
      if (res.upiLink || res.paytmLink) {
        setImbCheckout({
          orderId: res.orderId,
          amount: num,
          paymentUrl: res.paymentUrl,
          paytmLink: res.paytmLink || '',
          upiLink: res.upiLink || '',
        });
        setShowOtherUpiApps(false);
        setPaying(false);
      } else {
        window.location.href = res.paymentUrl;
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to start IMB payment.');
      setPaying(false);
    }
  };

  useEffect(() => {
    if (!imbCheckout) return;
    setQrSecondsLeft(300);
    const countdown = window.setInterval(() => {
      setQrSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    const timer = window.setInterval(() => {
      checkImbOrderStatusApi(imbCheckout.orderId)
        .then((res) => {
          if (res.status === 'SUCCESS') {
            setImbCheckout(null);
            onRefreshAccount?.();
            setSubView('overview');
            onToast(`Payment successful! ₹${res.amount} added to wallet.`);
          } else if (res.status === 'FAILED') {
            setImbCheckout(null);
            onRefreshAccount?.();
            onToast('Payment failed or cancelled.');
          }
        })
        .catch(() => {});
    }, 4000);
    return () => {
      window.clearInterval(countdown);
      window.clearInterval(timer);
    };
  }, [imbCheckout]);
  const [bankHolder, setBankHolder] = useState('Sathyanarayana N');
  const [bankName, setBankName] = useState('State Bank of India');
  const [accountNo, setAccountNo] = useState('XXXX XXXX 4821');
  const [ifsc, setIfsc] = useState('SBIN0001234');

  if (subView === 'buy-coins') {
    const cartTotal = cartCoins.reduce((a, b) => a + b, 0);
    return (
      <div style={{ paddingBottom: '22px' }}>
        {/* Top Bar matching reference */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 12px',
            background: '#4a0505',
            borderBottom: '1px solid rgba(255, 208, 70, 0.25)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setSubView('overview')}
              aria-label="Back to Funds"
              style={{ color: '#ffe484', display: 'inline-flex', padding: '4px' }}
            >
              <ArrowLeft size={20} />
            </button>
            <GoldCoinArt variant="single" size={28} />
            <span style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>
              Buy Gold Coins
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              aria-label="Cart"
              style={{ position: 'relative', color: '#ffffff', display: 'inline-flex', padding: '4px' }}
            >
              <ShoppingCart size={19} />
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-4px',
                  minWidth: '16px',
                  height: '16px',
                  borderRadius: '9999px',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                }}
              >
                {cartCoins.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              aria-label="Notifications"
              style={{ color: '#ffe484', display: 'inline-flex', padding: '4px' }}
            >
              <Bell size={18} />
            </button>
          </div>
        </div>

        {/* Hero Banner */}
        <div
          style={{
            margin: '10px 12px',
            padding: '14px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #6d0b0b 0%, #3d0303 100%)',
            border: '1px solid rgba(255, 208, 70, 0.35)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: '18px', fontWeight: 900, color: '#ffe484', lineHeight: 1.15, marginBottom: '6px' }}>
                Buy Gold Coins &amp; Earn Rewards
              </h2>
              <p style={{ fontSize: '11.5px', color: '#fde8c8', lineHeight: 1.4, marginBottom: '10px' }}>
                For every gold coin you purchase, earn <strong>1 reward coin</strong> instantly in your wallet. Each reward coin is worth ₹1.
              </p>
            </div>
            <div
              style={{
                width: '92px',
                height: '82px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <GoldCoinArt variant="hero" size={90} />
            </div>
          </div>

          <div
            className="gold-gradient"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '9999px',
              fontSize: '11.5px',
              fontWeight: 800,
              color: '#3d0808',
            }}
          >
            <GoldCoinArt variant="single" size={16} /> 1 Gold Coin = 1 Reward Coin = ₹1
          </div>
        </div>

        {/* 4 Feature Icons Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '4px',
            margin: '0 12px 10px',
            padding: '8px 6px',
            borderRadius: '12px',
            background: 'rgba(0,0,0,0.25)',
            border: '1px solid rgba(255, 208, 70, 0.2)',
          }}
        >
          {[
            { label: 'Instant Delivery', Icon: Zap },
            { label: 'Instant Rewards', Icon: Gift },
            { label: 'Direct Wallet Credit', Icon: Wallet },
            { label: '100% Secure Payment', Icon: ShieldCheck },
          ].map(({ label, Icon }) => (
            <div
              key={label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '3px',
              }}
            >
              <Icon size={15} color="#ffd046" />
              <span style={{ fontSize: '9.5px', fontWeight: 600, color: '#fde8c8', lineHeight: 1.15 }}>
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Cart Checkout Banner (if items in cart) */}
        {cartTotal > 0 && (
          <div style={{ padding: '0 12px 8px' }}>
            <button
              type="button"
              className="gold-gradient"
              onClick={() => onNavigate('cart')}
              style={{
                width: '100%',
                padding: '9px 14px',
                borderRadius: '12px',
                fontWeight: 800,
                fontSize: '12.5px',
              }}
            >
              View Cart &amp; Pay ({cartCoins.length} pack) — ₹{cartTotal}
            </button>
          </div>
        )}

        {/* Coin Pack Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', padding: '0 12px' }}>
          {coinPacks.map((pack) => (
            <div
              key={pack.coins}
              className="app-cream-card"
              style={{
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              {/* Gold Coin Stack / Bag Art */}
              <div
                style={{
                  width: '56px',
                  height: '52px',
                  borderRadius: '12px',
                  background: 'linear-gradient(180deg, #fff8eb 0%, #ffedd1 100%)',
                  border: '1px solid #eccf99',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <GoldCoinArt
                  variant={pack.coins >= 2000 ? 'bag' : 'stack'}
                  coins={pack.coins}
                  size={50}
                />
              </div>

              {/* Pack Details + Buttons */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '4px',
                    marginBottom: '2px',
                  }}
                >
                  <span style={{ fontWeight: 800, fontSize: '14px', color: '#3d0808' }}>
                    {pack.label}
                  </span>
                  <span
                    style={{
                      background: '#dcfce7',
                      color: '#15803d',
                      fontSize: '9px',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: '9999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '2px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <Zap size={9} /> Instant Delivery
                  </span>
                  <span style={{ fontWeight: 900, fontSize: '15px', color: '#5c0707' }}>
                    ₹{pack.price.toLocaleString('en-IN')}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    color: '#8f1111',
                    marginBottom: '7px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Gift size={11} color="#dc2626" /> {pack.reward}
                </div>

                <div style={{ display: 'flex', gap: '7px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      addPackToCart(pack.price);
                      onToast(`Added ${pack.label} to Cart`);
                    }}
                    style={{
                      flex: 1,
                      padding: '6px 8px',
                      borderRadius: '8px',
                      border: '1px solid #d6b680',
                      background: '#fffdf8',
                      color: '#3d0808',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                    }}
                  >
                    <ShoppingCart size={12} /> Add to Cart
                  </button>
                  <button
                    type="button"
                    disabled={paying}
                    onClick={() => handleImbPay(pack.price, pack.coins)}
                    style={{
                      flex: 1,
                      padding: '6px 8px',
                      borderRadius: '8px',
                      background: 'linear-gradient(180deg, #8f1111 0%, #5c0707 100%)',
                      color: '#ffd046',
                      fontSize: '11.5px',
                      fontWeight: 800,
                    }}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subView !== 'overview') {
    return (
      <div style={{ padding: '14px 12px 24px' }}>
        <button
          type="button"
          onClick={() => setSubView('overview')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: '#ffe484',
            fontSize: '13px',
            fontWeight: 700,
            marginBottom: '12px',
          }}
        >
          <ArrowLeft size={16} /> Back to Funds
        </button>

        <div className="app-cream-card" style={{ padding: '18px' }}>
          {subView === 'add' && (
            <>
              <h2 style={{ fontSize: '19px', fontWeight: 800, marginBottom: '4px' }}>
                Add Money to Wallet
              </h2>
              {depositBonusPercent > 0 && (
                <div
                  style={{
                    background: '#dcfce7',
                    color: '#166534',
                    border: '1px solid #86efac',
                    borderRadius: '10px',
                    padding: '6px 10px',
                    fontSize: '12px',
                    fontWeight: 800,
                    marginBottom: '10px',
                  }}
                >
                  🎉 {depositBonusPercent}% Extra Deposit Bonus Active!
                </div>
              )}

              {manualPaymentEnabled && (
                <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                  {razorpayEnabled && (
                    <button
                      type="button"
                      onClick={() => setAddTab('online')}
                      style={{
                        flex: 1,
                        padding: '8px',
                        borderRadius: '10px',
                        fontWeight: 800,
                        fontSize: '12px',
                        background: addTab === 'online' ? '#750b0b' : '#fff0d4',
                        color: addTab === 'online' ? '#ffd046' : '#540909',
                        border: '1px solid #e6c690',
                      }}
                    >
                      Online (IMB PG)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setAddTab('manual')}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: '10px',
                      fontWeight: 800,
                      fontSize: '12px',
                      background: addTab === 'manual' ? '#750b0b' : '#fff0d4',
                      color: addTab === 'manual' ? '#ffd046' : '#540909',
                      border: '1px solid #e6c690',
                    }}
                  >
                    Manual (UPI / QR)
                  </button>
                </div>
              )}

              {!imbCheckout && (
                <>
                  <input
                    className="app-input"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder={`Enter amount (Min ₹${minDeposit})`}
                    style={{ marginBottom: '10px' }}
                  />
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                    {['100', '500', '1000', '2000'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmount(preset)}
                        style={{
                          flex: 1,
                          padding: '6px',
                          borderRadius: '10px',
                          background: '#fff0d4',
                          border: '1px solid #e6c690',
                          fontWeight: 700,
                          fontSize: '12px',
                        }}
                      >
                        ₹{preset}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {imbCheckout ? (
                (() => {
                  const upiQuery = imbCheckout.upiLink.includes('?')
                    ? imbCheckout.upiLink.split('?')[1]
                    : '';
                  const gpayDirectUrl = upiQuery ? `tez://upi/pay?${upiQuery}` : imbCheckout.upiLink;
                  const paytmDirectUrl =
                    imbCheckout.paytmLink || (upiQuery ? `paytmmp://pay?${upiQuery}` : imbCheckout.upiLink);
                  const bhimDirectUrl = upiQuery ? `bhim://upi/pay?${upiQuery}` : imbCheckout.upiLink;
                  const naviDirectUrl = upiQuery
                    ? `intent://pay?${upiQuery}#Intent;scheme=upi;package=com.naviapp;end`
                    : imbCheckout.upiLink;
                  const whatsappDirectUrl = upiQuery
                    ? `intent://pay?${upiQuery}#Intent;scheme=upi;package=com.whatsapp;end`
                    : imbCheckout.upiLink;
                  const amazonDirectUrl = upiQuery
                    ? `intent://pay?${upiQuery}#Intent;scheme=upi;package=in.amazon.mShop.android.shopping;end`
                    : imbCheckout.upiLink;

                  const qrUrl = imbCheckout.upiLink
                    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(imbCheckout.upiLink)}`
                    : '';
                  const mins = String(Math.floor(qrSecondsLeft / 60)).padStart(2, '0');
                  const secs = String(qrSecondsLeft % 60).padStart(2, '0');

                  return (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        marginTop: '6px',
                        background: '#ffffff',
                        borderRadius: '18px',
                        padding: '14px',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      {/* Header row matching reference */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            style={{
                              background: '#064e3b',
                              color: '#ffffff',
                              fontWeight: 900,
                              fontSize: '10px',
                              padding: '7px 8px',
                              borderRadius: '8px',
                            }}
                          >
                            UPI
                          </span>
                          <div>
                            <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a', lineHeight: 1.1 }}>
                              SLV333
                            </div>
                            <div style={{ fontSize: '10.5px', color: '#64748b' }}>
                              Scan &amp; pay instantly
                            </div>
                          </div>
                        </div>
                        <span
                          style={{
                            background: '#ecfdf5',
                            color: '#047857',
                            border: '1px solid #a7f3d0',
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '3px 9px',
                            borderRadius: '9999px',
                          }}
                        >
                          SECURE
                        </span>
                      </div>

                      <div>
                        <div style={{ fontSize: '17px', fontWeight: 900, color: '#0f172a' }}>
                          Scan QR to Pay
                        </div>
                        <div style={{ fontSize: '13px', color: '#475569', fontWeight: 600 }}>
                          Amount to pay: <strong style={{ color: '#0f172a' }}>₹{imbCheckout.amount.toFixed(2)}</strong>
                        </div>
                      </div>

                      {qrUrl && (
                        <div
                          style={{
                            background: '#f8fafc',
                            borderRadius: '14px',
                            padding: '14px',
                            textAlign: 'center',
                            border: '1px solid #e2e8f0',
                          }}
                        >
                          <img
                            src={qrUrl}
                            alt="UPI QR Code"
                            style={{
                              width: '175px',
                              height: '175px',
                              margin: '0 auto',
                              borderRadius: '10px',
                              background: '#ffffff',
                              padding: '6px',
                              boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                            }}
                          />
                        </div>
                      )}

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          background: '#f8fafc',
                          borderRadius: '10px',
                          padding: '8px 12px',
                          fontSize: '12px',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <span style={{ color: '#475569', fontWeight: 600 }}>QR expires in</span>
                        <span style={{ color: '#047857', fontWeight: 900 }}>{mins}:{secs}</span>
                      </div>

                      {/* PAY WITH DIRECT UPI APPS (2x2 grid: G Pay, Paytm, Other Apps, Download — NO PhonePe) */}
                      <div
                        style={{
                          background: '#f8fafc',
                          borderRadius: '14px',
                          padding: '10px',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#475569', marginBottom: '8px', letterSpacing: '0.03em' }}>
                          PAY WITH DIRECT UPI APPS
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <a
                            href={gpayDirectUrl}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '11px 10px',
                              borderRadius: '10px',
                              background: '#ffffff',
                              border: '1px solid #cbd5e1',
                              color: '#1e293b',
                              fontWeight: 800,
                              fontSize: '13.5px',
                              textDecoration: 'none',
                            }}
                          >
                            <span style={{ color: '#4285F4', marginRight: '3px' }}>G</span> Pay
                          </a>

                          <a
                            href={paytmDirectUrl}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '11px 10px',
                              borderRadius: '10px',
                              background: '#ffffff',
                              border: '1px solid #bae6fd',
                              color: '#002970',
                              fontWeight: 900,
                              fontSize: '14px',
                              textDecoration: 'none',
                            }}
                          >
                            pay<span style={{ color: '#00baf2' }}>tm</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => setShowOtherUpiApps((v) => !v)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '11px 8px',
                              borderRadius: '10px',
                              background: '#ffffff',
                              border: '1px solid #e6c690',
                              color: '#540909',
                              fontWeight: 800,
                              fontSize: '12.5px',
                            }}
                          >
                            Other Apps {showOtherUpiApps ? '▲' : '▼'}
                          </button>

                          <a
                            href={qrUrl}
                            download={`SLV333-QR-${imbCheckout.amount}.png`}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '11px 8px',
                              borderRadius: '10px',
                              background: '#ecfdf5',
                              border: '1.5px dashed #34d399',
                              color: '#047857',
                              fontWeight: 800,
                              fontSize: '13px',
                              textDecoration: 'none',
                            }}
                          >
                            Download
                          </a>
                        </div>

                        {showOtherUpiApps && (
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
                            {[
                              { label: 'Navi UPI', href: naviDirectUrl },
                              { label: 'BHIM UPI', href: bhimDirectUrl },
                              { label: 'WhatsApp Pay', href: whatsappDirectUrl },
                              { label: 'Amazon Pay', href: amazonDirectUrl },
                              { label: 'All UPI Apps', href: imbCheckout.upiLink },
                            ].map((appItem) => (
                              <a
                                key={appItem.label}
                                href={appItem.href}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  padding: '8px',
                                  borderRadius: '8px',
                                  background: '#ffffff',
                                  border: '1px solid #cbd5e1',
                                  color: '#1e293b',
                                  fontWeight: 700,
                                  fontSize: '12px',
                                  textDecoration: 'none',
                                }}
                              >
                                {appItem.label}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={{ textAlign: 'center', fontSize: '10px', color: '#64748b', fontWeight: 700 }}>
                        UPI • NPCI • Order: {imbCheckout.orderId}
                      </div>

                      <button
                        type="button"
                        disabled={checkingImbStatus}
                        className="gold-gradient"
                        onClick={async () => {
                          setCheckingImbStatus(true);
                          try {
                            const res = await checkImbOrderStatusApi(imbCheckout.orderId);
                            if (res.status === 'SUCCESS') {
                              setImbCheckout(null);
                              onRefreshAccount?.();
                              setSubView('overview');
                              onToast(`Payment successful! ₹${res.amount} added to wallet.`);
                            } else if (res.status === 'FAILED') {
                              setImbCheckout(null);
                              onRefreshAccount?.();
                              onToast('Payment failed or cancelled.');
                            } else {
                              onToast('Payment still pending. Complete payment in your UPI app.');
                            }
                          } catch {
                            onToast('Unable to verify status right now.');
                          } finally {
                            setCheckingImbStatus(false);
                          }
                        }}
                        style={{
                          width: '100%',
                          padding: '11px',
                          borderRadius: '9999px',
                          fontWeight: 800,
                          fontSize: '13px',
                        }}
                      >
                        {checkingImbStatus ? 'Checking...' : 'I Have Paid — Verify Status'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setImbCheckout(null)}
                        style={{
                          width: '100%',
                          padding: '8px',
                          borderRadius: '10px',
                          color: '#7b604d',
                          fontWeight: 700,
                          fontSize: '12px',
                        }}
                      >
                        Cancel / Change Amount
                      </button>
                    </div>
                  );
                })()
              ) : addTab === 'manual' && manualPaymentEnabled ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ background: '#fff9ec', border: '1px solid #e6c690', borderRadius: '12px', padding: '10px', textAlign: 'center' }}>
                    {manualPaymentNote && (
                      <p style={{ fontSize: '11.5px', color: '#523b2c', marginBottom: '8px' }}>{manualPaymentNote}</p>
                    )}
                    {manualQrImage && (
                      <img
                        src={manualQrImage}
                        alt="UPI QR"
                        style={{ width: '160px', height: '160px', objectFit: 'contain', margin: '0 auto 8px', borderRadius: '8px', background: '#fff', border: '1px solid #ebd3aa' }}
                      />
                    )}
                    {manualUpiId && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '13px', fontWeight: 800, color: '#540909' }}>
                        <span>UPI: {manualUpiId}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(manualUpiId);
                            onToast('UPI ID copied!');
                          }}
                          style={{ background: '#750b0b', color: '#ffd046', padding: '3px 8px', borderRadius: '6px', fontSize: '11px' }}
                        >
                          Copy
                        </button>
                      </div>
                    )}
                  </div>

                  <input
                    className="app-input"
                    type="text"
                    placeholder="Enter 12-digit UTR / Ref Number *"
                    value={manualUtr}
                    onChange={(e) => setManualUtr(e.target.value)}
                  />
                  <div>
                    <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#540909', display: 'block', marginBottom: '4px' }}>
                      Payment Screenshot (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => setManualScreenshot(String(reader.result || ''));
                        reader.readAsDataURL(file);
                      }}
                      className="app-input"
                      style={{ padding: '6px' }}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={submittingManual}
                    className="gold-gradient"
                    onClick={async () => {
                      const num = Number(amount);
                      if (!num || num < minDeposit) {
                        onToast(`Enter a valid amount (minimum ₹${minDeposit})`);
                        return;
                      }
                      if (manualUtr.trim().length < 6) {
                        onToast('Enter valid UTR / Transaction ID (min 6 chars)');
                        return;
                      }
                      setSubmittingManual(true);
                      try {
                        const res = await submitManualDepositApi({
                          amount: num,
                          utr: manualUtr.trim(),
                          screenshot: manualScreenshot || undefined,
                        });
                        onToast(res.message || 'Manual deposit request submitted!');
                        setManualUtr('');
                        setManualScreenshot('');
                        setSubView('overview');
                      } catch (err) {
                        onToast(err instanceof Error ? err.message : 'Failed to submit manual deposit');
                      } finally {
                        setSubmittingManual(false);
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '9999px',
                      fontWeight: 800,
                      opacity: submittingManual ? 0.7 : 1,
                    }}
                  >
                    {submittingManual ? 'Submitting...' : `Submit ₹${amount || 0} Manual Deposit`}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={paying}
                  className="gold-gradient"
                  onClick={() => handleImbPay()}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '9999px',
                    fontWeight: 800,
                    opacity: paying ? 0.7 : 1,
                  }}
                >
                  {paying ? 'Redirecting to IMB PG...' : `Pay ₹${amount || 0} via IMB PG (UPI / QR)`}
                </button>
              )}
            </>
          )}

          {subView === 'withdraw' && (
            <>
              <h2 style={{ fontSize: '19px', fontWeight: 800, marginBottom: '4px' }}>
                Withdraw Funds
              </h2>
              <p style={{ fontSize: '12px', color: '#7b604d', marginBottom: '10px' }}>
                Choose UPI ID, Bank Details, or QR Code to receive your payout:
              </p>

              <div
                style={{
                  background: '#fff2d6',
                  border: '1px solid #e6c690',
                  borderRadius: '12px',
                  padding: '8px 11px',
                  fontSize: '11.5px',
                  lineHeight: 1.55,
                  marginBottom: '12px',
                }}
              >
                <div>• Min Withdrawal: <strong>₹{minWithdrawal}</strong> &bull; Timing: <strong>{withdrawTiming}</strong></div>
                <div>• Max Requests/Day: <strong>{maxWithdrawalsPerDay}</strong> &bull; Status: <strong>Pending → Paid / Rejected</strong></div>
              </div>

              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#540909', marginBottom: '4px' }}>
                Withdrawal Amount (₹)
              </label>
              <input
                className="app-input"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter withdrawal amount (Min ₹500)"
                style={{ marginBottom: '8px' }}
              />
              <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
                {['500', '1000', '2000', '5000'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    style={{
                      flex: 1,
                      padding: '5px',
                      borderRadius: '9px',
                      background: amount === preset ? '#590707' : '#fff0d4',
                      color: amount === preset ? '#ffe484' : '#3d0808',
                      border: '1px solid #e6c690',
                      fontWeight: 700,
                      fontSize: '11.5px',
                    }}
                  >
                    ₹{preset}
                  </button>
                ))}
              </div>

              {/* 3 Payout Method Tabs */}
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#540909', marginBottom: '6px' }}>
                Select Payout Method
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '12px' }}>
                {[
                  { id: 'UPI', label: 'UPI ID', Icon: Smartphone },
                  { id: 'Bank', label: 'Bank Details', Icon: Landmark },
                  { id: 'QR', label: 'QR Code', Icon: QrCode },
                ].map(({ id, label, Icon }) => {
                  const active = withdrawMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setWithdrawMethod(id as 'UPI' | 'Bank' | 'QR')}
                      style={{
                        padding: '8px 6px',
                        borderRadius: '10px',
                        border: active ? '2px solid #8f1111' : '1px solid #e6c690',
                        background: active ? '#590707' : '#fffdf7',
                        color: active ? '#ffe484' : '#3d0808',
                        fontWeight: 700,
                        fontSize: '11.5px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '3px',
                      }}
                    >
                      <Icon size={16} />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              {withdrawMethod === 'UPI' && (
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 700, color: '#540909', marginBottom: '4px' }}>
                    Enter UPI ID
                  </label>
                  <input
                    className="app-input"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. 9876543210@ybl or name@oksbi"
                  />
                </div>
              )}

              {withdrawMethod === 'Bank' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                  <input
                    className="app-input"
                    value={bankHolder}
                    onChange={(e) => setBankHolder(e.target.value)}
                    placeholder="Account Holder Name"
                  />
                  <input
                    className="app-input"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="Bank Name (e.g. SBI, HDFC)"
                  />
                  <input
                    className="app-input"
                    value={accountNo}
                    onChange={(e) => setAccountNo(e.target.value)}
                    placeholder="Account Number"
                  />
                  <input
                    className="app-input"
                    value={ifsc}
                    onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                    placeholder="IFSC Code (e.g. SBIN0001234)"
                  />
                </div>
              )}

              {withdrawMethod === 'QR' && (
                <div style={{ marginBottom: '14px' }}>
                  <label
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '14px',
                      borderRadius: '12px',
                      border: '2px dashed #d6b680',
                      background: '#fffaf0',
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    <Upload size={20} color="#750b0b" />
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#540909' }}>
                      {qrFileName || 'Tap to Upload Payment QR Code'}
                    </span>
                    <span style={{ fontSize: '10.5px', color: '#7b604d' }}>
                      PhonePe / GPay / Paytm QR image (PNG/JPG)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setQrFileName(file.name);
                        const reader = new FileReader();
                        reader.onload = () => {
                          const img = new Image();
                          img.onload = () => {
                            const maxDim = 420;
                            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                            const canvas = document.createElement('canvas');
                            canvas.width = Math.round(img.width * scale);
                            canvas.height = Math.round(img.height * scale);
                            const ctx = canvas.getContext('2d');
                            if (ctx) {
                              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                              setQrImage(canvas.toDataURL('image/jpeg', 0.82));
                            }
                          };
                          img.src = String(reader.result || '');
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  {qrImage && (
                    <div style={{ marginTop: '10px', textAlign: 'center' }}>
                      <img
                        src={qrImage}
                        alt="Uploaded QR Preview"
                        style={{
                          width: '130px',
                          height: '130px',
                          objectFit: 'contain',
                          borderRadius: '10px',
                          border: '1px solid #d6b680',
                          margin: '0 auto',
                          background: '#ffffff',
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                className="gold-gradient"
                onClick={() => {
                  const num = Number(amount);
                  if (num < minWithdrawal) {
                    onToast(`Minimum withdrawal amount is ₹${minWithdrawal}.`);
                    return;
                  }
                  if (withdrawMethod === 'UPI' && !upiId.trim().includes('@')) {
                    onToast('Please enter a valid UPI ID (e.g. name@upi).');
                    return;
                  }
                  if (
                    withdrawMethod === 'Bank' &&
                    (!bankHolder.trim() || !accountNo.trim() || !ifsc.trim())
                  ) {
                    onToast('Please fill Account Holder, Account Number, and IFSC.');
                    return;
                  }
                  if (withdrawMethod === 'QR' && !qrImage) {
                    onToast('Please upload your payment QR code image.');
                    return;
                  }

                  const details: Omit<WithdrawRequestPayload, 'amount'> =
                    withdrawMethod === 'UPI'
                      ? { method: 'UPI', upiId: upiId.trim() }
                      : withdrawMethod === 'QR'
                      ? { method: 'QR', qrImage }
                      : {
                          method: 'Bank',
                          accountHolder: bankHolder.trim(),
                          bankName: bankName.trim(),
                          accountNumber: accountNo.trim(),
                          ifscCode: ifsc.trim().toUpperCase(),
                        };

                  if (onWithdrawFunds) {
                    const ok = onWithdrawFunds(num, details);
                    if (ok) setSubView('overview');
                  } else {
                    onToast(`Withdrawal ₹${amount} via ${withdrawMethod} submitted.`);
                  }
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '9999px',
                  fontWeight: 800,
                }}
              >
                Submit Withdrawal Request
              </button>
            </>
          )}

          {subView === 'bank' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h2 style={{ fontSize: '19px', fontWeight: 800 }}>Bank Details</h2>
                <span className="status-pill-green">
                  <ShieldCheck size={11} /> Verified
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                <input
                  className="app-input"
                  value={bankHolder}
                  onChange={(e) => setBankHolder(e.target.value)}
                  placeholder="Account Holder Name"
                />
                <input
                  className="app-input"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Bank Name"
                />
                <input
                  className="app-input"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  placeholder="Account Number"
                />
                <input
                  className="app-input"
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value)}
                  placeholder="IFSC Code"
                />
              </div>
              <button
                type="button"
                className="gold-gradient"
                onClick={() => onToast('Bank details updated in preview log')}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '9999px',
                  fontWeight: 800,
                }}
              >
                Save Bank Details
              </button>
              <div style={{ marginTop: '12px', fontSize: '11.5px', color: '#7b604d' }}>
                <strong>Bank Update Log:</strong> Verified on 18 Dec 2026 • IFSC {ifsc}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: '20px' }}>
      {/* Hero Header (Seamless continuous blend) */}
      <div style={{ overflow: 'hidden' }}>
        <img
          src="/hero-funds.jpg"
          alt="Funds - Manage your wallet, deposits & withdrawals"
          className="app-hero-img-seamless"
        />
      </div>

      {/* Gold Wallet Balance Card (no overlap) */}
      <div style={{ padding: '0 12px', marginTop: '6px', position: 'relative', zIndex: 5 }}>
        <div
          className="gold-gradient"
          style={{
            borderRadius: '14px',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: '#fde68a',
                color: '#750b0b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Wallet size={20} />
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700 }}>Wallet Balance</div>
              <div style={{ fontSize: '23px', fontWeight: 900, lineHeight: 1.05 }}>
                {walletBalance}
              </div>
            </div>
          </div>

          <span
            style={{
              background: '#fffdf5',
              color: '#3d0808',
              padding: '4px 10px',
              borderRadius: '9999px',
              fontSize: '10.5px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            Available for Play <CheckCircle2 size={13} color="#169c2c" />
          </span>
        </div>
      </div>

      {/* Add Money to Wallet Button */}
      <div style={{ padding: '7px 12px 0' }}>
        <button
          type="button"
          className="gold-gradient"
          onClick={() => setSubView('add')}
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: '12px',
            fontSize: '13.5px',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <PlusCircle size={17} /> Add Money to Wallet
        </button>
      </div>

      {/* 4 Action Tiles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '7px',
          padding: '8px 12px',
        }}
      >
        {[
          { title: 'Add Fund', sub: 'Deposit Money', Icon: PlusCircle, bg: '#169c2c', action: () => setSubView('add') },
          { title: 'Withdraw', sub: 'Take Payout', Icon: ArrowDownToLine, bg: '#8f1111', action: () => setSubView('withdraw') },
          { title: 'Bank Details', sub: 'Manage Bank', Icon: Landmark, bg: '#0284c7', action: () => setSubView('bank') },
          { title: 'Transaction History', sub: 'All Records', Icon: History, bg: '#7c3aed', action: () => onNavigate('passbook') },
        ].map(({ title, sub, Icon, bg, action }) => (
          <button
            key={title}
            type="button"
            className="app-cream-card"
            onClick={action}
            style={{
              padding: '8px 3px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '3px',
            }}
          >
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                background: bg,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon size={16} />
            </div>
            <div style={{ fontSize: '10.5px', fontWeight: 800, lineHeight: 1.1 }}>{title}</div>
            <div style={{ fontSize: '9px', color: '#7b604d' }}>{sub}</div>
          </button>
        ))}
      </div>

      {/* Summary Row (with circular icons matching image copy 11.png) */}
      <div style={{ padding: '0 12px 7px' }}>
        <div
          className="app-cream-card"
          style={{
            padding: '7px 10px',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '6px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <ArrowUpCircle size={20} color="#169c2c" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '9px', color: '#7b604d' }}>Total Deposits</div>
              <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#15803d' }}>
                ₹{totalDeposits.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', borderLeft: '1px solid #e6cca0', paddingLeft: '6px' }}>
            <ArrowDownCircle size={20} color="#dc2626" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '9px', color: '#7b604d' }}>Total Withdrawals</div>
              <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#b91c1c' }}>
                ₹{totalWithdrawals.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', borderLeft: '1px solid #e6cca0', paddingLeft: '6px' }}>
            <Gamepad2 size={20} color="#7c3aed" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '9px', color: '#7b604d' }}>Total Game Bets</div>
              <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#6b21a8' }}>
                ₹{totalGameBets.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Withdrawal Rules Bar */}
      <div style={{ padding: '0 12px 8px' }}>
        <div
          style={{
            background: 'rgba(0,0,0,0.28)',
            border: '1px solid rgba(255, 208, 70, 0.25)',
            borderRadius: '11px',
            padding: '6px 9px',
            display: 'grid',
            gridTemplateColumns: '0.85fr 1.3fr 0.95fr',
            gap: '6px',
            fontSize: '9.5px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Wallet size={13} color="#ffd046" />
            <div>
              <div style={{ color: '#fde8c8' }}>Min Withdraw</div>
              <strong>₹{minWithdrawal}</strong>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', borderLeft: '1px solid rgba(255,255,255,0.16)', paddingLeft: '6px' }}>
            <Clock size={13} color="#ffd046" />
            <div>
              <div style={{ color: '#fde8c8' }}>Withdraw Time</div>
              <strong>{withdrawTiming}</strong>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', borderLeft: '1px solid rgba(255,255,255,0.16)', paddingLeft: '6px' }}>
            <RefreshCw size={13} color="#ffd046" />
            <div>
              <div style={{ color: '#fde8c8' }}>Max Withdrawals</div>
              <strong>{maxWithdrawalsPerDay} / Day</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 12px 6px',
        }}
      >
        <h2 style={{ fontSize: '15px', fontWeight: 800 }}>Recent Transactions</h2>
        <button
          type="button"
          onClick={() => onNavigate('passbook')}
          style={{
            padding: '3px 11px',
            borderRadius: '9999px',
            border: '1px solid rgba(255, 208, 70, 0.4)',
            color: '#ffe484',
            fontSize: '10.5px',
            fontWeight: 600,
          }}
        >
          View All →
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '0 12px' }}>
        {transactions.length === 0 && (
          <div className="app-cream-card" style={{ padding: '14px', textAlign: 'center', fontSize: '12px', color: '#7b604d' }}>
            No transactions yet. Add demo points or place a bid to see activity here.
          </div>
        )}
        {transactions.slice(0, 4).map((tx) => {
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
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flex: 1 }}>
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
                <div>
                  <div style={{ fontWeight: 800, fontSize: '13px', lineHeight: 1.2 }}>{tx.title}</div>
                  <div style={{ fontSize: '10px', color: '#7b604d' }}>{tx.subtitle}</div>
                  <div style={{ fontSize: '9.5px', color: '#7b604d' }}>{tx.dateTime}</div>
                </div>
              </div>
              <div
                style={{
                  textAlign: 'right',
                  borderLeft: '1px solid #f0dec0',
                  paddingLeft: '10px',
                  flexShrink: 0,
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
