require('dotenv').config();
const { connectDB } = require('./config/db');
const Market = require('./models/Market');
const ResultChart = require('./models/ResultChart');

const TODAY = '2026-12-24';

const MAHARASHTRA_MARKETS = [
  { name: 'Kalyan', open: '04:00 PM', close: '06:00 PM', result: '790-60-479', status: 'Closed' },
  { name: 'Milan Day', open: '03:00 PM', close: '05:00 PM', result: '470-15-249', status: 'Closed' },
  { name: 'Rajdhani Day', open: '03:10 PM', close: '05:10 PM', result: '600-61-579', status: 'Closed' },
  { name: 'Sridevi', open: '11:35 AM', close: '12:35 PM', result: '167-40-460', status: 'Closed' },
  { name: 'Sridevi Morning', open: '09:30 AM', close: '10:30 AM', result: '690-51-128', status: 'Closed' },
  { name: 'Sridevi Night', open: '07:00 PM', close: '08:00 PM', result: '169-67-278', status: 'Closed' },
  { name: 'Kalyan Morning', open: '11:00 AM', close: '12:00 PM', result: '567-84-239', status: 'Closed' },
  { name: 'Kalyan Night', open: '09:20 PM', close: '11:20 PM', result: '900-97-188', status: 'Open' },
  { name: 'Milan Morning', open: '10:15 AM', close: '11:15 AM', result: '680-48-440', status: 'Closed' },
  { name: 'Rajdhani Night', open: '09:30 PM', close: '11:45 PM', result: '467-71-227', status: 'Open' },
  { name: 'Main Bazar', open: '09:40 PM', close: '11:55 PM', result: '458-78-170', status: 'Open' },
  { name: 'Main Bazar Day', open: '03:30 PM', close: '05:30 PM', result: '226-00-136', status: 'Closed' },
  { name: 'Karnataka Day', open: '10:00 AM', close: '11:00 AM', result: '168-50-235', status: 'Closed' },
  { name: 'Time Bazar Morning', open: '11:00 AM', close: '12:00 PM', result: '228-21-489', status: 'Closed' },
  { name: 'Time Bazar', open: '01:00 PM', close: '02:00 PM', result: '168-56-669', status: 'Closed' },
  { name: 'Time Bazar Day', open: '02:00 PM', close: '04:00 PM', result: '378-83-256', status: 'Closed' },
  { name: 'Time Night', open: '08:30 PM', close: '10:30 PM', result: '240-63-670', status: 'Open' },
  { name: 'Madhur Morning', open: '11:35 AM', close: '12:35 PM', result: '990-83-788', status: 'Closed' },
  { name: 'Madhur Day', open: '01:30 PM', close: '02:30 PM', result: '189-89-360', status: 'Closed' },
  { name: 'Supreme Day', open: '03:35 PM', close: '05:35 PM', result: '146-16-169', status: 'Closed' },
  { name: 'Bombay Day', open: '02:00 PM', close: '03:00 PM', result: '500-54-789', status: 'Closed' },
  { name: 'Bombay Night', open: '09:00 PM', close: '10:30 PM', result: '147-23-256', status: 'Open' },
  { name: 'Diamond', open: '03:00 PM', close: '04:00 PM', result: '280-04-167', status: 'Closed' },
  { name: 'Diamond Night', open: '09:15 PM', close: '10:45 PM', result: '359-7*-***', status: 'Open' },
  { name: 'Sita Morning', open: '09:30 AM', close: '10:30 AM', result: '155-10-569', status: 'Closed' },
  { name: 'Sita Day', open: '01:00 PM', close: '02:00 PM', result: '456-54-257', status: 'Closed' },
  { name: 'Sita Night', open: '08:00 PM', close: '09:00 PM', result: '237-21-470', status: 'Open' },
  { name: 'Maharani', open: '12:00 PM', close: '02:00 PM', result: '149-41-678', status: 'Closed' },
  { name: 'Maharani Day', open: '04:00 PM', close: '06:00 PM', result: '367-67-700', status: 'Closed' },
  { name: 'Maharani Night', open: '09:30 PM', close: '11:00 PM', result: '249-5*-***', status: 'Open' },
  { name: 'Worli Morning', open: '11:00 AM', close: '12:00 PM', result: '590-48-369', status: 'Closed' },
  { name: 'Worli Mumbai Day', open: '02:00 PM', close: '04:00 PM', result: '369-85-122', status: 'Closed' },
  { name: 'Worli Mumbai Night', open: '09:00 PM', close: '11:00 PM', result: '579-15-140', status: 'Open' },
  { name: 'Star Tara Morning', open: '11:15 AM', close: '12:15 PM', result: '440-80-550', status: 'Closed' },
  { name: 'Star Tara Day', open: '03:00 PM', close: '05:00 PM', result: '779-37-467', status: 'Closed' },
  { name: 'Star Tara Night', open: '08:30 PM', close: '10:30 PM', result: '389-05-249', status: 'Open' },
  { name: 'Padmavathi', open: '11:40 AM', close: '12:40 PM', result: '378-84-167', status: 'Closed' },
  { name: 'Padmavathi Night', open: '08:40 PM', close: '10:40 PM', result: '345-2*-***', status: 'Open' },
  { name: 'Prabhat', open: '01:00 PM', close: '03:00 PM', result: '246-21-137', status: 'Closed' },
  { name: 'Maya Bazar', open: '12:00 PM', close: '01:30 PM', result: '358-64-455', status: 'Closed' },
];

