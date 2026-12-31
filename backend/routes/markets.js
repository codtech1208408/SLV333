const express = require('express');
const Market = require('../models/Market');
const GameCategory = require('../models/GameCategory');
const ResultChart = require('../models/ResultChart');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.type) filter.type = req.query.type;
    const markets = await Market.find(filter).sort({ createdAt: 1 });
    return res.json({ markets });
  } catch (err) {
    return next(err);
  }
});

router.get('/categories/all', async (req, res, next) => {
  try {
    const categories = await GameCategory.find({ isActive: true }).sort({ createdAt: 1 });
    return res.json({ categories });
  } catch (err) {
    return next(err);
  }
});

router.get('/charts/all', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.marketId) filter.marketId = req.query.marketId;
    if (req.query.marketName) {
      filter.marketName = new RegExp(`^${String(req.query.marketName).trim()}$`, 'i');
    }
    if (req.query.resultDate) {
      filter.resultDate = req.query.resultDate;
    } else if (req.query.year) {
      filter.resultDate = new RegExp(`^${String(req.query.year).trim()}-`);
    }
    const maxLimit = req.query.marketName || req.query.year ? 500 : 100;
    const charts = await ResultChart.find(filter).sort({ resultDate: -1 }).limit(maxLimit);
    return res.json({ charts });
  } catch (err) {
    return next(err);
  }
});

router.get('/:slugOrId', async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    const market =
      (await Market.findOne({ slug: slugOrId.toLowerCase() })) ||
      (await Market.findById(slugOrId).catch(() => null));
    if (!market) {
      return res.status(404).json({ error: 'Market not found.' });
    }
    return res.json({ market });
  } catch (err) {
    return next(err);
  }
});

router.post('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const market = await Market.create(req.body);
    return res.status(201).json({ market });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const market = await Market.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!market) {
      return res.status(404).json({ error: 'Market not found.' });
    }
    return res.json({ market });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
