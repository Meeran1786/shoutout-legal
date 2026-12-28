/** Competitor facts. Every claim here must come from a source in rates.mjs.
 * Write "Not published" when we could not confirm something. */
export const comparisons = {
  'shoutout-vs-qoruz': {
    name: 'Qoruz',
    title: 'ShoutOut vs Qoruz: which suits a small business in India?',
    description: 'A plain comparison of ShoutOut and Qoruz for Indian small businesses: pricing, creator discovery, contracts, payments and who each one suits.',
    answer: 'Qoruz is influencer research software: a large database with audience data and campaign reports, sold by subscription. ShoutOut is a marketplace where a small business posts a campaign, agrees terms in chat and pays the creator in rupees, with a 0% platform fee at launch. Choose Qoruz for research at scale, and ShoutOut for hiring a few creators directly.',
    rows: {
      kind: 'Influencer search, analytics and reporting software, with managed campaigns',
      price: 'Free plan with limited credits. Paid plans are quoted on a demo call. One review site lists US$333.89 a month, billed yearly.',
      fee: 'Not published',
      pay: 'Not published',
      contract: 'Not published',
      tax: 'Not published',
      language: 'Filters by category, location and follower range are listed. A content-language filter is not mentioned on the pages we read.',
      size: 'More than 3 lakh creator profiles',
      access: 'Web'
    },
    them: ['You plan many campaigns a year and need audience data, fake-follower checks and competitor research.', 'You are an agency that reports to clients.', 'You need a very large database to search.'],
    sources: ['qoruz', 'qoruzReview', 'getcollab']
  },
  'shoutout-vs-wobb': {
    name: 'Wobb',
    title: 'ShoutOut vs Wobb: which suits a small business in India?',
    description: 'A plain comparison of ShoutOut and Wobb for Indian small businesses: barter or paid campaigns, pricing, contracts, payments and who each one suits.',
    answer: 'Wobb is best known for barter campaigns, where many creators receive a product in exchange for posts, and its paid plans start at US$99 a month. ShoutOut is built for paid work agreed one creator at a time, in rupees, with a 0% platform fee at launch. Choose Wobb for product seeding, and ShoutOut for paid local campaigns.',
    rows: {
      kind: 'Campaign software focused on barter, with creator search and a managed service',
      price: 'US$99, US$299 or US$499 a month on the Shopify App Store, with a 14-day trial. A free tier with one active campaign is also reported.',
      fee: 'Its managed service is reported to take 10% of influencer payouts',
      pay: 'Creators are paid through Wobb after deliverables are approved, as reported by GetCollab',
      contract: 'Not published',
      tax: 'Not published',
      language: 'Its Shopify app is listed in English only. A content-language filter is not mentioned on the pages we read.',
      size: 'More than 40 crore profiles worldwide, according to its Shopify listing',
      access: 'Web and a Shopify app'
    },
    them: ['You want to send products to many creators instead of paying cash.', 'You run a Shopify store and want shipping linked to campaigns.', 'You need a global creator database.'],
    sources: ['wobbShopify', 'getcollab']
  }
};

/** The guide's shortlist, from the GetCollab comparison unless noted. */
export const guide = [
  { name: 'ShoutOut', type: 'Marketplace app', price: '0% platform fee at launch, no subscription', fits: 'Local shops, cafés, clinics and small D2C brands hiring a few creators directly' },
  { name: 'GetCollab', type: 'Self-serve software', price: '₹999 a month, no cut of creator fees', fits: 'D2C brands running campaigns in-house' },
  { name: 'Wobb', type: 'Software and managed service', price: 'From US$99 a month, with a limited free tier', fits: 'Barter and product seeding with many creators' },
  { name: 'Qoruz', type: 'Research software and managed campaigns', price: 'Limited free plan, then quoted on a demo call', fits: 'Agencies and larger teams that need data' },
  { name: 'Kofluence', type: 'Platform and managed campaigns', price: 'Not published', fits: 'App and performance marketers' },
  { name: 'PulpKey', type: 'Managed agency', price: 'From about ₹10 lakh for Instagram and YouTube campaigns', fits: 'Larger brands that want everything done for them' }
];
