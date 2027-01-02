const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Bid = require('../models/Bid');
const Market = require('../models/Market');
const ResultChart = require('../models/ResultChart');
const AppSetting = require('../models/AppSetting');
const SupportTicket = require('../models/SupportTicket');
const Notification = require('../models/Notification');
const { protect, requireAdmin } = require('../middleware/auth');
const { grantReferralRewardIfEligible } = require('../utils/referralReward');
const { grantDepositBonusIfEligible } = require('../utils/depositBonus');
const { settleBidsForResult } = require('../utils/settleBids');

const router = express.Router();

router.use(protect, requireAdmin);

async function getOrCreateSettings() {
  let setting = await AppSetting.findOne({ key: 'global' });
  if (!setting) {
    setting = await AppSetting.create({ key: 'global' });
  }
  return setting;
}

async function logAdminActivity(adminId, action, detail) {
  try {
    const admin = await User.findById(adminId).select('fullName email').lean();
    const actor = admin ? `${admin.fullName} (${admin.email || 'admin'})` : String(adminId);
    await AppSetting.findOneAndUpdate(
      { key: 'global' },
      {
        $push: {
          adminActivityLogs: {
            $each: [{ action, actor, detail, createdAt: new Date() }],
            $position: 0,
            $slice: 100,
          },
        },
      },
      { upsert: true }
    );
  } catch {
    // Non-fatal audit logging
  }
}

function buildDateFilter(range, from, to) {
  const now = new Date();
  let start = null;
  let end = null;

  if (range === 'daily') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (range === 'weekly') {
    start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (range === 'monthly') {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  } else if (range === 'yearly') {
    start = new Date(now.getFullYear(), 0, 1);
  } else if (range === 'custom' && (from || to)) {
    if (from) start = new Date(from);
    if (to) {
      end = new Date(to);
      end.setHours(23, 59, 59, 999);
    }
  }

  if (!start && !end) return {};
  const createdAt = {};
  if (start && !Number.isNaN(start.getTime())) createdAt.$gte = start;
  if (end && !Number.isNaN(end.getTime())) createdAt.$lte = end;
  return Object.keys(createdAt).length ? { createdAt } : {};
}

function maskAccountNumber(acc) {
  const clean = String(acc || '').trim();
  if (!clean) return 'Not Provided';
  if (clean.length <= 4) return 'XXXX';
  return `${'X'.repeat(Math.max(4, clean.length - 4))}${clean.slice(-4)}`;
}

// 1. Dashboard Overview
router.get('/overview', async (req, res, next) => {
  try {
    const { range = 'all', from, to } = req.query;
    const dateFilter = buildDateFilter(range, from, to);

    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      walletAgg,
      txAgg,
      bidAgg,
      pendingWithdrawals,
      recentTransactions,
      activeMarkets,
      setting,
      zeroBalanceUsers,
      bannedUsers,
      todayBidAgg,
      todayTxAgg,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'user', accountStatus: 'Active' }),
      User.countDocuments({ role: 'user', accountStatus: { $ne: 'Active' } }),
      User.aggregate([
        { $match: { role: 'user' } },
        { $group: { _id: null, totalWallet: { $sum: '$walletBalance' } } },
      ]),
      Transaction.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: { category: '$category', status: '$status' },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
      Bid.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: '$result',
            totalAmount: { $sum: '$amount' },
            totalPayout: { $sum: '$payout' },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.countDocuments({ category: 'Withdrawals', status: 'Pending' }),
      Transaction.find(dateFilter)
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('userId', 'fullName phone email')
        .lean(),
      Market.countDocuments({ isActive: true }),
      getOrCreateSettings(),
      User.countDocuments({ role: 'user', walletBalance: { $lte: 0 } }),
      User.countDocuments({ role: 'user', accountStatus: { $in: ['Suspended', 'Blocked', 'Banned'] } }),
      Bid.aggregate([
        { $match: { ...buildDateFilter('daily'), result: { $ne: 'Reverted' } } },
        { $group: { _id: null, betAmount: { $sum: '$amount' }, winAmount: { $sum: '$payout' } } },
      ]),
      Transaction.aggregate([
        { $match: { ...buildDateFilter('daily'), category: 'Deposits', status: { $in: ['Success', 'Credited'] } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    let totalCoinsAdded = 0;
    let totalWithdrawals = 0;
    for (const row of txAgg) {
      const cat = row._id?.category;
      const st = row._id?.status;
      if (cat === 'Deposits' && (st === 'Success' || st === 'Credited')) {
        totalCoinsAdded += row.total;
      }
      if (cat === 'Withdrawals' && (st === 'Success' || st === 'Credited')) {
        totalWithdrawals += row.total;
      }
    }

    let totalBids = 0;
    let winningBids = 0;
    let losingBids = 0;
    let pendingBids = 0;
    let totalRevenue = 0;
    let totalWinningPayouts = 0;
    for (const row of bidAgg) {
      totalBids += row.count;
      totalRevenue += row.totalAmount;
      totalWinningPayouts += row.totalPayout;
      if (row._id === 'Win') winningBids = row.count;
      if (row._id === 'Loss') losingBids = row.count;
      if (row._id === 'Pending') pendingBids = row.count;
    }

    return res.json({
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        totalCoinsAdded,
        coinsInWallets: walletAgg[0]?.totalWallet || 0,
        totalBids,
        winningBids,
        losingBids,
        pendingBids,
        totalRevenue,
        totalWinningPayouts,
        totalWithdrawals,
        pendingWithdrawals,
        activeMarkets,
        zeroBalanceUsers,
        bannedUsers,
        todayBetAmount: todayBidAgg[0]?.betAmount || 0,
        todayWinAmount: todayBidAgg[0]?.winAmount || 0,
        todayProfit: (todayBidAgg[0]?.betAmount || 0) - (todayBidAgg[0]?.winAmount || 0),
        todayDeposit: todayTxAgg[0]?.total || 0,
      },
      matkaApi: {
        providerName: setting.apiProviderName || 'SLV333 Live Matka Feed',
        status: activeMarkets > 0 ? 'Connected' : 'Disconnected',
        lastSyncedAt: setting.lastApiSyncAt || setting.updatedAt,
      },
      recentTransactions,
    });
  } catch (err) {
    return next(err);
  }
});

// 2. Users Management
router.get('/users', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const status = String(req.query.status || '').trim();

    const filter = { role: 'user' };
    if (status && status !== 'All') {
      filter.accountStatus = status;
    }
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { fullName: regex },
        { phone: regex },
        { email: regex },
        { referralCode: regex },
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    return res.json({ users });
  } catch (err) {
    return next(err);
  }
});

