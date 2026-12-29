const crypto = require('crypto');
const User = require('../models/User');
const AppSetting = require('../models/AppSetting');
const Transaction = require('../models/Transaction');

/**
 * Credits a percentage deposit bonus to the user's wallet if Admin configured depositBonusPercent > 0.
 */
async function grantDepositBonusIfEligible(userId, depositAmount) {
  const amt = Number(depositAmount) || 0;
  if (!userId || amt <= 0) return null;

  const settings = await AppSetting.findOne({ key: 'global' }).lean();
  const pct = Math.max(0, Number(settings?.depositBonusPercent) || 0);
  if (pct <= 0) return null;

  const bonusAmount = Math.round(((amt * pct) / 100) * 100) / 100;
  if (bonusAmount <= 0) return null;

  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { walletBalance: bonusAmount } },
    { new: true }
  );
  if (!user) return null;

  await Transaction.create({
    referenceNo: `DBON${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    userId,
    category: 'Rewards',
    title: `Deposit Bonus (${pct}%)`,
    subtitle: `Extra ${pct}% bonus on ₹${amt} deposit`,
    amount: bonusAmount,
    isCredit: true,
    status: 'Credited',
  });

  return { bonusAmount, percent: pct };
}

module.exports = { grantDepositBonusIfEligible };
