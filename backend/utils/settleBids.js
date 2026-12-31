const crypto = require('crypto');
const Bid = require('../models/Bid');
const User = require('../models/User');
const AppSetting = require('../models/AppSetting');
const Transaction = require('../models/Transaction');

const DEFAULT_RATE_MAP = {
  'single digit': 9.5,
  'single digit bulk': 9.5,
  'jodi digit': 95,
  'jodi digit bulk': 95,
  'red bracket': 95,
  'jodi 1–100': 95,
  'jodi 1-100': 95,
  'single panna': 140,
  'single panna bulk': 140,
  'sp motor': 140,
  'double panna': 280,
  'double panna bulk': 280,
  'dp motor': 280,
  'triple panna': 600,
  'triple panna bulk': 600,
  'half sangam': 1000,
  'full sangam': 10000,
};

function isCleanVal(v) {
  return Boolean(v && !String(v).includes('*'));
}

/**
 * Evaluates all Pending bids for a given market & resultDate against the declared result,
 * marks them Win/Loss, and credits winning payouts to user wallets + Passbook.
 */
async function settleBidsForResult({
  marketId,
  marketName,
  resultDate,
  openPanna = '',
  jodi = '',
  closePanna = '',
  fullResult = '',
}) {
  const parts = String(fullResult || '').split('-');
  const openP = (openPanna || (parts.length === 3 ? parts[0] : '')).trim();
  const jodiVal = (jodi || (parts.length === 3 ? parts[1] : parts.length === 1 ? parts[0] : '')).trim();
  const closeP = (closePanna || (parts.length === 3 ? parts[2] : '')).trim();

  const openDigit = jodiVal && jodiVal[0] && jodiVal[0] !== '*' ? jodiVal[0] : '';
  const closeDigit = jodiVal && jodiVal[1] && jodiVal[1] !== '*' ? jodiVal[1] : '';

  const hasOpen = isCleanVal(openP) || Boolean(openDigit);
  const hasClose = isCleanVal(closeP) || Boolean(closeDigit);
  if (!hasOpen && !hasClose) {
    return { settled: 0, winners: 0 };
  }

  const pendingBids = await Bid.find({
    result: 'Pending',
    bidDate: resultDate,
    $or: [
      { marketId },
      { marketName: new RegExp(`^${String(marketName || '').trim()}$`, 'i') },
    ],
  });

  if (!pendingBids.length) {
    return { settled: 0, winners: 0 };
  }

  const settings = await AppSetting.findOne({ key: 'global' }).lean();
  const rateByName = { ...DEFAULT_RATE_MAP };
  if (Array.isArray(settings?.gameRates)) {
    for (const r of settings.gameRates) {
      if (r?.name && Number(r.rate) > 0) {
        rateByName[String(r.name).trim().toLowerCase()] = Number(r.rate);
      }
    }
  }

  let settled = 0;
  let winners = 0;

  for (const bid of pendingBids) {
    const catKey = String(bid.category || '').trim().toLowerCase();
    const bidNum = String(bid.bidNumber || '').trim();
    let canSettle = false;
    let isWin = false;

    if (catKey.includes('single digit')) {
      if (hasOpen && hasClose) {
        canSettle = true;
        isWin = bidNum === openDigit || bidNum === closeDigit;
      } else if (hasOpen && bidNum === openDigit) {
        canSettle = true;
        isWin = true;
      }
    } else if (catKey.includes('jodi') || catKey.includes('red bracket')) {
      if (hasOpen && hasClose && isCleanVal(jodiVal)) {
        canSettle = true;
        isWin = bidNum === jodiVal;
      }
    } else if (catKey.includes('panna') || catKey.includes('motor')) {
      if (hasOpen && hasClose) {
        canSettle = true;
        isWin = bidNum === openP || bidNum === closeP;
      } else if (hasOpen && bidNum === openP) {
        canSettle = true;
        isWin = true;
      }
    } else if (catKey.includes('half sangam')) {
      if (hasOpen && hasClose && isCleanVal(openP) && isCleanVal(closeP)) {
        canSettle = true;
        isWin =
          bidNum === `${openDigit}-${closeP}` ||
          bidNum === `${openP}-${closeDigit}` ||
          bidNum === `${openDigit}/${closeP}` ||
          bidNum === `${openP}/${closeDigit}`;
      }
    } else if (catKey.includes('full sangam')) {
      if (hasOpen && hasClose && isCleanVal(openP) && isCleanVal(closeP)) {
        canSettle = true;
        isWin = bidNum === `${openP}-${closeP}` || bidNum === `${openP}/${closeP}`;
      }
    } else if (hasOpen && hasClose) {
      canSettle = true;
      isWin = bidNum === jodiVal || bidNum === openP || bidNum === closeP;
    }

    if (!canSettle) continue;

    const multiplier = rateByName[catKey] || 9.5;
    const payout = isWin ? Math.round(bid.amount * multiplier * 100) / 100 : 0;

    const updated = await Bid.findOneAndUpdate(
      { _id: bid._id, result: 'Pending' },
      { $set: { result: isWin ? 'Win' : 'Loss', payout } },
      { new: true }
    );
    if (!updated) continue;

    settled += 1;
    if (isWin && payout > 0) {
      winners += 1;
      await User.findByIdAndUpdate(bid.userId, { $inc: { walletBalance: payout } });
      await Transaction.create({
        referenceNo: `WIN${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        userId: bid.userId,
        category: 'Rewards',
        title: `Winning Payout — ${bid.marketName}`,
        subtitle: `${bid.category} (${bid.bidNumber}) • Bid ₹${bid.amount}`,
        amount: payout,
        isCredit: true,
        status: 'Win',
      });
    }
  }

  return { settled, winners };
}

module.exports = { settleBidsForResult };
