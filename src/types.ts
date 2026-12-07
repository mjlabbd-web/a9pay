export type AppTab = 'home' | 'gift' | 'wallet' | 'my' | 'database' | 'deposit';

export type WalletProvider = 'Nagad' | 'bKash' | 'Uddokta' | 'bKash Agent' | 'UPay' | 'Rocket';

export type AmountRange = '100-200' | '200-1k' | '1k-4k' | '4k-10k' | '10k-20k' | '20k-50k';

export interface UserProfile {
  uid: string;
  displayName: string;
  initials: string;
  numericId: string;
  phoneMasked: string;
  balance: number;
  todayBuy: number;
  todaySell: number;
  rewardPoints: number;
  todayEarnings: number;
  totalEarnings: number;
  luckyChances: number;
  role: 'user' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WalletAccount {
  id: string;
  ownerId: string;
  provider: WalletProvider;
  accountName: string;
  accountNumber: string;
  supportsBuy: boolean;
  supportsSell: boolean;
  status: 'active' | 'paused';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderRecord {
  id: string;
  ownerId: string;
  claimedBy: string;
  orderType: 'buy' | 'sell' | 'recharge';
  provider: WalletProvider;
  amount: number;
  amountRange: AmountRange;
  rewardAmount: number;
  rewardPoints: number;
  isPremium: boolean;
  walletNumber: string;
  status: 'available' | 'active' | 'completed' | 'cancelled';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TransactionRecord {
  id: string;
  ownerId: string;
  txType: 'buy' | 'sell' | 'reward' | 'recharge' | 'usdt' | 'bonus' | 'deposit';
  title: string;
  provider: string;
  amount: number;
  points: number;
  status: 'completed' | 'pending' | 'failed';
  referenceId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RewardClaim {
  id: string;
  ownerId: string;
  category: 'lucky_card' | 'milestone' | 'group_stage' | 'starter_task' | 'nagad_bonus' | 'earn_plan' | 'gift_code';
  tierKey: string;
  title: string;
  rewardAmount: number;
  rewardPoints: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NotificationItem {
  id: string;
  ownerId: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
