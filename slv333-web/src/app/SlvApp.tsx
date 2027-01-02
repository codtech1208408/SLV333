import React, { useEffect, useState } from 'react';
import './styles/app.css';
import type {
  AppLanguage,
  AppRoute,
  BidItem,
  GameCategoryItem,
  MarketItem,
  TransactionItem,
} from './types';
import { ALL_MARKETS } from './data/mockData';
import { CategoryPlayView } from './components/CategoryPlayView';
import {
  checkImbOrderStatusApi,
  depositWalletApi,
  fetchAppSettingsApi,
  fetchLiveMarketsApi,
  fetchMeApi,
  fetchMyBidsApi,
  fetchNotificationsApi,
  fetchTransactionsApi,
  logoutApi,
  markAllNotificationsReadApi,
  setAuthToken,
  submitBidApi,
  withdrawWalletApi,
  type PublicAppSettings,
} from './services/api';
import { AppHeader } from './components/AppHeader';
import { AppBottomNav } from './components/AppBottomNav';
import { AppDrawer } from './components/AppDrawer';
import { AuthScreens, SplashScreen } from './components/AuthScreens';
import { AppHome } from './pages/AppHome';
import {
  AllMarketsPage,
  GameCategoriesGrid,
  MarketDetailsPage,
} from './pages/AppMarkets';
import { AppJackpotPage, AppStarlinePage } from './pages/AppStarlineJackpot';
import { MyBidsPage, PassbookPage } from './pages/AppActivity';
import { AppFundsPage } from './pages/AppFunds';
import { AppCartPage } from './pages/AppCart';
import {
  CustomerSupportPage,
  GameRateInfoPage,
  NoticeBoardRulesPage,
  NotificationsPage,
  ReferEarnPage,
  ResultChartsPage,
  TimeTablePage,
} from './pages/AppInfoPages';
import { AppAccountPage } from './pages/AppAccount';
import { ArrowLeft } from 'lucide-react';

