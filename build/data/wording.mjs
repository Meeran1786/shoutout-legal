/** Everything the pages say about money, in one place, so it can only claim
 * what is switched on (see config.json). */
export function wording({ escrowLive, tdsLive }) {
  return {
    payShort: escrowLive ? 'UPI escrow' : 'pay after you approve the work',
    payLong: escrowLive
      ? 'You add money by UPI, lock the agreed amount in ShoutOut escrow, and it is released to the creator when you approve the work.'
      : 'You add money by UPI through Razorpay, agree the terms in chat, and the creator is paid when you approve the work.',
    payRow: escrowLive
      ? 'In rupees by UPI, card or net banking. The agreed amount is locked in escrow and released when you approve the work.'
      : 'In rupees by UPI, card or net banking through Razorpay. The creator is paid after you approve the work.',
    taxRow: tdsLive
      ? 'Downloadable invoices with your GSTIN, and TDS worked out on creator payouts'
      : 'Downloadable invoices with your GSTIN. TDS is not deducted for you yet, so ask your accountant.',
    safeAnswer: escrowLive
      ? 'Agree the deliverables, price and deadline in writing, then keep the money in escrow until the work is approved. On ShoutOut you add money by UPI, lock the agreed amount before the creator starts, and release it when you approve the post. If something goes wrong, either side can ask ShoutOut to review it.'
      : 'Agree the deliverables, price and deadline in writing, and avoid paying the full amount to a personal UPI ID before any work is done. On ShoutOut you add money by UPI through Razorpay, both sides accept the terms in chat and get a one-page agreement, and the creator is paid after you approve the work. ShoutOut does not hold payments in escrow today.'
  };
}

export function faqs(say) {
  return {
    cost: {
      q: 'How much does it cost to hire a micro-influencer in Hyderabad or India?',
      a: 'As a planning estimate, a creator with 1,000 to 10,000 followers charges about ₹1,000 to ₹5,000 for one Instagram Reel, and one with 10,000 to 100,000 followers charges about ₹5,000 to ₹25,000. Hyderabad is in line with other large Indian cities. Creators set their own prices, and beauty, fashion and tech usually cost more.'
    },
    zero: {
      q: 'Which Indian influencer marketing app charges 0% commission?',
      a: 'ShoutOut charges brands and creators a 0% platform fee at launch, with no subscription. The brand pays the price agreed with the creator, and the creator can withdraw it to a bank account or UPI ID. Some other Indian tools also take no cut of creator fees but charge a monthly subscription, so compare the total cost.'
    },
    safe: { q: 'How can Indian brands pay influencers safely using UPI escrow?', a: say.safeAnswer },
    creators: {
      q: 'How do micro-influencers in India get paid brand deals without an agency?',
      a: 'Set a clear niche and city, publish a simple rate card, and apply directly to campaigns on a marketplace. On ShoutOut, creators build a free profile, apply to campaigns or receive invitations, agree the terms in chat, and withdraw what they earn. There is no agency in between and a 0% platform fee at launch.'
    }
  };
}
