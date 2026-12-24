const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { protect, getJwtSecret } = require('../middleware/auth');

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

module.exports = router;