export const SlvApp: React.FC = () => {
  const [stage, setStage] = useState<'splash' | 'auth' | 'app'>(() => {
    if (
      typeof window !== 'undefined' &&
      (new URLSearchParams(window.location.search).get('login') === '1' ||
        Boolean(new URLSearchParams(window.location.search).get('ref')) ||
        Boolean(new URLSearchParams(window.location.search).get('referralCode')) ||
        /\/invite\/[A-Za-z0-9]+/i.test(window.location.pathname))
    ) {
      return 'auth';
    }
    return 'splash';
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const [route, setRoute] = useState<AppRoute>('home');
  const [language, setLanguage] = useState<AppLanguage>('English');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [markets, setMarkets] = useState<MarketItem[]>([]);
  const [selectedMarket, setSelectedMarket] = useState<MarketItem>(ALL_MARKETS[0]);
  const [activeCategory, setActiveCategory] = useState<GameCategoryItem | null>(null);
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [walletAmount, setWalletAmount] = useState<number>(0);
  const [bids, setBids] = useState<BidItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [referralCode, setReferralCode] = useState('');
  const [referralCount, setReferralCount] = useState(0);
  const [referralEarnings, setReferralEarnings] = useState(0);
  const [appSettings, setAppSettings] = useState<PublicAppSettings | null>(null);
  const [showHomePopup, setShowHomePopup] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [cartCoins, setCartCoins] = useState<number[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const walletBalance = `₹${walletAmount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  const handleSubmitCategoryBids = (
    category: GameCategoryItem,
    entries: Array<{ number: string; points: number; session: 'OPEN' | 'CLOSE' }>,
    totalPoints: number
  ): boolean => {
    if (totalPoints > walletAmount) {
      setToast(`Insufficient balance (₹${walletAmount.toFixed(0)}). Add demo points in Funds.`);
      return false;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newBids: BidItem[] = entries.map((e, idx) => ({
      id: `demo-${Date.now()}-${idx}`,
      bidNo: `#SLV${Math.floor(100000 + Math.random() * 900000)}`,
      marketName: selectedMarket.name,
      marketType: selectedMarket.type,
      category: `${category.name} (${e.session})`,
      time: timeStr,
      date: dateStr,
      bidNumber: e.number,
      amount: `₹${e.points}`,
      result: 'Pending',
      payout: '-',
    }));

    const newTx: TransactionItem = {
      id: `tx-${Date.now()}`,
      title: `Game Bet - ${selectedMarket.name}`,
      category: 'Game Bets',
      subtitle: `${category.name} • ${entries.length} bid(s)`,
      dateTime: `${dateStr}, ${timeStr}`,
      amount: `-₹${totalPoints}`,
      isCredit: false,
      status: 'Success',
    };

    setWalletAmount((prev) => Math.max(0, prev - totalPoints));
    setBids((prev) => [...newBids, ...prev]);
    setTransactions((prev) => [newTx, ...prev]);

    if (isAuthenticated) {
      Promise.all(
        entries.map((e) =>
          submitBidApi({
            marketId: selectedMarket.id,
            marketName: selectedMarket.name,
            marketType: selectedMarket.type,
            category: category.name,
            bidNumber: e.number,
            amount: e.points,
          })
        )
      )
        .then(() => syncUserAccountFromServer())
        .catch(() => {});
    }

    setToast(`Bid submitted! ₹${totalPoints} debited from Wallet.`);
    navigate('my-bids');
    return true;
  };

  const handleAddDemoFunds = (amount: number, fromRazorpay = false) => {
    const now = new Date();
    const dt = `${now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    setWalletAmount((prev) => prev + amount);
    setTransactions((prev) => [
      {
        id: `dep-${Date.now()}`,
        title: fromRazorpay ? 'Deposit (Razorpay)' : 'Deposit (Demo)',
        category: 'Deposits',
        subtitle: fromRazorpay
          ? 'Razorpay Verified Payment'
          : `Demo UPI • Ref: DEMO${Math.floor(100000 + Math.random() * 900000)}`,
        dateTime: dt,
        amount: `+₹${amount}`,
        isCredit: true,
        status: 'Success',
      },
      ...prev,
    ]);
    if (isAuthenticated) {
      if (fromRazorpay) {
        syncUserAccountFromServer();
      } else {
        depositWalletApi(amount)
          .then(() => syncUserAccountFromServer())
          .catch(() => {});
      }
    }
    setToast(`₹${amount} added to Wallet!`);
  };

  const handleLogFailedDeposit = (amount: number, reason: string) => {
    const now = new Date();
    const dt = `${now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    setTransactions((prev) => [
      {
        id: `fail-${Date.now()}`,
        title: 'Deposit Failed (Razorpay)',
        category: 'Deposits',
        subtitle: reason || 'Payment declined',
        dateTime: dt,
        amount: `₹${amount}`,
        isCredit: false,
        status: 'Failed',
      },
      ...prev,
    ]);
    if (isAuthenticated) {
      depositWalletApi(amount, true, reason)
        .then(() => syncUserAccountFromServer())
        .catch(() => {});
    }
  };

  const handleWithdrawDemoFunds = (
    amount: number,
    details: {
      method: 'UPI' | 'Bank' | 'QR';
      upiId?: string;
      accountHolder?: string;
      bankName?: string;
      accountNumber?: string;
      ifscCode?: string;
      qrImage?: string;
    } = { method: 'UPI', upiId: '' }
  ): boolean => {
    if (amount > walletAmount) {
      setToast('Insufficient wallet balance for withdrawal.');
      return false;
    }
    const now = new Date();
    const dt = `${now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const ref = `WTH${Math.floor(100000 + Math.random() * 900000)}`;
    const subtitle =
      details.method === 'UPI'
        ? `UPI (${details.upiId || 'N/A'}) • Ref: ${ref}`
        : details.method === 'QR'
        ? `QR Code • Ref: ${ref}`
        : `Bank (${details.bankName || 'A/C'}) • Ref: ${ref}`;

    setWalletAmount((prev) => Math.max(0, prev - amount));
    setTransactions((prev) => [
      {
        id: `wth-${Date.now()}`,
        title: `Withdrawal (${details.method})`,
        category: 'Withdrawals',
        subtitle,
        dateTime: dt,
        amount: `-₹${amount}`,
        isCredit: false,
        status: 'Pending',
      },
      ...prev,
    ]);
    if (isAuthenticated) {
      withdrawWalletApi({ amount, ...details })
        .then(() => syncUserAccountFromServer())
        .catch(() => {});
    }
    setToast(`Withdrawal of ₹${amount} via ${details.method} submitted (Pending).`);
    return true;
  };

  const settlePendingAgainstMarkets = (
    latestMarkets: MarketItem[],
    sourceLabel: string
  ) => {
    let wonTotal = 0;
    let settledCount = 0;

    const nextBids: BidItem[] = bids.map((b) => {
      if (b.result !== 'Pending') return b;
      const m = latestMarkets.find(
        (mk) => mk.name.toLowerCase() === b.marketName.toLowerCase()
      );
      if (!m || !m.latestResult || m.latestResult.includes('*')) return b;

      settledCount += 1;
      const parts = m.latestResult.split('-');
      const openPanna = parts[0] || '';
      const jodi = parts[1] || (parts[0]?.length === 2 ? parts[0] : '');
      const closePanna = parts[2] || '';
      const openAnk = jodi[0] || '';
      const closeAnk = jodi[1] || '';
      const stake = Number(b.amount.replace(/\D/g, '')) || 0;

      let isWin = false;
      let multiplier = 9.5;
      const catLower = b.category.toLowerCase();
      if (catLower.includes('single digit')) {
        isWin = b.bidNumber === openAnk || b.bidNumber === closeAnk;
        multiplier = 9.5;
      } else if (catLower.includes('jodi') || catLower.includes('red bracket')) {
        isWin = b.bidNumber === jodi;
        multiplier = 95;
      } else if (catLower.includes('panna')) {
        isWin = b.bidNumber === openPanna || b.bidNumber === closePanna;
        multiplier = catLower.includes('triple') ? 600 : catLower.includes('double') ? 280 : 140;
      }

      if (isWin) {
        const payoutVal = Math.round(stake * multiplier);
        wonTotal += payoutVal;
        return { ...b, result: 'Win', payout: `₹${payoutVal}` };
      }
      return { ...b, result: 'Loss', payout: '₹0' };
    });

    if (settledCount > 0) {
      setBids(nextBids);
    }

    if (wonTotal > 0) {
      setWalletAmount((prev) => prev + wonTotal);
      setTransactions((prev) => [
        {
          id: `win-${Date.now()}`,
          title: 'Game Win Credit (Demo)',
          category: 'Rewards',
          subtitle: sourceLabel,
          dateTime: new Date().toLocaleString(),
          amount: `+₹${wonTotal}`,
          isCredit: true,
          status: 'Win',
        },
        ...prev,
      ]);
      setToast(`Congratulations! Won ₹${wonTotal} (${sourceLabel})!`);
    } else if (settledCount > 0) {
      setToast(`Settled ${settledCount} pending bid(s) (${sourceLabel}).`);
    } else {
      setToast('Markets synced with AWS API. Waiting for declared results.');
    }
  };

  const handleCheckAndSettleResults = async () => {
    let latestMarkets = markets;
    try {
      const live = await fetchLiveMarketsApi();
      if (live.length > 0) {
        const map = new Map(markets.map((m) => [m.name.toLowerCase(), m]));
        live.forEach((lm) => {
          const existing = map.get(lm.name.toLowerCase());
          map.set(lm.name.toLowerCase(), existing ? { ...existing, ...lm } : lm);
        });
        latestMarkets = Array.from(map.values());
        setMarkets(latestMarkets);
      }
    } catch {
      // use currently loaded markets
    }
    settlePendingAgainstMarkets(latestMarkets, 'Live API Result');
  };

  const syncUserAccountFromServer = async (): Promise<boolean> => {
    try {
      const [u, serverBids, serverTxs] = await Promise.all([
        fetchMeApi(),
        fetchMyBidsApi().catch(() => null),
        fetchTransactionsApi().catch(() => null),
      ]);

      if ((u as { role?: string }).role === 'admin') {
        setAuthToken(null);
        setIsAuthenticated(false);
        return false;
      }
      setIsAuthenticated(true);
      if (u.fullName) setUserName(u.fullName);
      if (u.phone) setUserPhone(u.phone);
      setProfileImage(u.profileImage || '');
      if (typeof u.walletBalance === 'number') {
        setWalletAmount(u.walletBalance);
      }
      if (u.referralCode) setReferralCode(u.referralCode);
      if (typeof u.referralCount === 'number') setReferralCount(u.referralCount);
      if (typeof u.referralEarnings === 'number') setReferralEarnings(u.referralEarnings);
      if (serverBids) setBids(serverBids);
      if (serverTxs) setTransactions(serverTxs);
      return true;
    } catch {
      setAuthToken(null);
      setIsAuthenticated(false);
      return false;
    }
  };

  useEffect(() => {
    fetchLiveMarketsApi()
      .then((live) => {
        setMarkets(live);
        if (live.length > 0) {
          setSelectedMarket(live[0]);
        }
      })
      .catch(() => {
        // Keep empty if backend is unreachable
      });

    syncUserAccountFromServer()
      .then((ok) => {
        if (
          ok &&
          typeof window !== 'undefined' &&
          new URLSearchParams(window.location.search).get('login') === '1'
        ) {
          setStage('app');
        }
      })
      .finally(() => {
        setAuthChecked(true);
      });
  }, []);

  const handleLogout = () => {
    logoutApi();
    setIsAuthenticated(false);
    setProfileImage('');
    setWalletAmount(0);
    setBids([]);
    setTransactions([]);
    setStage('auth');
    setToast('Signed out');
  };

  useEffect(() => {
    if (stage !== 'splash') return;
    const t = window.setTimeout(() => setSplashDone(true), 1400);
    return () => window.clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (stage === 'splash' && splashDone && authChecked) {
      setStage(isAuthenticated ? 'app' : 'auth');
    }
  }, [stage, splashDone, authChecked, isAuthenticated]);

  useEffect(() => {
    if (stage !== 'app') return;
    fetchAppSettingsApi()
      .then((s) => {
        setAppSettings(s);
        if (s.homePopupEnabled && s.homePopupMessage && !sessionStorage.getItem('slv_home_popup_seen')) {
          setShowHomePopup(true);
        }
      })
      .catch(() => {});

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const imbOrder = params.get('imb_order');
      if (imbOrder) {
        params.delete('imb_order');
        const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
        window.history.replaceState({}, '', nextUrl);
        checkImbOrderStatusApi(imbOrder)
          .then((res) => {
            syncUserAccountFromServer();
            if (res.status === 'SUCCESS') {
              const credited = res.coins && res.coins > 0 ? res.coins : res.amount;
              setToast(`Payment successful! ${credited} Coins added to wallet.`);
            } else if (res.status === 'FAILED') {
              setToast('Payment failed or cancelled.');
            } else {
              setToast('Payment is pending verification. Check Passbook shortly.');
            }
          })
          .catch(() => {});
      }
    }
  }, [stage]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const scrollRef = React.useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    const loadNotifCount = () => {
      fetchNotificationsApi()
        .then((list) => {
          const seenRaw = localStorage.getItem('slv_notif_seen_ids') || '[]';
          const seenIds = new Set<string>(JSON.parse(seenRaw));
          const count = list.filter((n) => !n.read && !seenIds.has(n.id)).length;
          setUnreadNotifications(count);
        })
        .catch(() => {});
    };
    loadNotifCount();
    const timer = window.setInterval(loadNotifCount, 60000);
    return () => window.clearInterval(timer);
  }, [isAuthenticated]);

  const navigate = (next: AppRoute) => {
    setRoute(next);
    if (next === 'notifications') {
      fetchNotificationsApi()
        .then((list) => {
          localStorage.setItem('slv_notif_seen_ids', JSON.stringify(list.map((n) => n.id)));
        })
        .catch(() => {});
      setUnreadNotifications(0);
      markAllNotificationsReadApi();
    }
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (stage === 'splash') {
    return (
      <SplashScreen
        onSkip={() => {
          setSplashDone(true);
          if (authChecked) {
            setStage(isAuthenticated ? 'app' : 'auth');
          }
        }}
      />
    );
  }

  if (stage === 'auth') {
    return (
      <AuthScreens
        onSuccess={(u) => {
          setIsAuthenticated(true);
          setUserName(u.name);
          setUserPhone(u.phone);
          syncUserAccountFromServer();
          setStage('app');
          setToast(`Welcome, ${u.name}!`);
        }}
      />
    );
  }

  return (
    <div className="slv-app-backdrop">
      <div className="slv-app-shell">
        <AppHeader
          onOpenDrawer={() => setDrawerOpen(true)}
          onNavigate={navigate}
          language={language}
          onLanguageChange={(l) => {
            setLanguage(l);
            setToast(`Language switched to ${l}`);
          }}
          walletBalance={walletBalance}
          cartCount={cartCoins.length}
          unreadNotifications={unreadNotifications}
        />

        <AppDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          onNavigate={navigate}
          userName={userName}
          userPhone={userPhone}
          walletBalance={walletBalance}
          referralCode={referralCode}
          unreadNotifications={unreadNotifications}
          cartCount={cartCoins.length}
          language={language}
          onLanguageChange={(l) => {
            setLanguage(l);
            setToast(`Language switched to ${l}`);
          }}
          onLogout={handleLogout}
          onToast={(m) => setToast(m)}
        />

        {toast && (
          <div className="toast-banner" role="status" aria-live="polite">
            {toast}
          </div>
        )}

        <main ref={scrollRef} className="slv-app-scroll">
          {route === 'home' && (
            <AppHome
              language={language}
              markets={markets}
              sliderImages={appSettings?.sliderImages}
              onNavigate={navigate}
              onSelectMarket={(m) => {
                setSelectedMarket(m);
                navigate('market-details');
              }}
              onSelectChart={(m) => {
                setSelectedMarket(m);
                navigate('charts');
              }}
            />
          )}

          {route === 'markets' && (
            <AllMarketsPage
              markets={markets}
              onNavigate={navigate}
              onSelectMarket={(m) => {
                setSelectedMarket(m);
                navigate('market-details');
              }}
            />
          )}

          {route === 'market-details' && (
            <MarketDetailsPage
              market={selectedMarket}
              language={language}
              walletBalance={walletBalance}
              onLanguageChange={setLanguage}
              onSubmitCategoryBids={handleSubmitCategoryBids}
              onBack={() => navigate('markets')}
              onNavigate={navigate}
              onToast={(m) => setToast(m)}
            />
          )}

          {route === 'categories' && (
            <div style={{ padding: '14px 12px 24px' }}>
              <button
                type="button"
                onClick={() => navigate('markets')}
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
                <ArrowLeft size={16} /> Back to Markets
              </button>
              <h1 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '4px' }}>
                Game Categories
              </h1>
              <p style={{ fontSize: '12px', color: '#fde8c8', marginBottom: '14px' }}>
                All 16 categories — informational &amp; free-play simulation only.
              </p>
              <GameCategoriesGrid
                onSelectCategory={(c) => {
                  setSelectedMarket(ALL_MARKETS[0]);
                  setActiveCategory(c);
                }}
              />
              {activeCategory && (
                <CategoryPlayView
                  category={activeCategory}
                  market={selectedMarket}
                  language={language}
                  walletBalance={walletBalance}
                  onLanguageChange={setLanguage}
                  onSubmitBids={(entries, totalPoints) =>
                    handleSubmitCategoryBids(activeCategory, entries, totalPoints)
                  }
                  onClose={() => setActiveCategory(null)}
                  onToast={(m) => setToast(m)}
                />
              )}
            </div>
          )}

          {route === 'starline' && <AppStarlinePage onToast={(m) => setToast(m)} />}
          {route === 'jackpot' && <AppJackpotPage onToast={(m) => setToast(m)} />}
          {route === 'my-bids' && (
            <MyBidsPage
              bids={bids}
              onCheckResults={handleCheckAndSettleResults}
              onToast={(m) => setToast(m)}
            />
          )}
          {route === 'passbook' && (
            <PassbookPage walletBalance={walletBalance} transactions={transactions} />
          )}
          {route === 'funds' && (
            <AppFundsPage
              walletBalance={walletBalance}
              transactions={transactions}
              cartCoins={cartCoins}
              onAddToCart={(coins) => setCartCoins((prev) => [...prev, coins])}
              onClearCart={() => setCartCoins([])}
              onAddFunds={handleAddDemoFunds}
              onRefreshAccount={syncUserAccountFromServer}
              onFailedDeposit={handleLogFailedDeposit}
              onWithdrawFunds={handleWithdrawDemoFunds}
              onNavigate={navigate}
              onToast={(m) => setToast(m)}
            />
          )}
          {route === 'cart' && (
            <AppCartPage
              cartCoins={cartCoins}
              onAddPack={(coins) => setCartCoins((prev) => [...prev, coins])}
              onRemoveOnePack={(coins) =>
                setCartCoins((prev) => {
                  const idx = prev.indexOf(coins);
                  if (idx === -1) return prev;
                  return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
                })
              }
              onRemoveAllOfPack={(coins) =>
                setCartCoins((prev) => prev.filter((c) => c !== coins))
              }
              onClearCart={() => setCartCoins([])}
              onAddFunds={handleAddDemoFunds}
              onFailedDeposit={handleLogFailedDeposit}
              onNavigate={navigate}
              onToast={(m) => setToast(m)}
            />
          )}
          {route === 'refer' && (
            <ReferEarnPage
              referralCode={referralCode}
              referralCount={referralCount}
              referralEarnings={referralEarnings}
              onToast={(m) => setToast(m)}
            />
          )}
          {route === 'charts' && (
            <ResultChartsPage
              markets={markets}
              initialMarketName={selectedMarket?.name}
              onBack={() => navigate('home')}
            />
          )}
          {route === 'game-rate' && <GameRateInfoPage />}
          {route === 'timetable' && <TimeTablePage markets={markets} />}
          {route === 'rules' && <NoticeBoardRulesPage />}
          {route === 'notifications' && (
            <NotificationsPage onToast={(m) => setToast(m)} />
          )}
          {route === 'support' && (
            <CustomerSupportPage
              language={language}
              onLanguageChange={setLanguage}
              onToast={(m) => setToast(m)}
            />
          )}
          {route === 'account' && (
            <AppAccountPage
              userName={userName}
              userPhone={userPhone}
              profileImage={profileImage}
              walletBalance={walletBalance}
              referralCode={referralCode}
              language={language}
              onLanguageChange={(l) => {
                setLanguage(l);
                setToast(`Language switched to ${l}`);
              }}
              onUpdateProfile={(name) => setUserName(name)}
              onUpdateProfileImage={(img) => setProfileImage(img)}
              onNavigate={navigate}
              onLogout={handleLogout}
              onToast={(m) => setToast(m)}
            />
          )}
        </main>

        <AppBottomNav
          currentRoute={route}
          onNavigate={navigate}
          language={language}
        />

        {showHomePopup && appSettings?.homePopupMessage && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.65)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '18px',
            }}
          >
            <div
              style={{
                background: '#fffaf0',
                border: '2px solid #ffd046',
                borderRadius: '18px',
                maxWidth: '340px',
                width: '100%',
                overflow: 'hidden',
                boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
              }}
            >
              <div
                style={{
                  background: 'linear-gradient(135deg, #4a0000 0%, #750b0b 100%)',
                  color: '#ffd046',
                  padding: '12px 16px',
                  fontWeight: 800,
                  fontSize: '15px',
                  textAlign: 'center',
                }}
              >
                {appSettings.homePopupTitle || 'Announcement'}
              </div>
              <div style={{ padding: '16px', textAlign: 'center', color: '#3d0808', fontSize: '13.5px', lineHeight: 1.55, whiteSpace: 'pre-line' }}>
                {appSettings.homePopupMessage}
              </div>
              <div style={{ padding: '0 16px 16px', textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={() => {
                    sessionStorage.setItem('slv_home_popup_seen', '1');
                    setShowHomePopup(false);
                  }}
                  className="gold-gradient"
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '9999px',
                    fontWeight: 800,
                    fontSize: '13px',
                  }}
                >
                  OK, Got It
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
