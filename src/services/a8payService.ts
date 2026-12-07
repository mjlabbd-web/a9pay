import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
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

function deriveNumericId(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) % 900000;
  }
  return String(100000 + Math.abs(hash));
}

function deriveInitials(displayName: string): string {
  const cleaned = displayName.trim();
  if (!cleaned) return '6F';
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase().slice(0, 2);
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export async function ensureUserProfile(user: User): Promise<void> {
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) return;

    const displayName = (user.displayName || user.email?.split('@')[0] || 'A9pay সদস্য').slice(0, 80);
    const initials = deriveInitials(displayName);
    const numericId = deriveNumericId(user.uid);
    const phoneMasked = '8801****48150';
    const notifId = makeId('notif');

    const batch = writeBatch(db);
    batch.set(userRef, {
      uid: user.uid,
      displayName,
      initials,
      numericId,
      phoneMasked,
      balance: 57,
      todayBuy: 0,
      todaySell: 0,
      rewardPoints: 0,
      todayEarnings: 0,
      totalEarnings: 57,
      luckyChances: 3,
      role: 'user',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'users', user.uid, 'private', 'info'), {
      uid: user.uid,
      email: (user.email || 'user@a9pay.com').slice(0, 254),
      phone: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      ownerId: user.uid,
      title: 'A9pay.com ওয়ার্কবেঞ্চে স্বাগতম',
      body: 'Nagad Agent ওয়ালেট লিঙ্ক করে ১,২০০ টাকা পর্যন্ত বোনাস ও ৬টি আর্ন প্ল্যান উপভোগ করুন।',
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snapshot) => {
      onData(snapshot.exists() ? (snapshot.data() as UserProfile) : null);
    },
    (error) => handleFirestoreError(error, OperationType.GET, path)
  );
}

