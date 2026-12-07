import { useState } from 'react';
import {
  RotateCw,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ReceiptText,
  Crown,
  PlusCircle,
  CheckCircle2,
  Sparkles,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import type { AmountRange, OrderRecord, RewardClaim, WalletProvider } from '../types';
import { ProviderIcon } from './ProviderIcons';

const AMOUNT_RANGES: Array<'All' | AmountRange> = [
  'All',
  '100-200',
  '200-1k',
  '1k-4k',
  '4k-10k',
  '10k-20k',
  '20k-50k',
];

const PROVIDER_FILTERS: Array<'All' | 'Premium' | WalletProvider> = [
  'All',
  'Premium',
  'Nagad',
  'bKash',
  'UPay',
  'Rocket',
];

export interface EarnPlan {
  id: string;
  name: string;
  badge: string;
  price: number;
  dailyProfit: number;
  durationDays: number;
  points: number;
  accent: string;
}

export const EARN_PLANS: EarnPlan[] = [
  {
    id: 'plan_1_starter',
    name: 'স্টার্টার প্ল্যান',
    badge: 'প্ল্যান ১',
    price: 500,
    dailyProfit: 45,
    durationDays: 7,
    points: 20,
    accent: 'from-blue-600 to-blue-700',
  },
  {
    id: 'plan_2_basic',
    name: 'বেসিক প্ল্যান',
    badge: 'প্ল্যান ২',
    price: 1500,
    dailyProfit: 140,
    durationDays: 15,
    points: 50,
    accent: 'from-cyan-600 to-blue-600',
  },
  {
    id: 'plan_3_silver',
    name: 'সিলভার প্ল্যান',
    badge: 'প্ল্যান ৩',
    price: 3000,
    dailyProfit: 300,
    durationDays: 30,
    points: 100,
    accent: 'from-indigo-600 to-blue-700',
  },
  {
    id: 'plan_4_gold',
    name: 'গোল্ড প্ল্যান',
    badge: 'প্ল্যান ৪ · জনপ্রিয়',
    price: 7000,
    dailyProfit: 750,
    durationDays: 30,
    points: 220,
    accent: 'from-amber-500 to-orange-600',
  },
  {
    id: 'plan_5_platinum',
    name: 'প্ল্যাটিনাম প্ল্যান',
    badge: 'প্ল্যান ৫',
    price: 15000,
    dailyProfit: 1700,
    durationDays: 45,
    points: 450,
    accent: 'from-emerald-600 to-teal-700',
  },
  {
    id: 'plan_6_vip',
    name: 'ভিআইপি ডায়মন্ড প্ল্যান',
    badge: 'প্ল্যান ৬ · ভিআইপি',
    price: 30000,
    dailyProfit: 3800,
    durationDays: 60,
    points: 900,
    accent: 'from-slate-800 to-slate-950',
  },
];

export function EarnView({
  userBalance,
  rewardClaims,
  availableOrders,
  activeOrders,
  onActivatePlan,
  onClaimPlanProfit,
  onOpenDeposit,
  onClaimOrder,
  onOpenActiveOrders,
  onSeedOrders,
  onRefresh,
}: {
  userBalance: number;
  rewardClaims: RewardClaim[];
  availableOrders: OrderRecord[];
  activeOrders: OrderRecord[];
  onActivatePlan: (plan: EarnPlan) => Promise<void>;
  onClaimPlanProfit: (plan: EarnPlan) => Promise<void>;
  onOpenDeposit: () => void;
  onClaimOrder: (order: OrderRecord) => Promise<void>;
  onOpenActiveOrders: () => void;
  onSeedOrders: () => Promise<void>;
  onRefresh: () => void;
}) {
  const [subTab, setSubTab] = useState<'plans' | 'orders'>('plans');
  const [selectedRange, setSelectedRange] = useState<'All' | AmountRange>('All');
  const [selectedProvider, setSelectedProvider] = useState<'All' | 'Premium' | WalletProvider>('All');
  const [sortAsc, setSortAsc] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const [insufficientPlan, setInsufficientPlan] = useState<EarnPlan | null>(null);

  const activePlanKeys = new Set(
    rewardClaims.filter((c) => c.category === 'earn_plan').map((c) => c.tierKey)
  );

  const filtered = availableOrders
    .filter((o) => o.orderType === 'buy')
    .filter((o) => selectedRange === 'All' || o.amountRange === selectedRange)
    .filter((o) => {
      if (selectedProvider === 'All') return true;
      if (selectedProvider === 'Premium') return o.isPremium;
      return o.provider === selectedProvider;
    })
    .sort((a, b) => (sortAsc ? a.amount - b.amount : b.amount - a.amount));

  const handleClaim = async (order: OrderRecord) => {
    setClaimingId(order.id);
    try {
      await onClaimOrder(order);
    } finally {
      setClaimingId(null);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedOrders();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* ৬টি প্ল্যান ও অর্ডার মার্কেট সুইচার */}
      <div className="bg-white rounded-2xl p-1.5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setSubTab('plans')}
          className={`h-10 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'plans'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>আর্ন প্ল্যান (৬টি)</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('orders')}
          className={`h-10 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'orders'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ReceiptText className="w-3.5 h-3.5" />
          <span>অর্ডার মার্কেট ({filtered.length})</span>
        </button>
      </div>

      {subTab === 'plans' ? (
        <div className="space-y-3">
          {insufficientPlan && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-amber-900">
                  {insufficientPlan.name} চালু করতে পর্যাপ্ত ব্যালেন্স নেই
                </p>
                <p className="text-xs text-amber-700 mt-0.5 tabular-nums">
                  প্রয়োজন ৳{insufficientPlan.price.toLocaleString()} · আপনার বর্তমান ব্যালেন্স ৳
                  {userBalance.toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setInsufficientPlan(null)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-xs font-semibold text-amber-800 cursor-pointer"
                >
                  বন্ধ করুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInsufficientPlan(null);
                    onOpenDeposit();
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
                >
                  এখনই ডিপোজিট করুন
                </button>
              </div>
            </div>
          )}

          {/* ৬টি আর্ন প্ল্যান গ্রিড */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {EARN_PLANS.map((plan) => {
              const isActive = activePlanKeys.has(plan.id);
              const totalReturn = plan.dailyProfit * plan.durationDays;

              return (
                <div
                  key={plan.id}
                  className="bg-white rounded-2xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 overflow-hidden flex flex-col justify-between"
                >
                  <div className={`bg-gradient-to-r ${plan.accent} px-4 py-3.5 text-white`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold bg-white/20 px-2.5 py-0.5 rounded-full">
                        {plan.badge}
                      </span>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-400/25 text-emerald-100 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          সক্রিয়
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-extrabold mt-2">{plan.name}</h3>
                    <p className="text-2xl font-black tabular-nums mt-0.5">
                      ৳{plan.price.toLocaleString()}
                    </p>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-2.5">
                      <div>
                        <p className="text-[10px] text-slate-500">দৈনিক আয়</p>
                        <p className="text-xs font-extrabold text-emerald-600 tabular-nums mt-0.5">
                          ৳{plan.dailyProfit.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 flex items-center justify-center gap-0.5">
                          <Calendar className="w-3 h-3" /> মেয়াদ
                        </p>
                        <p className="text-xs font-extrabold text-slate-800 tabular-nums mt-0.5">
                          {plan.durationDays} দিন
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 flex items-center justify-center gap-0.5">
                          <TrendingUp className="w-3 h-3" /> মোট আয়
                        </p>
                        <p className="text-xs font-extrabold text-[#2563EB] tabular-nums mt-0.5">
                          ৳{totalReturn.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {isActive ? (
                      <button
                        type="button"
                        disabled={busyPlanId === plan.id}
                        onClick={async () => {
                          setBusyPlanId(plan.id);
                          try {
                            await onClaimPlanProfit(plan);
                          } finally {
                            setBusyPlanId(null);
                          }
                        }}
                        className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        {busyPlanId === plan.id
                          ? 'সংগ্রহ হচ্ছে...'
                          : `দৈনিক আয় সংগ্রহ করুন (+৳${plan.dailyProfit})`}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyPlanId === plan.id}
                        onClick={async () => {
                          if (userBalance < plan.price) {
                            setInsufficientPlan(plan);
                            return;
                          }
                          setBusyPlanId(plan.id);
                          try {
                            await onActivatePlan(plan);
                          } finally {
                            setBusyPlanId(null);
                          }
                        }}
                        className="w-full h-10 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        {busyPlanId === plan.id
                          ? 'চালু হচ্ছে...'
                          : `প্ল্যান চালু করুন (৳${plan.price.toLocaleString()})`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* ফিল্টার কার্ড */}
          <div className="bg-white rounded-2xl p-3 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 space-y-2.5">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {AMOUNT_RANGES.map((range) => {
                const active = selectedRange === range;
                return (
                  <button
                    key={range}
                    type="button"
                    onClick={() => setSelectedRange(range)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {range === 'All' ? 'সব' : range}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {PROVIDER_FILTERS.map((pf) => {
                  const active = selectedProvider === pf;
                  if (pf === 'Premium') {
                    return (
                      <button
                        key={pf}
                        type="button"
                        onClick={() => setSelectedProvider(pf)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer flex items-center gap-1 ${
                          active
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-[#FEF3C7] text-[#B45309] border-[#FCD34D] hover:bg-amber-100'
                        }`}
                      >
                        <Crown className="w-3 h-3" />
                        <span>প্রিমিয়াম</span>
                      </button>
                    );
                  }

                  return (
                    <button
                      key={pf}
                      type="button"
                      onClick={() => setSelectedProvider(pf)}
                      className={`px-2.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                        active
                          ? pf === 'All'
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-300'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {pf !== 'All' && <ProviderIcon provider={pf} size="sm" />}
                      <span>{pf === 'All' ? 'সব' : pf}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 shrink-0 pl-1 border-l border-slate-100">
                <button
                  type="button"
                  onClick={onRefresh}
                  aria-label="রিফ্রেশ"
                  className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSortAsc((prev) => !prev)}
                  aria-label="সাজান"
                  className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  {sortAsc ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 rounded-2xl bg-slate-200/60 flex items-center justify-center mb-3">
                <div className="w-14 h-16 bg-white rounded-lg shadow-xs border border-slate-200 flex flex-col justify-center gap-1.5 px-2.5">
                  <div className="h-1.5 w-full bg-slate-200 rounded" />
                  <div className="h-1.5 w-4/5 bg-slate-200 rounded" />
                  <div className="h-1.5 w-3/5 bg-slate-200 rounded" />
                </div>
              </div>
              <p className="text-sm font-medium text-slate-400">কোনো ডাটা পাওয়া যায়নি</p>
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{seeding ? 'অর্ডার লোড হচ্ছে...' : 'স্যাম্পল অর্ডার লোড করুন'}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ProviderIcon provider={order.provider} size="md" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-slate-900">{order.provider}</span>
                          {order.isPremium && (
                            <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                              প্রিমিয়াম
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 font-mono-num mt-0.5">
                          {order.walletNumber || 'এজেন্ট পুল'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-slate-900 tabular-nums">
                        ৳{order.amount.toLocaleString()}
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-600 tabular-nums">
                        +৳{order.rewardAmount} · +{order.rewardPoints} পয়েন্ট
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleClaim(order)}
                    disabled={claimingId === order.id}
                    className="w-full h-10 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {claimingId === order.id ? 'গ্রহণ করা হচ্ছে...' : 'অর্ডার গ্রহণ করুন'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ফ্লোটিং চলমান অর্ডার বার */}
      <div className="fixed bottom-[68px] md:bottom-6 left-4 right-4 md:left-auto md:right-8 md:w-96 z-30">
        <button
          type="button"
          onClick={onOpenActiveOrders}
          className="w-full bg-[#EFF5FF] hover:bg-[#E4EEFF] border border-[#DBEAFE] rounded-2xl px-3.5 py-2.5 shadow-md flex items-center justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#111827] text-white flex items-center justify-center shrink-0">
              <ReceiptText className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="inline-block text-[9px] font-extrabold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                চলমান ক্রয়
              </span>
              <p className="text-sm font-bold text-slate-900 leading-tight mt-0.5">
                সক্রিয় অর্ডারসমূহ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="text-right">
              <p className="text-sm font-extrabold text-slate-900 tabular-nums leading-none">
                {activeOrders.length}/1
              </p>
              <p className="text-[9px] font-bold text-slate-400 mt-0.5">দেখুন</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}
