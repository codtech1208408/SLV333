const mongoose = require('mongoose');

const marketSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Main Market', 'Starline', 'Jackpot'],
      required: true,
      index: true,
    },
    openTime: { type: String, required: true, trim: true },
    closeTime: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Open', 'Closed'], default: 'Open', index: true },
    isActive: { type: Boolean, default: true, index: true },
    latestResult: { type: String, default: '***-**-***', trim: true },
    previousResult: { type: String, default: '', trim: true },
    categoriesLabel: { type: String, default: 'Jodi | Panna | Sangam', trim: true },
    description: { type: String, default: '', trim: true },
    holidays: { type: [String], default: [] },
  },
  { timestamps: true }
);

marketSchema.index({ type: 1, isActive: 1, status: 1 });

module.exports = mongoose.models.Market || mongoose.model('Market', marketSchema);
