require('dotenv').config();
const { connectDB } = require('./config/db');
const Market = require('./models/Market');
const ResultChart = require('./models/ResultChart');

const TODAY = '2026-12-24';

const ACTIVE_16_MARKETS = [
  // Day Markets (1-9)
  { name: 'Sita Morning', open: '09:30 AM', close: '10:30 AM', result: '155-10-569', status: 'Closed' },
  { name: 'Sridevi Day', open: '01:30 PM', close: '02:30 PM', result: '279-8*-***', status: 'Closed' },
  { name: 'Sridevi', open: '11:35 AM', close: '12:35 PM', result: '167-40-460', status: 'Closed' },
  { name: 'Time Bazar', open: '01:00 PM', close: '02:00 PM', result: '168-56-669', status: 'Closed' },
  { name: 'Madhur Day', open: '01:30 PM', close: '02:30 PM', result: '189-89-360', status: 'Closed' },
  { name: 'Milan Day', open: '03:00 PM', close: '05:00 PM', result: '470-15-249', status: 'Closed' },
  { name: 'Rajdhani Day', open: '03:10 PM', close: '05:10 PM', result: '600-61-579', status: 'Closed' },
  { name: 'Supreme Day', open: '03:35 PM', close: '05:35 PM', result: '146-16-169', status: 'Closed' },
  { name: 'Kalyan', open: '04:00 PM', close: '06:00 PM', result: '790-60-479', status: 'Closed' },

  // Night Markets (10-16)
  { name: 'Sridevi Night', open: '07:00 PM', close: '08:00 PM', result: '169-67-278', status: 'Open' },
  { name: 'Madhur Night', open: '08:30 PM', close: '10:30 PM', result: '***-**-***', status: 'Open' },
  { name: 'Supreme Night', open: '08:45 PM', close: '10:45 PM', result: '***-**-***', status: 'Open' },
  { name: 'Milan Night', open: '09:00 PM', close: '11:00 PM', result: '***-**-***', status: 'Open' },
  { name: 'Rajdhani Night', open: '09:30 PM', close: '11:45 PM', result: '467-71-227', status: 'Open' },
  { name: 'Kalyan Night', open: '09:20 PM', close: '11:20 PM', result: '900-97-188', status: 'Open' },
  { name: 'Main Bazar', open: '09:40 PM', close: '11:55 PM', result: '458-78-170', status: 'Open' },
];

async function run() {
  await connectDB();

  const activeSlugs = ACTIVE_16_MARKETS.map((m) =>
    m.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  );

  // Deactivate all other markets so /api/markets returns only these 16 markets
  await Market.updateMany(
    { slug: { $nin: activeSlugs } },
    { $set: { isActive: false } }
  );

  for (const item of ACTIVE_16_MARKETS) {
    const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const market = await Market.findOneAndUpdate(
      { slug },
      {
        slug,
        name: item.name.toUpperCase(),
        type: 'Main Market',
        openTime: item.open,
        closeTime: item.close,
        status: item.status,
        isActive: true,
        latestResult: item.result,
        categoriesLabel: 'Jodi | Panna | Sangam',
        description: `${item.name} live market synced with Matka Result API.`,
      },
      { upsert: true, new: true }
    );

    if (!item.result.includes('*')) {
      const parts = item.result.split('-');
      await ResultChart.findOneAndUpdate(
        { marketId: market._id, resultDate: TODAY },
        {
          marketId: market._id,
          marketName: market.name,
          resultDate: TODAY,
          openPanna: parts.length === 3 ? parts[0] : '',
          jodi: parts.length === 3 ? parts[1] : item.result,
          closePanna: parts.length === 3 ? parts[2] : '',
          fullResult: item.result,
        },
        { upsert: true, new: true }
      );
    }
  }

  const activeCount = await Market.countDocuments({ isActive: true });
  console.log(`Active markets in slv333_db: ${activeCount}`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