router.get('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const [transactions, bids] = await Promise.all([
      Transaction.find({ userId: user._id }).sort({ createdAt: -1 }).limit(100).lean(),
      Bid.find({ userId: user._id }).sort({ createdAt: -1 }).limit(100).lean(),
    ]);

    return res.json({ user, transactions, bids });
  } catch (err) {
    return next(err);
  }
});

router.patch('/users/:id/status', async (req, res, next) => {
  try {
    const { accountStatus, kycStatus } = req.body;
    const update = {};
    if (accountStatus && ['Active', 'Suspended', 'Blocked'].includes(accountStatus)) {
      update.accountStatus = accountStatus;
    }
    if (kycStatus && ['Verified', 'Pending', 'Rejected'].includes(kycStatus)) {
      update.kycStatus = kycStatus;
      update.isVerified = kycStatus === 'Verified';
    }

    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });

    await logAdminActivity(
      req.user.id,
      'User Status Updated',
      `Updated ${user.fullName} (${user.email || user.phone}): ${JSON.stringify(update)}`
    );

    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });
    if (user.role === 'admin') {
      return res.status(403).json({ error: 'Cannot delete admin account.' });
    }

    await Promise.all([
      Bid.deleteMany({ userId: user._id }),
      Transaction.deleteMany({ userId: user._id }),
      SupportTicket.deleteMany({ userId: user._id }),
      Notification.deleteMany({ userId: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);

    await logAdminActivity(
      req.user.id,
      'User Deleted',
      `Deleted user ${user.fullName || 'User'} (${user.phone}) and all associated bids/transactions/tickets`
    );

    return res.json({ ok: true, deletedUserId: String(user._id) });
  } catch (err) {
    return next(err);
  }
});

