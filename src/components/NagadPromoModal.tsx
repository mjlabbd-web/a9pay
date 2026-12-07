import { X, Link2, Coins, Gift, CheckCircle2 } from 'lucide-react';

export function NagadPromoModal({
  open,
  onClose,
  onLinkWallet,
}: {
  open: boolean;
  onClose: () => void;
  onLinkWallet: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex flex-col items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Nagad Agent ওয়ালেট লিঙ্কিং বোনাস"
    >
      <div className="w-full max-w-[340px] rounded-3xl overflow-hidden shadow-2xl border border-blue-400/40 bg-gradient-to-b from-[#0A62EB] via-[#0B4EC7] to-[#082B7A] text-white relative">
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-40 bg-cyan-400/25 blur-2xl pointer-events-none" />

        <div className="relative z-10 px-4 pt-4 pb-5 flex flex-col items-center text-center">
          {/* ব্র্যান্ড পিল: a9pay লোগো */}
          <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full shadow-md mb-2.5">
            <img
              src="/assets/aistudio/logo_22648825.png"
              alt="a9pay"
              className="h-5 object-contain"
            />
          </div>

          <h2 className="text-[17px] font-extrabold leading-tight tracking-tight">
            Nagad Agent ওয়ালেট
          </h2>
          <p className="text-[22px] font-black text-[#FDE047] drop-shadow-sm leading-tight mt-0.5">
            লিঙ্কিং বোনাস!
          </p>

          <div className="w-full mt-3 rounded-2xl bg-gradient-to-r from-[#073B9E]/90 to-[#0B53CC]/90 border border-cyan-300/35 p-3 flex items-center gap-2.5">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 p-1.5 flex flex-col items-center justify-center shrink-0 shadow-md relative border border-amber-200/40">
              <span className="text-[9px] font-bold leading-tight text-white">Nagad Agent</span>
              <span className="text-[9px] font-bold leading-tight text-amber-100">ওয়ালেট</span>
              <span className="mt-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="flex-1 text-left">
              <span className="inline-block bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                একবার অংশগ্রহণে মোট বোনাস
              </span>
              <div className="text-[26px] font-black text-[#FACC15] leading-none mt-1 tracking-tight tabular-nums drop-shadow-xs">
                1,200 BDT
              </div>
              <p className="text-[10px] text-cyan-100 mt-1 leading-tight">
                ওয়ালেট লিঙ্ক ও লেনদেনের ২টি ধাপ পূরণ করলে
              </p>
            </div>
          </div>

          <div className="w-full mt-3 space-y-2 text-left">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-orange-500 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                1
              </span>
              <div className="flex-1 bg-white/95 text-slate-900 rounded-full px-2.5 py-1 flex items-center justify-between gap-2 shadow-xs">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold truncate">
                  <Link2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  ওয়ালেট লিঙ্ক করুন
                </span>
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full whitespace-nowrap">
                  200 BDT বোনাস
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-orange-500 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                2
              </span>
              <div className="flex-1 bg-white/95 text-slate-900 rounded-full px-2.5 py-1 flex items-center justify-between gap-2 shadow-xs">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold leading-tight">
                  <Coins className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  মোট লেনদেন 10,000 BDT হলে
                </span>
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full whitespace-nowrap">
                  500 BDT বোনাস
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-orange-500 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                3
              </span>
              <div className="flex-1 bg-white/95 text-slate-900 rounded-full px-2.5 py-1 flex items-center justify-between gap-2 shadow-xs">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold leading-tight">
                  <Coins className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  মোট লেনদেন 30,000 BDT হলে
                </span>
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full whitespace-nowrap">
                  আরও 500 BDT বোনাস
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 bg-[#FFFBEB] text-slate-900 px-4 py-1 rounded-full text-xs font-extrabold shadow-sm flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-amber-600" />
            <span>200 + 500 + 500 =</span>
            <span className="text-red-600">1,200 BDT</span>
          </div>

          <div className="w-full mt-2 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white text-[11px] font-bold py-1 px-3 rounded-full shadow-xs">
            প্রতি ব্যবহারকারী সর্বোচ্চ <span className="text-[#FDE047] font-black">20</span> বার অংশ নিতে পারবেন
          </div>

          <button
            type="button"
            onClick={onLinkWallet}
            className="w-full mt-3 bg-white hover:bg-blue-50 active:scale-[0.98] transition-all text-[#0B3C9E] font-extrabold text-sm py-2.5 rounded-full shadow-lg cursor-pointer"
          >
            ওয়ালেট লিঙ্ক করুন, বোনাস পান!
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="বন্ধ করুন"
        className="mt-4 w-11 h-11 rounded-full bg-white text-slate-700 hover:bg-slate-100 flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
