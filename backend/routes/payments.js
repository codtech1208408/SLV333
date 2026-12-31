const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const AppSetting = require('../models/AppSetting');
const { grantReferralRewardIfEligible } = require('../utils/referralReward');
const { grantDepositBonusIfEligible } = require('../utils/depositBonus');
const { extractToken, getJwtSecret } = require('../middleware/auth');

const router = express.Router();

function getImbConfig() {
  return {
    token: process.env.IMB_API_TOKEN || '532d7e44e6adc15ebb82e92ff8051b8e',
    baseUrl: (process.env.IMB_API_BASE_URL || 'https://api.imbpay.in').replace(/\/+$/, ''),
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

function normalizeTenDigitPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return '9999999999';
}

async function syncImbOrderStatus(orderId) {
  const cleanOrderId = String(orderId || '').trim();
  if (!cleanOrderId) {
    throw new Error('orderId is required.');
  }

  const tx = await Transaction.findOne({ referenceNo: cleanOrderId });
  if (!tx) {
    throw new Error('Order not found.');
  }
  if (tx.status === 'Success') {
    const credited = tx.creditCoins && tx.creditCoins > 0 ? tx.creditCoins : tx.amount;
    return { status: 'SUCCESS', amount: tx.amount, coins: credited, orderId: cleanOrderId, utr: '' };
  }

  const { token, baseUrl } = getImbConfig();
  const body = new URLSearchParams({
    user_token: token,
    order_id: cleanOrderId,
  });

  const resp = await fetch(`${baseUrl}/api/check-order-status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const data = await resp.json().catch(() => ({}));

  const rawStatus = String(
    data?.result?.txnStatus || data?.result?.status || data?.status || ''
  ).toUpperCase();
  const resultInfo = String(data?.result?.resultInfo || data?.message || '');
  const utr = String(data?.result?.utr || '').trim();
  const paidAmount = Number(data?.result?.amount || tx.amount);

  if (
    (rawStatus === 'COMPLETED' || rawStatus === 'SUCCESS') &&
    utr.length >= 6 &&
    paidAmount >= tx.amount
  ) {
    const updatedTx = await Transaction.findOneAndUpdate(
      { _id: tx._id, status: { $ne: 'Success' } },
      {
        $set: {
          status: 'Success',
          subtitle: `IMB PG • UTR: ${utr}`,
        },
      },
      { new: true }
    );

    const coinsToCredit = updatedTx && updatedTx.creditCoins > 0 ? updatedTx.creditCoins : tx.amount;
    if (updatedTx) {
      await User.findByIdAndUpdate(updatedTx.userId, {
        $inc: { walletBalance: coinsToCredit },
      });
      await grantDepositBonusIfEligible(updatedTx.userId, coinsToCredit);
      await grantReferralRewardIfEligible(updatedTx.userId);
    }

    return { status: 'SUCCESS', amount: tx.amount, coins: coinsToCredit, orderId: cleanOrderId, utr };
  }

  if (
    rawStatus === 'FAILED' ||
    rawStatus === 'ERROR' ||
    rawStatus === 'CANCELLED' ||
    /failed/i.test(resultInfo)
  ) {
    await Transaction.findOneAndUpdate(
      { _id: tx._id, status: 'Pending' },
      {
        $set: {
          status: 'Failed',
          subtitle: `IMB PG • ${resultInfo || 'Payment Failed'}`,
        },
      }
    );
    return { status: 'FAILED', amount: tx.amount, orderId: cleanOrderId, utr };
  }

  return { status: 'PENDING', amount: tx.amount, orderId: cleanOrderId, utr };
}

router.post('/imb/create-order', async (req, res, next) => {
  try {
    const userId = getOptionalUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Please sign in to make a payment.' });
    }

    const amountInr = Number(req.body.amount);
    if (!Number.isFinite(amountInr) || amountInr < 1) {
      return res.status(400).json({ error: 'Valid amount (minimum ₹1) is required.' });
    }
    const creditCoins =
      Number(req.body.coins) > 0 ? Number(req.body.coins) : amountInr;

    const settings = await AppSetting.findOne({ key: 'global' }).lean();
    if (settings && settings.razorpayEnabled === false) {
      return res.status(400).json({
        error: 'Online payment gateway is currently disabled by Admin. Please use Manual Payment.',
      });
    }
    const minDep = Math.max(1, Number(settings?.minDeposit) || 100);
    if (amountInr < minDep) {
      return res.status(400).json({ error: `Minimum deposit amount is ₹${minDep}.` });
    }

    const user = await User.findById(userId).select('phone fullName').lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const orderId = `SLV${Date.now()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const origin = String(req.body.origin || 'https://slv333.in').replace(/\/+$/, '');
    const redirectUrl = `${origin}/app?imb_order=${encodeURIComponent(orderId)}`;

    await Transaction.create({
      referenceNo: orderId,
      userId,
      category: 'Deposits',
      title: creditCoins !== amountInr ? `Buy ${creditCoins} Gold Coins (IMB PG)` : 'Deposit (IMB PG)',
      subtitle: `IMB Order: ${orderId}`,
      amount: amountInr,
      creditCoins,
      isCredit: true,
      status: 'Pending',
    });

    const { token, baseUrl } = getImbConfig();
    const formBody = new URLSearchParams({
      customer_mobile: normalizeTenDigitPhone(user.phone),
      user_token: token,
      amount: String(amountInr),
      order_id: orderId,
      redirect_url: redirectUrl,
      remark1: 'SLV333',
      remark2: String(userId),
    });

    const resp = await fetch(`${baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formBody.toString(),
    });
    const data = await resp.json().catch(() => ({}));

    const paymentUrl = data?.result?.payment_url || data?.payment_url || '';
    if (!data?.status || !paymentUrl) {
      await Transaction.findOneAndUpdate(
        { referenceNo: orderId, status: 'Pending' },
        { $set: { status: 'Failed', subtitle: data?.message || 'IMB order creation failed' } }
      );
      return res.status(400).json({
        error: data?.message || 'Unable to initiate IMB payment order.',
      });
    }

    return res.json({
      ok: true,
      orderId,
      paymentUrl,
      paytmLink: data?.result?.paytm_link || '',
      upiLink: data?.result?.bhim_link || '',
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/imb/check-status', async (req, res, next) => {
  try {
    const orderId = req.body.orderId || req.body.order_id;
    const result = await syncImbOrderStatus(orderId);
    return res.json({ ok: true, ...result });
  } catch (err) {
    return next(err);
  }
});

router.post('/imb/webhook', async (req, res) => {
  try {
    const orderId = req.body?.order_id || req.body?.orderId || req.query?.order_id;
    if (orderId) {
      await syncImbOrderStatus(orderId);
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[IMB Webhook Error]', err.message);
    return res.status(200).json({ ok: true });
  }
});

module.exports = router;
