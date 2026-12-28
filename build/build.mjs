/**
 * Builds the search pages of shout-out.me: the creator directory, comparisons,
 * guide and free tools, plus sitemap.xml, robots.txt and llms.txt. It also adds
 * the search tags, structured data and FAQs to the hand-written pages, between
 * `build:` comments, so running it twice changes nothing.
 *
 *   node build/build.mjs            uses the creator counts in data/live-counts.json
 *   node build/build.mjs --live     asks the server for the counts first
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cities, niches } from './data/places.mjs';
import { comparisons, guide } from './data/compare.mjs';
import { engagement, extraPlatforms, sources } from './data/rates.mjs';
import { faqs, wording } from './data/wording.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(join(here, 'config.json'), 'utf8'));
const site = join(here, '..', config.siteDir);
const url = (path) => config.siteUrl + path;
const say = wording(config);
const faq = faqs(say);
const estimator = JSON.parse(readFileSync(join(site, 'data/homepage.json'), 'utf8')).estimator;

const PLAY = 'https://play.google.com/store/apps/details?id=com.maqsusi.shoutout';
const COMPANY = 'LABYRINTHGLOBALSOLS INDIA PRIVATE LIMITED';

// ---------------------------------------------------------------- helpers

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rupees = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const list = (words, joiner = 'and') =>
  words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${joiner} ${words.at(-1)}`;
/** Same rounding as assets/home.js, so an estimate doesn't look exact. */
const tidy = (n) => {
  const step = n >= 10000 ? 1000 : n >= 2000 ? 500 : 100;
  return Math.max(step, Math.round(n / step) * step);
};
const range = ([low, high], factor = 1) => `${rupees(tidy(low * factor))} to ${rupees(tidy(high * factor))}`;
const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
const source = (id) =>
  `<a href="${esc(sources[id].url)}" rel="nofollow noopener">${esc(sources[id].name)}</a> (${esc(sources[id].date)})`;
const readableDate = new Date(config.updated + 'T00:00:00Z').toLocaleDateString('en-IN', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
});

// -------------------------------------------------------- structured data

const organization = {
  '@type': 'Organization',
  '@id': url('/#organization'),
  name: 'ShoutOut',
  legalName: COMPANY,
  parentOrganization: { '@type': 'Organization', name: COMPANY },
  url: url('/'),
  logo: url('/assets/logo-512.png'),
  email: 'hello@shout-out.me',
  address: {
    '@type': 'PostalAddress',
    streetAddress: "16-2-664/1, Yonus Plaza, 2nd Floor, Government Printing Press Rd, above Khurana's, Judges Colony, Malakpet",
    addressLocality: 'Hyderabad',
    addressRegion: 'Telangana',
    postalCode: '500024',
    addressCountry: 'IN'
  },
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'customer support', email: 'support@shout-out.me', areaServed: 'IN' },
    { '@type': 'ContactPoint', contactType: 'sales', email: 'hello@shout-out.me', areaServed: 'IN' }
  ]
};
const software = {
  '@type': 'SoftwareApplication',
  name: 'ShoutOut',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Android, Web',
  url: url('/app/'),
  downloadUrl: PLAY,
  installUrl: PLAY,
  description: `A marketplace where Indian businesses hire micro-creators and ${config.escrowLive ? 'pay through UPI escrow' : 'pay in rupees after they approve the work'}.`,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR', description: 'Platform fee at launch' },
  publisher: { '@id': url('/#organization') }
};
const faqSchema = (items) => ({
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
});
const breadcrumbs = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(path) }))
});
const jsonLd = (graph) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

// ---------------------------------------------------------- page template

const home = readFileSync(join(site, 'index.html'), 'utf8');
const between = (text, start, end) => text.slice(text.indexOf(start), text.indexOf(end) + end.length);
const header = between(home, '<header class="site">', '</header>');
const footer = () => between(readFileSync(join(site, 'index.html'), 'utf8'), '<footer class="site">', '</footer>');

const pages = []; // { path, index }

function searchTags({ title, description, path, index = true, schema }) {
  return `<link rel="canonical" href="${url(path)}">${index ? '' : '<meta name="robots" content="noindex, follow">'}
<meta property="og:type" content="website"><meta property="og:site_name" content="ShoutOut"><meta property="og:locale" content="en_IN"><meta property="og:url" content="${url(path)}">
<meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${url('/assets/og-image.png')}">
${jsonLd(schema)}`;
}

