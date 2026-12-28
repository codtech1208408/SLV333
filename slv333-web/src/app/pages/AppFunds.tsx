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

type FundsSubView = 'overview' | 'add' | 'withdraw' | 'bank';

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
  const [coinsInput, setCoinsInput] = useState('100');
  const [paying, setPaying] = useState(false);

  const handleRazorpayPay = async () => {
    const num = Number(amount);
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
              setSubView('overview');
              onToast(`Payment verified (${verified.paymentId})! ₹${num} added.`);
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
                onClick={handleRazorpayPay}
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

      {/* Quick Add Coins Bar */}
      <div style={{ padding: '7px 12px 0' }}>
        <div
          className="app-cream-card"
          style={{
            padding: '7px 10px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
          }}
        >
          <span
            style={{
              fontSize: '11.5px',
              fontWeight: 800,
              color: '#590707',
              whiteSpace: 'nowrap',
            }}
          >
            Add Coins
          </span>
          <input
            type="text"
            inputMode="numeric"
            placeholder="100"
            value={coinsInput}
            onChange={(e) => setCoinsInput(e.target.value.replace(/\D/g, ''))}
            style={{
              flex: 1,
              minWidth: 0,
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #e6c999',
              background: '#fff7e6',
              color: '#3d0808',
              fontSize: '13px',
              fontWeight: 800,
              outline: 'none',
            }}
          />
          <button
            type="button"
            className="gold-gradient"
            onClick={() => {
              const num = Number(coinsInput);
              if (!num || num <= 0) {
                onToast('Enter valid coins (e.g. 100)');
                return;
              }
              if (onAddFunds) {
                onAddFunds(num);
              }
            }}
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 800,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            + Add
          </button>
        </div>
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
