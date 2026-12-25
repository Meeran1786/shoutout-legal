/** Planning estimates in rupees. Reel, Story and Short prices come from the
 * homepage estimator (data/homepage.json), so both always agree. The figures
 * here add the formats and sizes that it doesn't have. */
export const extraPlatforms = {
  // The homepage prices one Story. A set of three is our estimate at twice that.
  storySetFactor: 2,
  // upGrowth: a YouTube integration costs 2 to 4 times a Reel.
  youtubeVideoFactor: [2, 4]
};

/** Median engagement for all active Instagram creators (IQFluence, Dec 2026)
 * and the usual range quoted for India (upGrowth, Nov 2026). */
export const engagement = [
  { id: 'nano', label: '1K to 10K followers', min: 0, median: 2.85, india: [6, 12] },
  { id: 'micro', label: '10K to 100K followers', min: 10000, median: 0.98, india: [3, 7] },
  { id: 'mid', label: '100K to 500K followers', min: 100000, median: 0.83, india: [1.5, 4] },
  // India's quoted range starts at the median here, so Good starts halfway.
  { id: 'macro', label: 'More than 500K followers', min: 500000, median: 0.82, india: [1.6, 2.5] }
];

export const sources = {
  upgrowth: { name: 'upGrowth, Influencer Marketing Pricing in India 2026', url: 'https://upgrowth.in/influencer-marketing-pricing-india-2026/', date: 'updated 20 November 2026' },
  bosswallah: { name: 'Boss Wallah, Micro Influencer Rates in India', url: 'https://bosswallah.com/blog/brand-collaborations/micro-influencer-rates-in-india-what-to-actually-charge-in-2026/', date: '14 August 2026' },
  iqfluence: { name: 'IQFluence, Instagram engagement rates by follower tier', url: 'https://iqfluence.io/public/industry-reports/what-engagement-rate-is-actually-good-on-instagram-in-2026', date: '13 December 2026' },
  asci: { name: 'ASCI, Guidelines for Influencer Advertising', url: 'https://www.ascionline.in/social/wp-content/uploads/2025/04/ASCI-Influencer-Guidelines.pdf', date: 'April 2025 edition' },
  getcollab: { name: 'GetCollab, Influencer Marketing Platforms in India', url: 'https://getcollab.in/blog/top-influencer-marketing-platforms-india-2025/', date: 'checked by its author on 28 October 2026' },
  qoruz: { name: 'Qoruz Business Suite page', url: 'https://qoruz.com/qoruz-business-suite', date: 'read 25 December 2026' },
  qoruzReview: { name: 'The Influencer Forum, Qoruz review', url: 'https://theinfluencerforum.com/software-review/qoruz/', date: 'undated' },
  wobbShopify: { name: 'Wobb listing on the Shopify App Store', url: 'https://apps.shopify.com/wobb', date: 'read as of 17 November 2026' }
};
