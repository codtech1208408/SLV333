const mongoose = require('mongoose');

const bankDetailsSchema = new mongoose.Schema(
  {
    accountHolder: { type: String, trim: true, default: '' },
    accountNumber: { type: String, trim: true, default: '' },
    ifscCode: { type: String, trim: true, uppercase: true, default: '' },
    bankName: { type: String, trim: true, default: '' },
    isVerified: { type: Boolean, default: false },
    updatedAt: { type: Date },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true, index: true },
    email: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
    passwordHash: { type: String, required: true, select: false },
    resetPasswordOtpHash: { type: String, select: false, default: null },
    resetPasswordOtpExpires: { type: Date, select: false, default: null },
    dob: { type: Date },
    role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },
    accountStatus: {
      type: String,
      enum: ['Active', 'Suspended', 'Blocked'],
      default: 'Active',
      index: true,
    },
    kycStatus: {
      type: String,
      enum: ['Verified', 'Pending', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    lastLoginAt: { type: Date, default: null },
    loginHistory: {
      type: [
        {
          loggedAt: { type: Date, default: Date.now },
          ip: { type: String, default: '' },
          userAgent: { type: String, default: '' },
        },
      ],
      default: [],
    },
    isVerified: { type: Boolean, default: false },
    ageVerified: { type: Boolean, default: false },
    language: { type: String, enum: ['English', 'Hindi', 'Telugu'], default: 'English' },
    profileImage: { type: String, default: '' },
    walletBalance: { type: Number, default: 0, min: 0 },
    rewardPoints: { type: Number, default: 0, min: 0 },
    referralCode: { type: String, unique: true, trim: true, uppercase: true, index: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    referralRewardGranted: { type: Boolean, default: false },
    referralEarnings: { type: Number, default: 0, min: 0 },
    bankDetails: { type: bankDetailsSchema, default: () => ({}) },
    notificationPrefs: {
      results: { type: Boolean, default: true },
      timings: { type: Boolean, default: true },
      promotions: { type: Boolean, default: true },
      rewards: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
