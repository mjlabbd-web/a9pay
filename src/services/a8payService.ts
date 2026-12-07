import type {
  AmountRange,
  NotificationItem,
  OrderRecord,
  RewardClaim,
  TransactionRecord,
  UserProfile,
  WalletAccount,
  WalletProvider,
} from '../types';

export interface AuthSessionUser {
  uid: string;
  phone: string;
  displayName: string;
  role: 'user' | 'admin';
}

export function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function deriveAmountRange(amount: number): AmountRange {
  if (amount <= 200) return '100-200';
  if (amount <= 1000) return '200-1k';
  if (amount <= 4000) return '1k-4k';
  if (amount <= 10000) return '4k-10k';
  if (amount <= 20000) return '10k-20k';
  return '20k-50k';
}

function deriveNumericId(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 900000;
  }
  return String(100000 + Math.abs(hash));
}

function maskPhoneNumber(phone: string): string {
  const clean = phone.trim();
  if (clean.length <= 6) return clean;
  return `${clean.slice(0, 4)}****${clean.slice(-3)}`;
}

// ---------------------------------------------------------
// ইন-মেমরি সেশন ও ডেটা স্টোর (কোনো ক্লাউড/ফায়ারবেস সংরক্ষণ ছাড়া)
// ---------------------------------------------------------
interface RegisteredAccount {
  uid: string;
  phone: string;
  password: string;
  displayName: string;
  role: 'user' | 'admin';
}

const accountsStore = new Map<string, RegisteredAccount>();
const profilesStore = new Map<string, UserProfile>();
const walletsStore: WalletAccount[] = [];
const ordersStore: OrderRecord[] = [];
const transactionsStore: TransactionRecord[] = [];
const rewardClaimsStore: RewardClaim[] = [];
const notificationsStore: NotificationItem[] = [];

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeStore(listener: () => void): () => void {
  listeners.add(listener);
  listener();
  return () => {
    listeners.delete(listener);
  };
}

function initializeUserWorkspace(uid: string, phone: string, displayName: string) {
  if (profilesStore.has(uid)) return;

  const cleanPhone = phone.trim();
  const initials = cleanPhone.slice(-2).toUpperCase() || 'A9';
  const numericId = deriveNumericId(cleanPhone || uid);

  profilesStore.set(uid, {
    uid,
    displayName,
    initials,
    numericId,
    phoneMasked: maskPhoneNumber(cleanPhone),
    balance: 57,
    todayBuy: 0,
    todaySell: 0,
    rewardPoints: 0,
    todayEarnings: 0,
    totalEarnings: 57,
    luckyChances: 3,
    role: 'admin',
  });

  notificationsStore.unshift({
    id: makeId('notif'),
    ownerId: uid,
    title: 'A9pay.com ওয়ার্কবেঞ্চে স্বাগতম',
    body: 'Nagad Agent ওয়ালেট লিঙ্ক করে ১,২০০ টাকা পর্যন্ত বোনাস ও ৬টি আর্ন প্ল্যান উপভোগ করুন।',
    isRead: false,
  });

  if (ordersStore.length === 0) {
    const initialOrders: Array<{
      provider: WalletProvider;
      amount: number;
      rewardAmount: number;
      rewardPoints: number;
      isPremium: boolean;
      walletNumber: string;
    }> = [
      { provider: 'Nagad', amount: 1500, rewardAmount: 45, rewardPoints: 25, isPremium: true, walletNumber: '01711-248910' },
      { provider: 'bKash', amount: 5000, rewardAmount: 140, rewardPoints: 75, isPremium: true, walletNumber: '01822-910432' },
      { provider: 'UPay', amount: 850, rewardAmount: 25, rewardPoints: 15, isPremium: false, walletNumber: '01933-442119' },
      { provider: 'Rocket', amount: 12000, rewardAmount: 320, rewardPoints: 160, isPremium: true, walletNumber: '01644-882011' },
    ];
    for (const s of initialOrders) {
      ordersStore.push({
        id: makeId('ord'),
        ownerId: uid,
        claimedBy: '',
        orderType: 'buy',
        provider: s.provider,
        amount: s.amount,
        amountRange: deriveAmountRange(s.amount),
        rewardAmount: s.rewardAmount,
        rewardPoints: s.rewardPoints,
        isPremium: s.isPremium,
        walletNumber: s.walletNumber,
        status: 'available',
      });
    }
  }

  emitChange();
}