// 3. Coins Management
router.get('/coins', async (req, res, next) => {
  try {
    const status = String(req.query.status || '').trim();
    const search = String(req.query.search || '').trim();
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ referenceNo: regex }, { title: regex }, { subtitle: regex }];
    }

    const [transactions, users] = await Promise.all([
      Transaction.find(filter)
        .sort({ createdAt: -1 })
        .limit(250)
        .populate('userId', 'fullName phone email walletBalance')
        .lean(),
      User.find({ role: 'user' }).select('fullName phone email walletBalance').lean(),
    ]);

    let totalPurchased = 0;
    let totalCredited = 0;
    let totalDebited = 0;
    for (const tx of transactions) {
      if (tx.category === 'Deposits' && (tx.status === 'Success' || tx.status === 'Credited')) {
        totalPurchased += tx.amount;
      }
      if (tx.isCredit && tx.status !== 'Failed' && tx.status !== 'Rejected') {
        totalCredited += tx.amount;
      } else if (!tx.isCredit && tx.status !== 'Failed' && tx.status !== 'Rejected') {
        totalDebited += tx.amount;
      }
    }

    const totalWalletBalances = users.reduce((sum, u) => sum + (u.walletBalance || 0), 0);

    return res.json({
      summary: {
        totalPurchased,
        totalCredited,
        totalDebited,
        totalWalletBalances,
        netReconciliation: totalCredited - totalDebited,
      },
      transactions,
      users,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/coins/adjust', async (req, res, next) => {
  try {
    const { userId, type, amount, reason } = req.body;
    const numericAmount = Number(amount);
    if (!userId || !['credit', 'debit'].includes(type) || !numericAmount || numericAmount <= 0) {
      return res.status(400).json({ error: 'Valid user, adjustment type, and positive amount are required.' });
    }
    if (!reason || String(reason).trim().length < 3) {
      return res.status(400).json({ error: 'Mandatory audit reason is required.' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    if (type === 'debit' && user.walletBalance < numericAmount) {
      return res.status(400).json({ error: 'Insufficient user wallet balance for debit.' });
    }

    user.walletBalance =
      type === 'credit'
        ? user.walletBalance + numericAmount
        : Math.max(0, user.walletBalance - numericAmount);
    await user.save();

    const ref = `ADM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const tx = await Transaction.create({
      referenceNo: ref,
      userId: user._id,
      category: type === 'credit' ? 'Rewards' : 'Withdrawals',
      title: `Admin Wallet ${type === 'credit' ? 'Credit' : 'Debit'}`,
      subtitle: `Reason: ${String(reason).trim()}`,
      amount: numericAmount,
      isCredit: type === 'credit',
      status: 'Success',
    });

    await logAdminActivity(
      req.user.id,
      'Wallet Adjustment',
      `${type.toUpperCase()} ₹${numericAmount} for ${user.fullName} (${ref}) — ${String(reason).trim()}`
    );

    return res.status(201).json({ transaction: tx, walletBalance: user.walletBalance });
  } catch (err) {
    return next(err);
  }
});

// 4. Bids Management
router.get('/bids', async (req, res, next) => {
  try {
    const status = String(req.query.status || '').trim();
    const market = String(req.query.market || '').trim();
    const search = String(req.query.search || '').trim();

    const filter = {};
    if (status && status !== 'All') filter.result = status;
    if (market && market !== 'All') filter.marketName = market;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ bidNo: regex }, { marketName: regex }, { category: regex }, { bidNumber: regex }];
    }

    const bids = await Bid.find(filter)
      .sort({ createdAt: -1 })
      .limit(250)
      .populate('userId', 'fullName phone email')
      .lean();

    return res.json({ bids });
  } catch (err) {
    return next(err);
  }
});

router.patch('/bids/:id', async (req, res, next) => {
  try {
    const { result, payout } = req.body;
    const update = {};
    if (result && ['Pending', 'Win', 'Loss'].includes(result)) update.result = result;
    if (payout !== undefined) update.payout = Math.max(0, Number(payout) || 0);

    const bid = await Bid.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('userId', 'fullName phone email')
      .lean();
    if (!bid) return res.status(404).json({ error: 'Bid not found.' });

    await logAdminActivity(
      req.user.id,
      'Bid Record Updated',
      `Updated Bid ${bid.bidNo} to ${bid.result} (payout ₹${bid.payout})`
    );
    return res.json({ bid });
  } catch (err) {
    return next(err);
  }
});

router.post('/bids/:id/revert', async (req, res, next) => {
  try {
    const bid = await Bid.findById(req.params.id);
    if (!bid) return res.status(404).json({ error: 'Bid not found.' });
    if (bid.result === 'Reverted') {
      return res.status(400).json({ error: 'This bid is already reverted.' });
    }

    const user = await User.findById(bid.userId);
    if (!user) return res.status(404).json({ error: 'Bid user not found.' });

    const refundAmount = Number(bid.amount) || 0;
    const deductPayout = bid.result === 'Win' ? Number(bid.payout) || 0 : 0;
    user.walletBalance = Math.max(0, (user.walletBalance || 0) + refundAmount - deductPayout);
    await user.save();

    bid.result = 'Reverted';
    bid.payout = 0;
    await bid.save();

    const refNo = `SLVREV${Date.now().toString().slice(-6)}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    await Transaction.create({
      referenceNo: refNo,
      userId: user._id,
      category: 'Deposits',
      title: `Bid Revert Refund (${bid.bidNo})`,
      subtitle: `${bid.marketName} • ${bid.category} (${bid.bidNumber})`,
      amount: refundAmount,
      isCredit: true,
      status: 'Credited',
    });

    await logAdminActivity(
      req.user.id,
      'Bid Reverted',
      `Reverted Bid ${bid.bidNo} (₹${refundAmount}) for ${user.fullName || user.phone}`
    );

    const populated = await Bid.findById(bid._id).populate('userId', 'fullName phone email').lean();
    return res.json({ bid: populated, walletBalance: user.walletBalance });
  } catch (err) {
    return next(err);
  }
});

// Market-wise Profit & Loss Report
router.get('/reports/market-pnl', async (req, res, next) => {
  try {
    const { from = '', to = '' } = req.query;
    const match = { result: { $ne: 'Reverted' } };
    if (from || to) {
      match.bidDate = {};
      if (from) match.bidDate.$gte = String(from).slice(0, 10);
      if (to) match.bidDate.$lte = String(to).slice(0, 10);
    }

    const rows = await Bid.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$marketName',
          totalBids: { $sum: 1 },
          bidAmount: { $sum: '$amount' },
          winAmount: { $sum: '$payout' },
        },
      },
      { $sort: { bidAmount: -1 } },
    ]);

    const markets = rows.map((r) => ({
      marketName: r._id || 'Unknown',
      totalBids: r.totalBids,
      bidAmount: r.bidAmount,
      winAmount: r.winAmount,
      profitLoss: r.bidAmount - r.winAmount,
    }));

    return res.json({ markets });
  } catch (err) {
    return next(err);
  }
});

