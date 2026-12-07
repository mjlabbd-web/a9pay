import { useState, useEffect, useCallback } from 'react';
import {
  Database,
  Plus,
  Search,
  Trash2,
  Edit3,
  RefreshCw,
  X,
  ShieldCheck,
} from 'lucide-react';
import type {
  OrderRecord,
  TransactionRecord,
  UserProfile,
  WalletAccount,
  WalletProvider,
} from '../types';
import {
  adminDeleteOrder,
  adminUpdateOrder,
  adminUpdateUserStats,
  createOrder,
  deleteWalletAccount,
  fetchAdminAllOrders,
  fetchAdminAllTransactions,
  fetchAdminAllUsers,
  fetchAdminAllWallets,
  seedMarketplaceOrders,
  updateWalletAccount,
} from '../services/a8payService';

type DbTable = 'orders' | 'wallets' | 'transactions' | 'users';

const PROVIDERS: WalletProvider[] = [
  'Nagad',
  'bKash',
  'Uddokta',
  'bKash Agent',
  'UPay',
  'Rocket',
];

export function DatabaseManagerView({
  currentUser,
  isAdmin,
  ownOrders,
  ownWallets,
  ownTransactions,
}: {
  currentUser: UserProfile;
  isAdmin: boolean;
  ownOrders: OrderRecord[];
  ownWallets: WalletAccount[];
  ownTransactions: TransactionRecord[];
}) {
  const [activeTable, setActiveTable] = useState<DbTable>('orders');
  const [search, setSearch] = useState('');
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>([]);
  const [adminWallets, setAdminWallets] = useState<WalletAccount[]>([]);
  const [adminTxs, setAdminTxs] = useState<TransactionRecord[]>([]);

  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const [orderType, setOrderType] = useState<'buy' | 'sell' | 'recharge'>('buy');
  const [provider, setProvider] = useState<WalletProvider>('Nagad');
  const [amount, setAmount] = useState('1500');
  const [rewardAmount, setRewardAmount] = useState('45');
  const [rewardPoints, setRewardPoints] = useState('25');
  const [walletNumber, setWalletNumber] = useState('01711-248910');
  const [isPremium, setIsPremium] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);
  const [editingWallet, setEditingWallet] = useState<WalletAccount | null>(null);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdmin(true);
    try {
      const [u, o, w, t] = await Promise.all([
        fetchAdminAllUsers(),
        fetchAdminAllOrders(),
        fetchAdminAllWallets(),
        fetchAdminAllTransactions(),
      ]);
      setAdminUsers(u);
      setAdminOrders(o);
      setAdminWallets(w);
      setAdminTxs(t);
    } finally {
      setLoadingAdmin(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const ordersSource = isAdmin ? adminOrders : ownOrders;
  const walletsSource = isAdmin ? adminWallets : ownWallets;
  const txsSource = isAdmin ? adminTxs : ownTransactions;

  const qLower = search.trim().toLowerCase();

  const filteredOrders = ordersSource.filter(
    (o) =>
      !qLower ||
      o.provider.toLowerCase().includes(qLower) ||
      o.status.toLowerCase().includes(qLower) ||
      o.walletNumber.toLowerCase().includes(qLower) ||
      String(o.amount).includes(qLower)
  );

  const filteredWallets = walletsSource.filter(
    (w) =>
      !qLower ||
      w.provider.toLowerCase().includes(qLower) ||
      w.accountName.toLowerCase().includes(qLower) ||
      w.accountNumber.toLowerCase().includes(qLower)
  );

  const filteredTxs = txsSource.filter(
    (t) =>
      !qLower ||
      t.title.toLowerCase().includes(qLower) ||
      t.provider.toLowerCase().includes(qLower) ||
      t.txType.toLowerCase().includes(qLower)
  );

  const filteredUsers = adminUsers.filter(
    (u) =>
      !qLower ||
      u.displayName.toLowerCase().includes(qLower) ||
      u.numericId.includes(qLower) ||
      u.phoneMasked.includes(qLower)
  );

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    const rew = Number(rewardAmount);
    const pts = Number(rewardPoints);
    if (!amt || amt <= 0) return;
    setSaving(true);
    try {
      await createOrder(currentUser.uid, {
        orderType,
        provider,
        amount: amt,
        rewardAmount: Math.max(0, rew || 0),
        rewardPoints: Math.max(0, pts || 0),
        isPremium,
        walletNumber: walletNumber || '01700-000000',
      });
      setShowCreateOrder(false);
      if (isAdmin) await loadAdminData();
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    setSaving(true);
    try {
      await seedMarketplaceOrders(currentUser.uid);
      if (isAdmin) await loadAdminData();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 pb-10">
      <div className="bg-white rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">
                ডাটাবেস ম্যানেজমেন্ট সিস্টেম
              </h2>
              {isAdmin && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">
                  <ShieldCheck className="w-3 h-3" />
                  অ্যাডমিন
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              লাইভ ডাটাবেস · অর্ডার, ওয়ালেট, ডিপোজিট ও ইউজার রেকর্ড পরিচালনা করুন
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSeed}
            disabled={saving}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            স্যাম্পল অর্ডার যোগ
          </button>
          <button
            type="button"
            onClick={() => setShowCreateOrder(true)}
            className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন অর্ডার</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-3 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { key: 'orders', label: `অর্ডার (${ordersSource.length})` },
              { key: 'wallets', label: `ওয়ালেট (${walletsSource.length})` },
              { key: 'transactions', label: `লেনদেন ও ডিপোজিট (${txsSource.length})` },
              ...(isAdmin ? [{ key: 'users', label: `ইউজার (${adminUsers.length})` }] : []),
            ] as Array<{ key: DbTable; label: string }>
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTable(t.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                activeTable === t.key
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="খুঁজুন..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => void loadAdminData()}
              className="w-9 h-9 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center shrink-0 cursor-pointer"
              title="রিফ্রেশ করুন"
            >
              <RefreshCw className={`w-4 h-4 ${loadingAdmin ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          {activeTable === 'orders' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500">
                  <th className="px-4 py-3">প্রোভাইডার</th>
                  <th className="px-4 py-3">ধরন</th>
                  <th className="px-4 py-3">পরিমাণ</th>
                  <th className="px-4 py-3">রিওয়ার্ড</th>
                  <th className="px-4 py-3">ওয়ালেট</th>
                  <th className="px-4 py-3">অবস্থা</th>
                  <th className="px-4 py-3 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                      কোনো অর্ডার রেকর্ড পাওয়া যায়নি।
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {o.provider}
                        {o.isPremium && (
                          <span className="ml-1.5 text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                            ভিআইপি
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 uppercase font-semibold text-slate-600">
                        {o.orderType}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900 tabular-nums">
                        ৳{o.amount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-emerald-600 font-semibold tabular-nums">
                        +৳{o.rewardAmount} / {o.rewardPoints} পয়েন্ট
                      </td>
                      <td className="px-4 py-3 font-mono-num text-slate-600">
                        {o.walletNumber || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            o.status === 'completed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : o.status === 'active'
                                ? 'bg-blue-50 text-blue-700'
                                : o.status === 'available'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => setEditingOrder(o)}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminDeleteOrder(o.id);
                                await loadAdminData();
                              }}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {activeTable === 'wallets' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500">
                  <th className="px-4 py-3">প্রোভাইডার</th>
                  <th className="px-4 py-3">অ্যাকাউন্ট নাম</th>
                  <th className="px-4 py-3">ওয়ালেট নম্বর</th>
                  <th className="px-4 py-3">সুবিধা</th>
                  <th className="px-4 py-3">অবস্থা</th>
                  <th className="px-4 py-3 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredWallets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                      কোনো ওয়ালেট পাওয়া যায়নি।
                    </td>
                  </tr>
                ) : (
                  filteredWallets.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold text-slate-900">{w.provider}</td>
                      <td className="px-4 py-3 text-slate-700">{w.accountName}</td>
                      <td className="px-4 py-3 font-mono-num text-slate-800 font-semibold">
                        {w.accountNumber}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {[w.supportsBuy && 'ক্রয়', w.supportsSell && 'বিক্রয়']
                          .filter(Boolean)
                          .join(' · ')}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            w.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {w.status === 'active' ? 'সক্রিয়' : 'বন্ধ'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setEditingWallet(w)}
                          className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteWalletAccount(w.id);
                            if (isAdmin) await loadAdminData();
                          }}
                          className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {activeTable === 'transactions' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500">
                  <th className="px-4 py-3">বিবরণ</th>
                  <th className="px-4 py-3">ধরন</th>
                  <th className="px-4 py-3">মাধ্যম</th>
                  <th className="px-4 py-3">পরিমাণ</th>
                  <th className="px-4 py-3">পয়েন্ট</th>
                  <th className="px-4 py-3">অবস্থা</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredTxs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                      এখনও কোনো লেনদেন হয়নি।
                    </td>
                  </tr>
                ) : (
                  filteredTxs.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900">{t.title}</td>
                      <td className="px-4 py-3 uppercase text-slate-500 font-semibold">
                        {t.txType}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{t.provider || '-'}</td>
                      <td className="px-4 py-3 font-bold text-slate-900 tabular-nums">
                        ৳{t.amount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#2563EB] tabular-nums">
                        +{t.points} পয়েন্ট
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {activeTable === 'users' && isAdmin && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500">
                  <th className="px-4 py-3">ইউজার</th>
                  <th className="px-4 py-3">আইডি</th>
                  <th className="px-4 py-3">ব্যালেন্স</th>
                  <th className="px-4 py-3">পয়েন্ট</th>
                  <th className="px-4 py-3">মোট আয়</th>
                  <th className="px-4 py-3 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredUsers.map((u) => (
                  <tr key={u.uid} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{u.displayName}</p>
                      <p className="text-[11px] text-slate-400">{u.phoneMasked}</p>
                    </td>
                    <td className="px-4 py-3 font-mono-num text-slate-600">{u.numericId}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 tabular-nums">
                      ৳{u.balance.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#2563EB] tabular-nums">
                      {u.rewardPoints} পয়েন্ট
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-700 tabular-nums">
                      ৳{u.totalEarnings.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditingUser(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>এডিট</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* নতুন অর্ডার মোডাল */}
      {showCreateOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">নতুন ডাটাবেস অর্ডার</h3>
              <button
                type="button"
                onClick={() => setShowCreateOrder(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateOrder} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">ধরন</label>
                  <select
                    value={orderType}
                    onChange={(e) => setOrderType(e.target.value as 'buy' | 'sell' | 'recharge')}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-semibold"
                  >
                    <option value="buy">ক্রয় (আর্ন পুল)</option>
                    <option value="sell">বিক্রয় অর্ডার</option>
                    <option value="recharge">রিচার্জ অর্ডার</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">প্রোভাইডার</label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value as WalletProvider)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-semibold"
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">পরিমাণ (৳)</label>
                  <input
                    type="number"
                    min={1}
                    max={1000000}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">রিওয়ার্ড (৳)</label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    required
                    value={rewardAmount}
                    onChange={(e) => setRewardAmount(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">পয়েন্ট</label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    required
                    value={rewardPoints}
                    onChange={(e) => setRewardPoints(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">ওয়ালেট নম্বর</label>
                <input
                  type="text"
                  maxLength={30}
                  value={walletNumber}
                  onChange={(e) => setWalletNumber(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPremium}
                  onChange={(e) => setIsPremium(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>প্রিমিয়াম অর্ডার হিসেবে চিহ্নিত করুন</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                {saving ? 'সেভ হচ্ছে...' : 'ডাটাবেসে অর্ডার যোগ করুন'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ওয়ালেট এডিট মোডাল */}
      {editingWallet && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">ওয়ালেট এডিট</h3>
              <button
                type="button"
                onClick={() => setEditingWallet(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await updateWalletAccount(editingWallet.id, {
                  accountName: editingWallet.accountName,
                  accountNumber: editingWallet.accountNumber,
                  supportsBuy: editingWallet.supportsBuy,
                  supportsSell: editingWallet.supportsSell,
                  status: editingWallet.status,
                });
                setEditingWallet(null);
                if (isAdmin) await loadAdminData();
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">অ্যাকাউন্ট নাম</label>
                <input
                  type="text"
                  required
                  value={editingWallet.accountName}
                  onChange={(e) =>
                    setEditingWallet({ ...editingWallet, accountName: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">নম্বর</label>
                <input
                  type="text"
                  required
                  value={editingWallet.accountNumber}
                  onChange={(e) =>
                    setEditingWallet({ ...editingWallet, accountNumber: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">অবস্থা</label>
                <select
                  value={editingWallet.status}
                  onChange={(e) =>
                    setEditingWallet({
                      ...editingWallet,
                      status: e.target.value as 'active' | 'paused',
                    })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="active">সক্রিয় (active)</option>
                  <option value="paused">বন্ধ (paused)</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
              >
                পরিবর্তন সেভ করুন
              </button>
            </form>
          </div>
        </div>
      )}

      {/* অর্ডার এডিট মোডাল (অ্যাডমিন) */}
      {editingOrder && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">অর্ডার এডিট</h3>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminUpdateOrder(editingOrder.id, {
                  amount: editingOrder.amount,
                  rewardAmount: editingOrder.rewardAmount,
                  rewardPoints: editingOrder.rewardPoints,
                  status: editingOrder.status,
                });
                setEditingOrder(null);
                await loadAdminData();
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">পরিমাণ (৳)</label>
                <input
                  type="number"
                  value={editingOrder.amount}
                  onChange={(e) =>
                    setEditingOrder({ ...editingOrder, amount: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">রিওয়ার্ড (৳)</label>
                <input
                  type="number"
                  value={editingOrder.rewardAmount}
                  onChange={(e) =>
                    setEditingOrder({ ...editingOrder, rewardAmount: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">অবস্থা</label>
                <select
                  value={editingOrder.status}
                  onChange={(e) =>
                    setEditingOrder({
                      ...editingOrder,
                      status: e.target.value as OrderRecord['status'],
                    })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="available">available</option>
                  <option value="active">active</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
              >
                আপডেট করুন
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ইউজার ব্যালেন্স এডিট মোডাল (অ্যাডমিন) */}
      {editingUser && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                ইউজার এডিট ({editingUser.numericId})
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminUpdateUserStats(editingUser.uid, {
                  balance: editingUser.balance,
                  rewardPoints: editingUser.rewardPoints,
                  todayEarnings: editingUser.todayEarnings,
                  totalEarnings: editingUser.totalEarnings,
                });
                setEditingUser(null);
                await loadAdminData();
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">ব্যালেন্স (৳)</label>
                <input
                  type="number"
                  value={editingUser.balance}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, balance: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">রিওয়ার্ড পয়েন্ট</label>
                <input
                  type="number"
                  value={editingUser.rewardPoints}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, rewardPoints: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">মোট আয় (৳)</label>
                <input
                  type="number"
                  value={editingUser.totalEarnings}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, totalEarnings: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
              >
                ব্যালেন্স সেভ করুন
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
