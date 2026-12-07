import { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Gift,
  Copy,
  Check,
  Sparkles,
  LogOut,
  Database,
  Bell,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import type {
  NotificationItem,
  OrderRecord,
  RewardClaim,
  TransactionRecord,
  UserProfile,
  WalletAccount,
  WalletProvider,
} from '../types';
import { ProviderIcon } from './ProviderIcons';

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

type DepositMethod = 'bKash' | 'Nagad' | 'GoPay' | 'Binance Pay';

const DEPOSIT_GATEWAYS: Record<
  DepositMethod,
  {
    label: string;
    subtitle: string;
    accountLabel: string;
    accountValue: string;
    extraAddress?: string;
    instruction: string;
    accent: string;
  }
> = {
  bKash: {
    label: 'bKash',
    subtitle: 'ক্যাশ আউট / সেন্ড মানি',
    accountLabel: 'GoPay বিকাশ এজেন্ট নম্বর',
    accountValue: '01788-904521',
    instruction: 'আপনার বিকাশ অ্যাপ থেকে উপরের এজেন্ট নম্বরে ক্যাশ আউট করে নিচে TrxID দিন।',
    accent: 'border-[#E2136E] bg-pink-50/70 text-[#E2136E]',
  },
  Nagad: {
    label: 'Nagad',
    subtitle: 'ক্যাশ আউট / সেন্ড মানি',
    accountLabel: 'GoPay নগদ এজেন্ট নম্বর',
    accountValue: '01877-652310',
    instruction: 'আপনার নগদ অ্যাপ থেকে উপরের এজেন্ট নম্বরে ক্যাশ আউট করে নিচে TrxID দিন।',
    accent: 'border-[#F97316] bg-orange-50/70 text-[#EA580C]',
  },
  GoPay: {
    label: 'GoPay',
    subtitle: 'তাৎক্ষণিক গেটওয়ে পে',
    accountLabel: 'GoPay মার্চেন্ট গেটওয়ে আইডি',
    accountValue: 'GP-99401288',
    instruction: 'GoPay অ্যাপ বা ওয়ালেট থেকে এই মার্চেন্ট আইডিতে পেমেন্ট করে রেফারেন্স দিন।',
    accent: 'border-[#00AED6] bg-cyan-50/70 text-[#0081A7]',
  },
  'Binance Pay': {
    label: 'USD / Binance Pay',
    subtitle: 'USDT · 1 USD = ৳১২২',
    accountLabel: 'Binance Pay ID',
    accountValue: '482910455',
    extraAddress: 'TRC20: TXk9vR4mQpL8n2wZ7pQ9a',
    instruction: 'Binance Pay ID অথবা USDT TRC20 ঠিকানায় USD পাঠিয়ে Order/TxID দিন।',
    accent: 'border-amber-500 bg-amber-50/70 text-amber-800',
  },
};

export function DepositModal({
  open,
  onClose,
  onSubmitDeposit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitDeposit: (input: {
    method: DepositMethod;
    bdtAmount: number;
    usdAmount?: number;
    senderAccount: string;
    trxId: string;
  }) => Promise<void>;
}) {
  const [method, setMethod] = useState<DepositMethod>('bKash');
  const [bdtInput, setBdtInput] = useState('1000');
  const [usdInput, setUsdInput] = useState('10');
  const [senderAccount, setSenderAccount] = useState('');
  const [trxId, setTrxId] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const usdRate = 122;

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(900);
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [open]);

  if (!open) return null;

  const isUsd = method === 'Binance Pay';
  const usdVal = Math.max(0, Number(usdInput) || 0);
  const bdtAmount = isUsd ? Math.round(usdVal * usdRate) : Math.max(0, Number(bdtInput) || 0);
  const gateway = DEPOSIT_GATEWAYS[method];

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleCopy = (key: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bdtAmount < 100) {
      setError('সর্বনিম্ন ডিপোজিট পরিমাণ ৳১০০ (বা $১)।');
      return;
    }
    if (senderAccount.trim().length < 4) {
      setError(
        isUsd
          ? 'আপনার Binance Pay UID বা ওয়ালেট নম্বর দিন।'
          : 'যে নম্বর থেকে টাকা পাঠিয়েছেন সেই নম্বরটি দিন।'
      );
      return;
    }
    if (trxId.trim().length < 4) {
      setError('সঠিক ট্রানজেকশন আইডি (TrxID) লিখুন।');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await onSubmitDeposit({
        method,
        bdtAmount,
        usdAmount: isUsd ? usdVal : undefined,
        senderAccount: senderAccount.trim(),
        trxId: trxId.trim(),
      });
      setSenderAccount('');
      setTrxId('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ডিপোজিট সাবমিট ব্যর্থ হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell title="A9pay.com · GoPay ডিপোজিট" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* GoPay Header Bar with Timer */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0081A7] to-[#00AED6] text-white px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-cyan-100">GoPay পেমেন্ট গেটওয়ে</p>
            <p className="text-lg font-extrabold tabular-nums">
              ৳{bdtAmount.toLocaleString()}
              {isUsd && (
                <span className="text-xs font-bold text-cyan-100 ml-1.5">
                  (${usdVal} USDT)
                </span>
              )}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-cyan-100 flex items-center justify-end gap-1">
              <Clock className="w-3 h-3" /> সময় বাকি
            </p>
            <p className="text-sm font-black font-mono-num">
              {mins}:{secs}
            </p>
          </div>
        </div>

        {/* পেমেন্ট মেথড নির্বাচন: bKash, Nagad, GoPay, Binance Pay */}
        <div>
          <p className="text-xs font-bold text-slate-600 mb-2">পেমেন্ট মেথড বেছে নিন</p>
          <div className="grid grid-cols-2 gap-2">
            {(['bKash', 'Nagad', 'GoPay', 'Binance Pay'] as DepositMethod[]).map((m) => {
              const active = method === m;
              const info = DEPOSIT_GATEWAYS[m];
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                    active
                      ? `${info.accent} ring-1 ring-current/30`
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <ProviderIcon provider={m} size="md" />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold truncate">{info.label}</p>
                    <p className="text-[10px] opacity-80 truncate">{info.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* পরিমাণ নির্বাচন */}
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">
            {isUsd ? 'ডিপোজিট পরিমাণ (USD / USDT)' : 'ডিপোজিট পরিমাণ (টাকা)'}
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {isUsd
              ? ['10', '25', '50', '100', '250'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setUsdInput(val)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      usdInput === val
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    ${val}
                  </button>
                ))
              : ['500', '1000', '2000', '5000', '10000'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setBdtInput(val)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      bdtInput === val
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    ৳{Number(val).toLocaleString()}
                  </button>
                ))}
          </div>
          <input
            type="number"
            min={isUsd ? 1 : 100}
            max={isUsd ? 10000 : 500000}
            value={isUsd ? usdInput : bdtInput}
            onChange={(e) => (isUsd ? setUsdInput(e.target.value) : setBdtInput(e.target.value))}
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* ধাপ ১: গোপে মার্চেন্ট / এজেন্ট / বাইন্যান্স পে আইডি */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-slate-500">{gateway.accountLabel}</p>
              <p className="text-base font-extrabold text-slate-900 font-mono-num">
                {gateway.accountValue}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('main', gateway.accountValue)}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#2563EB] hover:bg-blue-50 inline-flex items-center gap-1 cursor-pointer"
            >
              {copiedKey === 'main' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'main' ? 'কপি হয়েছে' : 'কপি করুন'}</span>
            </button>
          </div>

          {gateway.extraAddress && (
            <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-slate-500">USDT TRC20 ঠিকানা</p>
                <p className="text-xs font-bold text-slate-800 font-mono-num truncate">
                  {gateway.extraAddress.replace('TRC20: ', '')}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopy('trc20', gateway.extraAddress!.replace('TRC20: ', ''))
                }
                className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-[#2563EB] shrink-0 cursor-pointer"
              >
                {copiedKey === 'trc20' ? 'কপি হয়েছে' : 'কপি'}
              </button>
            </div>
          )}

          <p className="text-[11px] text-slate-600 leading-relaxed">{gateway.instruction}</p>
        </div>

        {/* ধাপ ২: প্রেরকের তথ্য ও TrxID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {isUsd ? 'আপনার Binance UID' : 'প্রেরকের ওয়ালেট নম্বর'}
            </label>
            <input
              type="text"
              required
              maxLength={40}
              value={senderAccount}
              onChange={(e) => setSenderAccount(e.target.value)}
              placeholder={isUsd ? 'UID-984512' : '017XXXXXXXX'}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              ট্রানজেকশন আইডি (TrxID)
            </label>
            <input
              type="text"
              required
              maxLength={40}
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              placeholder="BKA89X721Q"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {error && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{loading ? 'যাচাই হচ্ছে...' : `ডিপোজিট নিশ্চিত করুন (৳${bdtAmount.toLocaleString()})`}</span>
        </button>
      </form>
    </ModalShell>
  );
}

export function SellOrderModal({
  open,
  wallets,
  onClose,
  onCreateSell,
}: {
  open: boolean;
  wallets: WalletAccount[];
  onClose: () => void;
  onCreateSell: (input: {
    provider: WalletProvider;
    amount: number;
    walletNumber: string;
  }) => Promise<void>;
}) {
  const [provider, setProvider] = useState<WalletProvider>(wallets[0]?.provider || 'Nagad');
  const [amount, setAmount] = useState('1000');
  const [walletNumber, setWalletNumber] = useState(wallets[0]?.accountNumber || '');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  return (
    <ModalShell title="বিক্রয় অর্ডার তৈরি করুন" onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const num = Number(amount);
          if (!num || num <= 0) return;
          setLoading(true);
          try {
            await onCreateSell({
              provider,
              amount: num,
              walletNumber: walletNumber || '01700-000000',
            });
            onClose();
          } finally {
            setLoading(false);
          }
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">প্রোভাইডার</label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as WalletProvider)}
            className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-semibold"
          >
            {(['Nagad', 'bKash', 'Uddokta', 'bKash Agent', 'UPay', 'Rocket'] as WalletProvider[]).map(
              (p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              )
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            বিক্রয় পরিমাণ (টাকা)
          </label>
          <input
            type="number"
            min={100}
            max={500000}
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            টাকা গ্রহণের ওয়ালেট নম্বর
          </label>
          <input
            type="text"
            required
            value={walletNumber}
            onChange={(e) => setWalletNumber(e.target.value)}
            placeholder="017XXXXXXXX"
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-bold disabled:opacity-60 cursor-pointer"
        >
          {loading ? 'সাবমিট হচ্ছে...' : 'বিক্রয় অর্ডার জমা দিন'}
        </button>
      </form>
    </ModalShell>
  );
}

export function TeamReferModal({
  open,
  profile,
  onClose,
}: {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  if (!open) return null;

  const referralCode = `A9-${profile.numericId}`;

  return (
    <ModalShell title="টিম ও রেফারেল" onClose={onClose}>
      <div className="space-y-4">
        <div className="balance-card-bg rounded-2xl p-4 text-white">
          <p className="text-xs text-blue-100">আপনার রেফারেল কোড</p>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-xl font-extrabold font-mono-num tracking-wider">
              {referralCode}
            </span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(referralCode);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'কপি হয়েছে' : 'কপি করুন'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-xs text-slate-500">টিয়ার ১ কমিশন</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">২.৫%</p>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-xs text-slate-500">ইনভাইট বোনাস</p>
            <p className="text-lg font-extrabold text-[#F97316] mt-0.5">৳ ২০০</p>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

export function ActiveOrdersModal({
  open,
  orders,
  onClose,
  onComplete,
  onCancel,
}: {
  open: boolean;
  orders: OrderRecord[];
  onClose: () => void;
  onComplete: (order: OrderRecord) => Promise<void>;
  onCancel: (orderId: string) => Promise<void>;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  if (!open) return null;

  return (
    <ModalShell title={`সক্রিয় অর্ডার (${orders.length})`} onClose={onClose}>
      {orders.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-6">
          বর্তমানে কোনো সক্রিয় অর্ডার নেই। অর্ডার মার্কেট থেকে অর্ডার গ্রহণ করুন অথবা বিক্রয় অর্ডার দিন।
        </p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ProviderIcon provider={o.provider} size="md" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {o.provider} ({o.orderType.toUpperCase()})
                    </p>
                    <p className="text-xs text-slate-500 font-mono-num">{o.walletNumber}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-extrabold text-slate-900 tabular-nums">
                    ৳{o.amount.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-600">
                    +৳{o.rewardAmount} · +{o.rewardPoints} পয়েন্ট
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busyId === o.id}
                  onClick={async () => {
                    setBusyId(o.id);
                    try {
                      await onCancel(o.id);
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className="h-9 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  disabled={busyId === o.id}
                  onClick={async () => {
                    setBusyId(o.id);
                    try {
                      await onComplete(o);
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className="h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  {busyId === o.id ? 'সম্পন্ন হচ্ছে...' : 'অর্ডার সম্পন্ন করুন'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModalShell>
  );
}

export function LuckyCardModal({
  open,
  profile,
  claims,
  onClose,
  onSpin,
}: {
  open: boolean;
  profile: UserProfile;
  claims: RewardClaim[];
  onClose: () => void;
  onSpin: () => Promise<{ prizeAmount: number; prizePoints: number }>;
}) {
  const [spinning, setSpinning] = useState(false);
  const [lastWin, setLastWin] = useState<{ prizeAmount: number; prizePoints: number } | null>(null);

  if (!open) return null;

  const luckyHistory = claims.filter((c) => c.category === 'lucky_card');

  return (
    <ModalShell title="লাকি কার্ড" onClose={onClose}>
      <div className="space-y-4">
        <div className="lucky-card-bg rounded-2xl p-5 text-white text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
            <Gift className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold tracking-wider text-amber-400">
            বাকি সুযোগ: {profile.luckyChances} টি
          </p>
          <h4 className="text-lg font-extrabold">জিতে নিন সর্বোচ্চ ৳২০০ + ১০০ পয়েন্ট</h4>

          {lastWin && (
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold">
              অভিনন্দন! আপনি পেয়েছেন ৳{lastWin.prizeAmount} এবং {lastWin.prizePoints} পয়েন্ট!
            </div>
          )}

          <button
            type="button"
            disabled={spinning || profile.luckyChances <= 0}
            onClick={async () => {
              setSpinning(true);
              try {
                const res = await onSpin();
                setLastWin(res);
              } finally {
                setSpinning(false);
              }
            }}
            className="w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm disabled:opacity-50 cursor-pointer mt-2"
          >
            {spinning
              ? 'কার্ড খোলা হচ্ছে...'
              : profile.luckyChances > 0
                ? 'লাকি কার্ড খুলুন'
                : 'কোনো সুযোগ বাকি নেই'}
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-500">সাম্প্রতিক পুরস্কারসমূহ</p>
          {luckyHistory.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">এখনও কোনো পুরস্কার খোলা হয়নি।</p>
          ) : (
            luckyHistory.slice(0, 5).map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs"
              >
                <span className="font-semibold text-slate-800">{c.title}</span>
                <span className="font-bold text-emerald-600">+{c.rewardPoints} পয়েন্ট</span>
              </div>
            ))
          )}
        </div>
      </div>
    </ModalShell>
  );
}

export function RewardTiersModal({
  mode,
  claims,
  walletCount,
  onClose,
  onClaim,
}: {
  mode: 'milestone' | 'group_stage' | 'starter_task' | null;
  claims: RewardClaim[];
  walletCount: number;
  onClose: () => void;
  onClaim: (input: {
    category: RewardClaim['category'];
    tierKey: string;
    title: string;
    rewardAmount: number;
    rewardPoints: number;
  }) => Promise<void>;
}) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  if (!mode) return null;

  const tiers =
    mode === 'milestone'
      ? [
          { key: 'ms_1', title: 'মাইলস্টোন ধাপ ১ · স্টার্টার কার্যক্রম', amount: 20, points: 10 },
          { key: 'ms_2', title: 'মাইলস্টোন ধাপ ২ · সক্রিয় ট্রেডার', amount: 50, points: 25 },
          { key: 'ms_3', title: 'মাইলস্টোন ধাপ ৩ · প্রো ওয়ার্কবেঞ্চ', amount: 120, points: 60 },
        ]
      : mode === 'group_stage'
        ? [
            {
              key: 'grp_1',
              title: `প্রথম ওয়ালেট লিঙ্ক বোনাস (${walletCount} টি যুক্ত)`,
              amount: 35,
              points: 20,
            },
            { key: 'grp_2', title: 'গ্রুপ স্টেজ ধাপ ২ বোনাস', amount: 80, points: 45 },
          ]
        : [
            { key: 'st_1', title: 'প্রোফাইল সেটআপ সম্পন্ন করুন', amount: 15, points: 10 },
            { key: 'st_2', title: 'আর্ন প্ল্যান ও মার্কেট ভিজিট', amount: 25, points: 15 },
          ];

  const title =
    mode === 'milestone'
      ? 'মাইলস্টোন রিওয়ার্ডস'
      : mode === 'group_stage'
        ? 'নতুন কার্ড গ্রুপ স্টেজ রিওয়ার্ড'
        : 'স্টার্টার টাস্ক';

  return (
    <ModalShell title={title} onClose={onClose}>
      <div className="space-y-3">
        {tiers.map((t) => {
          const alreadyClaimed = claims.some((c) => c.tierKey === t.key);
          return (
            <div
              key={t.key}
              className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{t.title}</p>
                <p className="text-xs font-semibold text-emerald-600 mt-0.5 tabular-nums">
                  +৳{t.amount} টাকা · +{t.points} পয়েন্ট
                </p>
              </div>
              {alreadyClaimed ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  সংগৃহীত
                </span>
              ) : (
                <button
                  type="button"
                  disabled={busyKey === t.key}
                  onClick={async () => {
                    setBusyKey(t.key);
                    try {
                      await onClaim({
                        category: mode,
                        tierKey: t.key,
                        title: t.title,
                        rewardAmount: t.amount,
                        rewardPoints: t.points,
                      });
                    } finally {
                      setBusyKey(null);
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  {busyKey === t.key ? 'সংগ্রহ হচ্ছে...' : 'সংগ্রহ করুন'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
}

export function RecordsModal({
  filter,
  transactions,
  orders,
  onClose,
}: {
  filter: 'all' | 'reward' | 'buy' | 'sell' | 'recharge' | null;
  transactions: TransactionRecord[];
  orders: OrderRecord[];
  onClose: () => void;
}) {
  if (!filter) return null;

  const titleMap = {
    all: 'লেনদেনের বিবরণ',
    reward: 'আয়ের বিবরণ',
    buy: 'ক্রয় অর্ডার',
    sell: 'বিক্রয় অর্ডার',
    recharge: 'ডিপোজিট ও রিচার্জ',
  };

  const isOrderTab = filter === 'buy' || filter === 'sell';

  const filteredTxs =
    filter === 'all'
      ? transactions
      : filter === 'recharge'
        ? transactions.filter((t) => t.txType === 'deposit' || t.txType === 'recharge' || t.txType === 'usdt')
        : transactions.filter((t) => t.txType === filter || t.txType === 'bonus');

  const filteredOrders = isOrderTab
    ? orders.filter((o) => o.orderType === filter)
    : [];

  return (
    <ModalShell title={titleMap[filter]} onClose={onClose}>
      {isOrderTab ? (
        filteredOrders.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">এখনও কোনো অর্ডার পাওয়া যায়নি।</p>
        ) : (
          <div className="space-y-2.5">
            {filteredOrders.map((o) => (
              <div
                key={o.id}
                className="p-3 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <ProviderIcon provider={o.provider} size="md" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{o.provider}</p>
                    <p className="text-[11px] text-slate-500 uppercase">{o.status}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                    ৳{o.amount.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-emerald-600 font-semibold">
                    +৳{o.rewardAmount}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredTxs.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-8">এখনও কোনো রেকর্ড নেই।</p>
      ) : (
        <div className="space-y-2.5">
          {filteredTxs.map((t) => (
            <div
              key={t.id}
              className="p-3 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{t.title}</p>
                <p className="text-[11px] text-slate-500">
                  {t.provider || t.txType.toUpperCase()} · {t.status}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                  ৳{t.amount.toLocaleString()}
                </p>
                <p className="text-[11px] font-semibold text-[#2563EB] tabular-nums">
                  +{t.points} পয়েন্ট
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModalShell>
  );
}

export function NotificationsModal({
  open,
  notifications,
  onClose,
  onMarkRead,
  onOpenPromo,
}: {
  open: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkRead: (id: string) => Promise<void>;
  onOpenPromo: () => void;
}) {
  if (!open) return null;

  return (
    <ModalShell title="নোটিফিকেশন" onClose={onClose}>
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenPromo();
          }}
          className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#1E5AF2] to-[#1644C2] text-white text-left flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <p className="text-xs font-extrabold">Nagad Agent ১,২০০ টাকা বোনাস</p>
              <p className="text-[11px] text-blue-100">বোনাসের ধাপ দেখতে ও ওয়ালেট লিঙ্ক করতে ট্যাপ করুন</p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
            প্রমো
          </span>
        </button>

        {notifications.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-sm">
            <Bell className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            কোনো নতুন নোটিফিকেশন নেই
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && void onMarkRead(n.id)}
              className={`p-3.5 rounded-2xl border transition-colors cursor-pointer ${
                n.isRead
                  ? 'bg-slate-50 border-slate-100'
                  : 'bg-blue-50/60 border-blue-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-900">{n.title}</p>
                {!n.isRead && (
                  <span className="text-[10px] font-bold text-[#2563EB]">নতুন</span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">{n.body}</p>
            </div>
          ))
        )}
      </div>
    </ModalShell>
  );
}

export function SettingsModal({
  open,
  profile,
  onClose,
  onSaveProfile,
  onOpenDatabase,
  onSignOut,
}: {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSaveProfile: (displayName: string, phoneMasked: string) => Promise<void>;
  onOpenDatabase: () => void;
  onSignOut: () => Promise<void>;
}) {
  const [name, setName] = useState(profile.displayName);
  const [phone, setPhone] = useState(profile.phoneMasked);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  return (
    <ModalShell title="অ্যাকাউন্ট সেটিংস" onClose={onClose}>
      <div className="space-y-4">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSaving(true);
            try {
              await onSaveProfile(name, phone);
              onClose();
            } finally {
              setSaving(false);
            }
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              প্রদর্শিত নাম
            </label>
            <input
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              অ্যাকাউন্ট / ফোন নম্বর
            </label>
            <input
              type="text"
              required
              maxLength={24}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm font-mono-num"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full h-10 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
          >
            {saving ? 'সেভ হচ্ছে...' : 'প্রোফাইল সেভ করুন'}
          </button>
        </form>

        <div className="pt-3 border-t border-slate-100 space-y-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDatabase();
            }}
            className="w-full h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Database className="w-4 h-4 text-[#2563EB]" />
            <span>ডাটাবেস ম্যানেজমেন্ট সিস্টেম</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="w-full h-10 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>সাইন আউট</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
