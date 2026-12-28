import React, { useState } from 'react';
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
  Coins,
  ShoppingCart,
  Bell,
  Search,
  Zap,
  Crown,
} from 'lucide-react';
import type { AppRoute, TransactionItem } from '../types';
import {
  createRazorpayOrderApi,
  loadRazorpayScript,
  verifyRazorpayPaymentApi,
} from '../services/api';

interface AppFundsPageProps {
  walletBalance: string;
  transactions?: TransactionItem[];
  onAddFunds?: (amount: number, fromRazorpay?: boolean) => void;
  onFailedDeposit?: (amount: number, reason: string) => void;
  onWithdrawFunds?: (amount: number) => boolean;
  onNavigate: (route: AppRoute) => void;
  onToast: (msg: string) => void;
}

type FundsSubView = 'overview' | 'add' | 'withdraw' | 'bank' | 'buy-coins';

const COIN_PACKAGES = [
  { id: 'c100', coins: 100, label: '100 Gold Coins', price: 100 },
  { id: 'c200', coins: 200, label: '200 Gold Coins', price: 200 },
  { id: 'c500', coins: 500, label: '500 Gold Coins', price: 500 },
  { id: 'c1000', coins: 1000, label: '1,000 Gold Coins', price: 1000 },
  { id: 'c2000', coins: 2000, label: '2,000 Gold Coins', price: 2000 },
];

