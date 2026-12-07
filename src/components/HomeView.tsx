import {
  Wallet,
  Gift,
  Headphones,
  UserPlus,
  History,
  Trophy,
  ChevronRight,
  Sparkles,
  ArrowDownToLine,
  ShieldCheck,
} from 'lucide-react';
import type { RewardClaim, UserProfile } from '../types';
import { PlansSection, type EarnPlan } from './PlansSection';

export function HomeView({
  profile,
  rewardClaims,
  onOpenDeposit,
  onOpenGiftCode,
  onOpenCustomerService,
  onOpenTeam,
  onViewHistory,
  onOpenLuckyCard,
  onOpenMilestone,
  onOpenGroupStage,
  onOpenStarterTasks,
  onOpenNagadPromo,
  onActivatePlan,
  onClaimPlanProfit,
}: {
  profile: UserProfile;
  rewardClaims: RewardClaim[];
  onOpenDeposit: () => void;
  onOpenGiftCode: () => void;
  onOpenCustomerService: () => void;
  onOpenTeam: () => void;
  onViewHistory: () => void;
  onOpenLuckyCard: () => void;
  onOpenMilestone: () => void;
  onOpenGroupStage: () => void;
  onOpenStarterTasks: () => void;
  onOpenNagadPromo: () => void;
  onActivatePlan: (plan: EarnPlan) => Promise<void>;
  onClaimPlanProfit: (plan: EarnPlan) => Promise<void>;
}) {
  return (
    <div className="space-y-4 pb-6">
      {/* a9pay ব্র্যান্ড ব্যানার */}
      <div className="bg-white rounded-2xl px-4 py-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/assets/aistudio/logo_22648825.png"
            alt="a9pay.com ব্যানার ও লোগো"
            className="h-8 sm:h-9 object-contain shrink-0"
          />
          <div className="hidden sm:block border-l border-slate-200 pl-3">
            <p className="text-xs font-bold text-slate-900">A9pay.com অফিশিয়াল ওয়ার্কবেঞ্চ</p>
            <p className="text-[11px] text-slate-500">সুরক্ষিত GoPay পেমেন্ট ও স্মার্ট আর্নিং</p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>ভেরিফাইড</span>
        </div>
      </div>

      {/* ব্যালেন্স কার্ড ও ৪টি দ্রুত বাটন: ডিপোজিট, গিফট কোড, কাস্টমার সার্ভিস, টিম */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 balance-card-bg rounded-2xl px-5 py-5 text-white shadow-sm flex items-center justify-between">
          <div className="relative z-10">
            <p className="text-[11px] font-semibold tracking-wider text-blue-100/90">
              বর্তমান ব্যালেন্স
            </p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-xl font-bold">৳</span>
              <span className="text-3xl font-extrabold tracking-tight tabular-nums">
                {profile.balance.toLocaleString()}
              </span>
            </div>
          </div>
          <div className="relative z-10 w-11 h-11 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl px-3 sm:px-4 py-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 flex items-center">
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2 w-full">
            {/* ১. ডিপোজিট */}
            <button
              type="button"
              onClick={onOpenDeposit}
              className="flex flex-col items-center gap-2 py-1 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-cyan-50 border border-cyan-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                <div className="w-8 h-8 rounded-full bg-[#0081A7] text-white flex items-center justify-center shadow-xs">
                  <ArrowDownToLine className="w-4 h-4 stroke-[2.5]" />
                </div>
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-[#0081A7]">ডিপোজিট</span>
            </button>

            {/* ২. গিফট কোড */}
            <button
              type="button"
              onClick={onOpenGiftCode}
              className="flex flex-col items-center gap-2 py-1 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-[#F97316] text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <Gift className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-[#EA580C]">গিফট কোড</span>
            </button>

            {/* ৩. কাস্টমার সার্ভিস */}
            <button
              type="button"
              onClick={onOpenCustomerService}
              className="flex flex-col items-center gap-2 py-1 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-white border-[1.5px] border-[#2563EB] text-[#2563EB] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Headphones className="w-5 h-5" />
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-[#2563EB] text-center leading-tight">
                কাস্টমার সার্ভিস
              </span>
            </button>

            {/* ৪. টিম */}
            <button
              type="button"
              onClick={onOpenTeam}
              className="flex flex-col items-center gap-2 py-1 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-[#FFF4E5] text-[#D97706] flex items-center justify-center group-hover:scale-105 transition-transform">
                <UserPlus className="w-5 h-5" />
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-[#D97706]">টিম</span>
            </button>
          </div>
        </div>
      </div>

      {/* আজকের কার্যক্রম */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-[15px] font-bold text-slate-900">আজকের কার্যক্রম</h2>
          </div>
          <button
            type="button"
            onClick={onViewHistory}
            className="text-xs font-semibold text-[#3B82F6] hover:text-blue-700 cursor-pointer"
          >
            ইতিহাস দেখুন
          </button>
        </div>

        <div className="bg-white rounded-2xl px-4 py-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100">
          <div className="grid grid-cols-3 divide-x divide-slate-100 text-center">
            <div>
              <p className="text-[11px] font-semibold text-slate-400">ক্রয়</p>
              <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                ৳{profile.todayBuy.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400">বিক্রয়</p>
              <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                ৳{profile.todaySell.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400">রিওয়ার্ড</p>
              <p className="mt-1 text-base font-bold text-[#2563EB] tabular-nums">
                {profile.rewardPoints.toLocaleString()}{' '}
                <span className="text-[10px] font-bold">পয়েন্ট</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* রিওয়ার্ড সেন্টার */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#D97706]" />
            <h2 className="text-[15px] font-bold text-slate-900">রিওয়ার্ড সেন্টার</h2>
          </div>
          <button
            type="button"
            onClick={onOpenNagadPromo}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:text-orange-700 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>১,২০০ টাকা বোনাস</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenLuckyCard}
          className="w-full text-left lucky-card-bg rounded-2xl p-5 text-white shadow-sm flex items-center justify-between gap-4 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-bold tracking-wider text-[#F59E0B]">
              লাকি কার্ড · {profile.luckyChances} টি সুযোগ বাকি
            </p>
            <h3 className="text-[17px] font-bold leading-snug text-white">
              সুযোগ ব্যবহার করে পুরস্কার খুলুন
            </h3>
            <p className="text-xs text-slate-300/80 leading-relaxed max-w-md">
              আপনার সুযোগের ব্যালেন্স, পুরস্কারের তালিকা ও সাম্প্রতিক আয় এখানে দেখুন।
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
            <Gift className="w-6 h-6 text-[#F59E0B]" />
          </div>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={onOpenMilestone}
            className="w-full text-left bg-white rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 hover:border-blue-200 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">মাইলস্টোন রিওয়ার্ডস</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    টার্গেট পূরণ করে বোনাস সংগ্রহ করুন
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 truncate">
                যোগ্য লেনদেনের ওপর অগ্রগতি হিসাব করা হয়।
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                উপলব্ধ
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenGroupStage}
            className="w-full text-left bg-white rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 hover:border-blue-200 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    নতুন কার্ড গ্রুপ স্টেজ রিওয়ার্ড
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    প্রথমে ওয়ালেট লিঙ্ক বোনাস, এরপর ধাপে ধাপে
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 truncate">
                নতুন কার্ড লিঙ্ক করার ক্রমানুসারে গ্রুপ পূর্ণ হয়।
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                উপলব্ধ
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenStarterTasks}
            className="w-full text-left bg-white rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 hover:border-blue-200 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">স্টার্টার টাস্ক</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    সহজ ধাপ সম্পন্ন করে তাৎক্ষণিক বোনাস নিন
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 truncate">
                প্রোফাইল ও ওয়ালেট লিঙ্ক করে বোনাস আনলক করুন।
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                উপলব্ধ
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* হোমের নিচের অংশে ৬টি আর্ন প্ল্যান (প্রতিটিতে a9pay লোগোসহ) */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-[15px] font-bold text-slate-900">A9pay.com আর্নিং প্ল্যানসমূহ (৬টি)</h2>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">দৈনিক আয়</span>
        </div>

        <PlansSection
          userBalance={profile.balance}
          rewardClaims={rewardClaims}
          onActivatePlan={onActivatePlan}
          onClaimPlanProfit={onClaimPlanProfit}
          onOpenDeposit={onOpenDeposit}
        />
      </section>
    </div>
  );
}
