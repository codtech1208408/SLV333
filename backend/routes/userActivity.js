const express = require('express');
const crypto = require('crypto');
const Bid = require('../models/Bid');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const SupportTicket = require('../models/SupportTicket');
const AppSetting = require('../models/AppSetting');
const User = require('../models/User');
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
    const bidNo = 'BID-' + crypto.randomBytes(4).toString('hex').toUpperCase();
    const bid = await Bid.create({
      bidNo,
      userId: req.user.id,
      marketId,
      marketName,
      marketType,
      category,
      bidNumber,
      amount: Number(amount) || 0,
      bidDate: bidDate || new Date().toISOString().slice(0, 10),
    });
    return res.status(201).json({ bid });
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
