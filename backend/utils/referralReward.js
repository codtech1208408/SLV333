const crypto = require('crypto');
const User = require('../models/User');
const AppSetting = require('../models/AppSetting');
const Transaction = require('../models/Transaction');

/**
 * Credits the referrer's wallet once when a referred user completes their first coin purchase.
 */
async function grantReferralRewardIfEligible(referredUserId) {
  if (!referredUserId) return null;

  const referredUser = await User.findOneAndUpdate(
    {
      _id: referredUserId,
      referredBy: { $ne: null },
      referralRewardGranted: { $ne: true },
    },
    { $set: { referralRewardGranted: true } },
    { new: true }
  );

  if (!referredUser || !referredUser.referredBy) return null;

  const settings = await AppSetting.findOne({ key: 'global' }).lean();
  const bonusAmount = Math.max(0, Number(settings?.referralBonusAmount) || 0);
  if (bonusAmount <= 0) return null;

  const referrer = await User.findByIdAndUpdate(
    referredUser.referredBy,
    { $inc: { walletBalance: bonusAmount, referralEarnings: bonusAmount } },
    { new: true }
  );
  if (!referrer) return null;

  await Transaction.create({
    referenceNo: `REF${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    userId: referrer._id,
    category: 'Rewards',
    title: 'Referral Reward',
    subtitle: `Friend first coin purchase (${referredUser.fullName || referredUser.phone})`,
    amount: bonusAmount,
    isCredit: true,
    status: 'Credited',
  });

  return { referrerId: referrer._id, bonusAmount };
}

module.exports = { grantReferralRewardIfEligible };
