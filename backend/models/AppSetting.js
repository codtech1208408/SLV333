const mongoose = require('mongoose');

const appSettingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'global', trim: true },
    minWithdrawal: { type: Number, default: 500, min: 0 },
    withdrawalStart: { type: String, default: '11:00', trim: true },
    withdrawalEnd: { type: String, default: '16:00', trim: true },
    maxWithdrawalsPerDay: { type: Number, default: 2, min: 1 },
    bankVerificationMandatory: { type: Boolean, default: true },
    announcements: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.models.AppSetting || mongoose.model('AppSetting', appSettingSchema);
