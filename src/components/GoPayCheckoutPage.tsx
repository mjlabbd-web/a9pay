import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Clock,
  Copy,
  Check,
  ChevronRight,
  Lock,
  CheckCircle2,
  QrCode,
  Send,
  BadgeCheck,
} from 'lucide-react';
import { ProviderIcon } from './ProviderIcons';

export type CheckoutMethod = 'GoPay' | 'bKash' | 'Nagad' | 'Rocket' | 'UPay' | 'Binance Pay';

interface MethodTheme {
  id: CheckoutMethod;
  title: string;
  subtitle: string;
  badge: string;
  headerGradient: string;
  buttonClass: string;
  accentText: string;
  softBg: string;
  accountLabel: string;
  accountNumber: string;
  extraAddress?: string;
  dialCode: string;
  steps: string[];
}

const METHOD_CONFIGS: Record<CheckoutMethod, MethodTheme> = {
  bKash: {
    id: 'bKash',
    title: 'বিকাশ (bKash)',
    subtitle: 'পার্সোনাল সেন্ড মানি পেমেন্ট পেজ',
    badge: 'জনপ্রিয়',
    headerGradient: 'from-[#C81062] via-[#E2136E] to-[#F43F8E]',
    buttonClass: 'bg-[#E2136E] hover:bg-[#C40F5F]',
    accentText: 'text-[#E2136E]',
    softBg: 'bg-pink-50 border-pink-200',
    accountLabel: 'বিকাশ সেন্ড মানি নম্বর (Personal)',
    accountNumber: '01788-904521',
    dialCode: '*247# ডায়াল অথবা bKash App',
    steps: [
      'bKash অ্যাপ বা *247# ডায়াল করে "Send Money" নির্বাচন করুন।',
      'উপরের বিকাশ নম্বরটি কপি করে প্রাপক হিসেবে দিন।',
      'নির্ধারিত টাকা পাঠিয়ে আপনার বিকাশ পিন দিয়ে নিশ্চিত করুন।',
      'কনফার্মেশন মেসেজ থেকে ট্রানজেকশন আইডি (TrxID) কপি করে নিচে জমা দিন।',
    ],
  },
  Nagad: {
    id: 'Nagad',
    title: 'নগদ (Nagad)',
    subtitle: 'পার্সোনাল সেন্ড মানি পেমেন্ট পেজ',
    badge: 'তাৎক্ষণিক',
    headerGradient: 'from-[#D9231B] via-[#EA580C] to-[#F97316]',
    buttonClass: 'bg-[#EA580C] hover:bg-[#C2410C]',
    accentText: 'text-[#EA580C]',
    softBg: 'bg-orange-50 border-orange-200',
    accountLabel: 'নগদ সেন্ড মানি নম্বর (Personal)',
    accountNumber: '01877-652310',
    dialCode: '*167# ডায়াল অথবা Nagad App',
    steps: [
      'Nagad অ্যাপ অথবা *167# ডায়াল করে "Send Money" অপশনে যান।',
      'প্রাপকের ঘরে উপরের নগদ নম্বরটি নির্ভুলভাবে লিখুন।',
      'সঠিক পরিমাণ টাকা লিখে পিন দিয়ে সেন্ড মানি সম্পন্ন করুন।',
      'পেমেন্ট সফল হলে প্রাপ্ত ট্রানজেকশন আইডি (TrxID) নিচের ঘরে জমা দিন।',
    ],
  },
  'Binance Pay': {
    id: 'Binance Pay',
    title: 'Binance Pay / USD',
    subtitle: 'আন্তর্জাতিক USDT ও Binance Pay গেটওয়ে',
    badge: '১ USD = ৳১২২',
    headerGradient: 'from-[#0B0E11] via-[#181A20] to-[#2B3139]',
    buttonClass: 'bg-[#F3BA2F] hover:bg-[#E0A81E] text-slate-950',
    accentText: 'text-amber-700',
    softBg: 'bg-amber-50 border-amber-200',
    accountLabel: 'Binance Pay ID (Instant Zero Fee)',
    accountNumber: '482910455',
    extraAddress: 'TRC20: TXk9vR4mQpL8n2wZ7pQ9a',
    dialCode: 'Binance App → Pay → Send',
    steps: [
      'Binance অ্যাপ খুলে "Binance Pay" অথবা USDT TRC20 ওয়ালেটে যান।',
      'উপরের Binance Pay ID (482910455) অথবা TRC20 ঠিকানা কপি করুন।',
      'নির্ধারিত USD (USDT) পাঠিয়ে পেমেন্ট কনফার্ম করুন।',
      'পেমেন্ট সম্পন্ন হলে Order ID / TxID নিচের ঘরে জমা দিন।',
    ],
  },
  GoPay: {
    id: 'GoPay',
    title: 'GoPay সেন্ড মানি',
    subtitle: 'তাৎক্ষণিক ও ভেরিফাইড গেটওয়ে পেমেন্ট',
    badge: 'সবচেয়ে দ্রুত',
    headerGradient: 'from-[#006D8F] via-[#0081A7] to-[#00AED6]',
    buttonClass: 'bg-[#0081A7] hover:bg-[#006D8F]',
    accentText: 'text-[#0081A7]',
    softBg: 'bg-cyan-50 border-cyan-200',
    accountLabel: 'GoPay ভেরিফাইড সেন্ড মানি নম্বর',
    accountNumber: '01900-884422',
    extraAddress: 'GoPay Merchant ID: A9PAY-OFFICIAL',
    dialCode: 'GoPay App → Send Money',
    steps: [
      'আপনার GoPay অ্যাপ খুলুন এবং "Send Money" অপশনে যান।',
      'নিচের ভেরিফাইড GoPay নম্বরটি কপি করে প্রাপকের ঘরে বসান।',
      'সঠিক পরিমাণ টাকা পাঠিয়ে পেমেন্ট সম্পন্ন করুন।',
      'পেমেন্ট শেষে প্রাপ্ত Transaction ID (TrxID) নিচে জমা দিন।',
    ],
  },
  Rocket: {
    id: 'Rocket',
    title: 'রকেট (Rocket)',
    subtitle: 'ডাচ-বাংলা রকেট সেন্ড মানি পেজ',
    badge: 'নিরাপদ',
    headerGradient: 'from-[#6B21A8] via-[#8C3494] to-[#A855F7]',
    buttonClass: 'bg-[#8C3494] hover:bg-[#73287A]',
    accentText: 'text-[#8C3494]',
    softBg: 'bg-purple-50 border-purple-200',
    accountLabel: 'রকেট সেন্ড মানি অ্যাকাউন্ট',
    accountNumber: '01644-882011-7',
    dialCode: '*322# ডায়াল অথবা NexusPay / Rocket App',
    steps: [
      'Rocket বা NexusPay অ্যাপ থেকে "Send Money" নির্বাচন করুন।',
      'উপরের ১২-সংখ্যার রকেট অ্যাকাউন্ট নম্বরটি কপি করে বসান।',
      'নির্ধারিত টাকা পাঠিয়ে আপনার পিন দিয়ে নিশ্চিত করুন।',
      'রকেট কনফার্মেশন ট্রানজেকশন আইডি (TxnId) নিচের ঘরে সাবমিট করুন।',
    ],
  },
  UPay: {
    id: 'UPay',
    title: 'উপায় (UPay)',
    subtitle: 'উপায় সেন্ড মানি পেমেন্ট পেজ',
    badge: 'সহজ পেমেন্ট',
    headerGradient: 'from-[#1E3A8A] via-[#1D4ED8] to-[#2563EB]',
    buttonClass: 'bg-[#1D4ED8] hover:bg-[#1E40AF]',
    accentText: 'text-[#1D4ED8]',
    softBg: 'bg-blue-50 border-blue-200',
    accountLabel: 'উপায় সেন্ড মানি নম্বর',
    accountNumber: '01933-442119',
    dialCode: '*268# ডায়াল অথবা UPay App',
    steps: [
      'UPay অ্যাপ বা *268# ডায়াল করে "Send Money" সিলেক্ট করুন।',
      'উপরের উপায় নম্বরটি কপি করে প্রাপকের ঘরে বসান।',
      'সঠিক পরিমাণ টাকা পাঠিয়ে লেনদেন সম্পন্ন করুন।',
      'প্রাপ্ত Transaction ID (TrxID) নিচের ঘরে দিয়ে জমা দিন।',
    ],
  },
};

