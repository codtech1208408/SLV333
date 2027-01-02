const mongoose = require('mongoose');

const appSettingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'global', trim: true },
    minWithdrawal: { type: Number, default: 500, min: 0 },
    minDeposit: { type: Number, default: 100, min: 1 },
    signupBonusAmount: { type: Number, default: 0, min: 0 },
    referralBonusAmount: { type: Number, default: 0, min: 0 },
    depositBonusPercent: { type: Number, default: 0, min: 0, max: 100 },
    withdrawalStart: { type: String, default: '11:00', trim: true },
    withdrawalEnd: { type: String, default: '16:00', trim: true },
    maxWithdrawalsPerDay: { type: Number, default: 2, min: 1 },
    bankVerificationMandatory: { type: Boolean, default: true },
    announcements: { type: [String], default: [] },
    platformName: { type: String, default: 'SLV333', trim: true },
    maintenanceMode: { type: Boolean, default: false },
    customerAppEnabled: { type: Boolean, default: true },
    banners: {
      type: [
        {
          title: { type: String, default: '' },
          subtitle: { type: String, default: '' },
          active: { type: Boolean, default: true },
        },
      ],
      default: [
        {
          title: 'Welcome to SLV333',
          subtitle: 'Play Trusted Matka Markets with Instant Rewards',
          active: true,
        },
      ],
    },
    supportEmail: { type: String, default: 'Slv333tred@gmail.com', trim: true },
    supportPhone: { type: String, default: '+91 98765 43210', trim: true },
    supportWhatsapp: { type: String, default: '+91 98765 43210', trim: true },
    minAge: { type: Number, default: 18, min: 18 },
    allowedRegions: { type: String, default: 'India (Permitted States)', trim: true },
    responsibleGamingNote: {
      type: String,
      default: 'Play responsibly. Set daily limits and never chase losses.',
      trim: true,
    },
    termsText: {
      type: String,
      default: 'Users must be 18+ and comply with local regulations.',
      trim: true,
    },
    privacyText: {
      type: String,
      default: 'All user data, bank details, and transactions are encrypted.',
      trim: true,
    },
    razorpayEnabled: { type: Boolean, default: true },
    manualPaymentEnabled: { type: Boolean, default: false },
    manualUpiId: { type: String, default: '', trim: true },
    manualQrImage: { type: String, default: '' },
    manualPaymentNote: {
      type: String,
      default: 'Pay via UPI or QR Code and enter your 12-digit UTR / Ref number below.',
      trim: true,
    },
    homePopupEnabled: { type: Boolean, default: false },
    homePopupTitle: { type: String, default: 'Welcome to SLV333!', trim: true },
    homePopupMessage: { type: String, default: '', trim: true },
    sliderImages: {
      type: [
        {
          title: { type: String, default: '', trim: true },
          imageUrl: { type: String, required: true, trim: true },
          active: { type: Boolean, default: true },
        },
      ],
      default: [],
    },
    notificationsEnabled: { type: Boolean, default: true },
    googleSiteVerification: { type: String, default: '', trim: true },
    gameRates: {
      type: [
        {
          id: { type: String, required: true, trim: true },
          name: { type: String, required: true, trim: true },
          rate: { type: Number, required: true, min: 0 },
        },
      ],
      default: [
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
      ],
    },
    coinPacks: {
      type: [
        {
          coins: { type: Number, required: true, min: 1 },
          label: { type: String, required: true, trim: true },
          reward: { type: String, required: true, trim: true },
          price: { type: Number, required: true, min: 1 },
          active: { type: Boolean, default: true },
        },
      ],
      default: [
        { coins: 100, label: '100 Gold Coins', reward: '+ 100 Reward Coins', price: 100, active: true },
        { coins: 200, label: '200 Gold Coins', reward: '+ 200 Reward Coins', price: 200, active: true },
        { coins: 500, label: '500 Gold Coins', reward: '+ 500 Reward Coins', price: 500, active: true },
        { coins: 1000, label: '1,000 Gold Coins', reward: '+ 1,000 Reward Coins', price: 1000, active: true },
        { coins: 2000, label: '2,000 Gold Coins', reward: '+ 2,000 Reward Coins', price: 2000, active: true },
      ],
    },
    apiProviderName: { type: String, default: 'SLV333 Live Matka Feed', trim: true },
    apiBaseUrl: { type: String, default: 'https://api.matkaresults.live/v1', trim: true },
    apiSyncIntervalMinutes: { type: Number, default: 5, min: 1 },
    lastApiSyncAt: { type: Date, default: null },
    adminActivityLogs: {
      type: [
        {
          action: { type: String, default: '' },
          actor: { type: String, default: '' },
          detail: { type: String, default: '' },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.AppSetting || mongoose.model('AppSetting', appSettingSchema);
