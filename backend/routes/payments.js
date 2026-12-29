const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const Razorpay = require('razorpay');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const AppSetting = require('../models/AppSetting');
const { grantReferralRewardIfEligible } = require('../utils/referralReward');
const { grantDepositBonusIfEligible } = require('../utils/depositBonus');
const { extractToken, getJwtSecret } = require('../middleware/auth');

const router = express.Router();

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error('RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be configured in .env.');
  }
  return {
    keyId,
    keySecret,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
  };
}

function getOptionalUserId(req) {
  const token = extractToken(req);
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    return decoded.id || null;
  } catch {
    return null;
  }
}

router.post('/create-order', async (req, res, next) => {
  try {
    const settings = await AppSetting.findOne({ key: 'global' }).lean();
    if (settings && settings.razorpayEnabled === false) {
      return res.status(400).json({
        error: 'Razorpay online payment is currently disabled by Admin. Please use Manual Payment.',
      });
    }

    const amountInr = Number(req.body.amount);
    if (!Number.isFinite(amountInr) || amountInr < 1) {
      return res.status(400).json({ error: 'Valid amount (minimum ₹1) is required.' });
    }

    const { keyId, client } = getRazorpayClient();
    const order = await client.orders.create({
      amount: Math.round(amountInr * 100),
      currency: 'INR',
      receipt: `slv_${Date.now()}`,
      notes: { app: 'SLV333', mode: keyId.startsWith('rzp_test_') ? 'test' : 'live' },
    });

    return res.json({
      ok: true,
      keyId,
      order,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/verify', async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing Razorpay payment verification fields.' });
    }

    const { keySecret } = getRazorpayClient();
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid payment signature.' });
    }

    const amountInr = Number(amount) || 0;
    const userId = getOptionalUserId(req);
    if (userId && amountInr > 0) {
      await User.findByIdAndUpdate(userId, { $inc: { walletBalance: amountInr } });
      await Transaction.create({
        referenceNo: razorpay_payment_id,
        userId,
        category: 'Deposits',
        title: 'Deposit (Razorpay)',
        subtitle: `Razorpay • Ref: ${razorpay_payment_id}`,
        amount: amountInr,
        isCredit: true,
        status: 'Success',
      });
      await grantDepositBonusIfEligible(userId, amountInr);
      await grantReferralRewardIfEligible(userId);
    }

    return res.json({
      ok: true,
      verified: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      amount: amountInr,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