export async function registerWithPhonePassword(
  phone: string,
  password: string,
  confirmPassword: string
): Promise<AuthSessionUser> {
  const cleanPhone = phone.trim().replace(/\s+/g, '');
  if (cleanPhone.length < 6) {
    throw new Error('সঠিক মোবাইল নম্বর দিন (কমপক্ষে ৬ সংখ্যা)।');
  }
  if (password.length < 4) {
    throw new Error('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
  }
  if (password !== confirmPassword) {
    throw new Error('পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না।');
  }

  const uid = `usr_${cleanPhone.replace(/[^a-zA-Z0-9]/g, '')}`;
  const displayName = `সদস্য ${cleanPhone.slice(-4)}`;

  const account: RegisteredAccount = {
    uid,
    phone: cleanPhone,
    password,
    displayName,
    role: 'admin',
  };
  accountsStore.set(cleanPhone, account);
  initializeUserWorkspace(uid, cleanPhone, displayName);

  return {
    uid,
    phone: cleanPhone,
    displayName,
    role: 'admin',
  };
}

export async function loginWithPhonePassword(
  phone: string,
  password: string
): Promise<AuthSessionUser> {
  const cleanPhone = phone.trim().replace(/\s+/g, '');
  if (cleanPhone.length < 6) {
    throw new Error('সঠিক মোবাইল নম্বর দিন (কমপক্ষে ৬ সংখ্যা)।');
  }
  if (password.length < 4) {
    throw new Error('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
  }

  const existing = accountsStore.get(cleanPhone);
  if (existing && existing.password !== password) {
    throw new Error('পাসওয়ার্ডটি সঠিক নয়। আবার চেষ্টা করুন।');
  }

  const uid = existing?.uid || `usr_${cleanPhone.replace(/[^a-zA-Z0-9]/g, '')}`;
  const displayName = existing?.displayName || `সদস্য ${cleanPhone.slice(-4)}`;

  if (!existing) {
    accountsStore.set(cleanPhone, {
      uid,
      phone: cleanPhone,
      password,
      displayName,
      role: 'admin',
    });
  }

  initializeUserWorkspace(uid, cleanPhone, displayName);

  return {
    uid,
    phone: cleanPhone,
    displayName,
    role: 'admin',
  };
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void
): () => void {
  return subscribeStore(() => {
    const p = profilesStore.get(uid);
    onData(p ? { ...p } : null);
  });
}

export function subscribeUserWallets(
  uid: string,
  onData: (wallets: WalletAccount[]) => void
): () => void {
  return subscribeStore(() => {
    onData(walletsStore.filter((w) => w.ownerId === uid).map((w) => ({ ...w })));
  });
}

export function subscribeUserOrders(
  uid: string,
  onData: (orders: OrderRecord[]) => void
): () => void {
  return subscribeStore(() => {
    onData(
      ordersStore
        .filter((o) => o.ownerId === uid || o.claimedBy === uid)
        .map((o) => ({ ...o }))
    );
  });
}

export function subscribeTransactions(
  uid: string,
  onData: (txs: TransactionRecord[]) => void
): () => void {
  return subscribeStore(() => {
    onData(transactionsStore.filter((t) => t.ownerId === uid).map((t) => ({ ...t })));
  });
}

export function subscribeRewardClaims(
  uid: string,
  onData: (claims: RewardClaim[]) => void
): () => void {
  return subscribeStore(() => {
    onData(rewardClaimsStore.filter((c) => c.ownerId === uid).map((c) => ({ ...c })));
  });
}

export function subscribeNotifications(
  uid: string,
  onData: (items: NotificationItem[]) => void
): () => void {
  return subscribeStore(() => {
    onData(notificationsStore.filter((n) => n.ownerId === uid).map((n) => ({ ...n })));
  });
}

export async function addWalletAccount(
  uid: string,
  input: {
    provider: WalletProvider;
    accountName: string;
    accountNumber: string;
    supportsBuy: boolean;
    supportsSell: boolean;
  }
): Promise<void> {
  const walletId = makeId('wal');
  walletsStore.unshift({
    id: walletId,
    ownerId: uid,
    provider: input.provider,
    accountName: input.accountName.trim().slice(0, 80),
    accountNumber: input.accountNumber.trim().slice(0, 30),
    supportsBuy: input.supportsBuy,
    supportsSell: input.supportsSell,
    status: 'active',
  });

  notificationsStore.unshift({
    id: makeId('notif'),
    ownerId: uid,
    title: `${input.provider} ওয়ালেট যুক্ত হয়েছে`,
    body: `অ্যাকাউন্ট ${input.accountNumber.trim().slice(0, 30)} এখন ক্রয় ও বিক্রয়ের জন্য সক্রিয়।`,
    isRead: false,
  });

  emitChange();
}

export async function toggleWalletStatus(wallet: WalletAccount): Promise<void> {
  const idx = walletsStore.findIndex((w) => w.id === wallet.id);
  if (idx !== -1) {
    walletsStore[idx] = {
      ...walletsStore[idx],
      status: walletsStore[idx].status === 'active' ? 'paused' : 'active',
    };
    emitChange();
  }
}

export async function updateWalletAccount(
  walletId: string,
  input: {
    accountName: string;
    accountNumber: string;
    supportsBuy: boolean;
    supportsSell: boolean;
    status: 'active' | 'paused';
  }
): Promise<void> {
  const idx = walletsStore.findIndex((w) => w.id === walletId);
  if (idx !== -1) {
    walletsStore[idx] = {
      ...walletsStore[idx],
      accountName: input.accountName.trim().slice(0, 80),
      accountNumber: input.accountNumber.trim().slice(0, 30),
      supportsBuy: input.supportsBuy,
      supportsSell: input.supportsSell,
      status: input.status,
    };
    emitChange();
  }
}

export async function deleteWalletAccount(walletId: string): Promise<void> {
  const idx = walletsStore.findIndex((w) => w.id === walletId);
  if (idx !== -1) {
    walletsStore.splice(idx, 1);
    emitChange();
  }
}

export async function createOrder(
  uid: string,
  input: {
    orderType: 'buy' | 'sell' | 'recharge';
    provider: WalletProvider;
    amount: number;
    rewardAmount: number;
    rewardPoints: number;
    isPremium: boolean;
    walletNumber: string;
  }
): Promise<void> {
  const orderId = makeId('ord');
  const status = input.orderType === 'buy' ? 'available' : 'active';
  ordersStore.unshift({
    id: orderId,
    ownerId: uid,
    claimedBy: '',
    orderType: input.orderType,
    provider: input.provider,
    amount: input.amount,
    amountRange: deriveAmountRange(input.amount),
    rewardAmount: input.rewardAmount,
    rewardPoints: input.rewardPoints,
    isPremium: input.isPremium,
    walletNumber: input.walletNumber.trim().slice(0, 30),
    status,
  });
  emitChange();
}

export async function completeOrder(uid: string, order: OrderRecord): Promise<void> {
  const idx = ordersStore.findIndex((o) => o.id === order.id);
  if (idx !== -1) {
    ordersStore[idx] = { ...ordersStore[idx], status: 'completed' };
  }

  const txType =
    order.orderType === 'buy' ? 'buy' : order.orderType === 'sell' ? 'sell' : 'recharge';

  transactionsStore.unshift({
    id: makeId('tx'),
    ownerId: uid,
    txType,
    title: `${order.provider} অর্ডার #${order.id.slice(-5)} সম্পন্ন`,
    provider: order.provider,
    amount: order.amount,
    points: order.rewardPoints,
    status: 'completed',
    referenceId: order.id,
  });

  const p = profilesStore.get(uid);
  if (p) {
    p.balance += order.rewardAmount;
    p.rewardPoints += order.rewardPoints;
    p.todayEarnings += order.rewardAmount;
    p.totalEarnings += order.rewardAmount;
    if (order.orderType === 'buy') p.todayBuy += order.amount;
    if (order.orderType === 'sell') p.todaySell += order.amount;
  }

  emitChange();
}

export async function cancelOrder(orderId: string): Promise<void> {
  const idx = ordersStore.findIndex((o) => o.id === orderId);
  if (idx !== -1) {
    ordersStore[idx] = { ...ordersStore[idx], status: 'cancelled' };
    emitChange();
  }
}

export async function submitGoPayDeposit(
  uid: string,
  input: {
    method: 'bKash' | 'Nagad' | 'Rocket' | 'UPay' | 'GoPay' | 'Binance Pay';
    bdtAmount: number;
    usdAmount?: number;
    senderAccount?: string;
    trxId: string;
  }
): Promise<void> {
  const txId = makeId('dep');
  const points = Math.max(5, Math.round(input.bdtAmount * 0.01));
  const title =
    input.method === 'Binance Pay' && input.usdAmount
      ? `বাইন্যান্স পে ডিপোজিট ($${input.usdAmount} · ৳${input.bdtAmount})`
      : `${input.method} GoPay Cashier সেন্ড মানি (৳${input.bdtAmount})`;

  const cleanTrx = input.trxId.trim();
  const cleanSender = input.senderAccount?.trim();
  const refValue = cleanSender ? `${cleanTrx}|${cleanSender}` : cleanTrx;

  transactionsStore.unshift({
    id: txId,
    ownerId: uid,
    txType: 'deposit',
    title: title.slice(0, 120),
    provider: input.method,
    amount: input.bdtAmount,
    points,
    status: 'completed',
    referenceId: refValue.slice(0, 128),
  });

  const p = profilesStore.get(uid);
  if (p) {
    p.balance += input.bdtAmount;
    p.rewardPoints += points;
  }

  notificationsStore.unshift({
    id: makeId('notif'),
    ownerId: uid,
    title: `${input.method} ডিপোজিট সফল হয়েছে`,
    body: `আপনার অ্যাকাউন্টে ৳${input.bdtAmount.toLocaleString()} যোগ করা হয়েছে (TrxID: ${cleanTrx}).`,
    isRead: false,
  });

  emitChange();
}

export const VALID_GIFT_CODES: Record<string, { amount: number; points: number; label: string }> = {
  A9PAY2026: { amount: 150, points: 50, label: 'A9pay.com স্বাগতম গিফট বোনাস' },
  GIFT500: { amount: 500, points: 120, label: 'স্পেশাল ৫০০ টাকা গিফট ভাউচার' },
  GOPAY100: { amount: 100, points: 30, label: 'GoPay পেমেন্ট প্রমো কোড' },
  VIP999: { amount: 300, points: 90, label: 'ভিআইপি মেম্বার রিওয়ার্ড কোড' },
};

export async function redeemGiftCode(
  uid: string,
  rawCode: string,
  existingClaims: RewardClaim[]
): Promise<{ amount: number; points: number; label: string }> {
  const code = rawCode.trim().toUpperCase();
  const gift = VALID_GIFT_CODES[code];
  if (!gift) {
    throw new Error('দুঃখিত, এই গিফট কোডটি সঠিক নয় বা মেয়াদোত্তীর্ণ হয়েছে।');
  }
  const tierKey = `gift_${code}`;
  if (existingClaims.some((c) => c.tierKey === tierKey)) {
    throw new Error('আপনি ইতিমধ্যে এই গিফট কোডটি ব্যবহার করেছেন।');
  }

  const claimId = makeId('gft');
  rewardClaimsStore.unshift({
    id: claimId,
    ownerId: uid,
    category: 'gift_code',
    tierKey,
    title: `${gift.label} (${code})`,
    rewardAmount: gift.amount,
    rewardPoints: gift.points,
  });

  transactionsStore.unshift({
    id: makeId('tx'),
    ownerId: uid,
    txType: 'bonus',
    title: `গিফট কোড রিডিম: ${code}`,
    provider: 'A9pay গিফট',
    amount: gift.amount,
    points: gift.points,
    status: 'completed',
    referenceId: code,
  });

  const p = profilesStore.get(uid);
  if (p) {
    p.balance += gift.amount;
    p.rewardPoints += gift.points;
    p.todayEarnings += gift.amount;
    p.totalEarnings += gift.amount;
  }

  notificationsStore.unshift({
    id: makeId('notif'),
    ownerId: uid,
    title: `গিফট কোড সফল (${code})`,
    body: `আপনার ব্যালেন্সে ৳${gift.amount} এবং ${gift.points} পয়েন্ট যোগ হয়েছে।`,
    isRead: false,
  });

  emitChange();
  return gift;
}

export async function activateEarnPlan(
  uid: string,
  plan: {
    id: string;
    name: string;
    price: number;
    dailyProfit: number;
    points: number;
  }
): Promise<void> {
  const claimId = makeId('plan');
  rewardClaimsStore.unshift({
    id: claimId,
    ownerId: uid,
    category: 'earn_plan',
    tierKey: plan.id.slice(0, 64),
    title: plan.name.slice(0, 120),
    rewardAmount: plan.dailyProfit,
    rewardPoints: plan.points,
  });

  transactionsStore.unshift({
    id: makeId('tx'),
    ownerId: uid,
    txType: 'buy',
    title: `${plan.name} অ্যাক্টিভেশন`,
    provider: 'A9pay Plan',
    amount: plan.price,
    points: plan.points,
    status: 'completed',
    referenceId: claimId,
  });

  const p = profilesStore.get(uid);
  if (p) {
    p.balance += plan.dailyProfit - plan.price;
    p.todayBuy += plan.price;
    p.rewardPoints += plan.points;
    p.todayEarnings += plan.dailyProfit;
    p.totalEarnings += plan.dailyProfit;
  }

  notificationsStore.unshift({
    id: makeId('notif'),
    ownerId: uid,
    title: `${plan.name} চালু হয়েছে`,
    body: `প্রথম দিনের আয় ৳${plan.dailyProfit} ও ${plan.points} পয়েন্ট ব্যালেন্সে যোগ হয়েছে।`,
    isRead: false,
  });

  emitChange();
}

export async function claimEarnPlanProfit(
  uid: string,
  plan: { id: string; name: string; dailyProfit: number; points: number }
): Promise<void> {
  transactionsStore.unshift({
    id: makeId('tx'),
    ownerId: uid,
    txType: 'reward',
    title: `${plan.name} দৈনিক আয় ক্লেইম`,
    provider: 'A9pay Plan',
    amount: plan.dailyProfit,
    points: Math.round(plan.points / 2),
    status: 'completed',
    referenceId: plan.id,
  });

  const p = profilesStore.get(uid);
  if (p) {
    p.balance += plan.dailyProfit;
    p.rewardPoints += Math.round(plan.points / 2);
    p.todayEarnings += plan.dailyProfit;
    p.totalEarnings += plan.dailyProfit;
  }

  emitChange();
}

export async function claimRewardTier(
  uid: string,
  input: {
    category: RewardClaim['category'];
    tierKey: string;
    title: string;
    rewardAmount: number;
    rewardPoints: number;
  }
): Promise<void> {
  const claimId = makeId('clm');
  rewardClaimsStore.unshift({
    id: claimId,
    ownerId: uid,
    category: input.category,
    tierKey: input.tierKey.slice(0, 64),
    title: input.title.slice(0, 120),
    rewardAmount: input.rewardAmount,
    rewardPoints: input.rewardPoints,
  });

  transactionsStore.unshift({
    id: makeId('tx'),
    ownerId: uid,
    txType: 'reward',
    title: input.title.slice(0, 120),
    provider: 'A9pay রিওয়ার্ড',
    amount: input.rewardAmount,
    points: input.rewardPoints,
    status: 'completed',
    referenceId: claimId,
  });

  const p = profilesStore.get(uid);
  if (p) {
    p.balance += input.rewardAmount;
    p.rewardPoints += input.rewardPoints;
    p.todayEarnings += input.rewardAmount;
    p.totalEarnings += input.rewardAmount;
  }

  emitChange();
}

export async function spinLuckyCard(uid: string): Promise<{ prizeAmount: number; prizePoints: number }> {
  const prizes = [
    { prizeAmount: 25, prizePoints: 15 },
    { prizeAmount: 50, prizePoints: 30 },
    { prizeAmount: 100, prizePoints: 60 },
    { prizeAmount: 15, prizePoints: 10 },
    { prizeAmount: 200, prizePoints: 100 },
  ];
  const picked = prizes[Math.floor(Math.random() * prizes.length)];
  const claimId = makeId('lucky');

  rewardClaimsStore.unshift({
    id: claimId,
    ownerId: uid,
    category: 'lucky_card',
    tierKey: `spin_${Date.now()}`,
    title: `লাকি কার্ড পুরস্কার (৳${picked.prizeAmount})`,
    rewardAmount: picked.prizeAmount,
    rewardPoints: picked.prizePoints,
  });

  transactionsStore.unshift({
    id: makeId('tx'),
    ownerId: uid,
    txType: 'reward',
    title: `লাকি কার্ড বোনাস`,
    provider: 'Lucky Card',
    amount: picked.prizeAmount,
    points: picked.prizePoints,
    status: 'completed',
    referenceId: claimId,
  });

  const p = profilesStore.get(uid);
  if (p) {
    p.luckyChances = Math.max(0, p.luckyChances - 1);
    p.balance += picked.prizeAmount;
    p.rewardPoints += picked.prizePoints;
    p.todayEarnings += picked.prizeAmount;
    p.totalEarnings += picked.prizeAmount;
  }

  emitChange();
  return picked;
}

export async function markNotificationRead(notifId: string): Promise<void> {
  const idx = notificationsStore.findIndex((n) => n.id === notifId);
  if (idx !== -1) {
    notificationsStore[idx] = { ...notificationsStore[idx], isRead: true };
    emitChange();
  }
}

export async function seedMarketplaceOrders(uid: string): Promise<void> {
  const list: Array<{
    provider: WalletProvider;
    amount: number;
    rewardAmount: number;
    rewardPoints: number;
    isPremium: boolean;
    walletNumber: string;
  }> = [
    { provider: 'Nagad', amount: 1500, rewardAmount: 45, rewardPoints: 25, isPremium: true, walletNumber: '01711-248910' },
    { provider: 'bKash', amount: 5000, rewardAmount: 140, rewardPoints: 75, isPremium: true, walletNumber: '01822-910432' },
    { provider: 'UPay', amount: 850, rewardAmount: 25, rewardPoints: 15, isPremium: false, walletNumber: '01933-442119' },
    { provider: 'Rocket', amount: 12000, rewardAmount: 320, rewardPoints: 160, isPremium: true, walletNumber: '01644-882011' },
    { provider: 'Uddokta', amount: 200, rewardAmount: 12, rewardPoints: 8, isPremium: false, walletNumber: '01755-330198' },
    { provider: 'bKash Agent', amount: 25000, rewardAmount: 650, rewardPoints: 300, isPremium: true, walletNumber: '01866-771204' },
  ];

  for (const s of list) {
    ordersStore.unshift({
      id: makeId('ord'),
      ownerId: uid,
      claimedBy: '',
      orderType: 'buy',
      provider: s.provider,
      amount: s.amount,
      amountRange: deriveAmountRange(s.amount),
      rewardAmount: s.rewardAmount,
      rewardPoints: s.rewardPoints,
      isPremium: s.isPremium,
      walletNumber: s.walletNumber,
      status: 'available',
    });
  }
  emitChange();
}

export async function updateUserProfileName(
  uid: string,
  displayName: string,
  phoneMasked: string
): Promise<void> {
  const p = profilesStore.get(uid);
  if (p) {
    const cleanName = displayName.trim().slice(0, 80);
    p.displayName = cleanName;
    p.initials = cleanName.slice(0, 2).toUpperCase() || p.initials;
    p.phoneMasked = phoneMasked.trim().slice(0, 24);
    emitChange();
  }
}

export async function fetchAdminAllUsers(): Promise<UserProfile[]> {
  return Array.from(profilesStore.values()).map((u) => ({ ...u }));
}

export async function fetchAdminAllOrders(): Promise<OrderRecord[]> {
  return ordersStore.map((o) => ({ ...o }));
}

export async function fetchAdminAllWallets(): Promise<WalletAccount[]> {
  return walletsStore.map((w) => ({ ...w }));
}

export async function fetchAdminAllTransactions(): Promise<TransactionRecord[]> {
  return transactionsStore.map((t) => ({ ...t }));
}

export async function adminUpdateUserStats(
  targetUid: string,
  updates: { balance: number; rewardPoints: number; todayEarnings: number; totalEarnings: number }
): Promise<void> {
  const p = profilesStore.get(targetUid);
  if (p) {
    p.balance = updates.balance;
    p.rewardPoints = updates.rewardPoints;
    p.todayEarnings = updates.todayEarnings;
    p.totalEarnings = updates.totalEarnings;
    emitChange();
  }
}

export async function adminUpdateOrder(
  orderId: string,
  updates: Partial<Pick<OrderRecord, 'amount' | 'provider' | 'rewardAmount' | 'rewardPoints' | 'isPremium' | 'walletNumber' | 'status'>>
): Promise<void> {
  const idx = ordersStore.findIndex((o) => o.id === orderId);
  if (idx !== -1) {
    const next = { ...ordersStore[idx], ...updates };
    if (typeof updates.amount === 'number') {
      next.amountRange = deriveAmountRange(updates.amount);
    }
    ordersStore[idx] = next;
    emitChange();
  }
}

export async function adminDeleteOrder(orderId: string): Promise<void> {
  const idx = ordersStore.findIndex((o) => o.id === orderId);
  if (idx !== -1) {
    ordersStore.splice(idx, 1);
    emitChange();
  }
}
