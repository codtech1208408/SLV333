import type {
  AppLanguage,
  BidItem,
  GameCategoryItem,
  MarketItem,
  NotificationItem,
  TransactionItem,
} from '../types';

export const APP_TRANSLATIONS: Record<
  AppLanguage,
  {
    welcomeTo: string;
    tagline: string;
    subTagline: string;
    todaysMarkets: string;
    viewAllMarkets: string;
    mainMarket: string;
    starline: string;
    jackpot: string;
    playNow: string;
    chart: string;
    home: string;
    myBids: string;
    passbook: string;
    funds: string;
    account: string;
    luckyAnk: string;
  }
> = {
  English: {
    welcomeTo: 'Welcome to',
    tagline: "India's Trusted Matka Platform",
    subTagline: 'Play • Win • Check Results • Withdraw Instantly',
    todaysMarkets: "Today's Markets",
    viewAllMarkets: 'View All Markets',
    mainMarket: 'Main Market',
    starline: 'Starline',
    jackpot: 'Jackpot',
    playNow: 'Play Now',
    chart: 'Chart',
    home: 'Home',
    myBids: 'My Bids',
    passbook: 'Passbook',
    funds: 'Funds',
    account: 'Account',
    luckyAnk: 'Lucky Ank',
  },
  Hindi: {
    welcomeTo: 'स्वागत है',
    tagline: 'भारत का भरोसेमंद मटका प्लेटफॉर्म',
    subTagline: 'खेलें • जीतें • रिजल्ट देखें • तुरंत निकासी',
    todaysMarkets: 'आज के मार्केट',
    viewAllMarkets: 'सभी मार्केट देखें',
    mainMarket: 'मेन मार्केट',
    starline: 'स्टारलाइन',
    jackpot: 'जैकपॉट',
    playNow: 'अभी खेलें',
    chart: 'चार्ट',
    home: 'होम',
    myBids: 'मेरी बिड्स',
    passbook: 'पासबुक',
    funds: 'फंड्स',
    account: 'अकाउंट',
    luckyAnk: 'लकी अंक',
  },
  Telugu: {
    welcomeTo: 'స్వాగతం',
    tagline: 'భారతదేశపు నమ్మకమైన మట్కా ప్లాట్‌ఫారమ్',
    subTagline: 'ఆడండి • గెలవండి • ఫలితాలు చూడండి • వెంటనే విత్‌డ్రా',
    todaysMarkets: 'నేటి మార్కెట్లు',
    viewAllMarkets: 'అన్ని మార్కెట్లు చూడండి',
    mainMarket: 'మెయిన్ మార్కెట్',
    starline: 'స్టార్‌లైన్',
    jackpot: 'జాక్‌పాట్',
    playNow: 'ఇప్పుడే ఆడండి',
    chart: 'చార్ట్',
    home: 'హోమ్',
    myBids: 'నా బిడ్లు',
    passbook: 'పాస్‌బుక్',
    funds: 'ఫండ్స్',
    account: 'ఖాతా',
    luckyAnk: 'లక్కీ అంక్',
  },
};

