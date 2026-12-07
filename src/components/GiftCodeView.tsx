import { useState } from 'react';
import { Gift, CheckCircle2, Sparkles, Tag } from 'lucide-react';
import type { RewardClaim } from '../types';
import { VALID_GIFT_CODES } from '../services/a8payService';

export function GiftCodeView({
  claims,
  onRedeemCode,
}: {
  claims: RewardClaim[];
  onRedeemCode: (code: string) => Promise<{ amount: number; points: number; label: string }>;
}) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    amount: number;
    points: number;
    label: string;
  } | null>(null);

  const redeemedList = claims.filter((c) => c.category === 'gift_code');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await onRedeemCode(code);
      setSuccess(res);
      setCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'গিফট কোড রিডিম করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-10">
      {/* হিরো গিফট কার্ড */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="balance-card-bg px-5 py-5 text-white flex items-center justify-between gap-4">
          <div className="relative z-10 space-y-1">
            <div className="inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>A9pay.com গিফট কোড</span>
            </div>
            <h2 className="text-lg font-extrabold">গিফট কোড দিয়ে তাৎক্ষণিক বোনাস নিন</h2>
            <p className="text-xs text-blue-100">
              বৈধ প্রমো বা গিফট কোড লিখে সাথে সাথে ব্যালেন্স ও পয়েন্ট সংগ্রহ করুন।
            </p>
          </div>
          <div className="relative z-10 bg-white rounded-xl px-2.5 py-1.5 shadow-sm shrink-0">
            <img
              src="/assets/aistudio/logo_22648825.png"
              alt="a9pay logo"
              className="h-5 object-contain"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              আপনার গিফট কোড লিখুন
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                maxLength={32}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="যেমন: A9PAY2026"
                className="flex-1 h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num uppercase font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-5 h-11 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-extrabold shrink-0 disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'যাচাই হচ্ছে...' : 'রিডিম করুন'}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2.5 text-xs font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                অভিনন্দন! {success.label} থেকে ৳{success.amount} ও +{success.points} পয়েন্ট যোগ হয়েছে!
              </span>
            </div>
          )}

          {/* উপলব্ধ গিফট কোড সমূহ */}
          <div className="pt-2">
            <p className="text-[11px] font-bold text-slate-500 mb-2">
              সক্রিয় প্রমো গিফট কোডসমূহ (ট্যাপ করে ব্যবহার করুন):
            </p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(VALID_GIFT_CODES).map(([key, info]) => {
                const used = redeemedList.some((r) => r.tierKey === `gift_${key}`);
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={used}
                    onClick={() => setCode(key)}
                    className={`p-2.5 rounded-xl border text-left transition-colors ${
                      used
                        ? 'bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed'
                        : 'bg-amber-50/60 border-amber-200 hover:bg-amber-100/70 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold font-mono-num text-slate-900">
                        <Tag className="w-3 h-3 text-amber-600" />
                        {key}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-600">
                        ৳{info.amount}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                      {used ? 'ইতিমধ্যে ব্যবহৃত' : info.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </div>

      {/* রিডিম ইতিহাস */}
      <div className="bg-white rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 space-y-2.5">
        <div className="flex items-center gap-2">
          <Gift className="w-4 h-4 text-[#2563EB]" />
          <h3 className="text-sm font-bold text-slate-900">আপনার সংগৃহীত গিফট কোড</h3>
        </div>
        {redeemedList.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">এখনও কোনো গিফট কোড রিডিম করা হয়নি।</p>
        ) : (
          <div className="space-y-2">
            {redeemedList.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
              >
                <span className="font-bold text-slate-800">{item.title}</span>
                <span className="font-extrabold text-emerald-600 tabular-nums">
                  +৳{item.rewardAmount}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
