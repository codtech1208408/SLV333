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

const router = express.Router();

router.get('/settings', async (req, res, next) => {
  try {
    const settings = await AppSetting.findOne({ key: 'global' });
    return res.json({
      settings: settings || {
        minWithdrawal: 500,
        withdrawalStart: '11:00',
        withdrawalEnd: '16:00',
        maxWithdrawalsPerDay: 2,
        bankVerificationMandatory: true,
        announcements: [],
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

    return res.status(201).json({ walletBalance: user.walletBalance, transaction: tx });
  } catch (err) {
    return next(err);
  }
});

router.post('/wallet/withdraw', protect, async (req, res, next) => {
  try {
    const amount = Number(req.body.amount) || 0;
    if (amount < 500) {
      return res.status(400).json({ error: 'Minimum withdrawal is ₹500.' });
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
    const tx = await Transaction.create({
      referenceNo: ref,
      userId: req.user.id,
      category: 'Withdrawals',
      title: 'Withdrawal (Demo)',
      subtitle: `Bank Transfer • Ref: ${ref}`,
      amount,
      isCredit: false,
      status: 'Pending',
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
    const notifications = await Notification.find({
      $or: [{ userId: req.user.id }, { userId: null }],
    })
      .sort({ createdAt: -1 })
      .limit(50);
    return res.json({ notifications });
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

module.exports = router;