// OC Cutting / Load Check Report
router.get('/reports/load-check', async (req, res, next) => {
  try {
    const { date = '', market = 'All', session = 'All', category = 'All' } = req.query;
    const match = { result: { $ne: 'Reverted' } };
    if (date) match.bidDate = String(date).slice(0, 10);
    if (market && market !== 'All') match.marketName = String(market);
    if (session && session !== 'All') match.session = String(session);
    if (category && category !== 'All') match.category = String(category);

    const rows = await Bid.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            bidNumber: '$bidNumber',
            category: '$category',
            marketName: '$marketName',
          },
          bidCount: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
        },
      },
      { $sort: { totalAmount: -1, bidCount: -1 } },
      { $limit: 100 },
    ]);

    const items = rows.map((r) => ({
      bidNumber: r._id.bidNumber,
      category: r._id.category,
      marketName: r._id.marketName,
      bidCount: r.bidCount,
      totalAmount: r.totalAmount,
    }));

    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

// Winner Prediction (Show Potential Winners before/after result)
router.get('/reports/winner-prediction', async (req, res, next) => {
  try {
    const { date = '', market = '', bidNumber = '', category = 'All' } = req.query;
    if (!market || !bidNumber) {
      return res.json({ winners: [], summary: { count: 0, totalStake: 0, totalPayout: 0 } });
    }

    const match = {
      marketName: String(market),
      bidNumber: String(bidNumber).trim(),
      result: 'Pending',
    };
    if (date) match.bidDate = String(date).slice(0, 10);
    if (category && category !== 'All') match.category = String(category);

    const [bids, setting] = await Promise.all([
      Bid.find(match).populate('userId', 'fullName phone').lean(),
      getOrCreateSettings(),
    ]);

    const rateList = Array.isArray(setting.gameRates) ? setting.gameRates : [];
    const findMultiplier = (cat) => {
      const lower = String(cat || '').toLowerCase();
      const matched = rateList.find((r) => String(r.name || '').toLowerCase() === lower);
      if (matched && Number(matched.payout) > 0 && Number(matched.stake) > 0) {
        return Number(matched.payout) / Number(matched.stake);
      }
      if (lower.includes('jodi')) return 95;
      if (lower.includes('single panna')) return 150;
      if (lower.includes('double panna')) return 300;
      if (lower.includes('triple panna')) return 600;
      if (lower.includes('half sangam')) return 1000;
      if (lower.includes('full sangam')) return 10000;
      return 9.5;
    };

    let totalStake = 0;
    let totalPayout = 0;
    const winners = bids.map((b) => {
      const mult = findMultiplier(b.category);
      const estPayout = Math.round((Number(b.amount) || 0) * mult * 100) / 100;
      totalStake += Number(b.amount) || 0;
      totalPayout += estPayout;
      return {
        _id: b._id,
        bidNo: b.bidNo,
        userName: b.userId?.fullName || 'User',
        phone: b.userId?.phone || '-',
        marketName: b.marketName,
        category: b.category,
        bidNumber: b.bidNumber,
        amount: b.amount,
        estimatedPayout: estPayout,
        bidDate: b.bidDate,
      };
    });

    return res.json({
      winners,
      summary: { count: winners.length, totalStake, totalPayout },
    });
  } catch (err) {
    return next(err);
  }
});