const MARKET_NAMES: Array<{
  name: string;
  type?: 'Main Market' | 'Starline' | 'Jackpot';
  open: string;
  close: string;
  result: string;
  prev: string;
  status: 'Open' | 'Closed';
}> = [
  { name: 'Kalyan', open: '10:00 AM', close: '11:00 AM', result: '789-44-590', prev: '348-52-110', status: 'Open' },
  { name: 'Kalyan Morning', open: '11:00 AM', close: '12:00 PM', result: '246-28-350', prev: '129-21-470', status: 'Open' },
  { name: 'Kalyan Night', open: '09:20 PM', close: '11:20 PM', result: '468-81-560', prev: '239-47-890', status: 'Open' },
  { name: 'Milan Morning', open: '10:15 AM', close: '11:15 AM', result: '137-19-289', prev: '450-93-120', status: 'Open' },
  { name: 'Milan Day', open: '10:30 AM', close: '11:30 AM', result: '270-93-148', prev: '568-94-220', status: 'Open' },
  { name: 'Milan Night', open: '09:00 PM', close: '11:00 PM', result: '349-62-110', prev: '227-18-350', status: 'Open' },
  { name: 'Rajdhani Day', open: '11:00 AM', close: '12:00 PM', result: '119-12-246', prev: '478-91-335', status: 'Open' },
  { name: 'Rajdhani Night', open: '09:30 PM', close: '11:45 PM', result: '578-05-140', prev: '128-14-365', status: 'Open' },
  { name: 'Main Bazar', open: '09:40 PM', close: '11:55 PM', result: '258-59-450', prev: '679-22-110', status: 'Open' },
  { name: 'Main Bazar Morning', open: '11:15 AM', close: '12:15 PM', result: '145-06-240', prev: '389-07-160', status: 'Open' },
  { name: 'Sridevi', open: '11:35 AM', close: '12:35 PM', result: '369-83-120', prev: '247-31-560', status: 'Open' },
  { name: 'Sridevi Morning', open: '09:30 AM', close: '10:30 AM', result: '158-49-270', prev: '459-82-119', status: 'Closed' },
  { name: 'Sridevi Night', open: '07:00 PM', close: '08:00 PM', result: '479-03-670', prev: '125-84-220', status: 'Open' },
  { name: 'Karnataka Day', open: '10:00 AM', close: '11:00 AM', result: '234-97-160', prev: '560-11-290', status: 'Open' },
  { name: 'Karnataka Night', open: '08:00 PM', close: '09:00 PM', result: '178-65-230', prev: '340-72-183', status: 'Open' },
  { name: 'Time Bazar', open: '01:00 PM', close: '02:00 PM', result: '456-50-145', prev: '280-08-350', status: 'Open' },
  { name: 'Madhur Morning', open: '11:35 AM', close: '12:35 PM', result: '126-98-440', prev: '357-54-220', status: 'Open' },
  { name: 'Madhur Day', open: '01:30 PM', close: '02:30 PM', result: '248-41-560', prev: '139-33-490', status: 'Open' },
  { name: 'Madhur Night', open: '08:30 PM', close: '10:30 PM', result: '567-88-170', prev: '229-31-470', status: 'Open' },
  { name: 'Supreme Day', open: '03:35 PM', close: '05:35 PM', result: '345-27-160', prev: '148-36-240', status: 'Open' },
  { name: 'Supreme Night', open: '08:45 PM', close: '10:45 PM', result: '138-29-450', prev: '269-74-130', status: 'Open' },
  { name: 'Mumbai Day', open: '01:15 PM', close: '02:15 PM', result: '259-64-130', prev: '478-92-110', status: 'Open' },
  { name: 'Mumbai Night', open: '09:30 PM', close: '11:30 PM', result: '379-91-290', prev: '156-25-348', status: 'Open' },
  { name: 'Bombay Day', open: '02:00 PM', close: '03:00 PM', result: '147-25-366', prev: '238-34-158', status: 'Open' },
  { name: 'Bombay Night', open: '09:00 PM', close: '10:30 PM', result: '469-90-280', prev: '117-95-230', status: 'Open' },
  { name: 'Golden Day', open: '12:30 PM', close: '01:30 PM', result: '589-24-158', prev: '345-22-110', status: 'Open' },
  { name: 'Golden Night', open: '08:15 PM', close: '09:45 PM', result: '268-63-120', prev: '149-47-250', status: 'Open' },
  { name: 'Diamond Day', open: '03:00 PM', close: '04:00 PM', result: '135-94-220', prev: '460-02-119', status: 'Open' },
  { name: 'Diamond Night', open: '09:15 PM', close: '10:45 PM', result: '368-71-146', prev: '247-35-384', status: 'Open' },
  { name: 'Starline', type: 'Starline', open: '10:00 AM', close: '09:00 PM', result: '459-8', prev: '238-3', status: 'Open' },
  { name: 'Jackpot', type: 'Jackpot', open: '10:30 AM', close: '09:30 PM', result: '45', prev: '72', status: 'Open' },
];

export const ALL_MARKETS: MarketItem[] = MARKET_NAMES.map((m, idx) => ({
  id: m.name.toLowerCase().replace(/\s+/g, '-'),
  name: m.name,
  type: m.type ?? 'Main Market',
  openTime: m.open,
  closeTime: m.close,
  status: m.status,
  latestResult: m.result,
  previousResult: m.prev,
  categoriesLabel:
    m.type === 'Jackpot'
      ? 'Jodi 1–100'
      : m.type === 'Starline'
        ? 'Single Digit | Panna'
        : 'Jodi | Panna | Sangam',
  description: `${m.name} is an active SLV333 market with scheduled open/close timings, live result updates, and verified historical charts.`,
  image: idx % 3 === 0 ? 'gateway' : idx % 3 === 1 ? 'palace' : 'heritage',
}));