const DELHI_MARKETS = [
  { name: 'Disawer', open: '05:00 AM', close: '05:15 AM', result: '53', status: 'Open' },
  { name: 'Gali', open: '11:00 PM', close: '11:30 PM', result: '13', status: 'Open' },
  { name: 'Faridabad', open: '05:45 PM', close: '06:00 PM', result: '42', status: 'Closed' },
  { name: 'Ghaziabad', open: '08:30 PM', close: '09:00 PM', result: '96', status: 'Open' },
  { name: 'Delhi Bazar', open: '03:00 PM', close: '03:15 PM', result: '07', status: 'Closed' },
  { name: 'Shri Ganesh', open: '04:30 PM', close: '04:45 PM', result: '07', status: 'Closed' },
  { name: 'Alwar', open: '02:00 PM', close: '02:30 PM', result: '61', status: 'Closed' },
  { name: 'Raj Shree', open: '05:00 PM', close: '05:30 PM', result: '03', status: 'Closed' },
  { name: 'Agra', open: '04:00 PM', close: '04:30 PM', result: '62', status: 'Closed' },
  { name: 'New Ganga', open: '06:00 PM', close: '06:30 PM', result: '43', status: 'Closed' },
  { name: 'Gwalior', open: '07:00 PM', close: '07:30 PM', result: '67', status: 'Closed' },
  { name: 'Karol Bagh', open: '07:30 PM', close: '08:00 PM', result: '33', status: 'Open' },
  { name: 'Sadar Bazar', open: '01:30 PM', close: '01:45 PM', result: '72', status: 'Closed' },
  { name: 'Ujjala Super', open: '06:30 PM', close: '07:00 PM', result: '44', status: 'Closed' },
  { name: 'HR Satta', open: '08:00 PM', close: '08:30 PM', result: '56', status: 'Open' },
  { name: 'Dwarka', open: '05:15 PM', close: '05:30 PM', result: '60', status: 'Closed' },
  { name: 'Diamond Satta', open: '06:15 PM', close: '06:30 PM', result: '01', status: 'Closed' },
  { name: 'Daman', open: '07:15 PM', close: '07:30 PM', result: '14', status: 'Closed' },
  { name: 'Delhi Super', open: '08:15 PM', close: '08:30 PM', result: '79', status: 'Open' },
];

async function run() {
  await connectDB();

  const all = [
    ...MAHARASHTRA_MARKETS.map((m) => ({
      ...m,
      categoriesLabel: 'Jodi | Panna | Sangam',
      description: `${m.name} live Maharashtra market synced with Matka Result API.`,
    })),
    ...DELHI_MARKETS.map((m) => ({
      ...m,
      categoriesLabel: 'Jodi | Single Digit',
      description: `${m.name} live Delhi market synced with Matka Result API.`,
    })),
  ];

  for (const item of all) {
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
        categoriesLabel: item.categoriesLabel,
        description: item.description,
      },
      { upsert: true, new: true }
    );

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

  console.log(`Seeded ${all.length} API markets & today's results into slv333_db.`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