function page({ path, title, description, trail, body, schema = [], scripts = [], index = true }) {
  const fullTitle = `${title} · ShoutOut`;
  const crumbs = [['Home', '/'], ...trail];
  const html = `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}">
<link rel="icon" type="image/png" href="/assets/logo-64.png"><meta name="theme-color" content="#2952AB"><link rel="apple-touch-icon" href="/assets/logo-180.png">
<meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${url('/assets/og-image.png')}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
${searchTags({ title: fullTitle, description, path, index, schema: [organization, breadcrumbs(crumbs), ...schema] })}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css"></head>
<body>${header}
<main>
<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb">${crumbs
    .map(([name, href], i) => (i === crumbs.length - 1 ? `<span aria-current="page">${esc(name)}</span>` : link(href, name)))
    .join(' <span aria-hidden="true">/</span> ')}</nav></div>
${body}
</main>
${footer()}
${scripts.map((s) => `<script src="${s}" defer></script>`).join('\n')}</body></html>
`;
  const file = join(site, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  pages.push({ path, index });
}

const intro = (h1, answer, extra = '') =>
  `<section class="intro"><div class="wrap narrow"><h1>${esc(h1)}</h1><p class="answer">${esc(answer)}</p>${extra}</div></section>`;
const section = (title, inner, { soft = false, lead = '', narrow = false } = {}) =>
  `<section class="tight${soft ? ' soft' : ''}"><div class="wrap${narrow ? ' narrow' : ''}"><h2>${esc(title)}</h2>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}${inner}</div></section>`;
const faqBlock = (items) =>
  `<div class="faq">${items.map(({ q, a }) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
const chips = (items) => `<ul class="chips">${items.map(([href, text]) => `<li>${link(href, text)}</li>`).join('')}</ul>`;
const cta = (title, text, buttons) =>
  `<section class="tight"><div class="wrap"><div class="cta"><h2>${esc(title)}</h2><p>${esc(text)}</p><div class="ctas">${buttons
    .map(([href, label], i) => `<a class="btn ${i ? 'ghost' : 'primary'}" href="${esc(href)}">${esc(label)}</a>`)
    .join('')}</div></div></div></section>`;
const table = (head, rows) =>
  `<div class="scroll"><table><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`)
    .join('')}</tbody></table></div>`;

// -------------------------------------------------------- /influencers

const SAMPLE_NAMES = ['Ananya R.', 'Imran S.', 'Kavya M.', 'Rohit D.', 'Sana F.', 'Arjun P.', 'Meera J.', 'Nikhil B.', 'Priya L.', 'Zoya H.', 'Varun T.', 'Isha G.'];

/** Made-up profiles that show what a card looks like. Every one carries a
 * "Sample" label, and real creators replace them all (assets/directory.js). */
function sampleCards(cityId, nicheIds) {
  const city = cities[cityId];
  const seed = Object.keys(cities).indexOf(cityId) * 5 + Object.keys(niches).indexOf(nicheIds[0]) * 7;
  return Array.from({ length: 6 }, (_, i) => {
    const niche = niches[nicheIds[i % nicheIds.length]];
    const name = SAMPLE_NAMES[(seed + i) % SAMPLE_NAMES.length];
    const small = i % 3 !== 2;
    const base = small ? 1200 + ((seed + i) % 5) * 500 : 6000 + ((seed + i) % 4) * 1500;
    const facts = [
      [small ? '1K to 10K' : '10K to 100K', 'followers'],
      [((small ? 4.6 : 2.7) + ((seed + i * 3) % 7) / 5).toFixed(1) + '%', 'engagement'],
      [rupees(tidy(base * niche.factor)), 'starting rate']
    ];
    const languages = [city.languages[i % 2], 'English'].filter((l, j, all) => all.indexOf(l) === j);
    return `<article class="card creator"><div class="creator-head"><span class="creator-photo" aria-hidden="true">${name
      .split(' ')
      .map((p) => p[0])
      .join('')}</span><div><h3>${name}</h3><p class="muted small">${niche.name} · ${city.name}</p></div><span class="sample-tag">Sample</span></div>
<p class="small creator-langs">${languages.join(', ')}</p>
<dl class="facts">${facts.map(([v, k]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<div class="creator-actions"><a class="btn solid" href="/app/">Invite Creator</a><a class="btn line" href="/app/">View Full Profile</a></div></article>`;
  }).join('\n');
}

const creatorSection = (title, cityId, nicheId) =>
  section(
    title,
    `<p class="sample" data-sample-note>Sample profiles, shown to illustrate what you'll see in ShoutOut. They are not real people.</p>
<div class="grid3" data-directory data-api="${esc(config.apiUrl)}" data-city="${cityId ?? ''}" data-niche="${nicheId ?? ''}">${sampleCards(
      cityId ?? 'hyderabad',
      nicheId ? [nicheId] : Object.keys(niches)
    )}</div>
<p class="muted small after">Sign up free to invite a creator or see a full profile. Creators choose whether they appear here, and engagement is the figure they gave us.</p>`,
    { soft: true }
  );

const reel = estimator.platforms.INSTAGRAM_REELS;
const rateTable = (factor) =>
  table(
    ['Format', 'Micro (1K to 10K)', 'Small (10K to 100K)', 'Mid-tier (100K to 500K)'],
    Object.values(estimator.platforms).map((p) => [p.label, range(p.micro.price, factor), range(p.small.price, factor), range(p.mid.price, factor)])
  ) +
  `<p class="muted small">Planning estimates for one post in a large Indian city, not quotes. Creators set their own prices. We set these ranges after comparing published guides such as ${source('upgrowth')} and ${source('bosswallah')}. Try the ${link('/tools/influencer-rate-card-calculator/', 'rate calculator')} for other sizes and cities.</p>`;

const feeFaq = {
  q: 'Does ShoutOut take a commission?',
  a: 'No. The platform fee is 0% for brands and creators at launch, and there is no subscription. You pay the price you agree with the creator.'
};

function cityNichePage(cityId, nicheId, index) {
  const city = cities[cityId];
  const niche = niches[nicheId];
  const from = rupees(tidy(reel.micro.price[0] * niche.factor));
  const path = `/influencers/${cityId}/${nicheId}/`;
  const title = `Hire ${niche.people} in ${city.name}`;
  const answer = `Hire ${niche.people} in ${city.name} from about ${from} per Reel, with a 0% platform fee at launch. Creators with 1,000 to 10,000 followers usually suit ${niche.buyers}, because their audience is local. On ShoutOut you invite them, agree terms in chat and ${config.escrowLive ? 'pay through UPI escrow' : 'pay by UPI after approving the work'}.`;
  const questions = [
    {
      q: `How much does it cost to hire ${niche.people} in ${city.name}?`,
      a: `As a planning estimate, expect ${range(reel.micro.price, niche.factor)} for one Reel from a creator with 1,000 to 10,000 followers, and ${range(reel.small.price, niche.factor)} with 10,000 to 100,000 followers. Creators set their own prices.`
    },
    {
      q: `Which language should ${niche.people} in ${city.name} use?`,
      a: `${list(city.languages)} are the main choices. Pick the language your customers use at home for neighbourhood reach. On ShoutOut you can filter creators by content language.`
    },
    feeFaq
  ];
  page({
    path, title, index,
    description: `Find ${niche.people} in ${city.name} from about ${from} per Reel. Typical rates, a sample brief, and ${say.payShort}. 0% platform fee at launch.`,
    trail: [['Creators', '/influencers/'], [city.name, `/influencers/${cityId}/`], [niche.name, path]],
    schema: [faqSchema(questions)],
    scripts: ['/assets/directory.js'],
    body: [
      intro(title, answer),
      creatorSection(`${niche.name} creators in ${city.name}`, cityId, nicheId),
      section(`What works for ${niche.name.toLowerCase()} in ${city.name}`, `<p>${esc(city.local[nicheId])}</p><div class="grid2"><div class="card"><h3>A brief you can copy</h3><p>${esc(niche.brief)}</p></div><div class="card"><h3>What to check first</h3><p>${esc(niche.check)}</p></div></div>`),
      section('Typical rates', rateTable(niche.factor), { soft: true }),
      section('Questions', faqBlock(questions), { narrow: true }),
      section('Keep looking', `<h3 class="sub">More creators in ${city.name}</h3>${chips(niche.near.map((n) => [`/influencers/${cityId}/${n}/`, `${niches[n].name} in ${city.name}`]))}<h3 class="sub">${niche.name} creators in other cities</h3>${chips(city.near.map((c) => [`/influencers/${c}/${nicheId}/`, `${niche.name} in ${cities[c].name}`]))}`, { soft: true }),
      cta(`Find your ${niche.name.toLowerCase()} creator`, 'Post a campaign or invite creators yourself. It is free to join.', [['/app/', 'Open the Brand Web App'], [PLAY, 'Download on Google Play']])
    ].join('\n')
  });
}

function cityPage(cityId, index) {
  const city = cities[cityId];
  const path = `/influencers/${cityId}/`;
  const title = `Hire micro-influencers in ${city.name}`;
  const answer = `Micro-influencers in ${city.name} charge from about ${rupees(reel.micro.price[0])} per Reel, depending on niche and audience size. ShoutOut helps local businesses find creators who post in ${list(city.languages.slice(0, 3), 'or')}, agree the terms in chat and ${config.escrowLive ? 'pay through UPI escrow' : 'pay by UPI once the work is approved'}, with a 0% platform fee at launch.`;
  const questions = [
    { q: `How much do micro-influencers in ${city.name} charge?`, a: `As a planning estimate, one Reel costs ${range(reel.micro.price)} from a creator with 1,000 to 10,000 followers and ${range(reel.small.price)} with 10,000 to 100,000. Beauty, fashion and tech usually cost more.` },
    { q: `Which areas of ${city.name} can I reach?`, a: `Creators often work around ${city.areas}. Ask for a screenshot of their audience by city before you agree a price, because followers can be spread across India.` },
    feeFaq
  ];
  page({
    path, title, index,
    description: `Hire micro-influencers in ${city.name} for food, fashion, beauty, tech, fitness and lifestyle. Typical rates in rupees, local tips and a 0% platform fee at launch.`,
    trail: [['Creators', '/influencers/'], [city.name, path]],
    schema: [faqSchema(questions)],
    scripts: ['/assets/directory.js'],
    body: [
      intro(title, answer),
      section(`Choose a niche in ${city.name}`, `<div class="grid3">${Object.entries(niches).map(([id, n]) => `<a class="card pick" href="/influencers/${cityId}/${id}/"><h3>${n.name}</h3><p class="muted small">${esc(city.local[id])}</p></a>`).join('')}</div>`),
      creatorSection(`Creators in ${city.name}`, cityId),
      section('Typical rates', rateTable(1)),
      section('Questions', faqBlock(questions), { narrow: true, soft: true }),
      section('Other cities', chips(Object.keys(cities).filter((c) => c !== cityId).map((c) => [`/influencers/${c}/`, cities[c].name]))),
      cta(`Start a campaign in ${city.name}`, 'Post your brief and budget, and creators will apply.', [['/app/', 'Open the Brand Web App'], [PLAY, 'Download on Google Play']])
    ].join('\n')
  });
}

function directoryHub() {
  const questions = [faq.cost, faq.safe, faq.creators, feeFaq];
  page({
    path: '/influencers/',
    title: 'Find micro-influencers in India by city and niche',
    description: 'Browse micro-influencers in Hyderabad, Mumbai, Bengaluru, Delhi, Pune, Chennai and Kolkata by niche, with typical rates in rupees and a 0% platform fee at launch.',
    trail: [['Creators', '/influencers/']],
    schema: [faqSchema(questions)],
    scripts: ['/assets/directory.js'],
    body: [
      intro('Find micro-influencers in India by city and niche', `ShoutOut lists creators in seven Indian cities across food, fashion, beauty, tech, fitness and lifestyle. Small creators charge from about ${rupees(reel.micro.price[0])} per Reel. You choose who to invite, agree the terms in chat and ${config.escrowLive ? 'pay through UPI escrow' : 'pay by UPI after approving the work'}. The platform fee is 0% at launch.`),
      section('Browse by city', `<div class="grid3">${Object.entries(cities).map(([id, c]) => `<div class="card"><h3>${link(`/influencers/${id}/`, c.name)}</h3><p class="muted small">${esc(list(c.languages))}</p>${chips(Object.entries(niches).map(([n, x]) => [`/influencers/${id}/${n}/`, x.name]))}</div>`).join('')}</div>`),
      creatorSection('Creators on ShoutOut'),
      section('Typical rates', rateTable(1)),
      section('Questions', faqBlock(questions), { narrow: true, soft: true }),
      cta('Are you a creator?', 'Create a free profile, then turn on "Show me on the ShoutOut website" in Edit Profile to appear here.', [[PLAY, 'Download on Google Play'], ['/tools/influencer-rate-card-calculator/', 'Work out your rates']])
    ].join('\n')
  });
}

// ------------------------------------------------- /compare and /guides

const ours = {
  kind: 'Marketplace app for paid creator campaigns, run by you',
  price: '0% platform fee at launch. No subscription and no minimum spend.',
  fee: 'None at launch',
  pay: say.payRow,
  contract: 'A one-page PDF agreement is made automatically when both sides accept the terms',
  tax: say.taxRow,
  language: 'Yes: English, Hindi, Telugu, Tamil, Marathi, Bengali, Kannada, Gujarati and Urdu',
  size: 'New and growing. We do not publish a number yet.',
  access: 'Web app for brands and an Android app. No iPhone app yet.'
};
const rowNames = {
  kind: 'What it is', price: 'Price for brands', fee: 'Cut of creator payments', pay: 'How creators are paid',
  contract: 'Contract', tax: 'GST and TDS', language: 'Content-language filter', size: 'Creators', access: 'Where it works'
};
const sourceList = (ids) =>
  `<p class="muted small">Checked on ${readableDate}. Prices and features change, so confirm them with each company. Sources: ${ids.map(source).join('; ')}. "Not published" means we could not confirm it on the pages listed. Product names belong to their owners, and ShoutOut is not affiliated with them. ShoutOut wrote this page, so weigh it accordingly.</p><p class="small">Spotted a mistake? Write to <a href="mailto:hello@shout-out.me">hello@shout-out.me</a> and we will fix it.</p>`;

function comparisonPage(slug, c) {
  const path = `/compare/${slug}/`;
  const questions = [
    { q: `Is ShoutOut cheaper than ${c.name}?`, a: `ShoutOut has no subscription and a 0% platform fee at launch, so you pay only the creator. ${c.name}: ${c.rows.price} Compare the total for the number of campaigns you plan.` },
    faq.zero,
    faq.safe
  ];
  const other = Object.entries(comparisons).find(([s]) => s !== slug);
  page({
    path, title: c.title, description: c.description,
    trail: [[`ShoutOut vs ${c.name}`, path]],
    schema: [faqSchema(questions)],
    body: [
      intro(c.title, c.answer),
      section('Side by side', table(['', 'ShoutOut', c.name], Object.keys(rowNames).map((k) => [rowNames[k], ours[k], c.rows[k]])) + sourceList(c.sources)),
      section('Which one should you choose?', `<div class="grid2"><div class="card"><h3>Choose ${c.name} if</h3><ul>${c.them.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="card"><h3>Choose ShoutOut if</h3><ul><li>You run a local shop, café, clinic or small D2C brand.</li><li>You want to pay a few creators in rupees, without a subscription or an agency retainer.</li><li>You need creators who post in a regional language.</li></ul></div></div>`, { soft: true }),
      section('Questions', faqBlock(questions), { narrow: true }),
      section('Read next', chips([[`/compare/${other[0]}/`, `ShoutOut vs ${other[1].name}`], ['/guides/best-influencer-marketing-apps-india-small-business/', 'Best influencer marketing apps in India'], ['/influencers/', 'Find creators by city']]), { soft: true }),
      cta('Try it with one creator', 'Post a small campaign and see who applies. There is no platform fee at launch.', [['/app/', 'Open the Brand Web App'], [PLAY, 'Download on Google Play']])
    ].join('\n')
  });
}

function guidePage() {
  const path = '/guides/best-influencer-marketing-apps-india-small-business/';
  const title = 'Best influencer marketing apps in India for small businesses';
  const questions = [faq.zero, faq.cost, faq.safe, {
    q: 'Do I need an agency to run influencer marketing?',
    a: 'Not for a small campaign. Agencies help with large launches and many creators at once, and one Indian agency lists projects from about ₹10 lakh. For a few local creators, you can write the brief, agree the price and approve the posts yourself.'
  }];
  page({
    path, title,
    description: 'How to choose an influencer marketing app in India on a small budget: six options compared by price, type and who they suit, with sources.',
    trail: [['Guide', path]],
    schema: [faqSchema(questions), { '@type': 'Article', headline: title, dateModified: config.updated, author: { '@id': url('/#organization') }, publisher: { '@id': url('/#organization') } }],
    body: [
      intro(title, 'For a small Indian business, the right app depends on what you need. Use a marketplace such as ShoutOut to hire a few creators directly, barter software such as Wobb to send products to many, a research tool such as Qoruz for data, and an agency only when you have a large budget and no time.'),
      section('Six options compared', table(['Name', 'Type', 'Price for brands', 'Suits'], guide.map((g) => [g.name, g.type, g.price, g.fits])) + sourceList(['getcollab', 'wobbShopify', 'qoruz'])),
      section('How to choose', `<ol class="steps"><li><strong>Start with the budget for creators.</strong> If a subscription costs more than the creators, choose an app without one.</li><li><strong>Check where the creators are.</strong> A café needs followers in its own city. Ask for audience location before you agree a price.</li><li><strong>Match the language.</strong> A Telugu or Marathi Reel can do more for a neighbourhood shop than an English one.</li><li><strong>Ask how payment works.</strong> Know when the creator is paid, what happens if the post is late, and whether you get an invoice.</li><li><strong>Get the terms in writing.</strong> List the deliverables, deadline, revisions, usage rights and the paid-partnership label. Our ${link('/tools/free-influencer-contract-generator/', 'free contract generator')} covers these.</li></ol>`, { soft: true, narrow: true }),
      section('Where ShoutOut fits, and where it does not', `<p>${esc(say.payLong)} The platform fee is 0% at launch, both sides get a one-page agreement, and you can filter creators by content language.</p><p>ShoutOut is new. It has fewer creators than the large databases, no iPhone app yet, and no competitor research. If you need those, one of the other options will suit you better.</p>`, { narrow: true }),
      section('Questions', faqBlock(questions), { narrow: true, soft: true }),
      section('Read next', chips([...Object.entries(comparisons).map(([s, c]) => [`/compare/${s}/`, `ShoutOut vs ${c.name}`]), ['/tools/', 'Free tools'], ['/influencers/', 'Find creators by city']])),
      cta('Start with one small campaign', 'Set a budget, post your brief and choose who to work with.', [['/app/', 'Open the Brand Web App'], [PLAY, 'Download on Google Play']])
    ].join('\n')
  });
}

// ------------------------------------------------------------- /tools

const times = ([low, high], factor) => [low * factor, high * factor];
function ratePlatforms() {
  const { INSTAGRAM_REELS, INSTAGRAM_STORY, YOUTUBE_SHORTS } = estimator.platforms;
  const each = (fn) => Object.fromEntries(Object.keys(estimator.tiers).map((t) => [t, fn(t)]));
  const [low, high] = extraPlatforms.youtubeVideoFactor;
  return {
    INSTAGRAM_REELS: { label: 'Instagram Reel', price: each((t) => INSTAGRAM_REELS[t].price) },
    INSTAGRAM_STORY: { label: 'Instagram Story Set (3 Stories)', price: each((t) => times(INSTAGRAM_STORY[t].price, extraPlatforms.storySetFactor)) },
    YOUTUBE_SHORTS: { label: 'YouTube Short', price: each((t) => YOUTUBE_SHORTS[t].price) },
    YOUTUBE_VIDEO: { label: 'YouTube Video (sponsored section)', price: each((t) => [INSTAGRAM_REELS[t].price[0] * low, INSTAGRAM_REELS[t].price[1] * high]) }
  };
}

/** Good starts at India's usual range; Low is under the all-creator median. */
const bands = (b) => [['Low', `below ${b.median}%`], ['Average', `${b.median}% to ${b.india[0]}%`], ['Good', `${b.india[0]}% to ${b.india[1]}%`], ['High', `above ${b.india[1]}%`]];

const field = (label, control, wide = false) => `<label${wide ? ' class="wide"' : ''}>${esc(label)}${control}</label>`;
const number = (name, attrs = '') => `<input name="${name}" type="number" inputmode="numeric" min="0" ${attrs}>`;
const options = (entries) => entries.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
const toolData = (data) => `<script type="application/json" id="tool-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

const toolPages = [
  {
    slug: 'instagram-engagement-calculator',
    name: 'Instagram engagement rate calculator',
    short: 'Check whether a creator’s likes and comments are low, average, good or high for their size.',
    description: 'Free Instagram engagement rate calculator with benchmarks for India. Enter followers, likes and comments to see a rating by follower size. No login.',
    answer: 'Engagement rate is the average likes plus comments on a post, divided by followers, times 100. In India, 3% to 7% is a good range for creators with 10,000 to 100,000 followers. Smaller accounts are usually higher and larger ones lower. Enter the numbers below to rate any public account.',
    steps: ['Add up the likes on the last 10 posts and divide by 10. Do the same for comments.', 'Enter the follower count and both averages.', 'Read the rating for that follower size, and compare a few creators before you choose.'],
    form: `<div class="card est"><form id="engagement">${field('Followers', number('followers', 'required placeholder="8400"'))}${field('Average likes', number('likes', 'required placeholder="420"'))}${field('Average comments', number('comments', 'required placeholder="25"'))}${field('Average views (optional)', number('views', 'placeholder="6000"'))}</form>
<output aria-live="polite"><p class="muted small">Engagement rate</p><strong data-rate>Enter the numbers</strong><p class="muted small">Rating for this size in India</p><strong data-rating>&ndash;</strong><p class="small" data-note></p><a class="btn solid" href="/app/">Hire creators on ShoutOut</a><a class="btn line" href="${PLAY}">List yourself as a creator</a></output></div>`,
    data: () => ({ engagement }),
    extra: () =>
      section('Benchmarks we use', table(['Followers', 'Low', 'Average', 'Good', 'High'], engagement.map((b) => [b.label, ...bands(b).map(([, t]) => t)])) + `<p class="muted small">Low is below the median of all active Instagram creators worldwide, from ${source('iqfluence')}. Good is the usual range quoted for Indian creators, from ${source('upgrowth')}. For accounts above 500K we start Good at the middle of that range. These are guides, not rules. Accounts under 1,000 followers are rated with the smallest size.</p>`, { soft: true }),
    faqs: [
      { q: 'What is a good engagement rate on Instagram in India?', a: 'About 6% to 12% for 1,000 to 10,000 followers, 3% to 7% for 10,000 to 100,000, and 1.5% to 4% for 100,000 to 500,000. These are ranges quoted by an Indian agency in 2026. Worldwide medians are lower.' },
      { q: 'Can a high engagement rate be fake?', a: 'Yes. Read the comments. Short, repeated or unrelated comments, or likes that jump on some posts only, can mean bought engagement. Ask the creator for a screenshot of their Instagram insights.' }
    ]
  },
  {
    slug: 'influencer-rate-card-calculator',
    name: 'Influencer rate card calculator',
    short: 'Get a fair price range in rupees by platform, audience size, niche and city.',
    description: 'Free influencer rate calculator for India. Get a fair price range in rupees for Reels, Stories, Shorts and YouTube videos by followers, niche and city.',
    answer: `A creator in a large Indian city with 1,000 to 10,000 followers charges roughly ${range(reel.micro.price)} for one Instagram Reel, and one with 10,000 to 100,000 followers roughly ${range(reel.small.price)}. Niche, city and usage rights move the price. Choose the options below for an estimate you can start a conversation with.`,
    steps: ['Choose the platform and follower size.', 'Choose the niche and the type of city.', 'Use the range as a starting point. Add more for paid-ad rights, exclusivity or a tight deadline.'],
    form: () => `<div class="card est"><form id="rates">${field('Platform', `<select name="platform">${options(Object.entries(ratePlatforms()).map(([k, p]) => [k, p.label]))}</select>`)}${field('Follower size', `<select name="tier">${options(Object.entries(estimator.tiers))}</select>`)}${field('Niche', `<select name="niche">${options(Object.entries(niches).map(([k, n]) => [k, n.name]))}</select>`)}${field('City', `<select name="city">${options(Object.entries(estimator.cities).map(([k, c]) => [k, c.label]))}</select>`)}</form>
<output aria-live="polite"><p class="muted small">Estimated fair range for one</p><strong data-range></strong><p class="small">An estimate, not a quote. Creators set their own prices.</p><a class="btn solid" data-campaign href="/app/">Create a campaign with this budget</a><a class="btn line" href="${PLAY}">Build your creator rate card</a></output></div>`,
    data: () => ({ platforms: ratePlatforms(), niches: Object.fromEntries(Object.entries(niches).map(([k, n]) => [k, n.factor])), cities: Object.fromEntries(Object.entries(estimator.cities).map(([k, c]) => [k, c.priceFactor])) }),
    extra: () =>
      section('How we work it out', `<p>We start from a price range for each format and follower size in a large city, then adjust for niche and city. Published Indian guides agree on the direction: beauty, fashion and tech cost more than food or fitness, and a YouTube video costs two to four times a Reel. The exact adjustments are our own estimates.</p><p class="muted small">Compared with ${source('upgrowth')} and ${source('bosswallah')}. We will replace these with real ShoutOut prices when there are enough campaigns.</p>`, { soft: true, narrow: true }),
    faqs: [faq.cost, { q: 'Do usage rights change the price?', a: 'Yes. Permission to run the post as an ad is usually charged on top. One 2026 Indian guide puts brand repost rights at 25% to 40% extra and paid-ad whitelisting at 60% to 120% extra.' }]
  },
  {
    slug: 'free-influencer-contract-generator',
    name: 'Free influencer contract generator',
    short: 'Make a one-page agreement for a brand deal and download it as a PDF.',
    description: 'Free influencer contract generator for India. Fill in seven details and download a one-page PDF with usage rights, revisions and the ASCI disclosure. No login.',
    answer: 'An influencer agreement should name both sides, the deliverables, the price in rupees, the deadline, the number of revisions, how the content may be used and how the paid partnership is disclosed. Fill in the details below to download a one-page PDF. Nothing you type leaves your browser.',
    steps: ['Enter the brand, the creator and what will be delivered.', 'Set the rate, timeline, revisions and usage rights.', 'Download the PDF, read it together and have both sides sign.'],
    form: `<div class="card est contract"><form id="contract">${field('Brand name', '<input name="brand" required maxlength="80" autocomplete="organization">')}${field('Creator name', '<input name="creator" required maxlength="80">')}${field('Deliverables', '<textarea name="deliverables" required maxlength="500" rows="3" placeholder="1 Instagram Reel and 2 Stories"></textarea>', true)}${field('Rate (₹)', number('rate', 'required min="1" max="100000000" placeholder="5000"'))}${field('Timeline (days)', number('days', 'required min="1" max="365" placeholder="10"'))}${field('Usage rights', `<select name="usage">${options([['organic', 'Organic social only'], ['paid', 'Paid ads and whitelisting']])}</select>`)}${field('Free revisions', number('revisions', 'required max="10" value="1"'))}<p class="form-error wide" role="alert" hidden></p><button class="btn solid wide" type="submit">Download PDF</button></form>
<output><p class="muted small">What the agreement covers</p><ul><li>Deliverables, rate and deadline</li><li>Revisions and content usage</li><li>ASCI paid-partnership label</li><li>Payment, cancellation and disputes</li><li>Space for both signatures</li></ul><p class="small">On ShoutOut this agreement is made for you when both sides accept the terms${config.escrowLive ? ', and the payment is protected in escrow' : ', and the creator is paid after you approve the work'}.</p><a class="btn solid" href="/app/">Run the campaign on ShoutOut</a></output></div>`,
    extra: () =>
      section('Before you sign', `<p>This is a general template, not legal advice. For large amounts, exclusivity or regulated products such as health and finance, ask a lawyer. The label wording follows ${source('asci')}.</p>`, { soft: true, narrow: true }),
    faqs: [
      { q: 'Is a simple influencer contract valid in India?', a: 'A clear written agreement that both sides accept can be a valid contract under Indian law, and email or electronic acceptance can count. Stamp duty rules differ by state. This template is a starting point, so ask a lawyer about anything important.' },
      { q: 'Which label should a paid post carry in India?', a: 'ASCI accepts labels such as "Ad", "Sponsored", "Collaboration" and "Partnership", plus Instagram’s "Paid Partnership" tag and YouTube’s "Includes Paid Promotion" tag. The label must be easy to see without tapping "more", even if you also use the platform’s own tool.' }
    ]
  }
];

function toolsSection() {
  for (const t of toolPages) {
    const path = `/tools/${t.slug}/`;
    page({
      path, title: t.name, description: t.description,
      trail: [['Free tools', '/tools/'], [t.name, path]],
      schema: [
        { '@type': 'WebApplication', name: t.name, url: url(path), description: t.short, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, publisher: { '@id': url('/#organization') } },
        { '@type': 'HowTo', name: `How to use the ${t.name.toLowerCase().replace(/^instagram/, 'Instagram')}`, step: t.steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text })) },
        faqSchema(t.faqs)
      ],
      scripts: ['/assets/tools.js'],
      body: [
        intro(t.name, t.answer),
        `<section class="tight tool"><div class="wrap">${typeof t.form === 'function' ? t.form() : t.form}${t.data ? toolData(t.data()) : ''}<noscript><p>Please turn on JavaScript to use this tool.</p></noscript></div></section>`,
        section('How to use it', `<ol class="steps">${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`, { narrow: true }),
        t.extra(),
        section('Questions', faqBlock(t.faqs), { narrow: true }),
        section('More free tools', chips(toolPages.filter((o) => o !== t).map((o) => [`/tools/${o.slug}/`, o.name])), { soft: true })
      ].join('\n')
    });
  }
  page({
    path: '/tools/',
    title: 'Free influencer marketing tools for India',
    description: 'Free tools for Indian brands and creators: an Instagram engagement calculator, a rate card calculator in rupees and a one-page contract generator. No login.',
    trail: [['Free tools', '/tools/']],
    body: [
      intro('Free influencer marketing tools for India', 'Three free tools for brands and creators in India. Check whether a creator’s engagement is healthy, work out a fair price in rupees, and make a one-page agreement as a PDF. They work in your browser, need no login, and do not send what you type to anyone.'),
      section('Choose a tool', `<div class="grid3">${toolPages.map((t) => `<a class="card pick" href="/tools/${t.slug}/"><h3>${esc(t.name)}</h3><p class="muted">${esc(t.short)}</p></a>`).join('')}</div>`),
      cta('Ready to work together?', 'Post a campaign, or create a free creator profile.', [['/app/', 'Open the Brand Web App'], [PLAY, 'Download on Google Play']])
    ].join('\n')
  });
}

// ------------------------------------------------- hand-written pages

/** Replaces what is between the two comments, or adds it before `anchor`. */
function inject(html, name, content, anchor) {
  const open = `<!-- build:${name} -->`;
  const close = `<!-- /build:${name} -->`;
  const block = `${open}\n${content}\n${close}`;
  if (html.includes(open)) return html.slice(0, html.indexOf(open)) + block + html.slice(html.indexOf(close) + close.length);
  const at = html.indexOf(anchor);
  if (at < 0) throw new Error(`No "${anchor}" to add ${name} before`);
  return html.slice(0, at) + block + '\n' + html.slice(at);
}

const footerLinks = `<div><h4>Explore</h4><a href="/influencers/">Find creators by city</a><a href="/tools/">Free tools</a><a href="/guides/best-influencer-marketing-apps-india-small-business/">Choosing an app</a><a href="/compare/shoutout-vs-qoruz/">ShoutOut vs Qoruz</a><a href="/compare/shoutout-vs-wobb/">ShoutOut vs Wobb</a></div>`;

/** folder: the page search engines should list, when two pages are the same. */
const handWritten = {
  '': '/', about: '/about/', team: '/team/', contact: '/contact/', 'contact-us': '/contact/', support: '/support/', pricing: '/pricing/',
  privacy: '/privacy/', terms: '/terms/', 'terms-and-conditions': '/terms/', 'refund-policy': '/refund-policy/',
  'cancellation-and-refunds': '/refund-policy/', 'delivery-policy': '/delivery-policy/', 'shipping-policy': '/delivery-policy/', 'delete-account': '/delete-account/'
};

function updateHandWritten() {
  for (const [folder, canonical] of Object.entries(handWritten)) {
    const file = join(site, folder, 'index.html');
    let html = readFileSync(file, 'utf8');
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="(.*?)">/)[1];
    const questions = folder === '' ? Object.values(faq) : folder === 'pricing' ? [faq.zero, faq.cost, faq.safe] : [];
    const schema = [organization];
    if (folder === '' || folder === 'pricing') schema.push(software);
    if (questions.length) schema.push(faqSchema(questions));
    const unescaped = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    html = inject(html, 'search', searchTags({ title: unescaped(title), description: unescaped(description), path: canonical, schema }), '<link rel="preconnect"');
    html = inject(html, 'footer', footerLinks, '</div>\n<p class="legal">');
    if (folder === '') {
      html = inject(html, 'faq', `<section class="soft"><div class="wrap narrow"><h2>Questions people ask</h2>${faqBlock(questions)}</div></section>`, '<section><div class="wrap"><div class="cta">');
    } else if (folder === 'pricing') {
      html = inject(html, 'faq', `<h2>Questions people ask</h2>${faqBlock(questions)}`, '</div></main>');
    }
    html = inject(html, 'style', `<style>${sharedCss}</style>`, '</head>');
    writeFileSync(file, html);
    if (canonical === (folder ? `/${folder}/` : '/')) pages.push({ path: canonical, index: true });
  }
  // The "not found" page shows the homepage, and must not be listed itself.
  writeFileSync(join(site, '404.html'), readFileSync(join(site, 'index.html'), 'utf8').replace('<meta property="og:type"', '<meta name="robots" content="noindex"><meta property="og:type"'));
}

// ---------------------------------------------------------- site files

const extraCss = readFileSync(join(here, 'data/extra.css'), 'utf8');
const sharedCss = extraCss.match(/\/\* shared.*\*\/([\s\S]*?)\/\* end shared \*\//)[1].trim();

function siteFiles() {
  const base = between(home, '<style>', '</style>').replace(/<\/?style>/g, '');
  writeFileSync(join(site, 'assets/site.css'), `/* Made by build/build.mjs from index.html and build/data/extra.css. */\n${base.trim()}\n${extraCss}`);

  const listed = pages.filter((p) => p.index).map((p) => p.path).sort();
  writeFileSync(join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((p) => `<url><loc>${url(p)}</loc><lastmod>${config.updated}</lastmod></url>`).join('\n')}
</urlset>
`);

  // /app/ itself stays readable so crawlers can see its noindex tag.
  const rules = 'Allow: /\nDisallow: /app/\nAllow: /app/$\nDisallow: /r/\n';
  const ai = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended'];
  writeFileSync(join(site, 'robots.txt'), `# Search engines\nUser-agent: *\n${rules}\n# AI assistants may read and cite the public pages\n${ai.map((a) => `User-agent: ${a}`).join('\n')}\n${rules}\nSitemap: ${url('/sitemap.xml')}\n`);

  const item = (path, name, note) => `- [${name}](${url(path)}): ${note}`;
  writeFileSync(join(site, 'llms.txt'), `# ShoutOut

> ShoutOut is an Indian marketplace where small businesses hire micro-creators directly. The platform fee is 0% at launch, prices are in rupees, and there is no subscription or agency retainer. It is run by ${COMPANY}, Hyderabad.

Key facts, checked ${readableDate}:

- For brands: cafés, clinics, local shops and D2C brands. They use the web app at ${url('/app/')} or the Android app.
- For creators: free profile, apply to campaigns, withdraw earnings to a bank account or UPI ID. Android app only. There is no iPhone app yet.
- Payment: ${say.payLong}${config.escrowLive ? '' : ' ShoutOut does not hold payments in escrow today.'}
- Contracts: a one-page PDF agreement is made when both sides accept the terms, including revisions, usage rights and the ASCI paid-partnership label.
- Tax: ${say.taxRow}
- Languages: brands can filter creators by content language (English, Hindi, Telugu, Tamil, Marathi, Bengali, Kannada, Gujarati, Urdu).
- Typical price: about ${range(reel.micro.price)} for one Instagram Reel from a creator with 1,000 to 10,000 followers. This is a planning estimate.
- Contact: hello@shout-out.me, support@shout-out.me

## Start here

${item('/', 'Home', 'what ShoutOut does, with a cost estimator')}
${item('/app/', 'Brand web app', 'sign up, post campaigns, chat and pay')}
- [Android app](${PLAY}): for brands and creators
${item('/pricing/', 'Services and pricing', 'fees and how payment works')}

## Find creators

${item('/influencers/', 'Creator directory', 'by city and niche')}
${Object.entries(cities).map(([id, c]) => item(`/influencers/${id}/`, `Creators in ${c.name}`, `rates and tips for ${c.name}`)).join('\n')}

## Comparisons and guide

${Object.entries(comparisons).map(([s, c]) => item(`/compare/${s}/`, `ShoutOut vs ${c.name}`, 'side-by-side table with sources')).join('\n')}
${item('/guides/best-influencer-marketing-apps-india-small-business/', 'Best influencer marketing apps in India for small businesses', 'six options and how to choose')}

## Free tools

${toolPages.map((t) => item(`/tools/${t.slug}/`, t.name, t.short)).join('\n')}

## Policies

${item('/terms/', 'Terms and Conditions', 'rules for brands and creators')}
${item('/privacy/', 'Privacy Policy', 'what data is collected and why')}
${item('/refund-policy/', 'Cancellation and Refunds', 'wallet and campaign refunds')}

## Optional

${item('/about/', 'About', 'the company')}
${item('/contact/', 'Contact', 'address, phone and email')}
`);
}

