const express = require('express');
const Market = require('../models/Market');
const ResultChart = require('../models/ResultChart');
const Notification = require('../models/Notification');
const { settleBidsForResult } = require('../utils/settleBids');

const router = express.Router();

function toSlug(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extractResultPayload(body = {}) {
  const marketName = String(
    body.marketName || body.market_name || body.market || body.gameName || ''
  ).trim();
  const resultDate = String(
    body.resultDate || body.result_date || body.date || new Date().toISOString().slice(0, 10)
  ).trim();

  const openPanna = String(
    body.apiOpenPana || body.openPanna || body.open_panna || body.open || ''
  ).trim();
  const closePanna = String(
    body.apiClosePana || body.closePanna || body.close_panna || body.close || ''
  ).trim();
  const openDigit = String(body.apiOpenDigit || body.openDigit || '').trim();
  const closeDigit = String(body.apiCloseDigit || body.closeDigit || '').trim();

  let jodi = String(body.jodi || body.jodiDigit || body.digit || '').trim();
  if (!jodi && (openDigit || closeDigit)) {
    jodi = `${openDigit || '*'}${closeDigit || '*'}`;
  }

  let fullResult = String(body.fullResult || body.result || body.declaredResult || '').trim();
  if (!fullResult) {
    if (openPanna || closePanna) {
      fullResult = `${openPanna || '***'}-${jodi || '**'}-${closePanna || '***'}`;
    } else if (jodi) {
      fullResult = jodi;
    }
  }

  return { marketName, resultDate, openPanna, jodi, closePanna, fullResult };
}

async function handleMarketWebhook(sourceLabel, req, res, next) {
  try {
    const payload = extractResultPayload(req.body);
    if (!payload.marketName) {
      return res.status(200).json({
        ok: true,
        message: `${sourceLabel} webhook endpoint active`,
      });
    }

    const slug = toSlug(payload.marketName);
    let market = await Market.findOne({
      $or: [{ slug }, { name: new RegExp(`^${payload.marketName}$`, 'i') }],
    });

    if (!market) {
      market = await Market.create({
        slug,
        name: payload.marketName,
        type: 'Main Market',
        openTime: '09:00 AM',
        closeTime: '09:00 PM',
        status: 'Open',
        isActive: false,
        latestResult: payload.fullResult || '***-**-***',
        description: `${sourceLabel} synced market`,
      });
    } else if (payload.fullResult) {
      market.previousResult = market.latestResult;
      market.latestResult = payload.fullResult;
      await market.save();
    }

    if (payload.fullResult) {
      await ResultChart.findOneAndUpdate(
        { marketId: market._id, resultDate: payload.resultDate },
        {
          marketId: market._id,
          marketName: market.name,
          resultDate: payload.resultDate,
          openPanna: payload.openPanna,
          jodi: payload.jodi,
          closePanna: payload.closePanna,
          fullResult: payload.fullResult,
        },
        { upsert: true, new: true }
      );

      await Notification.create({
        userId: null,
        category: 'Market Result',
        title: `${market.name} Result Declared`,
        message: `${market.name} (${payload.resultDate}): ${payload.fullResult}`,
      });

      await settleBidsForResult({
        marketId: market._id,
        marketName: market.name,
        resultDate: payload.resultDate,
        openPanna: payload.openPanna,
        jodi: payload.jodi,
        closePanna: payload.closePanna,
        fullResult: payload.fullResult,
      });
    }

    return res.status(200).json({
      ok: true,
      source: sourceLabel,
      market: market.name,
      resultDate: payload.resultDate,
      fullResult: market.latestResult,
    });
  } catch (err) {
    return next(err);
  }
}

router.get('/delhi-market-callback', (req, res) => {
  res.json({ ok: true, endpoint: 'delhi-market-callback', ready: true });
});

router.get('/maharashtra-market-callback', (req, res) => {
  res.json({ ok: true, endpoint: 'maharashtra-market-callback', ready: true });
});

router.post('/delhi-market-callback', (req, res, next) =>
  handleMarketWebhook('Delhi Market', req, res, next)
);

router.post('/maharashtra-market-callback', (req, res, next) =>
  handleMarketWebhook('Maharashtra Market', req, res, next)
);

module.exports = router;
