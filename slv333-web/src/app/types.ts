export type AppLanguage =
  | 'English'
  | 'Hindi'
  | 'Odia'
  | 'Bengali'
  | 'Marathi'
  | 'Telugu'
  | 'Tamil'
  | 'Malayalam'
  | 'Gujarati';

export type AppRoute =
  | 'home'
  | 'markets'
  | 'market-details'
  | 'categories'
  | 'starline'
  | 'jackpot'
  | 'my-bids'
  | 'passbook'
  | 'funds'
  | 'cart'
  | 'refer'
  | 'charts'
  | 'game-rate'
  | 'timetable'
  | 'rules'
  | 'notifications'
  | 'support'
  | 'account';

export interface MarketItem {
  id: string;
  name: string;
  type: 'Main Market' | 'Starline' | 'Jackpot';
  openTime: string;
  closeTime: string;
  status: 'Open' | 'Closed';
  latestResult: string;
  previousResult: string;
  categoriesLabel: string;
  description: string;
  image?: string;
}

export interface GameCategoryItem {
  id: string;
  name: string;
  description: string;
  rate: string;
  iconType: 'hash' | 'grid';
}

export interface BidItem {
  id: string;
  bidNo: string;
  marketName: string;
  marketType: 'Main Market' | 'Starline' | 'Jackpot';
  category: string;
  time: string;
  date: string;
  bidNumber: string;
  amount: string;
  result: 'Win' | 'Loss' | 'Pending';
  payout: string;
}

export interface TransactionItem {
  id: string;
  title: string;
  category: 'Deposits' | 'Withdrawals' | 'Game Bets' | 'Rewards';
  subtitle: string;
  dateTime: string;
  amount: string;
  isCredit: boolean;
  status: 'Success' | 'Loss' | 'Win' | 'Credited' | 'Pending' | 'Rejected' | 'Failed';
}

export interface NotificationItem {
  id: string;
  category:
    | 'Market Result'
    | 'Timing Update'
    | 'Announcement'
    | 'Promotional'
    | 'Reward'
    | 'Account'
    | 'Support';
  title: string;
  message: string;
  dateTime: string;
  read: boolean;
}
