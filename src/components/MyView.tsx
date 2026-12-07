import {
  Settings,
  ReceiptText,
  Wallet,
  ShoppingBag,
  Store,
  Landmark,
  Download,
  Headphones,
  Gift,
  ChevronRight,
  Database,
} from 'lucide-react';
import type { UserProfile } from '../types';

export function MyView({
  profile,
  onOpenSettings,
  onOpenRecords,
  onOpenDownloadApp,
  onOpenSupport,
  onOpenRefer,
  onOpenDatabase,
}: {
  profile: UserProfile;
  onOpenSettings: () => void;
  onOpenRecords: (filter: 'all' | 'reward' | 'buy' | 'sell' | 'recharge') => void;
  onOpenDownloadApp: () => void;
  onOpenSupport: () => void;
  onOpenRefer: () => void;
  onOpenDatabase: () => void;
}) {
  return (
    <div className="space-y-5 pb-8">
      {/* প্রোফাইল হেডার */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#6366F1] to-[#4F46E5] text-white flex items-center justify-center text-lg font-bold shadow-sm shrink-0">
            {profile.initials}
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight truncate">
              {profile.phoneMasked}
            </h2>
            <p className="text-xs font-medium text-slate-500 font-mono-num">
              আইডি: {profile.numericId}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="অ্যাকাউন্ট সেটিংস"
          className="w-10 h-10 rounded-full bg-white border border-slate-200/80 text-[#2563EB] hover:bg-blue-50 flex items-center justify-center shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* আয়ের ড্যাশবোর্ড */}
      <div className="bg-white rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 relative overflow-hidden">
        <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-amber-50/90 pointer-events-none" />
        <p className="text-[11px] font-bold tracking-wider text-slate-500">
          আয়ের ড্যাশবোর্ড
        </p>

        <div className="mt-3.5 grid grid-cols-2 divide-x divide-slate-100">
          <div className="pr-4">
            <p className="text-xs text-slate-500">আজকের আয়</p>
            <p className="mt-1 text-xl font-extrabold text-[#F97316] tabular-nums">
              ৳ {profile.todayEarnings.toLocaleString()}
            </p>
          </div>
          <div className="pl-5">
            <p className="text-xs text-slate-500">মোট আয়</p>
            <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums">
              ৳ {profile.totalEarnings.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* আমার অর্ডারসমূহ ও সেবাসমূহ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="space-y-2">
          <p className="text-[11px] font-bold tracking-wider text-slate-500 px-1">
            আমার অর্ডারসমূহ
          </p>
          <div className="bg-white rounded-2xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 divide-y divide-slate-100 overflow-hidden">
            <button
              type="button"
              onClick={() => onOpenRecords('all')}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                  <ReceiptText className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-slate-800">লেনদেনের বিবরণ</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onOpenRecords('reward')}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-slate-800">আয়ের বিবরণ</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onOpenRecords('buy')}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-slate-800">ক্রয় অর্ডার</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onOpenRecords('sell')}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Store className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-slate-800">বিক্রয় অর্ডার</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onOpenRecords('recharge')}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Landmark className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-slate-800">ডিপোজিট ও রিচার্জ</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-[11px] font-bold tracking-wider text-slate-500 px-1">
            সেবাসমূহ
          </p>
          <div className="bg-white rounded-2xl shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 divide-y divide-slate-100 overflow-hidden">
            <button
              type="button"
              onClick={onOpenDownloadApp}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center">
                  <Download className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-slate-800">অ্যাপ ডাউনলোড</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={onOpenSupport}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Headphones className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-slate-800">কাস্টমার সাপোর্ট</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={onOpenRefer}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center">
                  <Gift className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-slate-800">রেফার ও আয়</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-[#FF6B00] text-white text-[10px] font-extrabold px-2 py-0.5 rounded">
                  জনপ্রিয়
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenDatabase}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-blue-50/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center">
                  <Database className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="text-sm font-semibold text-slate-800 block">
                    ডাটাবেস ম্যানেজমেন্ট সিস্টেম
                  </span>
                  <span className="text-[11px] text-slate-500">
                    অর্ডার, ওয়ালেট, ইউজার ও লেনদেন নিয়ন্ত্রণ করুন
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
