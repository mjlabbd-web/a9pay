import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { ShieldCheck, Wallet, Trophy, Database, ArrowRight } from 'lucide-react';
import { auth, googleProvider } from '../firebase';

export function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'লগইন করা যায়নি। আবার চেষ্টা করুন।';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
        {/* a9pay ব্র্যান্ড ব্যানার হেডার */}
        <div className="bg-white px-6 pt-6 pb-4 border-b border-slate-100 flex flex-col items-center text-center">
          <img
            src="/assets/aistudio/logo_22648825.png"
            alt="a9pay লোগো"
            className="h-11 object-contain"
          />
          <p className="text-xs font-semibold text-slate-500 mt-2">
            A9pay.com · ওয়ালেট, GoPay ডিপোজিট ও রিওয়ার্ড প্ল্যাটফর্ম
          </p>
        </div>

        <div className="balance-card-bg px-6 py-5 text-white">
          <p className="relative z-10 text-sm text-blue-50/95 leading-relaxed text-center">
            আপনার ওয়ালেট অ্যাকাউন্ট, GoPay সেন্ড মানি ডিপোজিট, গিফট কোড এবং ৬টি প্ল্যান ব্যবহার করতে লগইন করুন।
          </p>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100">
              <Wallet className="w-5 h-5 text-[#2563EB] mx-auto mb-1.5" />
              <p className="text-[11px] font-semibold text-slate-700">GoPay ডিপোজিট</p>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100">
              <Trophy className="w-5 h-5 text-amber-600 mx-auto mb-1.5" />
              <p className="text-[11px] font-semibold text-slate-700">৬টি প্ল্যান</p>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
              <Database className="w-5 h-5 text-emerald-600 mx-auto mb-1.5" />
              <p className="text-[11px] font-semibold text-slate-700">লাইভ ডাটাবেস</p>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full h-12 rounded-xl bg-[#2563EB] hover:bg-blue-700 active:scale-[0.99] transition-all text-white font-semibold text-sm flex items-center justify-center gap-2.5 shadow-sm disabled:opacity-60 cursor-pointer"
          >
            <svg className="w-5 h-5 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>{loading ? 'লগইন হচ্ছে...' : 'Google দিয়ে লগইন করুন'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>A9pay.com · নিরাপদ ক্লাউড ডাটাবেস সুরক্ষিত</span>
          </div>
        </div>
      </div>
    </div>
  );
}