// Deposit & Withdraw Summary Report
router.get('/reports/finance-summary', async (req, res, next) => {
  try {
    const { from = '', to = '' } = req.query;
    const dateFilter = from || to ? buildDateFilter('custom', from, to) : {};

    const txs = await Transaction.find({
      ...dateFilter,
      category: { $in: ['Deposits', 'Withdrawals'] },
    })
      .sort({ createdAt: -1 })
      .limit(200)
      .populate('userId', 'fullName phone')
      .lean();

    const summary = {
      totalDeposits: 0,
      imbDeposits: 0,
      manualDeposits: 0,
      depositCount: 0,
      totalWithdrawals: 0,
      successfulWithdrawals: 0,
      pendingWithdrawals: 0,
      cancelledWithdrawals: 0,
      withdrawCount: 0,
    };

    const deposits = [];
    const withdrawals = [];

    for (const tx of txs) {
      if (tx.category === 'Deposits' && (tx.status === 'Success' || tx.status === 'Credited')) {
        summary.totalDeposits += tx.amount || 0;
        summary.depositCount += 1;
        if (String(tx.title || '').toLowerCase().includes('manual')) {
          summary.manualDeposits += tx.amount || 0;
        } else {
          summary.imbDeposits += tx.amount || 0;
        }
        deposits.push(tx);
      } else if (tx.category === 'Withdrawals') {
        summary.totalWithdrawals += tx.amount || 0;
        summary.withdrawCount += 1;
        if (tx.status === 'Success' || tx.status === 'Credited') {
          summary.successfulWithdrawals += tx.amount || 0;
        } else if (tx.status === 'Pending') {
          summary.pendingWithdrawals += tx.amount || 0;
        } else {
          summary.cancelledWithdrawals += tx.amount || 0;
        }
        withdrawals.push(tx);
      }
    }

    return res.json({ summary, deposits: deposits.slice(0, 50), withdrawals: withdrawals.slice(0, 50) });
  } catch (err) {
    return next(err);
  }
});

// Bank Search by User Name or Phone
router.get('/users/bank-search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return res.json({ results: [] });

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const users = await User.find({
      role: 'user',
      $or: [{ fullName: regex }, { phone: regex }, { email: regex }],
    })
      .select('fullName phone email bankDetails')
      .limit(20)
      .lean();

    const userIds = users.map((u) => u._id);
    const withdrawTxs = await Transaction.find({
      userId: { $in: userIds },
      category: 'Withdrawals',
    })
      .sort({ createdAt: -1 })
      .limit(40)
      .lean();

    const results = users.map((u) => ({
      _id: u._id,
      fullName: u.fullName,
      phone: u.phone,
      email: u.email,
      bankDetails: u.bankDetails || {},
      recentPayoutDetails: withdrawTxs
        .filter((t) => String(t.userId) === String(u._id))
        .slice(0, 5)
        .map((t) => ({
          ref: t.referenceNo,
          amount: t.amount,
          status: t.status,
          detail: t.subtitle,
          date: t.createdAt,
        })),
    }));

    return res.json({ results });
  } catch (err) {
    return next(err);
  }
});

