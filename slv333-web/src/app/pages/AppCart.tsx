import React, { useState } from 'react';
import {
  ArrowLeft,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ShieldCheck,
  Gift,
  Zap,
} from 'lucide-react';
import type { AppRoute } from '../types';
import { GoldCoinArt } from '../components/GoldCoinArt';
import {
  createRazorpayOrderApi,
  loadRazorpayScript,
  verifyRazorpayPaymentApi,
} from '../services/api';

interface AppCartPageProps {
  cartCoins: number[];
  onAddPack: (coins: number) => void;
  onRemoveOnePack: (coins: number) => void;
  onRemoveAllOfPack: (coins: number) => void;
  onClearCart: () => void;
  onAddFunds?: (amount: number, fromRazorpay?: boolean) => void;
  onFailedDeposit?: (amount: number, reason: string) => void;
  onNavigate: (route: AppRoute) => void;
  onToast: (msg: string) => void;
}

export const AppCartPage: React.FC<AppCartPageProps> = ({
  cartCoins,
  onAddPack,
  onRemoveOnePack,
  onRemoveAllOfPack,
  onClearCart,
  onAddFunds,
  onFailedDeposit,
  onNavigate,
  onToast,
}) => {
  const [paying, setPaying] = useState(false);

  // Group packs by coin value
  const grouped = Array.from(
    cartCoins.reduce((map, c) => {
      map.set(c, (map.get(c) || 0) + 1);
      return map;
    }, new Map<number, number>()).entries()
  ).sort((a, b) => a[0] - b[0]);

  const totalCoins = cartCoins.reduce((a, b) => a + b, 0);

  const handleRazorpayCartPay = async () => {
    if (totalCoins < 1) {
      onToast('Your cart is empty.');
      return;
    }
    setPaying(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        onToast('Unable to load Razorpay Checkout.');
        return;
      }
      const { keyId, order } = await createRazorpayOrderApi(totalCoins);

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
        description: `Buy ${totalCoins} SLV333 Gold Coins`,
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
              amount: totalCoins,
            });
            if (verified.verified) {
              if (onAddFunds) onAddFunds(totalCoins, true);
              onClearCart();
              onToast(`Purchased ${totalCoins} Gold Coins! Added to Wallet.`);
              onNavigate('funds');
            }
          } catch (err) {
            onToast(err instanceof Error ? err.message : 'Payment verification failed.');
          }
        },
      });
      rzp.on('payment.failed', (resp) => {
        const reason = resp.error?.description || 'Transaction declined.';
        if (onFailedDeposit) onFailedDeposit(totalCoins, reason);
        onToast(`Payment failed: ${reason}`);
      });
      rzp.open();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Razorpay order failed.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div style={{ paddingBottom: '26px' }}>
      {/* Top Bar */}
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
            onClick={() => onNavigate('funds')}
            aria-label="Back to Funds"
            style={{ color: '#ffe484', display: 'inline-flex', padding: '4px' }}
          >
            <ArrowLeft size={20} />
          </button>
          <GoldCoinArt variant="single" size={26} />
          <span style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff' }}>
            My Cart ({cartCoins.length})
          </span>
        </div>

        {cartCoins.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onClearCart();
              onToast('Cart cleared');
            }}
            style={{
              fontSize: '11.5px',
              fontWeight: 700,
              color: '#fca5a5',
              padding: '4px 8px',
            }}
          >
            Clear All
          </button>
        )}
      </div>

      <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {grouped.length === 0 ? (
          <div
            className="app-cream-card"
            style={{
              padding: '28px 18px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div
              style={{
                width: '58px',
                height: '58px',
                borderRadius: '9999px',
                background: '#fff0d4',
                color: '#750b0b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShoppingCart size={26} />
            </div>
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#3d0808' }}>
              Your Cart is Empty
            </h2>
            <p style={{ fontSize: '12px', color: '#7b604d', lineHeight: 1.4 }}>
              Add Gold Coin packs from Buy Gold Coins to earn instant 1:1 Reward Coins in your wallet.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('funds')}
              className="gold-gradient"
              style={{
                padding: '10px 18px',
                borderRadius: '12px',
                fontWeight: 800,
                fontSize: '13px',
                color: '#3d0808',
                marginTop: '4px',
              }}
            >
              Browse Gold Coins
            </button>
          </div>
        ) : (
          <>
            {/* Cart Items List */}
            {grouped.map(([coins, qty]) => (
              <div
                key={coins}
                className="app-cream-card"
                style={{
                  padding: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <div
                  style={{
                    width: '52px',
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
                    variant={coins >= 2000 ? 'bag' : 'stack'}
                    coins={coins}
                    size={46}
                  />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: '14px', color: '#3d0808' }}>
                    {coins.toLocaleString('en-IN')} Gold Coins
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#92400e',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Gift size={11} /> + {(coins * qty).toLocaleString('en-IN')} Reward Coins
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginTop: '8px',
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid #d9b67e',
                        borderRadius: '8px',
                        background: '#fffdf7',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onRemoveOnePack(coins)}
                        aria-label="Decrease quantity"
                        style={{ padding: '4px 8px', color: '#540909' }}
                      >
                        <Minus size={13} />
                      </button>
                      <span
                        style={{
                          padding: '0 8px',
                          fontSize: '12.5px',
                          fontWeight: 800,
                          color: '#3d0808',
                        }}
                      >
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddPack(coins)}
                        aria-label="Increase quantity"
                        style={{ padding: '4px 8px', color: '#540909' }}
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveAllOfPack(coins)}
                      aria-label="Remove item"
                      style={{
                        color: '#b91c1c',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        fontSize: '11px',
                        fontWeight: 700,
                      }}
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: 900, fontSize: '16px', color: '#540909' }}>
                    ₹{(coins * qty).toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '10px', color: '#15803d', fontWeight: 700 }}>
                    <Zap size={10} style={{ display: 'inline' }} /> Instant
                  </div>
                </div>
              </div>
            ))}

            {/* Order Summary & Payment Option */}
            <div className="app-cream-card" style={{ padding: '14px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#540909', marginBottom: '10px' }}>
                Order Summary
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px', color: '#523b2c' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Total Gold Coins ({cartCoins.length} pack)</span>
                  <strong>{totalCoins.toLocaleString('en-IN')} Coins</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d' }}>
                  <span>Instant Reward Coins</span>
                  <strong>+ {totalCoins.toLocaleString('en-IN')} Coins</strong>
                </div>
                <div
                  style={{
                    borderTop: '1px dashed #d9b67e',
                    paddingTop: '8px',
                    marginTop: '4px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '15px',
                    fontWeight: 900,
                    color: '#3d0808',
                  }}
                >
                  <span>Total Payable</span>
                  <span>₹{totalCoins.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={paying}
                onClick={handleRazorpayCartPay}
                className="gold-gradient"
                style={{
                  width: '100%',
                  marginTop: '14px',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  fontWeight: 900,
                  fontSize: '14px',
                  color: '#3d0808',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 6px 18px rgba(245, 173, 22, 0.35)',
                }}
              >
                <ShieldCheck size={18} />
                {paying
                  ? 'Opening Razorpay...'
                  : `Pay ₹${totalCoins.toLocaleString('en-IN')} (Razorpay)`}
              </button>
              <div
                style={{
                  textAlign: 'center',
                  fontSize: '10.5px',
                  color: '#7b604d',
                  marginTop: '6px',
                }}
              >
                100% Secure Payment • Instant Wallet Credit
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
