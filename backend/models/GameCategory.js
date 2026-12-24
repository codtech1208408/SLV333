const mongoose = require('mongoose');

const gameCategorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    rate: { type: String, required: true, trim: true },
    marketTypes: {
      type: [String],
      enum: ['Main Market', 'Starline', 'Jackpot'],
      default: ['Main Market'],
    },
    rules: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.GameCategory || mongoose.model('GameCategory', gameCategorySchema);