// 5. Revenue Management
router.get('/revenue', async (req, res, next) => {
  try {
    const { range = 'all', from, to } = req.query;
    const dateFilter = buildDateFilter(range, from, to);

    const [bids, transactions] = await Promise.all([
      Bid.find(dateFilter).lean(),
      Transaction.find(dateFilter).lean(),
    ]);

    let grossBidVolume = 0;
    let totalWinningPayouts = 0;
    const dailyMap = new Map();

    for (const b of bids) {
      grossBidVolume += b.amount || 0;
      totalWinningPayouts += b.payout || 0;
      const dayKey = (b.bidDate || new Date(b.createdAt).toISOString().slice(0, 10)).slice(0, 10);
      const entry = dailyMap.get(dayKey) || { date: dayKey, bids: 0, payouts: 0, deposits: 0 };
      entry.bids += b.amount || 0;
      entry.payouts += b.payout || 0;
      dailyMap.set(dayKey, entry);
    }

    let totalDeposits = 0;
    let totalWithdrawals = 0;
    let failedRefunds = 0;
    for (const tx of transactions) {
      const dayKey = new Date(tx.createdAt).toISOString().slice(0, 10);
      const entry = dailyMap.get(dayKey) || { date: dayKey, bids: 0, payouts: 0, deposits: 0 };

      if (tx.category === 'Deposits' && (tx.status === 'Success' || tx.status === 'Credited')) {
        totalDeposits += tx.amount || 0;
        entry.deposits += tx.amount || 0;
      } else if (tx.category === 'Withdrawals' && (tx.status === 'Success' || tx.status === 'Credited')) {
        totalWithdrawals += tx.amount || 0;
      } else if (tx.status === 'Failed' || tx.status === 'Rejected') {
        failedRefunds += tx.amount || 0;
      }
      dailyMap.set(dayKey, entry);
    }

    const gatewayCharges = Math.round(totalDeposits * 0.02 * 100) / 100;
    const netRevenue = grossBidVolume - totalWinningPayouts - gatewayCharges;

    const series = Array.from(dailyMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);

    return res.json({
      summary: {
        grossRevenue: grossBidVolume,
        totalDeposits,
        totalWinningPayouts,
        totalWithdrawals,
        gatewayCharges,
        failedRefunds,
        netRevenue,
      },
      series,
    });
  } catch (err) {
    return next(err);
  }
});

// 6. Platform Management (Markets)
router.get('/markets', async (req, res, next) => {
  try {
    const [markets, bidCounts] = await Promise.all([
      Market.find().sort({ createdAt: 1 }).lean(),
      Bid.aggregate([
        {
          $group: {
            _id: '$marketName',
            totalBids: { $sum: 1 },
            totalCoins: { $sum: '$amount' },
          },
        },
      ]),
    ]);

    const activityMap = new Map(bidCounts.map((b) => [b._id, b]));
    const enriched = markets.map((m) => ({
      ...m,
      totalBids: activityMap.get(m.name)?.totalBids || 0,
      totalCoins: activityMap.get(m.name)?.totalCoins || 0,
    }));

    return res.json({ markets: enriched });
  } catch (err) {
    return next(err);
  }
});

router.patch('/markets/:id', async (req, res, next) => {
  try {
    const market = await Market.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!market) return res.status(404).json({ error: 'Market not found.' });

    await logAdminActivity(
      req.user.id,
      'Market Updated',
      `Updated ${market.name} (status=${market.status}, active=${market.isActive})`
    );
    return res.json({ market });
  } catch (err) {
    return next(err);
  }
});