export const AppFundsPage: React.FC<AppFundsPageProps> = ({
  walletBalance,
  transactions = [],
  onAddFunds,
  onFailedDeposit,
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
  const [amount, setAmount] = useState('500');
  const [cartItems, setCartItems] = useState<Array<{ id: string; coins: number; price: number }>>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [coinSearch, setCoinSearch] = useState('');
  const [paying, setPaying] = useState(false);

  const handleRazorpayPay = async (overrideAmount?: number) => {
    const num = Number(overrideAmount ?? amount);
    if (!num || num < 1) {
      onToast('Enter a valid amount (minimum ₹1)');
      return;
    }
    setPaying(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        onToast('Unable to load Razorpay Checkout.');
        return;
      }
      const { keyId, order } = await createRazorpayOrderApi(num);

      const RazorpayCtor = (
        window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => {
            open: () => void;
            on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
          };
        }
      ).Razorpay;

      const rzp = new RazorpayCtor({
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'SLV333',
        description: 'SLV333 Test Wallet Deposit',
        order_id: order.id,
        theme: { color: '#750b0b' },
        modal: {
          ondismiss: () => {
            onToast('Payment cancelled.');
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verified = await verifyRazorpayPaymentApi({
              ...response,
              amount: num,
            });
            if (verified.verified) {
              if (onAddFunds) onAddFunds(num, true);
              if (overrideAmount) setCartItems([]);
              setCartOpen(false);
              setSubView('overview');
              onToast(`Payment verified (${verified.paymentId})! ₹${num} coins added to Wallet.`);
            }
          } catch (err) {
            onToast(err instanceof Error ? err.message : 'Payment verification failed.');
          }
        },
      });
      rzp.on('payment.failed', (resp) => {
        const reason = resp.error?.description || 'Transaction declined.';
        if (onFailedDeposit) onFailedDeposit(num, reason);
        onToast(`Payment failed: ${reason}`);
      });
      rzp.open();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Razorpay order failed.');
    } finally {
      setPaying(false);
    }
  };
  const [bankHolder, setBankHolder] = useState('Sathyanarayana N');
  const [bankName, setBankName] = useState('State Bank of India');
  const [accountNo, setAccountNo] = useState('XXXX XXXX 4821');
  const [ifsc, setIfsc] = useState('SBIN0001234');

  if (subView === 'buy-coins') {
    const filteredPackages = COIN_PACKAGES.filter((p) =>
      `${p.coins} ${p.label}`.toLowerCase().includes(coinSearch.toLowerCase())
    );
    const cartTotal = cartItems.reduce((acc, item) => acc + item.price, 0);

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 110,
          background: 'linear-gradient(180deg, #5c0707 0%, #3d0303 55%, #2b0202 100%)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 12px',
            background: '#4a0505',
            borderBottom: '1px solid rgba(255, 208, 70, 0.25)',
            flexShrink: 0,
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
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '9999px',
                background: 'linear-gradient(180deg, #ffe169 0%, #e08d00 100%)',
                color: '#5c0707',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Crown size={15} fill="#5c0707" />
            </div>
            <span style={{ fontWeight: 800, fontSize: '15.5px', color: '#ffffff' }}>
              Buy Gold Coins
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ffe484' }}>
            <button
              type="button"
              onClick={() => setSearchOpen((p) => !p)}
              aria-label="Search coins"
              style={{ display: 'inline-flex', padding: '4px' }}
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              onClick={() => setCartOpen((p) => !p)}
              aria-label="View Cart"
              style={{ position: 'relative', display: 'inline-flex', padding: '4px' }}
            >
              <ShoppingCart size={18} />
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
                {cartItems.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              aria-label="Notifications"
              style={{ display: 'inline-flex', padding: '4px' }}
            >
              <Bell size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '10px 12px 20px',
            scrollbarWidth: 'none',
          }}
        >
          {searchOpen && (
            <div style={{ marginBottom: '10px' }}>
              <input
                className="app-input"
                placeholder="Search coin pack (e.g. 500, 1000)..."
                value={coinSearch}
                onChange={(e) => setCoinSearch(e.target.value)}
              />
            </div>
          )}

          {cartOpen && (
            <div className="app-cream-card" style={{ padding: '12px', marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontSize: '13.5px', color: '#3d0808' }}>
                  Cart ({cartItems.length} item{cartItems.length === 1 ? '' : 's'})
                </strong>
                {cartItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCartItems([])}
                    style={{ fontSize: '11px', color: '#b91c1c', fontWeight: 700 }}
                  >
                    Clear
                  </button>
                )}
              </div>
              {cartItems.length === 0 ? (
                <div style={{ fontSize: '12px', color: '#7b604d' }}>
                  Your cart is empty. Tap Add to Cart on any coin pack below.
                </div>
              ) : (
                <button
                  type="button"
                  disabled={paying}
                  className="gold-gradient"
                  onClick={() => handleRazorpayPay(cartTotal)}
                  style={{
                    width: '100%',
                    padding: '9px',
                    borderRadius: '10px',
                    fontWeight: 800,
                    fontSize: '13px',
                  }}
                >
                  {paying ? 'Opening Razorpay...' : `Checkout ₹${cartTotal.toLocaleString('en-IN')}`}
                </button>
              )}
            </div>
          )}

          {/* Hero Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, #7f0c0c 0%, #4b0404 100%)',
              border: '1px solid rgba(255, 208, 70, 0.35)',
              borderRadius: '16px',
              padding: '14px',
              marginBottom: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '18px', fontWeight: 900, lineHeight: 1.15, color: '#ffe484', marginBottom: '6px' }}>
                Buy Gold Coins &amp; Earn Rewards
              </div>
              <div style={{ fontSize: '11px', color: '#fde8c8', lineHeight: 1.4, marginBottom: '8px' }}>
                For every gold coin you purchase, earn <strong style={{ color: '#ffd046' }}>1 reward coin</strong> instantly in your wallet.
                <br />Each reward coin is worth <strong style={{ color: '#ffd046' }}>₹1</strong>.
              </div>
              <div
                className="gold-gradient"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  fontSize: '11px',
                  fontWeight: 800,
                }}
              >
                <Coins size={13} /> 1 Gold Coin = 1 Reward Coin = ₹1
              </div>
            </div>

            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, #ffe47a 0%, #f59e0b 65%, #b45309 100%)',
                border: '3px solid #fff3bd',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 20px rgba(255, 208, 70, 0.45)',
                flexShrink: 0,
              }}
            >
              <Crown size={34} color="#5c0707" fill="#5c0707" />
            </div>
          </div>

          {/* 4 Feature Highlights */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '4px',
              background: 'rgba(0, 0, 0, 0.28)',
              border: '1px solid rgba(255, 208, 70, 0.22)',
              borderRadius: '12px',
              padding: '8px 6px',
              marginBottom: '12px',
              fontSize: '9.5px',
              fontWeight: 700,
              color: '#fde8c8',
            }}
          >
            {[
              { label: 'Instant Delivery', Icon: Zap },
              { label: 'Instant Rewards', Icon: Gift },
              { label: 'Direct Wallet Credit', Icon: Wallet },
              { label: '100% Secure Payment', Icon: ShieldCheck },
            ].map(({ label, Icon }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center', textAlign: 'left' }}>
                <Icon size={14} color="#ffd046" style={{ flexShrink: 0 }} />
                <span style={{ lineHeight: 1.15 }}>{label}</span>
              </div>
            ))}
          </div>

          {/* Coin Package Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
            {filteredPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="app-cream-card"
                style={{
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'radial-gradient(circle, #ffe885 0%, #f59e0b 80%)',
                    border: '1.5px solid #d97706',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Crown size={24} color="#750b0b" fill="#750b0b" />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '2px' }}>
                    <div style={{ fontWeight: 900, fontSize: '14.5px', color: '#3d0808' }}>
                      {pkg.label}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <span
                        style={{
                          background: '#dcfce7',
                          color: '#15803d',
                          fontSize: '9.5px',
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: '9999px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '2px',
                        }}
                      >
                        <Zap size={9} /> Instant Delivery
                      </span>
                      <span style={{ fontWeight: 900, fontSize: '15px', color: '#3d0808' }}>
                        ₹{pkg.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div style={{ fontSize: '10.5px', color: '#b45309', fontWeight: 700, marginBottom: '7px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Gift size={11} color="#dc2626" /> + {pkg.coins.toLocaleString('en-IN')} Reward Coins
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setCartItems((prev) => [...prev, { id: pkg.id, coins: pkg.coins, price: pkg.price }]);
                        onToast(`Added ${pkg.label} to Cart`);
                      }}
                      style={{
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
                      onClick={() => handleRazorpayPay(pkg.price)}
                      style={{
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
                Add Fund (Conditional UI Preview)
              </h2>
              <p style={{ fontSize: '12px', color: '#7b604d', marginBottom: '14px' }}>
                Real-money processing is disabled pending legal &amp; payment-provider authorization.
              </p>
              <input
                className="app-input"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount (Min ₹100)"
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
              <button
                type="button"
                disabled={paying}
                className="gold-gradient"
                onClick={() => handleRazorpayPay()}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '9999px',
                  fontWeight: 800,
                  opacity: paying ? 0.7 : 1,
                }}
              >
                {paying ? 'Opening Razorpay...' : `Pay ₹${amount || 0} via Razorpay (Test)`}
              </button>
            </>
          )}

          {subView === 'withdraw' && (
            <>
              <h2 style={{ fontSize: '19px', fontWeight: 800, marginBottom: '4px' }}>
                Withdraw Fund &amp; Settings
              </h2>
              <p style={{ fontSize: '12px', color: '#7b604d', marginBottom: '12px' }}>
                Reference withdrawal configuration (conditional preview):
              </p>
              <div
                style={{
                  background: '#fff2d6',
                  border: '1px solid #e6c690',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  fontSize: '12px',
                  lineHeight: 1.7,
                  marginBottom: '12px',
                }}
              >
                <div>• Minimum withdrawal: <strong>₹500</strong></div>
                <div>• Withdrawal timing: <strong>11:00 AM to 4:00 PM</strong></div>
                <div>• Maximum withdrawals per day: <strong>2</strong></div>
                <div>• Bank verification: <strong>Mandatory</strong></div>
                <div>• Statuses: <strong>Pending, Completed, Rejected</strong></div>
              </div>
              <input
                className="app-input"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter withdrawal amount (Min ₹500)"
                style={{ marginBottom: '12px' }}
              />
              <button
                type="button"
                className="gold-gradient"
                onClick={() => {
                  const num = Number(amount);
                  if (num < 500) {
                    onToast('Minimum withdrawal amount is ₹500.');
                    return;
                  }
                  if (onWithdrawFunds) {
                    const ok = onWithdrawFunds(num);
                    if (ok) setSubView('overview');
                  } else {
                    onToast(`Conditional UI Preview: Withdrawal ₹${amount} (Pending)`);
                  }
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '9999px',
                  fontWeight: 800,
                }}
              >
                Submit Withdrawal Preview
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

      {/* Buy Coins Button Card (replaces Add Coins bar) */}
      <div style={{ padding: '7px 12px 0' }}>
        <button
          type="button"
          className="app-cream-card"
          onClick={() => setSubView('buy-coins')}
          style={{
            width: '100%',
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '9px',
                background: 'linear-gradient(180deg, #ffe169 0%, #f5ad16 100%)',
                color: '#5c0707',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Coins size={16} />
            </span>
            <span style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#3d0808', lineHeight: 1.15 }}>
                Buy Gold Coins
              </div>
              <div style={{ fontSize: '10px', color: '#7b604d' }}>
                Instant wallet credit &amp; reward coins
              </div>
            </span>
          </span>

          <span
            className="gold-gradient"
            style={{
              padding: '6px 14px',
              borderRadius: '9px',
              fontSize: '12px',
              fontWeight: 800,
              whiteSpace: 'nowrap',
            }}
          >
            Buy Coins →
          </span>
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
              <strong>₹500</strong>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', borderLeft: '1px solid rgba(255,255,255,0.16)', paddingLeft: '6px' }}>
            <Clock size={13} color="#ffd046" />
            <div>
              <div style={{ color: '#fde8c8' }}>Withdraw Time</div>
              <strong>11:00 AM – 4:00 PM</strong>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', borderLeft: '1px solid rgba(255,255,255,0.16)', paddingLeft: '6px' }}>
            <RefreshCw size={13} color="#ffd046" />
            <div>
              <div style={{ color: '#fde8c8' }}>Max Withdrawals</div>
              <strong>2 / Day</strong>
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