export function subscribeUserWallets(
  uid: string,
  onData: (wallets: WalletAccount[]) => void
): Unsubscribe {
  const path = 'wallets';
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as WalletAccount);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeAvailableOrders(
  onData: (orders: OrderRecord[]) => void
): Unsubscribe {
  const path = 'orders';
  const q = query(collection(db, path), where('status', '==', 'available'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as OrderRecord);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeUserOrders(
  uid: string,
  onData: (orders: OrderRecord[]) => void
): Unsubscribe {
  const path = 'orders';
  let owned: OrderRecord[] = [];
  let claimed: OrderRecord[] = [];

  const emit = () => {
    const merged = new Map<string, OrderRecord>();
    for (const o of owned) merged.set(o.id, o);
    for (const o of claimed) merged.set(o.id, o);
    onData(Array.from(merged.values()));
  };

  const unsub1 = onSnapshot(
    query(collection(db, path), where('ownerId', '==', uid), limit(50)),
    (snapshot) => {
      owned = snapshot.docs.map((d) => d.data() as OrderRecord);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );

  const unsub2 = onSnapshot(
    query(collection(db, path), where('claimedBy', '==', uid), limit(50)),
    (snapshot) => {
      claimed = snapshot.docs.map((d) => d.data() as OrderRecord);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );

  return () => {
    unsub1();
    unsub2();
  };
}

export function subscribeTransactions(
  uid: string,
  onData: (txs: TransactionRecord[]) => void
): Unsubscribe {
  const path = 'transactions';
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as TransactionRecord);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeRewardClaims(
  uid: string,
  onData: (claims: RewardClaim[]) => void
): Unsubscribe {
  const path = 'rewardClaims';
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as RewardClaim);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeNotifications(
  uid: string,
  onData: (items: NotificationItem[]) => void
): Unsubscribe {
  const path = 'notifications';
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as NotificationItem);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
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
  const path = `wallets/${walletId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'wallets', walletId), {
      id: walletId,
      ownerId: uid,
      provider: input.provider,
      accountName: input.accountName.trim().slice(0, 80),
      accountNumber: input.accountNumber.trim().slice(0, 30),
      supportsBuy: input.supportsBuy,
      supportsSell: input.supportsSell,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const notifId = makeId('notif');
    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      ownerId: uid,
      title: `${input.provider} ওয়ালেট যুক্ত হয়েছে`,
      body: `অ্যাকাউন্ট ${input.accountNumber.trim().slice(0, 30)} এখন ক্রয় ও বিক্রয়ের জন্য সক্রিয়।`,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleWalletStatus(wallet: WalletAccount): Promise<void> {
  const path = `wallets/${wallet.id}`;
  try {
    await updateDoc(doc(db, 'wallets', wallet.id), {
      status: wallet.status === 'active' ? 'paused' : 'active',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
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
  const path = `wallets/${walletId}`;
  try {
    await updateDoc(doc(db, 'wallets', walletId), {
      accountName: input.accountName.trim().slice(0, 80),
      accountNumber: input.accountNumber.trim().slice(0, 30),
      supportsBuy: input.supportsBuy,
      supportsSell: input.supportsSell,
      status: input.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWalletAccount(walletId: string): Promise<void> {
  const path = `wallets/${walletId}`;
  try {
    await deleteDoc(doc(db, 'wallets', walletId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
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
  const path = `orders/${orderId}`;
  const status = input.orderType === 'buy' ? 'available' : 'active';
  try {
    await writeBatch(db)
      .set(doc(db, 'orders', orderId), {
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
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
      .commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function claimEarnOrder(uid: string, order: OrderRecord): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    await updateDoc(doc(db, 'orders', order.id), {
      status: 'active',
      claimedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function completeOrder(uid: string, order: OrderRecord): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', order.id), {
      status: 'completed',
      updatedAt: serverTimestamp(),
    });

    const txId = makeId('tx');
    const txType =
      order.orderType === 'buy' ? 'buy' : order.orderType === 'sell' ? 'sell' : 'recharge';

    batch.set(doc(db, 'transactions', txId), {
      id: txId,
      ownerId: uid,
      txType,
      title: `${order.provider} অর্ডার #${order.id.slice(-5)} সম্পন্ন`,
      provider: order.provider,
      amount: order.amount,
      points: order.rewardPoints,
      status: 'completed',
      referenceId: order.id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const userUpdate: Record<string, unknown> = {
      balance: increment(order.rewardAmount),
      rewardPoints: increment(order.rewardPoints),
      todayEarnings: increment(order.rewardAmount),
      totalEarnings: increment(order.rewardAmount),
      updatedAt: serverTimestamp(),
    };

    if (order.orderType === 'buy') {
      userUpdate.todayBuy = increment(order.amount);
    } else if (order.orderType === 'sell') {
      userUpdate.todaySell = increment(order.amount);
    }

    batch.update(doc(db, 'users', uid), userUpdate);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function cancelOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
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
  const notifId = makeId('notif');
  const points = Math.max(5, Math.round(input.bdtAmount * 0.01));
  const title =
    input.method === 'Binance Pay' && input.usdAmount
      ? `বাইন্যান্স পে ডিপোজিট ($${input.usdAmount} · ৳${input.bdtAmount})`
      : `${input.method} GoPay Cashier সেন্ড মানি (৳${input.bdtAmount})`;

  const cleanTrx = input.trxId.trim();
  const cleanSender = input.senderAccount?.trim();
  const refValue = cleanSender ? `${cleanTrx}|${cleanSender}` : cleanTrx;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'transactions', txId), {
      id: txId,
      ownerId: uid,
      txType: 'deposit',
      title: title.slice(0, 120),
      provider: input.method,
      amount: input.bdtAmount,
      points,
      status: 'completed',
      referenceId: refValue.slice(0, 128),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', uid), {
      balance: increment(input.bdtAmount),
      rewardPoints: increment(points),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      ownerId: uid,
      title: `${input.method} ডিপোজিট সফল হয়েছে`,
      body: `আপনার অ্যাকাউন্টে ৳${input.bdtAmount.toLocaleString()} যোগ করা হয়েছে (TrxID: ${input.trxId.trim()}).`,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `transactions/${txId}`);
  }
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
  const txId = makeId('tx');
  const notifId = makeId('notif');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'rewardClaims', claimId), {
      id: claimId,
      ownerId: uid,
      category: 'gift_code',
      tierKey,
      title: `${gift.label} (${code})`,
      rewardAmount: gift.amount,
      rewardPoints: gift.points,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'transactions', txId), {
      id: txId,
      ownerId: uid,
      txType: 'bonus',
      title: `গিফট কোড রিডিম: ${code}`,
      provider: 'A9pay গিফট',
      amount: gift.amount,
      points: gift.points,
      status: 'completed',
      referenceId: code,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', uid), {
      balance: increment(gift.amount),
      rewardPoints: increment(gift.points),
      todayEarnings: increment(gift.amount),
      totalEarnings: increment(gift.amount),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      ownerId: uid,
      title: `গিফট কোড সফল (${code})`,
      body: `আপনার ব্যালেন্সে ৳${gift.amount} এবং ${gift.points} পয়েন্ট যোগ হয়েছে।`,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return gift;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rewardClaims/${claimId}`);
  }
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
  const txId = makeId('tx');
  const notifId = makeId('notif');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'rewardClaims', claimId), {
      id: claimId,
      ownerId: uid,
      category: 'earn_plan',
      tierKey: plan.id.slice(0, 64),
      title: plan.name.slice(0, 120),
      rewardAmount: plan.dailyProfit,
      rewardPoints: plan.points,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'transactions', txId), {
      id: txId,
      ownerId: uid,
      txType: 'buy',
      title: `${plan.name} অ্যাক্টিভেশন`,
      provider: 'A9pay Plan',
      amount: plan.price,
      points: plan.points,
      status: 'completed',
      referenceId: claimId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Deduct plan price and credit first-day instant bonus
    batch.update(doc(db, 'users', uid), {
      balance: increment(plan.dailyProfit - plan.price),
      todayBuy: increment(plan.price),
      rewardPoints: increment(plan.points),
      todayEarnings: increment(plan.dailyProfit),
      totalEarnings: increment(plan.dailyProfit),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      ownerId: uid,
      title: `${plan.name} চালু হয়েছে`,
      body: `প্রথম দিনের আয় ৳${plan.dailyProfit} ও ${plan.points} পয়েন্ট ব্যালেন্সে যোগ হয়েছে।`,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rewardClaims/${claimId}`);
  }
}

