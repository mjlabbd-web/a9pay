import { useState } from 'react';
import {
  ShieldCheck,
  Wallet,
  Trophy,
  Database,
  ArrowRight,
  Phone,
  Lock,
  UserPlus,
  LogIn,
} from 'lucide-react';
import {
  loginWithPhonePassword,
  registerWithPhonePassword,
  type AuthSessionUser,
} from '../services/a8payService';

export function LoginScreen({
  onAuthSuccess,
}: {
  onAuthSuccess: (user: AuthSessionUser) => void;
}) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'register') {
        const user = await registerWithPhonePassword(phone, password, confirmPassword);
        onAuthSuccess(user);
      } else {
        const user = await loginWithPhonePassword(phone, password);
        onAuthSuccess(user);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === 'register'
            ? 'রেজিস্ট্রেশন সম্পন্ন করা যায়নি।'
            : 'লগইন করা যায়নি। আবার চেষ্টা করুন।'
      );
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

        <div className="balance-card-bg px-6 py-4 text-white">
          <p className="relative z-10 text-xs sm:text-sm text-blue-50/95 leading-relaxed text-center">
            {mode === 'login'
              ? 'আপনার মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে A9pay.com অ্যাকাউন্টে প্রবেশ করুন।'
              : 'মোবাইল নম্বর, পাসওয়ার্ড ও কনফার্ম পাসওয়ার্ড দিয়ে নতুন অ্যাকাউন্ট তৈরি করুন।'}
          </p>
        </div>

        <div className="p-6 space-y-5">
          {/* লগইন / রেজিস্ট্রেশন ট্যাব */}
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`h-10 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>লগইন</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`h-10 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>রেজিস্ট্রেশন</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                মোবাইল নম্বর
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={4}
                  maxLength={64}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="আপনার পাসওয়ার্ড লিখুন"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  কনফার্ম পাসওয়ার্ড
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={4}
                    maxLength={64}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="পাসওয়ার্ড পুনরায় লিখুন"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#2563EB] hover:bg-blue-700 active:scale-[0.99] transition-all text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer"
            >
              <span>
                {loading
                  ? mode === 'register'
                    ? 'রেজিস্ট্রেশন হচ্ছে...'
                    : 'লগইন হচ্ছে...'
                  : mode === 'register'
                    ? 'রেজিস্ট্রেশন সম্পন্ন করুন'
                    : 'লগইন করুন'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="p-2.5 rounded-2xl bg-blue-50/70 border border-blue-100">
              <Wallet className="w-4 h-4 text-[#2563EB] mx-auto mb-1" />
              <p className="text-[10px] font-semibold text-slate-700">GoPay ডিপোজিট</p>
            </div>
            <div className="p-2.5 rounded-2xl bg-amber-50/70 border border-amber-100">
              <Trophy className="w-4 h-4 text-amber-600 mx-auto mb-1" />
              <p className="text-[10px] font-semibold text-slate-700">৬টি প্ল্যান</p>
            </div>
            <div className="p-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
              <Database className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
              <p className="text-[10px] font-semibold text-slate-700">অর্ডার ম্যানেজার</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>A9pay.com · নিরাপদ অ্যাকাউন্ট সুরক্ষা</span>
          </div>
        </div>
      </div>
    </div>
  );
}