export function GoPayCheckoutPage({
  numericId,
  onBackHome,
  onSubmitDeposit,
}: {
  numericId: string;
  onBackHome: () => void;
  onSubmitDeposit: (input: {
    method: CheckoutMethod;
    bdtAmount: number;
    usdAmount?: number;
    trxId: string;
  }) => Promise<void>;
}) {
  const [selectedMethod, setSelectedMethod] = useState<CheckoutMethod | null>(null);
  const [bdtInput, setBdtInput] = useState('1000');
  const [usdInput, setUsdInput] = useState('10');
  const [trxId, setTrxId] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    method: CheckoutMethod;
    bdtAmount: number;
    trxId: string;
  } | null>(null);

  const usdRate = 122;
  const invoiceNo = `GPC-${numericId}-${new Date().getDate()}${new Date().getHours()}`;

  useEffect(() => {
    if (!selectedMethod) return;
    setSecondsLeft(900);
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [selectedMethod]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const isUsd = selectedMethod === 'Binance Pay';
  const usdVal = Math.max(0, Number(usdInput) || 0);
  const bdtAmount = isUsd ? Math.round(usdVal * usdRate) : Math.max(0, Number(bdtInput) || 0);

  const handleCopy = (key: string, value: string) => {
    void navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // পেজ ৩: GoPay Cashier পেমেন্ট সফল রসিদ পেজ (আলাদা পেজ)
  if (receipt) {
    return (
      <div className="fixed inset-0 z-50 bg-[#EFF3F8] overflow-y-auto">
        <div className="bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#0081A7] text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="text-sm font-black text-slate-900">GoPay Cashier</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
            <BadgeCheck className="w-3.5 h-3.5" /> ভেরিফাইড রসিদ
          </span>
        </div>

        <div className="max-w-md mx-auto px-4 py-8">
          <div className="bg-white rounded-3xl shadow-md border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-7 text-white text-center">
              <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-extrabold">পেমেন্ট সফল হয়েছে!</h2>
              <p className="text-xs text-emerald-100 mt-1">
                আপনার A9pay.com ব্যালেন্সে টাকা তাৎক্ষণিক যোগ করা হয়েছে
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-center gap-3 py-1">
                <ProviderIcon provider={receipt.method} size="md" />
                <img
                  src="/assets/aistudio/logo_22648825.png"
                  alt="a9pay logo"
                  className="h-6 object-contain"
                />
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">ক্যাশিয়ার গেটওয়ে</span>
                  <span className="font-bold text-[#0081A7]">GoPay Cashier</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">পেমেন্ট মাধ্যম</span>
                  <span className="font-bold text-slate-900">{receipt.method}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">জমাকৃত পরিমাণ</span>
                  <span className="font-extrabold text-emerald-600 tabular-nums">
                    ৳{receipt.bdtAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-mono-num font-bold text-slate-800">{receipt.trxId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">ইনভয়েস</span>
                  <span className="font-mono-num text-slate-600">{invoiceNo}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setSelectedMethod(null);
                  onBackHome();
                }}
                className="w-full h-12 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-sm cursor-pointer"
              >
                হোম পেজে ফিরে যান
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // পেজ ২: আলাদা ডেডিকেটেড "GoPay Cashier" পেজ (শুধুমাত্র Transaction ID দিয়ে সাবমিট)
  if (selectedMethod) {
    const cfg = METHOD_CONFIGS[selectedMethod];

    const handleVerifyPayment = async (e: React.FormEvent) => {
      e.preventDefault();
      if (bdtAmount < 100) {
        setError('সর্বনিম্ন ডিপোজিট পরিমাণ ৳১০০ (অথবা $১)।');
        return;
      }
      if (trxId.trim().length < 4) {
        setError('সঠিক ট্রানজেকশন আইডি (Transaction ID / TrxID) লিখুন।');
        return;
      }

      setError(null);
      setSubmitting(true);
      try {
        await onSubmitDeposit({
          method: selectedMethod,
          bdtAmount,
          usdAmount: isUsd ? usdVal : undefined,
          trxId: trxId.trim().toUpperCase(),
        });
        setReceipt({
          method: selectedMethod,
          bdtAmount,
          trxId: trxId.trim().toUpperCase(),
        });
        setTrxId('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'পেমেন্ট যাচাই ব্যর্থ হয়েছে।');
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="fixed inset-0 z-50 bg-[#EEF2F6] overflow-y-auto">
        {/* আলাদা GoPay Cashier নেভিগেশন হেডার */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90 shadow-2xs">
          <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedMethod(null);
                setError(null);
                setTrxId('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ফিরে যান</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#00AED6] to-[#00779E] text-white flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-black text-slate-900 tracking-tight">
                    GoPay Cashier
                  </span>
                  <BadgeCheck className="w-3.5 h-3.5 text-[#0081A7]" />
                </div>
                <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5" /> cashier.gopay.a9pay.com
                </p>
              </div>
            </div>

            <div className="text-right bg-slate-100 px-2.5 py-1 rounded-xl">
              <p className="text-[9px] font-bold text-slate-500 flex items-center justify-end gap-0.5">
                <Clock className="w-2.5 h-2.5 text-rose-500" /> সময় বাকি
              </p>
              <p className="text-xs font-black font-mono-num text-rose-600">
                {mins}:{secs}
              </p>
            </div>
          </div>
        </header>

        <div className="max-w-xl mx-auto px-3 sm:px-4 py-5 space-y-4 pb-10">
          {/* মার্চেন্ট ও ইনভয়েস স্ট্রিপ */}
          <div className="bg-white rounded-2xl px-4 py-3 border border-slate-200/80 shadow-2xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/aistudio/logo_22648825.png"
                alt="a9pay"
                className="h-5 object-contain"
              />
              <div className="border-l border-slate-200 pl-2.5">
                <p className="text-[11px] font-bold text-slate-800">A9pay.com মার্চেন্ট</p>
                <p className="text-[10px] font-mono-num text-slate-500">অর্ডার: {invoiceNo}</p>
              </div>
            </div>
            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
              পাবলিক ভেরিফাইড
            </span>
          </div>

          {/* GoPay Cashier মেইন পেমেন্ট কার্ড */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200/90 overflow-hidden">
            {/* ব্র্যান্ডেড মেথড হেডার */}
            <div className={`bg-gradient-to-r ${cfg.headerGradient} px-5 py-5 text-white`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="bg-white rounded-2xl p-1 shadow-sm">
                    <ProviderIcon provider={cfg.id} size="lg" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-extrabold">{cfg.title}</h2>
                      <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full">
                        {cfg.badge}
                      </span>
                    </div>
                    <p className="text-xs text-white/85">{cfg.subtitle}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-white/20 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-white/80">মোট প্রদেয় পরিমাণ (সেন্ড মানি)</p>
                  <p className="text-2xl font-black tabular-nums">
                    ৳{bdtAmount.toLocaleString()}
                    {isUsd && (
                      <span className="text-xs font-bold text-amber-300 ml-1.5">
                        (${usdVal} USD)
                      </span>
                    )}
                  </p>
                </div>
                <span className="text-[11px] font-bold bg-white/15 px-3 py-1 rounded-xl">
                  GoPay Cashier
                </span>
              </div>
            </div>

            <form onSubmit={handleVerifyPayment} className="p-5 space-y-4">
              {/* পরিমাণ পরিবর্তন */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  {isUsd ? 'USD পরিমাণ ($)' : 'ডিপোজিট পরিমাণ (৳)'}
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {isUsd
                    ? ['10', '25', '50', '100', '250'].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setUsdInput(val)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                            usdInput === val
                              ? 'bg-slate-900 text-amber-400'
                              : 'bg-slate-100 text-slate-700'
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
                          className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                            bdtInput === val
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-slate-100 text-slate-700'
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
                  onChange={(e) =>
                    isUsd ? setUsdInput(e.target.value) : setBdtInput(e.target.value)
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* প্রাপক নম্বর ও সেন্ড মানি নির্দেশনা */}
              <div className={`rounded-2xl border p-4 space-y-3 ${cfg.softBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold text-slate-600">{cfg.accountLabel}</p>
                    <p className={`text-xl font-black font-mono-num mt-0.5 ${cfg.accentText}`}>
                      {cfg.accountNumber}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500 mt-0.5">{cfg.dialCode}</p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy('num', cfg.accountNumber)}
                      className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      {copiedKey === 'num' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === 'num' ? 'কপি হয়েছে' : 'নম্বর কপি'}</span>
                    </button>
                    <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500">
                      <QrCode className="w-3.5 h-3.5" />
                      <span>{invoiceNo}</span>
                    </div>
                  </div>
                </div>

                {cfg.extraAddress && (
                  <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    <span className="text-xs font-mono-num font-bold text-slate-700 truncate">
                      {cfg.extraAddress}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('extra', cfg.extraAddress!.replace('TRC20: ', ''))
                      }
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 shrink-0 cursor-pointer"
                    >
                      {copiedKey === 'extra' ? 'কপি হয়েছে' : 'কপি'}
                    </button>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200/70 space-y-1.5">
                  {cfg.steps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-white border border-slate-300 text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* শুধুমাত্র ট্রানজেকশন আইডি (TrxID) অপশন */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4">
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  ট্রানজেকশন আইডি (Transaction ID / TrxID) লিখুন
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder={isUsd ? 'যেমন: BIN892410X' : 'যেমন: BKA89X721Q'}
                  className="w-full h-12 px-4 rounded-xl bg-white border border-slate-300 text-sm font-mono-num font-bold uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-[#0081A7]"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  কোনো নম্বর দেওয়ার প্রয়োজন নেই—শুধুমাত্র আপনার সঠিক TrxID দিয়ে ডিপোজিট সাবমিট করুন।
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`w-full h-12 rounded-xl text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer transition-colors ${cfg.buttonClass}`}
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'GoPay Cashier যাচাই করছে...'
                    : `ডিপোজিট সাবমিট করুন (৳${bdtAmount.toLocaleString()})`}
                </span>
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <Lock className="w-3.5 h-3.5 text-emerald-500" />
                <span>GoPay Cashier ২৫৬-বিট এনক্রিপ্টেড নিরাপদ পেমেন্ট সিস্টেম</span>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // পেজ ১: ডিপোজিট মেথড নির্বাচন (সিলেক্ট করলেই GoPay Cashier পেজে নিয়ে যাবে)
  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-8">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="bg-gradient-to-r from-[#006D8F] via-[#0081A7] to-[#00AED6] px-5 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-xl px-2.5 py-1.5 shadow-xs">
              <img
                src="/assets/aistudio/logo_22648825.png"
                alt="a9pay logo"
                className="h-5 object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-extrabold">ডিপোজিট ও GoPay Cashier</h2>
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
              </div>
              <p className="text-[11px] text-cyan-100">
                মেথড নির্বাচন করলে আলাদা GoPay Cashier পেজে নিয়ে যাবে
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackHome}
            className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
          >
            ফিরে যান
          </button>
        </div>

        {/* পরিমাণ সিলেক্টর */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/70 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-600">ডিপোজিট পরিমাণ নির্ধারণ করুন</span>
            <span className="font-mono-num text-slate-400">ইনভয়েস: {invoiceNo}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['500', '1000', '2000', '5000', '10000', '25000'].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setBdtInput(val)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  bdtInput === val
                    ? 'bg-[#0081A7] text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                ৳{Number(val).toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* পেমেন্ট মেথড তালিকা (আপনার দেওয়া লোগোসহ) */}
        <div className="p-4 sm:p-5 space-y-3">
          <p className="text-xs font-bold text-slate-500">
            পেমেন্ট মাধ্যম বেছে নিন — সাথে সাথে GoPay Cashier পেজ খুলবে
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              ['bKash', 'Nagad', 'Binance Pay', 'GoPay', 'Rocket', 'UPay'] as CheckoutMethod[]
            ).map((m) => {
              const cfg = METHOD_CONFIGS[m];
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMethod(m)}
                  className="bg-white hover:bg-slate-50 rounded-2xl p-3.5 border border-slate-200/90 hover:border-blue-300 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ProviderIcon provider={cfg.id} size="lg" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-extrabold text-slate-900 truncate">
                          {cfg.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {cfg.subtitle}
                      </p>
                      <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                        {cfg.badge}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