export async function claimEarnPlanProfit(
  uid: string,
  plan: { id: string; name: string; dailyProfit: number; points: number }
): Promise<void> {
  const txId = makeId('tx');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'transactions', txId), {
      id: txId,
      ownerId: uid,
      txType: 'reward',
      title: `${plan.name} দৈনিক আয় ক্লেইম`,
      provider: 'A9pay Plan',
      amount: plan.dailyProfit,
      points: Math.round(plan.points / 2),
      status: 'completed',
      referenceId: plan.id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', uid), {
      balance: increment(plan.dailyProfit),
      rewardPoints: increment(Math.round(plan.points / 2)),
      todayEarnings: increment(plan.dailyProfit),
      totalEarnings: increment(plan.dailyProfit),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `transactions/${txId}`);
  }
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
  const txId = makeId('tx');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'rewardClaims', claimId), {
      id: claimId,
      ownerId: uid,
      category: input.category,
      tierKey: input.tierKey.slice(0, 64),
      title: input.title.slice(0, 120),
      rewardAmount: input.rewardAmount,
      rewardPoints: input.rewardPoints,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'transactions', txId), {
      id: txId,
      ownerId: uid,
      txType: 'reward',
      title: input.title.slice(0, 120),
      provider: 'A9pay রিওয়ার্ড',
      amount: input.rewardAmount,
      points: input.rewardPoints,
      status: 'completed',
      referenceId: claimId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', uid), {
      balance: increment(input.rewardAmount),
      rewardPoints: increment(input.rewardPoints),
      todayEarnings: increment(input.rewardAmount),
      totalEarnings: increment(input.rewardAmount),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rewardClaims/${claimId}`);
  }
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
  const txId = makeId('tx');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'rewardClaims', claimId), {
      id: claimId,
      ownerId: uid,
      category: 'lucky_card',
      tierKey: `spin_${Date.now()}`,
      title: `লাকি কার্ড পুরস্কার (৳${picked.prizeAmount})`,
      rewardAmount: picked.prizeAmount,
      rewardPoints: picked.prizePoints,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'transactions', txId), {
      id: txId,
      ownerId: uid,
      txType: 'reward',
      title: `লাকি কার্ড বোনাস`,
      provider: 'Lucky Card',
      amount: picked.prizeAmount,
      points: picked.prizePoints,
      status: 'completed',
      referenceId: claimId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', uid), {
      luckyChances: increment(-1),
      balance: increment(picked.prizeAmount),
      rewardPoints: increment(picked.prizePoints),
      todayEarnings: increment(picked.prizeAmount),
      totalEarnings: increment(picked.prizeAmount),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return picked;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rewardClaims/${claimId}`);
  }
}

export async function markNotificationRead(notifId: string): Promise<void> {
  const path = `notifications/${notifId}`;
  try {
    await updateDoc(doc(db, 'notifications', notifId), {
      isRead: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedMarketplaceOrders(uid: string): Promise<void> {
  const samples: Array<{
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

  try {
    const batch = writeBatch(db);
    for (const s of samples) {
      const orderId = makeId('ord');
      batch.set(doc(db, 'orders', orderId), {
        id: orderId,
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
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'orders');
  }
}

export async function updateUserProfileName(
  uid: string,
  displayName: string,
  phoneMasked: string
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: displayName.trim().slice(0, 80),
      initials: deriveInitials(displayName),
      phoneMasked: phoneMasked.trim().slice(0, 24),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Database Management System (Admin / Multi-Table Queries)
// ---------------------------------------------------------
export async function fetchAdminAllUsers(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(50)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function fetchAdminAllOrders(): Promise<OrderRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'orders'), limit(100)));
    return snap.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchAdminAllWallets(): Promise<WalletAccount[]> {
  try {
    const snap = await getDocs(query(collection(db, 'wallets'), limit(100)));
    return snap.docs.map((d) => d.data() as WalletAccount);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'wallets');
  }
}

export async function fetchAdminAllTransactions(): Promise<TransactionRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'transactions'), limit(100)));
    return snap.docs.map((d) => d.data() as TransactionRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'transactions');
  }
}

export async function adminUpdateUserStats(
  targetUid: string,
  updates: { balance: number; rewardPoints: number; todayEarnings: number; totalEarnings: number }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      balance: updates.balance,
      rewardPoints: updates.rewardPoints,
      todayEarnings: updates.todayEarnings,
      totalEarnings: updates.totalEarnings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function adminUpdateOrder(
  orderId: string,
  updates: Partial<Pick<OrderRecord, 'amount' | 'provider' | 'rewardAmount' | 'rewardPoints' | 'isPremium' | 'walletNumber' | 'status'>>
): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      ...updates,
      updatedAt: serverTimestamp(),
    };
    if (typeof updates.amount === 'number') {
      payload.amountRange = deriveAmountRange(updates.amount);
    }
    await updateDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function adminDeleteOrder(orderId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
  }
}
