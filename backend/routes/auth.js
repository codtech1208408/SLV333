const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const EmailOtp = require('../models/EmailOtp');
const AppSetting = require('../models/AppSetting');
const Transaction = require('../models/Transaction');
const { protect, getJwtSecret } = require('../middleware/auth');
const { sendOtpEmail } = require('../config/mailer');

const router = express.Router();

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'contact@slv333.in').trim().toLowerCase();

function generateReferralCode() {
  return 'SLV' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

function signToken(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function normalizePhoneCandidates(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  const last10 = digits.slice(-10);
  if (!last10) return [String(raw || '').trim()];
  return Array.from(
    new Set([String(raw || '').trim(), last10, `+91 ${last10}`, `+91${last10}`])
  );
}

router.post('/send-register-otp', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const fullName = String(req.body.fullName || '').trim();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({ error: 'This email address is already registered.' });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

    await EmailOtp.findOneAndUpdate(
      { email, purpose: 'register' },
      {
        email,
        purpose: 'register',
        otpHash,
        verified: false,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
      { upsert: true, new: true }
    );

    await sendOtpEmail({ to: email, otp, fullName, purpose: 'register' });

    return res.json({
      ok: true,
      message: `Verification OTP sent to ${email}`,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/verify-register-otp', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and 6-digit OTP are required.' });
    }

    const record = await EmailOtp.findOne({ email, purpose: 'register' });
    if (!record || record.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({ error: 'OTP expired or not found. Please resend OTP.' });
    }

    const incomingHash = crypto.createHash('sha256').update(otp).digest('hex');
    if (incomingHash !== record.otpHash) {
      return res.status(400).json({ error: 'Invalid OTP.' });
    }

    record.verified = true;
    await record.save();

    return res.json({
      ok: true,
      verified: true,
      message: 'Email verified successfully.',
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const { fullName, phone, email, password, referralCode, ageVerified, language } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim();

    if (!fullName || !cleanPhone || !cleanEmail || !password) {
      return res.status(400).json({ error: 'Username, mobile, email, and password are required.' });
    }
    if (!ageVerified) {
      return res.status(400).json({ error: 'Age verification (18+) is required.' });
    }

    const existing = await User.findOne({
      $or: [{ phone: { $in: normalizePhoneCandidates(cleanPhone) } }, { email: cleanEmail }],
    });
    if (existing) {
      return res.status(409).json({ error: 'Mobile number or email is already registered.' });
    }

    let referredBy = null;
    if (referralCode) {
      const inviter = await User.findOne({ referralCode: referralCode.trim().toUpperCase() });
      if (inviter) referredBy = inviter._id;
    }

    const settings = await AppSetting.findOne({ key: 'global' }).lean();
    const signupBonus = Math.max(0, Number(settings?.signupBonusAmount) || 0);

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName: fullName.trim(),
      phone: cleanPhone,
      email: cleanEmail,
      passwordHash,
      isVerified: true,
      ageVerified: true,
      language: language || 'English',
      walletBalance: signupBonus,
      referralCode: generateReferralCode(),
      referredBy,
    });

    if (signupBonus > 0) {
      await Transaction.create({
        referenceNo: `BON${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        userId: user._id,
        category: 'Rewards',
        title: 'Welcome Signup Bonus',
        subtitle: 'One-time new user signup bonus',
        amount: signupBonus,
        isCredit: true,
        status: 'Credited',
      });
    }

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        phone: user.phone,
        email: user.email,
        referralCode: user.referralCode,
        walletBalance: user.walletBalance,
        language: user.language,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const rawIdentifier = String(
      req.body.identifier || req.body.email || req.body.phone || ''
    ).trim();
    const password = String(req.body.password || '');

    if (!rawIdentifier || !password) {
      return res.status(400).json({ error: 'Email/mobile and password are required.' });
    }

    const isAdminPortal = req.body.portal === 'admin';
    if (isAdminPortal && (!rawIdentifier.includes('@') || rawIdentifier.toLowerCase() !== ADMIN_EMAIL)) {
      return res.status(403).json({ error: 'Not an admin' });
    }

    const query = rawIdentifier.includes('@')
      ? { email: rawIdentifier.toLowerCase() }
      : { phone: { $in: normalizePhoneCandidates(rawIdentifier) } };

    const user = await User.findOne(query).select('+passwordHash');
    if (!user) {
      return res.status(isAdminPortal ? 403 : 401).json({
        error: isAdminPortal ? 'Not an admin' : 'Invalid credentials.',
      });
    }
    if (isAdminPortal && user.role !== 'admin') {
      return res.status(403).json({ error: 'Not an admin' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    if (user.accountStatus === 'Suspended' || user.accountStatus === 'Blocked') {
      return res.status(403).json({
        error: `Account is ${user.accountStatus.toLowerCase()}. Please contact support.`,
      });
    }

    user.lastLoginAt = new Date();
    user.loginHistory = [
      {
        loggedAt: new Date(),
        ip: String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').slice(0, 64),
        userAgent: String(req.headers['user-agent'] || '').slice(0, 120),
      },
      ...(Array.isArray(user.loginHistory) ? user.loginHistory.slice(0, 9) : []),
    ];
    await user.save();

    const token = signToken(user);
    const cookieName = req.body.portal === 'admin' ? 'slv333_admin_http_token' : 'slv333_token';
    res.cookie(cookieName, token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
    return res.json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        phone: user.phone,
        email: user.email,
        referralCode: user.referralCode,
        walletBalance: user.walletBalance,
        language: user.language,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (req, res) => {
  const cookieName = req.body?.portal === 'admin' ? 'slv333_admin_http_token' : 'slv333_token';
  res.clearCookie(cookieName, { path: '/' });
  return res.json({ ok: true });
});

router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    const referralCount = await User.countDocuments({ referredBy: user._id });
    return res.json({
      user: {
        ...user.toObject(),
        referralCount,
        referralEarnings: user.referralEarnings || 0,
      },
    });
  } catch (err) {
    return next(err);
  }
});

async function handleForgotPassword(roleFilter, req, res, next) {
  try {
    const rawEmail = String(req.body.email || '').trim().toLowerCase();
    if (!rawEmail || !rawEmail.includes('@')) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }
    if (roleFilter === 'admin' && rawEmail !== ADMIN_EMAIL) {
      return res.status(403).json({ error: 'Not an admin' });
    }

    const filter = roleFilter ? { email: rawEmail, role: roleFilter } : { email: rawEmail };
    const user = await User.findOne(filter);
    if (!user) {
      return res.status(404).json({ error: 'No account found with this email address.' });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

    await EmailOtp.findOneAndUpdate(
      { email: rawEmail, purpose: 'reset' },
      {
        email: rawEmail,
        purpose: 'reset',
        otpHash,
        verified: false,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
      { upsert: true, new: true }
    );

    await sendOtpEmail({
      to: user.email,
      otp,
      fullName: user.fullName,
      purpose: 'reset',
    });

    return res.json({
      ok: true,
      message: `Password reset OTP sent to ${user.email}`,
    });
  } catch (err) {
    return next(err);
  }
}

router.post('/forgot-password', (req, res, next) => handleForgotPassword(null, req, res, next));
router.post('/admin/forgot-password', (req, res, next) =>
  handleForgotPassword('admin', req, res, next)
);

router.post('/verify-reset-otp', async (req, res, next) => {
  try {
    const rawEmail = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    if (!rawEmail || !otp) {
      return res.status(400).json({ error: 'Email and 6-digit OTP are required.' });
    }

    const record = await EmailOtp.findOne({ email: rawEmail, purpose: 'reset' });
    if (!record || record.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({ error: 'OTP expired or not found. Please request a new one.' });
    }

    const incomingHash = crypto.createHash('sha256').update(otp).digest('hex');
    if (incomingHash !== record.otpHash) {
      return res.status(400).json({ error: 'Invalid OTP.' });
    }

    record.verified = true;
    await record.save();

    return res.json({
      ok: true,
      verified: true,
      message: 'OTP verified. You can now set a new password.',
    });
  } catch (err) {
    return next(err);
  }
});

async function handleResetPassword(roleFilter, req, res, next) {
  try {
    const rawEmail = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const newPassword = String(req.body.newPassword || '');

    if (!rawEmail || newPassword.length < 6) {
      return res.status(400).json({
        error: 'Valid email and newPassword (min 6 chars) are required.',
      });
    }

    const record = await EmailOtp.findOne({ email: rawEmail, purpose: 'reset' });
    if (!record || record.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({ error: 'OTP expired or not found. Please request a new one.' });
    }

    if (!record.verified) {
      if (!otp) {
        return res.status(400).json({ error: 'Please verify your OTP before resetting password.' });
      }
      const incomingHash = crypto.createHash('sha256').update(otp).digest('hex');
      if (incomingHash !== record.otpHash) {
        return res.status(400).json({ error: 'Invalid OTP.' });
      }
    }

    const filter = roleFilter ? { email: rawEmail, role: roleFilter } : { email: rawEmail };
    const user = await User.findOne(filter).select('+passwordHash');
    if (!user) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    await EmailOtp.deleteOne({ _id: record._id });

    return res.json({
      ok: true,
      message: 'Password reset successful. You can now sign in.',
    });
  } catch (err) {
    return next(err);
  }
}

router.post('/reset-password', (req, res, next) => handleResetPassword(null, req, res, next));
router.post('/admin/reset-password', (req, res, next) =>
  handleResetPassword('admin', req, res, next)
);

module.exports = router;
