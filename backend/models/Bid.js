const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    bidNo: { type: String, required: true, unique: true, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    marketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Market', required: true, index: true },
    marketName: { type: String, required: true, trim: true },
    marketType: {
      type: String,
      enum: ['Main Market', 'Starline', 'Jackpot'],
      required: true,
      index: true,
    },
    category: { type: String, required: true, trim: true },
    session: { type: String, enum: ['Open', 'Close', ''], default: '' },
    bidNumber: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    result: {
      type: String,
      enum: ['Pending', 'Win', 'Loss', 'Reverted'],
      default: 'Pending',
      index: true,
    },
    payout: { type: Number, default: 0, min: 0 },
    bidDate: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

bidSchema.index({ userId: 1, bidDate: -1, marketType: 1 });

module.exports = mongoose.models.Bid || mongoose.model('Bid', bidSchema);
