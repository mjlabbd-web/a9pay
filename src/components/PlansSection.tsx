import { useState } from 'react';
import { Calendar, CheckCircle2, TrendingUp } from 'lucide-react';
import type { RewardClaim } from '../types';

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

export function PlansSection({
  userBalance,
  rewardClaims,
  onActivatePlan,
  onClaimPlanProfit,
  onOpenDeposit,
}: {
  userBalance: number;
  rewardClaims: RewardClaim[];
  onActivatePlan: (plan: EarnPlan) => Promise<void>;
  onClaimPlanProfit: (plan: EarnPlan) => Promise<void>;
  onOpenDeposit: () => void;
}) {
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const [insufficientPlan, setInsufficientPlan] = useState<EarnPlan | null>(null);

  const activePlanKeys = new Set(
    rewardClaims.filter((c) => c.category === 'earn_plan').map((c) => c.tierKey)
  );

  return (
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
                  {/* প্ল্যানে a9pay লোগো */}
                  <div className="bg-white rounded-lg px-2 py-1 shadow-2xs flex items-center">
                    <img
                      src="/assets/aistudio/logo_22648825.png"
                      alt="a9pay"
                      className="h-3.5 object-contain"
                    />
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold">{plan.name}</h3>
                    <p className="text-2xl font-black tabular-nums mt-0.5">
                      ৳{plan.price.toLocaleString()}
                    </p>
                  </div>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-400/25 text-emerald-100 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      সক্রিয়
                    </span>
                  )}
                </div>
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
  );
}