export const GAME_CATEGORIES: GameCategoryItem[] = [
  { id: 'single-digit', name: 'Single Digit', description: 'Pick any single digit from 0 to 9.', rate: '₹ 9.50', iconType: 'hash' },
  { id: 'jodi-digit', name: 'Jodi Digit', description: 'Select a two-digit Jodi pair from 00 to 99.', rate: '₹ 95.00', iconType: 'grid' },
  { id: 'single-panna', name: 'Single Panna', description: 'Three distinct digits forming a Single Panna.', rate: '₹ 140.00', iconType: 'hash' },
  { id: 'double-panna', name: 'Double Panna', description: 'Three-digit Panna with one repeating digit.', rate: '₹ 280.00', iconType: 'grid' },
  { id: 'triple-panna', name: 'Triple Panna', description: 'All three identical digits (e.g. 111, 777).', rate: '₹ 600.00', iconType: 'hash' },
  { id: 'half-sangam', name: 'Half Sangam', description: 'Combine Open Ank with Close Panna or vice versa.', rate: '₹ 1000.00', iconType: 'grid' },
  { id: 'full-sangam', name: 'Full Sangam', description: 'Combine Open Panna and Close Panna.', rate: '₹ 10000.00', iconType: 'hash' },
  { id: 'single-digit-bulk', name: 'Single Digit Bulk', description: 'Quick bulk entry across single digits.', rate: '₹ 9.50', iconType: 'grid' },
  { id: 'jodi-digit-bulk', name: 'Jodi Digit Bulk', description: 'Bulk selection for multiple Jodi pairs.', rate: '₹ 95.00', iconType: 'hash' },
  { id: 'single-panna-bulk', name: 'Single Panna Bulk', description: 'Generate Single Panna sets in bulk.', rate: '₹ 140.00', iconType: 'grid' },
  { id: 'double-panna-bulk', name: 'Double Panna Bulk', description: 'Generate Double Panna sets in bulk.', rate: '₹ 280.00', iconType: 'hash' },
  { id: 'triple-panna-bulk', name: 'Triple Panna Bulk', description: 'Quick entry for Triple Panna combinations.', rate: '₹ 600.00', iconType: 'grid' },
  { id: 'sp-motor', name: 'SP Motor', description: 'Auto-generate Single Panna combinations from digits.', rate: '₹ 140.00', iconType: 'hash' },
  { id: 'dp-motor', name: 'DP Motor', description: 'Auto-generate Double Panna combinations from digits.', rate: '₹ 280.00', iconType: 'grid' },
  { id: 'red-bracket', name: 'Red Bracket', description: 'Special Red Jodi pairs (00, 11, 22 ... 99, 05 ...).', rate: '₹ 95.00', iconType: 'hash' },
  { id: 'jodi-1-100', name: 'Jodi 1–100', description: 'Jackpot Jodi 01–100 number selection.', rate: '₹ 95.00', iconType: 'grid' },
];

export const STARLINE_SLOTS = [
  { id: 'sl-10am', name: 'Starline 10:00 AM', time: '10:00 AM', result: '459-8', prev: '238-3', status: 'Closed' as const },
  { id: 'sl-11am', name: 'Starline 11:00 AM', time: '11:00 AM', result: '128-1', prev: '349-6', status: 'Closed' as const },
  { id: 'sl-12pm', name: 'Starline 12:00 PM', time: '12:00 PM', result: '567-8', prev: '145-0', status: 'Open' as const },
  { id: 'sl-01pm', name: 'Starline 01:00 PM', time: '01:00 PM', result: '***-*', prev: '270-9', status: 'Open' as const },
  { id: 'sl-02pm', name: 'Starline 02:00 PM', time: '02:00 PM', result: '***-*', prev: '119-1', status: 'Open' as const },
  { id: 'sl-03pm', name: 'Starline 03:00 PM', time: '03:00 PM', result: '***-*', prev: '369-8', status: 'Open' as const },
];

export const JACKPOT_SLOTS = [
  { id: 'jp-1030', name: 'Jackpot 10:30 AM', open: '10:00 AM', close: '10:30 AM', result: '45', prev: '72', status: 'Closed' as const },
  { id: 'jp-1130', name: 'Jackpot 11:30 AM', open: '11:00 AM', close: '11:30 AM', result: '83', prev: '19', status: 'Closed' as const },
  { id: 'jp-1230', name: 'Jackpot 12:30 PM', open: '12:00 PM', close: '12:30 PM', result: '27', prev: '64', status: 'Open' as const },
  { id: 'jp-0130', name: 'Jackpot 01:30 PM', open: '01:00 PM', close: '01:30 PM', result: '**', prev: '51', status: 'Open' as const },
];

