const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { protect, getJwtSecret } = require('../middleware/auth');
const { sendPasswordResetOtpEmail } = require('../config/mailer');

const router = express.Router();

function generateReferralCode() {
  return 'SLV' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

function signToken(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

router.post('/register', async (req, res, next) => {
  try {
    const { fullName, phone, email, password, referralCode, ageVerified, language } = req.body;
    if (!fullName || !phone || !password) {
      return res.status(400).json({ error: 'fullName, phone, and password are required.' });
    }
    if (!ageVerified) {
      return res.status(400).json({ error: 'Age verification (18+) is required.' });
    }

    const existing = await User.findOne({ phone: phone.trim() });
    if (existing) {
      return res.status(409).json({ error: 'Mobile number is already registered.' });
    }

    let referredBy = null;
    if (referralCode) {
      const inviter = await User.findOne({ referralCode: referralCode.trim().toUpperCase() });
      if (inviter) referredBy = inviter._id;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email ? email.trim().toLowerCase() : undefined,
      passwordHash,
      ageVerified: true,
      language: language || 'English',
      referralCode: generateReferralCode(),
      referredBy,
    });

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
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ error: 'phone and password are required.' });
    }

    const user = await User.findOne({ phone: phone.trim() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = signToken(user);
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

router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

router.post('/admin/forgot-password', async (req, res, next) => {
  try {
    const rawEmail = String(req.body.email || '').trim().toLowerCase();
    if (!rawEmail) {
      return res.status(400).json({ error: 'Admin email is required.' });
    }

    const admin = await User.findOne({ email: rawEmail, role: 'admin' }).select(
      '+resetPasswordOtpHash +resetPasswordOtpExpires'
    );
    if (!admin) {
      return res.status(404).json({ error: 'No admin account found with this email.' });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    admin.resetPasswordOtpHash = crypto.createHash('sha256').update(otp).digest('hex');
    admin.resetPasswordOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await admin.save();

    await sendPasswordResetOtpEmail({
      to: admin.email,
      otp,
      fullName: admin.fullName,
    });

    return res.json({
      ok: true,
      message: `Password reset OTP sent to ${admin.email}`,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/admin/reset-password', async (req, res, next) => {
  try {
    const rawEmail = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const newPassword = String(req.body.newPassword || '');

    if (!rawEmail || !otp || newPassword.length < 6) {
      return res.status(400).json({
        error: 'email, 6-digit otp, and newPassword (min 6 chars) are required.',
      });
    }

    const admin = await User.findOne({ email: rawEmail, role: 'admin' }).select(
      '+passwordHash +resetPasswordOtpHash +resetPasswordOtpExpires'
    );
    if (!admin || !admin.resetPasswordOtpHash || !admin.resetPasswordOtpExpires) {
      return res.status(400).json({ error: 'No active password reset request found.' });
    }

    if (admin.resetPasswordOtpExpires.getTime() < Date.now()) {
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    const incomingHash = crypto.createHash('sha256').update(otp).digest('hex');
    if (incomingHash !== admin.resetPasswordOtpHash) {
      return res.status(400).json({ error: 'Invalid OTP.' });
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 10);
    admin.resetPasswordOtpHash = null;
    admin.resetPasswordOtpExpires = null;
    await admin.save();

    return res.json({
      ok: true,
      message: 'Admin password reset successful. You can now sign in.',
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
