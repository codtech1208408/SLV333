const mongoose = require('mongoose');

const resultChartSchema = new mongoose.Schema(
  {
    marketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Market', required: true, index: true },
    marketName: { type: String, required: true, trim: true },
    resultDate: { type: String, required: true, trim: true, index: true },
    openPanna: { type: String, default: '', trim: true },
    jodi: { type: String, default: '', trim: true },
    closePanna: { type: String, default: '', trim: true },
    fullResult: { type: String, required: true, trim: true },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

resultChartSchema.index({ marketId: 1, resultDate: 1 }, { unique: true });

module.exports =
  mongoose.models.ResultChart || mongoose.model('ResultChart', resultChartSchema);
