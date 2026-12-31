const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    referenceNo: { type: String, required: true, unique: true, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: {
      type: String,
      enum: ['Deposits', 'Withdrawals', 'Game Bets', 'Rewards'],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    amount: { type: Number, required: true, min: 0 },
    creditCoins: { type: Number, default: 0, min: 0 },
    isCredit: { type: Boolean, required: true },
    status: {
      type: String,
      enum: ['Success', 'Pending', 'Rejected', 'Credited', 'Win', 'Loss', 'Failed'],
      default: 'Pending',
      index: true,
    },
    payoutDetails: {
      method: { type: String, enum: ['UPI', 'Bank', 'QR', ''], default: '' },
      upiId: { type: String, default: '', trim: true },
      accountHolder: { type: String, default: '', trim: true },
      bankName: { type: String, default: '', trim: true },
      accountNumber: { type: String, default: '', trim: true },
      ifscCode: { type: String, default: '', trim: true, uppercase: true },
      qrImage: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, createdAt: -1 });

module.exports =
  mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
