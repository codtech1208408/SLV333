require('dotenv').config();
const { connectDB } = require('./config/db');
const Market = require('./models/Market');
const ResultChart = require('./models/ResultChart');

const MARKET_SLUGS = [
  { name: 'SITA MORNING', slug: 'sita-morning' },
  { name: 'SRIDEVI', slug: 'sridevi' },
  { name: 'SRIDEVI DAY', slug: 'sridevi-day' },
  { name: 'TIME BAZAR', slug: 'time-bazar' },
  { name: 'MADHUR DAY', slug: 'madhur-day' },
  { name: 'MILAN DAY', slug: 'milan-day' },
  { name: 'RAJDHANI DAY', slug: 'rajdhani-day' },
  { name: 'SUPREME DAY', slug: 'supreme-day' },
  { name: 'KALYAN', slug: 'kalyan' },
  { name: 'SRIDEVI NIGHT', slug: 'sridevi-night' },
  { name: 'MADHUR NIGHT', slug: 'madhur-night' },
  { name: 'SUPREME NIGHT', slug: 'supreme-night' },
  { name: 'MILAN NIGHT', slug: 'milan-night' },
  { name: 'RAJDHANI NIGHT', slug: 'rajdhani-night' },
  { name: 'KALYAN NIGHT', slug: 'kalyan-night' },
  { name: 'MAIN BAZAR', slug: 'main-bazar' },
];

function stripTags(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, '')
    .replace(/\s+/g, '')
    .trim();
}

function parseDMY(str) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(str.trim());
  if (!m) return null;
  const dd = Number(m[1]);
  const mm = Number(m[2]);
  const yyyy = Number(m[3]);
  return new Date(Date.UTC(yyyy, mm - 1, dd));
}

function fmtISO(d) {
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

async function importMarket(marketDoc, urlSlug) {
  const url = `https://dpboss.boston/panel-chart-record/${urlSlug}.php`;
  const resp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!resp.ok) {
    console.warn(`[Skip] ${marketDoc.name}: HTTP ${resp.status}`);
    return 0;
  }
  const html = await resp.text();
  const tbodyMatch = /<table[^>]*class="[^"]*p-tbl[^"]*"[^>]*>[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/i.exec(html);
  if (!tbodyMatch) {
    console.warn(`[Skip] ${marketDoc.name}: No p-tbl tbody found`);
    return 0;
  }

  const rows = [...tbodyMatch[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  const ops = [];

  for (const row of rows) {
    const tds = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1]);
    if (tds.length < 4) continue;

    const dateText = tds[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const startMatch = /(\d{1,2}\/\d{1,2}\/\d{4})/.exec(dateText);
    if (!startMatch) continue;
    const startDate = parseDMY(startMatch[1]);
    if (!startDate) continue;

    const numDays = Math.floor((tds.length - 1) / 3);
    for (let dIdx = 0; dIdx < numDays; dIdx++) {
      const openPanna = stripTags(tds[1 + dIdx * 3]) || '***';
      const jodi = stripTags(tds[1 + dIdx * 3 + 1]) || '**';
      const closePanna = stripTags(tds[1 + dIdx * 3 + 2]) || '***';

      const cur = new Date(startDate);
      cur.setUTCDate(cur.getUTCDate() + dIdx);
      const yyyy = cur.getUTCFullYear();
      if (yyyy < 2011) continue;

      const resultDate = fmtISO(cur);
      const fullResult = `${openPanna}-${jodi}-${closePanna}`;

      ops.push({
        updateOne: {
          filter: { marketId: marketDoc._id, resultDate },
          update: {
            $set: {
              marketId: marketDoc._id,
              marketName: marketDoc.name,
              resultDate,
              openPanna,
              jodi,
              closePanna,
              fullResult,
            },
          },
          upsert: true,
        },
      });
    }
  }

  if (ops.length > 0) {
    // Process in chunks of 1000
    for (let i = 0; i < ops.length; i += 1000) {
      await ResultChart.bulkWrite(ops.slice(i, i + 1000), { ordered: false });
    }
  }
  return ops.length;
}

async function run() {
  await connectDB();
  let total = 0;
  for (const item of MARKET_SLUGS) {
    const market = await Market.findOne({
      $or: [{ slug: item.slug }, { name: new RegExp(`^${item.name}$`, 'i') }],
    });
    if (!market) {
      console.warn(`[Missing Market in DB] ${item.name}`);
      continue;
    }
    const count = await importMarket(market, item.slug);
    total += count;
    console.log(`[Imported] ${market.name}: ${count} daily records`);
  }
  console.log(`Done! Total records imported/updated: ${total}`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