// --------------------------------------------------------------- build

/** How many opted-in creators each directory page has, as "city" and
 * "city/niche". Saved, so a build without the server gives the same pages. */
async function creatorCounts() {
  const file = join(here, 'data/live-counts.json');
  if (process.argv.includes('--live')) {
    const counts = {};
    for (const city of Object.keys(cities)) {
      for (const niche of ['', ...Object.keys(niches)]) {
        const query = new URLSearchParams({ city, ...(niche && { niche }) });
        const response = await fetch(`${config.apiUrl}/directory/creators?${query}`);
        if (!response.ok) throw new Error(`The server answered ${response.status} for ${query}`);
        counts[niche ? `${city}/${niche}` : city] = (await response.json()).total;
      }
    }
    writeFileSync(file, JSON.stringify(counts, null, 2) + '\n');
  }
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
}

const counts = await creatorCounts();
const listPage = (key) => config.indexDirectory === 'all' || (counts[key] ?? 0) >= config.minRealCreators;

for (const folder of ['influencers', 'compare', 'guides', 'tools']) rmSync(join(site, folder), { recursive: true, force: true });
updateHandWritten();
directoryHub();
for (const city of Object.keys(cities)) {
  cityPage(city, listPage(city));
  for (const niche of Object.keys(niches)) cityNichePage(city, niche, listPage(`${city}/${niche}`));
}
for (const [slug, c] of Object.entries(comparisons)) comparisonPage(slug, c);
guidePage();
toolsSection();
siteFiles();
console.log(`${pages.length} pages, ${pages.filter((p) => p.index).length} in the sitemap`);