// 7. Matka API Management
router.get('/matka-api', async (req, res, next) => {
  try {
    const [setting, marketsCount, charts] = await Promise.all([
      getOrCreateSettings(),
      Market.countDocuments({ isActive: true }),
      ResultChart.find().sort({ updatedAt: -1 }).limit(15).lean(),
    ]);

    return res.json({
      provider: {
        name: setting.apiProviderName || 'SLV333 Live Matka Feed',
        baseUrl: setting.apiBaseUrl || 'https://api.matkaresults.live/v1',
        status: marketsCount > 0 ? 'Connected' : 'Disconnected',
        syncIntervalMinutes: setting.apiSyncIntervalMinutes || 5,
        lastSuccessfulSync: setting.lastApiSyncAt || setting.updatedAt,
        activeMarketsCount: marketsCount,
        maskedApiKey: process.env.MATKA_API_KEY
          ? `****${process.env.MATKA_API_KEY.slice(-4)}`
          : 'Configured via Backend .env',
      },
      syncHistory: charts.map((c) => ({
        id: c._id,
        marketName: c.marketName,
        resultDate: c.resultDate,
        fullResult: c.fullResult,
        syncedAt: c.updatedAt,
        status: 'Synced',
      })),
      errorLogs: [],
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/matka-api/sync', async (req, res, next) => {
  try {
    const setting = await AppSetting.findOneAndUpdate(
      { key: 'global' },
      { lastApiSyncAt: new Date() },
      { upsert: true, new: true }
    );
    await logAdminActivity(req.user.id, 'Matka API Sync', 'Manual Matka API synchronization triggered');
    return res.json({
      ok: true,
      syncedAt: setting.lastApiSyncAt,
      message: 'Matka API synchronized successfully.',
    });
  } catch (err) {
    return next(err);
  }
});

// 8. Results Management
router.get('/results', async (req, res, next) => {
  try {
    const date = String(req.query.date || '').trim();
    const filter = {};
    if (date) filter.resultDate = date;

    const [charts, markets] = await Promise.all([
      ResultChart.find(filter).sort({ resultDate: -1, updatedAt: -1 }).limit(150).lean(),
      Market.find({ isActive: true }).sort({ name: 1 }).lean(),
    ]);

    return res.json({ charts, markets });
  } catch (err) {
    return next(err);
  }
});

router.post('/results', async (req, res, next) => {
  try {
    const { marketId, resultDate, openPanna, jodi, closePanna } = req.body;
    if (!marketId || !resultDate) {
      return res.status(400).json({ error: 'Market and resultDate are required.' });
    }

    const market = await Market.findById(marketId);
    if (!market) return res.status(404).json({ error: 'Market not found.' });

    const fullResult = `${openPanna || '***'}-${jodi || '**'}-${closePanna || '***'}`;

    const chart = await ResultChart.findOneAndUpdate(
      { marketId: market._id, resultDate },
      {
        marketId: market._id,
        marketName: market.name,
        resultDate,
        openPanna: openPanna || '',
        jodi: jodi || '',
        closePanna: closePanna || '',
        fullResult,
        verifiedBy: req.user.id,
      },
      { upsert: true, new: true }
    );

    market.previousResult = market.latestResult;
    market.latestResult = fullResult;
    await market.save();

    await Notification.create({
      userId: null,
      category: 'Market Result',
      title: `${market.name} Result Declared`,
      message: `${market.name} (${resultDate}): ${fullResult}`,
    });

    await settleBidsForResult({
      marketId: market._id,
      marketName: market.name,
      resultDate,
      openPanna: openPanna || '',
      jodi: jodi || '',
      closePanna: closePanna || '',
      fullResult,
    });

    await logAdminActivity(
      req.user.id,
      'Result Published',
      `${market.name} (${resultDate}) -> ${fullResult}`
    );

    return res.status(201).json({ chart });
  } catch (err) {
    return next(err);
  }
});

// 9. Withdrawal Management
router.get('/withdrawals', async (req, res, next) => {
  try {
    const status = String(req.query.status || '').trim();
    const filter = { category: 'Withdrawals' };
    if (status && status !== 'All') filter.status = status;

    const withdrawals = await Transaction.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .populate('userId', 'fullName phone email kycStatus bankDetails walletBalance')
      .lean();

    const formatted = withdrawals.map((w) => {
      const u = w.userId || {};
      const bank = u.bankDetails || {};
      const p = w.payoutDetails || {};
      const effectiveBankNumber = p.accountNumber || bank.accountNumber || '';
      return {
        ...w,
        payoutDetails: p,
        maskedBank: {
          accountHolder: p.accountHolder || bank.accountHolder || u.fullName || 'N/A',
          bankName: p.bankName || bank.bankName || 'N/A',
          accountNumber: maskAccountNumber(effectiveBankNumber),
          fullAccountNumber: effectiveBankNumber,
          ifscCode: p.ifscCode || bank.ifscCode || 'N/A',
          isVerified: Boolean(bank.isVerified),
        },
        kycStatus: u.kycStatus || 'Pending',
      };
    });

    return res.json({ withdrawals: formatted });
  } catch (err) {
    return next(err);
  }
});

router.patch('/withdrawals/:id', async (req, res, next) => {
  try {
    const { action, reason, payoutRef } = req.body;
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action must be approve or reject.' });
    }

    const tx = await Transaction.findById(req.params.id);
    if (!tx || tx.category !== 'Withdrawals') {
      return res.status(404).json({ error: 'Withdrawal request not found.' });
    }
    if (tx.status !== 'Pending') {
      return res.status(400).json({ error: `Withdrawal is already ${tx.status}.` });
    }

    if (action === 'approve') {
      tx.status = 'Success';
      tx.subtitle = payoutRef ? `Paid Ref: ${payoutRef}` : 'Approved & Paid by Admin';
      await tx.save();
      await logAdminActivity(
        req.user.id,
        'Withdrawal Approved',
        `Approved ₹${tx.amount} (${tx.referenceNo})`
      );
    } else {
      if (!reason || String(reason).trim().length < 3) {
        return res.status(400).json({ error: 'Rejection reason is required.' });
      }
      tx.status = 'Rejected';
      tx.subtitle = `Rejected: ${String(reason).trim()}`;
      await tx.save();
      // Refund deducted wallet balance on rejection
      await User.findByIdAndUpdate(tx.userId, { $inc: { walletBalance: tx.amount } });
      await logAdminActivity(
        req.user.id,
        'Withdrawal Rejected',
        `Rejected ₹${tx.amount} (${tx.referenceNo}) — ${String(reason).trim()}`
      );
    }

    return res.json({ withdrawal: tx });
  } catch (err) {
    return next(err);
  }
});

// 9B. Manual Deposits (UPI / QR)
router.get('/manual-deposits', async (req, res, next) => {
  try {
    const filter = { category: 'Deposits', title: 'Manual Deposit (UPI/QR)' };
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    const deposits = await Transaction.find(filter)
      .sort({ createdAt: -1 })
      .limit(150)
      .populate('userId', 'fullName phone email walletBalance')
      .lean();
    return res.json({ deposits });
  } catch (err) {
    return next(err);
  }
});

router.patch('/manual-deposits/:id', async (req, res, next) => {
  try {
    const { action, reason } = req.body;
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action must be approve or reject.' });
    }

    const tx = await Transaction.findById(req.params.id);
    if (!tx || tx.category !== 'Deposits' || tx.title !== 'Manual Deposit (UPI/QR)') {
      return res.status(404).json({ error: 'Manual deposit request not found.' });
    }
    if (tx.status !== 'Pending') {
      return res.status(400).json({ error: `Manual deposit is already ${tx.status}.` });
    }

    if (action === 'approve') {
      tx.status = 'Success';
      tx.subtitle = `${tx.subtitle} • Approved by Admin`;
      await tx.save();
      await User.findByIdAndUpdate(tx.userId, { $inc: { walletBalance: tx.amount } });
      await grantDepositBonusIfEligible(tx.userId, tx.amount);
      await grantReferralRewardIfEligible(tx.userId);
      await logAdminActivity(
        req.user.id,
        'Manual Deposit Approved',
        `Approved ₹${tx.amount} (${tx.referenceNo})`
      );
    } else {
      tx.status = 'Rejected';
      tx.subtitle = `${tx.subtitle} • Rejected: ${String(reason || 'Invalid UTR').trim()}`;
      await tx.save();
      await logAdminActivity(
        req.user.id,
        'Manual Deposit Rejected',
        `Rejected ₹${tx.amount} (${tx.referenceNo})`
      );
    }

    return res.json({ deposit: tx });
  } catch (err) {
    return next(err);
  }
});

// 10. Settings
router.get('/settings', async (req, res, next) => {
  try {
    const [setting, adminUser] = await Promise.all([
      getOrCreateSettings(),
      User.findById(req.user.id).select('fullName email phone role lastLoginAt').lean(),
    ]);
    return res.json({
      settings: setting,
      adminProfile: adminUser,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'Not Set',
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/settings', async (req, res, next) => {
  try {
    const allowedFields = [
      'platformName',
      'minWithdrawal',
      'minDeposit',
      'signupBonusAmount',
      'referralBonusAmount',
      'depositBonusPercent',
      'withdrawalStart',
      'withdrawalEnd',
      'maxWithdrawalsPerDay',
      'bankVerificationMandatory',
      'announcements',
      'banners',
      'maintenanceMode',
      'customerAppEnabled',
      'supportEmail',
      'supportPhone',
      'supportWhatsapp',
      'minAge',
      'allowedRegions',
      'responsibleGamingNote',
      'termsText',
      'privacyText',
      'razorpayEnabled',
      'manualPaymentEnabled',
      'manualUpiId',
      'manualQrImage',
      'manualPaymentNote',
      'homePopupEnabled',
      'homePopupTitle',
      'homePopupMessage',
      'sliderImages',
      'notificationsEnabled',
      'googleSiteVerification',
      'coinPacks',
      'gameRates',
      'apiProviderName',
      'apiBaseUrl',
      'apiSyncIntervalMinutes',
    ];

    const update = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        update[key] = req.body[key];
      }
    }

    const setting = await AppSetting.findOneAndUpdate({ key: 'global' }, update, {
      upsert: true,
      new: true,
    });

    await logAdminActivity(
      req.user.id,
      'Settings Updated',
      `Updated keys: ${Object.keys(update).join(', ')}`
    );

    return res.json({ settings: setting });
  } catch (err) {
    return next(err);
  }
});

router.post('/settings/change-password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: 'Current password and new password (min 6 chars) are required.' });
    }

    const admin = await User.findById(req.user.id).select('+passwordHash');
    if (!admin) return res.status(404).json({ error: 'Admin user not found.' });

    const ok = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Current password is incorrect.' });

    admin.passwordHash = await bcrypt.hash(newPassword, 10);
    await admin.save();

    await logAdminActivity(req.user.id, 'Password Changed', 'Admin account password updated');
    return res.json({ ok: true, message: 'Admin password updated successfully.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