export const MOCK_BIDS: BidItem[] = [
  {
    id: 'b1',
    bidNo: '#KB884521',
    marketName: 'Kalyan',
    marketType: 'Main Market',
    category: 'Jodi',
    time: '10:00 AM',
    date: '20 Dec 2026',
    bidNumber: '45',
    amount: '₹100',
    result: 'Win',
    payout: '₹900',
  },
  {
    id: 'b2',
    bidNo: '#MB884520',
    marketName: 'Milan Day',
    marketType: 'Main Market',
    category: 'Panna',
    time: '10:30 AM',
    date: '20 Dec 2026',
    bidNumber: '270',
    amount: '₹50',
    result: 'Loss',
    payout: '₹0',
  },
  {
    id: 'b3',
    bidNo: '#RB884519',
    marketName: 'Rajdhani Day',
    marketType: 'Main Market',
    category: 'Single Digit',
    time: '11:00 AM',
    date: '20 Dec 2026',
    bidNumber: '7',
    amount: '₹200',
    result: 'Win',
    payout: '₹1,800',
  },
  {
    id: 'b4',
    bidNo: '#SB884518',
    marketName: 'Starline',
    marketType: 'Starline',
    category: 'Jodi',
    time: '02:00 PM',
    date: '20 Dec 2026',
    bidNumber: '23',
    amount: '₹100',
    result: 'Pending',
    payout: '–',
  },
  {
    id: 'b5',
    bidNo: '#JP884517',
    marketName: 'Jackpot',
    marketType: 'Jackpot',
    category: 'Jodi 1–100',
    time: '12:30 PM',
    date: '20 Dec 2026',
    bidNumber: '64',
    amount: '₹100',
    result: 'Win',
    payout: '₹950',
  },
];

export const MOCK_TRANSACTIONS: TransactionItem[] = [
  {
    id: 't1',
    title: 'Deposit',
    category: 'Deposits',
    subtitle: 'UPI • Ref: TXN982364',
    dateTime: '27 Dec 2026, 11:24 AM',
    amount: '+₹1,000',
    isCredit: true,
    status: 'Success',
  },
  {
    id: 't2',
    title: 'Withdrawal',
    category: 'Withdrawals',
    subtitle: 'Bank Transfer • Ref: WTH782991',
    dateTime: '26 Dec 2026, 03:10 PM',
    amount: '-₹500',
    isCredit: false,
    status: 'Success',
  },
  {
    id: 't3',
    title: 'Game Bet – Kalyan',
    category: 'Game Bets',
    subtitle: 'Jodi: 45 | Amount: ₹100',
    dateTime: '26 Dec 2026, 10:00 AM',
    amount: '-₹100',
    isCredit: false,
    status: 'Loss',
  },
  {
    id: 't4',
    title: 'Game Bet – Rajdhani Day',
    category: 'Game Bets',
    subtitle: 'Single Digit: 7 | Amount: ₹200',
    dateTime: '25 Dec 2026, 11:00 AM',
    amount: '+₹1,800',
    isCredit: true,
    status: 'Win',
  },
  {
    id: 't5',
    title: 'Refer & Earn Reward',
    category: 'Rewards',
    subtitle: 'Referral Bonus • Ref: REF554321',
    dateTime: '24 Dec 2026, 07:40 PM',
    amount: '+₹51',
    isCredit: true,
    status: 'Credited',
  },
  {
    id: 't6',
    title: 'Withdrawal',
    category: 'Withdrawals',
    subtitle: 'Bank Transfer • Ref: WTH782441',
    dateTime: '24 Dec 2026, 12:05 PM',
    amount: '-₹4,000',
    isCredit: false,
    status: 'Success',
  },
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    category: 'Market Result',
    title: 'Kalyan Result Published',
    message: 'Kalyan Open-Jodi-Close result 789-44-590 has been published.',
    dateTime: '20 Dec 2026, 11:05 AM',
    read: false,
  },
  {
    id: 'n2',
    category: 'Announcement',
    title: 'Withdrawal Window Notice',
    message: 'Withdrawals are processed between 11:00 AM and 4:00 PM (Min ₹500).',
    dateTime: '20 Dec 2026, 09:30 AM',
    read: false,
  },
  {
    id: 'n3',
    category: 'Reward',
    title: 'Referral Reward Credited',
    message: 'You received +51 reward points from your recent referral.',
    dateTime: '19 Dec 2026, 07:40 PM',
    read: false,
  },
  {
    id: 'n4',
    category: 'Timing Update',
    title: 'Milan Day Schedule Confirmed',
    message: 'Milan Day opens at 10:30 AM and closes at 11:30 AM daily.',
    dateTime: '19 Dec 2026, 08:00 AM',
    read: true,
  },
];

export const RESULT_CHARTS_LIST = [
  'Kalyan Result Chart',
  'Milan Result Chart',
  'Rajdhani Result Chart',
  'Main Bazar Result Chart',
  'Sridevi Result Chart',
  'Mumbai Result Chart',
  'Bombay Result Chart',
  'Golden Result Chart',
  'Diamond Result Chart',
  'Starline Result Chart',
  'Jackpot Result Chart',
  'Jodi Chart',
  'Panna Chart',
];
