const express = require('express');
const crypto = require('crypto');
const Bid = require('../models/Bid');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const SupportTicket = require('../models/SupportTicket');
const AppSetting = require('../models/AppSetting');
const User = require('../models/User');
const Market = require('../models/Market');
const { protect } = require('../middleware/auth');
const { grantReferralRewardIfEligible } = require('../utils/referralReward');
const { grantDepositBonusIfEligible } = require('../utils/depositBonus');

const router = express.Router();

function parseTimeMinutes(timeStr) {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(timeStr || '').trim());
  if (!m) return 9999;
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const ampm = m[3].toUpperCase();
  if (ampm === 'PM' && hh !== 12) hh += 12;
  if (ampm === 'AM' && hh === 12) hh = 0;
  return hh * 60 + mm;
}

function getIstMinutesNow() {
  const istStr = new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });
  const [hh, mm] = istStr.split(':').map(Number);
  return (hh || 0) * 60 + (mm || 0);
}

router.get('/settings', async (req, res, next) => {
  try {
    const settings = await AppSetting.findOne({ key: 'global' }).lean();
    const defaultPacks = [
      { coins: 100, label: '100 Gold Coins', reward: '+ 100 Reward Coins', price: 100, active: true },
      { coins: 200, label: '200 Gold Coins', reward: '+ 200 Reward Coins', price: 200, active: true },
      { coins: 500, label: '500 Gold Coins', reward: '+ 500 Reward Coins', price: 500, active: true },
      { coins: 1000, label: '1,000 Gold Coins', reward: '+ 1,000 Reward Coins', price: 1000, active: true },
      { coins: 2000, label: '2,000 Gold Coins', reward: '+ 2,000 Reward Coins', price: 2000, active: true },
    ];
    const defaultGameRates = [
      { id: 'single-digit', name: 'Single Digit', rate: 9.5 },
      { id: 'jodi-digit', name: 'Jodi Digit', rate: 95 },
      { id: 'single-panna', name: 'Single Panna', rate: 140 },
      { id: 'double-panna', name: 'Double Panna', rate: 280 },
      { id: 'triple-panna', name: 'Triple Panna', rate: 600 },
      { id: 'half-sangam', name: 'Half Sangam', rate: 1000 },
      { id: 'full-sangam', name: 'Full Sangam', rate: 10000 },
      { id: 'single-digit-bulk', name: 'Single Digit Bulk', rate: 9.5 },
      { id: 'jodi-digit-bulk', name: 'Jodi Digit Bulk', rate: 95 },
      { id: 'single-panna-bulk', name: 'Single Panna Bulk', rate: 140 },
      { id: 'double-panna-bulk', name: 'Double Panna Bulk', rate: 280 },
      { id: 'triple-panna-bulk', name: 'Triple Panna Bulk', rate: 600 },
      { id: 'sp-motor', name: 'SP Motor', rate: 140 },
      { id: 'dp-motor', name: 'DP Motor', rate: 280 },
      { id: 'red-bracket', name: 'Red Bracket', rate: 95 },
      { id: 'jodi-1-100', name: 'Jodi 1–100', rate: 95 },
    ];
    const existingRates = Array.isArray(settings?.gameRates) ? settings.gameRates : [];
    const mergedGameRates = defaultGameRates.map((def) => {
      const found = existingRates.find((r) => r.id === def.id);
      return found ? { ...def, rate: found.rate } : def;
    });
    return res.json({
      settings: settings
        ? {
            ...settings,
            coinPacks:
              Array.isArray(settings.coinPacks) && settings.coinPacks.length
                ? settings.coinPacks
                : defaultPacks,
            gameRates: mergedGameRates,
          }
        : {
            minWithdrawal: 500,
            minDeposit: 100,
            signupBonusAmount: 0,
            referralBonusAmount: 0,
            withdrawalStart: '11:00',
            withdrawalEnd: '16:00',
            maxWithdrawalsPerDay: 2,
            bankVerificationMandatory: true,
            announcements: [],
            coinPacks: defaultPacks,
            gameRates: defaultGameRates,
          },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/bids', protect, async (req, res, next) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.marketType && req.query.marketType !== 'All') {
      filter.marketType = req.query.marketType;
    }
    if (req.query.result && req.query.result !== 'All') {
      filter.result = req.query.result;
    }
    if (req.query.bidDate) {
      filter.bidDate = req.query.bidDate;
    }
    const bids = await Bid.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json({ bids });
  } catch (err) {
    return next(err);
  }
});

router.post('/bids', protect, async (req, res, next) => {
  try {
    const { marketId, marketName, marketType, category, bidNumber, amount, bidDate } = req.body;
    const stake = Number(amount) || 0;
    if (stake <= 0) {
      return res.status(400).json({ error: 'Valid bid amount is required.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    if (user.walletBalance < stake) {
      return res.status(400).json({ error: 'Insufficient wallet balance.' });
    }

    let marketDoc = null;
    if (marketId && /^[0-9a-fA-F]{24}$/.test(String(marketId))) {
      marketDoc = await Market.findById(marketId);
    }
    if (!marketDoc && marketName) {
      marketDoc = await Market.findOne({
        $or: [
          { slug: String(marketId || marketName).toLowerCase() },
          { name: new RegExp(`^${String(marketName).trim()}$`, 'i') },
        ],
      });
    }
    if (!marketDoc) {
      marketDoc = await Market.findOne();
    }

    const effectiveType = marketType || marketDoc?.type || 'Main Market';
    if (effectiveType === 'Main Market' && marketDoc?.closeTime) {
      const closeMins = parseTimeMinutes(marketDoc.closeTime);
      if (closeMins < 9999 && getIstMinutesNow() >= closeMins) {
        return res.status(400).json({
          error: `${marketDoc.name} is closed for today (Close: ${marketDoc.closeTime}).`,
        });
      }
    }

    const bidNo = 'SLV' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const bid = await Bid.create({
      bidNo: `#${bidNo}`,
      userId: req.user.id,
      marketId: marketDoc._id,
      marketName: marketName || marketDoc.name,
      marketType: marketType || marketDoc.type || 'Main Market',
      category,
      bidNumber: String(bidNumber),
      amount: stake,
      bidDate: bidDate || new Date().toISOString().slice(0, 10),
    });

    user.walletBalance = Math.max(0, user.walletBalance - stake);
    await user.save();

    await Transaction.create({
      referenceNo: `BET-${bidNo}`,
      userId: req.user.id,
      category: 'Game Bets',
      title: `Game Bet - ${marketName || marketDoc.name}`,
      subtitle: `${category} • ${bidNumber}`,
      amount: stake,
      isCredit: false,
      status: 'Success',
    });

    return res.status(201).json({ bid, walletBalance: user.walletBalance });
  } catch (err) {
    return next(err);
  }
});

router.post('/wallet/deposit', protect, async (req, res, next) => {
  try {
    const amount = Number(req.body.amount) || 0;
    const isFailed = Boolean(req.body.isFailed);
    const reason = String(req.body.reason || '').trim();
    if (amount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (!isFailed) {
      user.walletBalance += amount;
      await user.save();
    }

    const ref = `DEMO${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const tx = await Transaction.create({
      referenceNo: ref,
      userId: req.user.id,
      category: 'Deposits',
      title: isFailed ? 'Deposit Failed (Razorpay)' : 'Deposit (Demo)',
      subtitle: isFailed ? reason || 'Payment declined' : `Demo UPI • Ref: ${ref}`,
      amount,
      isCredit: !isFailed,
      status: isFailed ? 'Failed' : 'Success',
    });

    if (!isFailed) {
      await grantDepositBonusIfEligible(req.user.id, amount);
      await grantReferralRewardIfEligible(req.user.id);
    }

    return res.status(201).json({ walletBalance: user.walletBalance, transaction: tx });
  } catch (err) {
    return next(err);
  }
});

router.post('/wallet/manual-deposit', protect, async (req, res, next) => {
  try {
    const amount = Number(req.body.amount) || 0;
    const utr = String(req.body.utr || '').trim();
    const screenshot = String(req.body.screenshot || '').trim();
    if (amount <= 0) {
      return res.status(400).json({ error: 'Valid deposit amount is required.' });
    }
    if (utr.length < 6) {
      return res.status(400).json({ error: 'Valid UTR / Transaction ID (min 6 chars) is required.' });
    }

    const settings = await AppSetting.findOne({ key: 'global' }).lean();
    if (!settings?.manualPaymentEnabled) {
      return res.status(400).json({ error: 'Manual payment mode is currently disabled.' });
    }
    const minDep = Math.max(1, Number(settings?.minDeposit) || 100);
    if (amount < minDep) {
      return res.status(400).json({ error: `Minimum deposit amount is ₹${minDep}.` });
    }

    const ref = `MAN${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const tx = await Transaction.create({
      referenceNo: ref,
      userId: req.user.id,
      category: 'Deposits',
      title: 'Manual Deposit (UPI/QR)',
      subtitle: `UTR: ${utr}`,
      amount,
      isCredit: true,
      status: 'Pending',
      payoutDetails: {
        method: 'UPI',
        upiId: utr,
        qrImage: screenshot,
      },
    });

    return res.status(201).json({ transaction: tx, message: 'Manual deposit request submitted for Admin approval.' });
  } catch (err) {
    return next(err);
  }
});

router.post('/wallet/withdraw', protect, async (req, res, next) => {
  try {
    const setting = await AppSetting.findOne({ key: 'global' }).lean();
    const minWithdrawal = setting?.minWithdrawal ?? 500;
    const amount = Number(req.body.amount) || 0;
    if (amount < minWithdrawal) {
      return res.status(400).json({ error: `Minimum withdrawal is ₹${minWithdrawal}.` });
    }

    const method = ['UPI', 'Bank', 'QR'].includes(req.body.method) ? req.body.method : 'UPI';
    const upiId = String(req.body.upiId || '').trim();
    const accountHolder = String(req.body.accountHolder || '').trim();
    const bankName = String(req.body.bankName || '').trim();
    const accountNumber = String(req.body.accountNumber || '').trim();
    const ifscCode = String(req.body.ifscCode || '').trim().toUpperCase();
    const qrImage = String(req.body.qrImage || '').trim();

    if (method === 'UPI' && !upiId.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid UPI ID (e.g. name@upi).' });
    }
    if (method === 'Bank' && (!accountHolder || !accountNumber || !ifscCode)) {
      return res.status(400).json({ error: 'Account holder, account number, and IFSC code are required.' });
    }
    if (method === 'QR' && !qrImage.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Please upload a valid payment QR code image.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    if (user.walletBalance < amount) {
      return res.status(400).json({ error: 'Insufficient wallet balance.' });
    }

    user.walletBalance -= amount;
    await user.save();

    const ref = `WTH${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const methodSummary =
      method === 'UPI'
        ? `UPI (${upiId}) • Ref: ${ref}`
        : method === 'QR'
        ? `QR Code • Ref: ${ref}`
        : `Bank (${bankName || 'A/C'} ${accountNumber.slice(-4)}) • Ref: ${ref}`;

    const tx = await Transaction.create({
      referenceNo: ref,
      userId: req.user.id,
      category: 'Withdrawals',
      title: `Withdrawal (${method})`,
      subtitle: methodSummary,
      amount,
      isCredit: false,
      status: 'Pending',
      payoutDetails: {
        method,
        upiId,
        accountHolder,
        bankName,
        accountNumber,
        ifscCode,
        qrImage,
      },
    });

    return res.status(201).json({ walletBalance: user.walletBalance, transaction: tx });
  } catch (err) {
    return next(err);
  }
});

router.get('/transactions', protect, async (req, res, next) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.category && req.query.category !== 'All Transactions') {
      filter.category = req.query.category;
    }
    const transactions = await Transaction.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json({ transactions });
  } catch (err) {
    return next(err);
  }
});

router.patch('/bank-details', protect, async (req, res, next) => {
  try {
    const { accountHolder, accountNumber, ifscCode, bankName } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        bankDetails: {
          accountHolder,
          accountNumber,
          ifscCode,
          bankName,
          isVerified: false,
          updatedAt: new Date(),
        },
      },
      { new: true }
    );
    return res.json({ bankDetails: user.bankDetails });
  } catch (err) {
    return next(err);
  }
});

router.get('/notifications', protect, async (req, res, next) => {
  try {
    const todayStr = new Date().toISOString().slice(0, 10);
    const activeMarkets = await Market.find({ isActive: true }).select('name latestResult').lean();
    const validMarkets = activeMarkets.filter(
      (m) => m.latestResult && !String(m.latestResult).includes('*') && String(m.latestResult).trim().length >= 5
    );

    if (validMarkets.length > 0) {
      const existingToday = await Notification.find({
        category: 'Market Result',
        createdAt: { $gte: new Date(`${todayStr}T00:00:00.000Z`) },
      })
        .select('title message')
        .lean();
      const existingKeys = new Set(existingToday.map((n) => `${n.title}|${n.message}`));
      const toCreate = [];
      for (const m of validMarkets) {
        const title = `${m.name} Result Declared`;
        const message = `${m.name} (${todayStr}): ${m.latestResult}`;
        if (!existingKeys.has(`${title}|${message}`)) {
          toCreate.push({ userId: null, category: 'Market Result', title, message });
        }
      }
      if (toCreate.length > 0) {
        await Notification.insertMany(toCreate).catch(() => {});
      }
    }

    const notifications = await Notification.find({
      $or: [{ userId: req.user.id }, { userId: null }],
    })
      .sort({ createdAt: -1 })
      .limit(80)
      .lean();
    return res.json({ notifications });
  } catch (err) {
    return next(err);
  }
});

router.post('/notifications/read-all', protect, async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user.id, read: false }, { $set: { read: true } });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/support', protect, async (req, res, next) => {
  try {
    const tickets = await SupportTicket.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({ tickets });
  } catch (err) {
    return next(err);
  }
});

router.post('/support', protect, async (req, res, next) => {
  try {
    const { subject, message, language } = req.body;
    const ticket = await SupportTicket.create({
      userId: req.user.id,
      language: language || 'English',
      subject: subject || 'General Support',
      messages: message ? [{ sender: 'user', text: message }] : [],
    });
    return res.status(201).json({ ticket });
  } catch (err) {
    return next(err);
  }
});

router.patch('/account/profile', protect, async (req, res, next) => {
  try {
    const allowed = {};
    if (req.body.fullName) allowed.fullName = req.body.fullName;
    if (req.body.email !== undefined) allowed.email = req.body.email;
    if (req.body.language) allowed.language = req.body.language;
    if (req.body.profileImage !== undefined) allowed.profileImage = String(req.body.profileImage || '');
    if (req.body.notificationPrefs) allowed.notificationPrefs = req.body.notificationPrefs;

    const user = await User.findByIdAndUpdate(req.user.id, allowed, {
      new: true,
      runValidators: true,
    });
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

router.post('/sync-legacy', protect, async (req, res, next) => {
  try {
    const localTxs = Array.isArray(req.body.transactions) ? req.body.transactions : [];
    const localBids = Array.isArray(req.body.bids) ? req.body.bids : [];
    const localWallet = Number(req.body.walletAmount);

    const existingTxCount = await Transaction.countDocuments({ userId: req.user.id });
    const existingBidCount = await Bid.countDocuments({ userId: req.user.id });
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (existingTxCount === 0 && localTxs.length > 0) {
      const txDocs = localTxs.map((tx, idx) => ({
        referenceNo: `LEG-${Date.now()}-${idx}-${crypto.randomBytes(2).toString('hex')}`,
        userId: req.user.id,
        category: ['Deposits', 'Withdrawals', 'Game Bets', 'Rewards'].includes(tx.category)
          ? tx.category
          : 'Deposits',
        title: String(tx.title || 'Transaction'),
        subtitle: String(tx.subtitle || ''),
        amount: Number(String(tx.amount || '0').replace(/\D/g, '')) || 0,
        isCredit: Boolean(tx.isCredit),
        status: ['Success', 'Loss', 'Win', 'Credited', 'Pending', 'Rejected', 'Failed'].includes(
          tx.status
        )
          ? tx.status
          : 'Success',
      }));
      await Transaction.insertMany(txDocs);
      if (Number.isFinite(localWallet) && localWallet >= 0 && user.walletBalance === 0) {
        user.walletBalance = localWallet;
        await user.save();
      }
    }

    if (existingBidCount === 0 && localBids.length > 0) {
      const defaultMarket = await Market.findOne();
      if (defaultMarket) {
        const bidDocs = localBids.map((b, idx) => ({
          bidNo: b.bidNo || `#LEG${Date.now()}${idx}`,
          userId: req.user.id,
          marketId: defaultMarket._id,
          marketName: String(b.marketName || defaultMarket.name),
          marketType: ['Main Market', 'Starline', 'Jackpot'].includes(b.marketType)
            ? b.marketType
            : 'Main Market',
          category: String(b.category || 'Single Digit'),
          bidNumber: String(b.bidNumber || '0'),
          amount: Number(String(b.amount || '0').replace(/\D/g, '')) || 0,
          result: ['Win', 'Loss', 'Pending'].includes(b.result) ? b.result : 'Pending',
          payout: Number(String(b.payout || '0').replace(/\D/g, '')) || 0,
          bidDate: String(b.date || new Date().toISOString().slice(0, 10)),
        }));
        await Bid.insertMany(bidDocs);
      }
    }

    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
