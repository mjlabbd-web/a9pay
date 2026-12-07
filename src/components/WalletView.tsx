import { useState, useEffect } from 'react';
import {
  PlusCircle,
  X,
  ChevronRight,
  Trash2,
  Power,
  ArrowLeft,
  Check,
} from 'lucide-react';
import type { WalletAccount, WalletProvider } from '../types';
import { ProviderIcon } from './ProviderIcons';

const PROVIDERS: Array<{
  name: WalletProvider;
  supportsBuy: boolean;
  supportsSell: boolean;
}> = [
  { name: 'Nagad', supportsBuy: true, supportsSell: true },
  { name: 'bKash', supportsBuy: true, supportsSell: true },
  { name: 'Uddokta', supportsBuy: true, supportsSell: true },
  { name: 'bKash Agent', supportsBuy: true, supportsSell: true },
  { name: 'UPay', supportsBuy: true, supportsSell: true },
];

export function WalletView({
  wallets,
  initialProviderToOpen,
  onClearInitialProvider,
  onAddWallet,
  onToggleWallet,
  onDeleteWallet,
}: {
  wallets: WalletAccount[];
  initialProviderToOpen: WalletProvider | null;
  onClearInitialProvider: () => void;
  onAddWallet: (input: {
    provider: WalletProvider;
    accountName: string;
    accountNumber: string;
    supportsBuy: boolean;
    supportsSell: boolean;
  }) => Promise<void>;
  onToggleWallet: (wallet: WalletAccount) => Promise<void>;
  onDeleteWallet: (walletId: string) => Promise<void>;
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<WalletProvider | null>(null);
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [supportsBuy, setSupportsBuy] = useState(true);
  const [supportsSell, setSupportsSell] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialProviderToOpen) {
      setSelectedProvider(initialProviderToOpen);
      setSheetOpen(true);
      onClearInitialProvider();
    }
  }, [initialProviderToOpen, onClearInitialProvider]);

  const openProviderSheet = () => {
    setSelectedProvider(null);
    setAccountName('');
    setAccountNumber('');
    setSupportsBuy(true);
    setSupportsSell(true);
    setFormError(null);
    setSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setSheetOpen(false);
    setSelectedProvider(null);
    setFormError(null);
  };

  const handleSubmitWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProvider) return;
    if (accountName.trim().length < 2) {
      setFormError('অ্যাকাউন্ট হোল্ডারের নাম কমপক্ষে ২ অক্ষরের হতে হবে।');
      return;
    }
    if (accountNumber.trim().length < 5) {
      setFormError('সঠিক ওয়ালেট নম্বর লিখুন (কমপক্ষে ৫ সংখ্যা)।');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await onAddWallet({
        provider: selectedProvider,
        accountName: accountName.trim(),
        accountNumber: accountNumber.trim(),
        supportsBuy,
        supportsSell,
      });
      handleCloseSheet();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'ওয়ালেট সেভ করা যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[65vh] flex flex-col justify-between pb-20">
      {wallets.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
          <p className="text-sm text-slate-400">
            এখনও কোনো ওয়ালেট অ্যাকাউন্ট যুক্ত করা হয়নি। নিচের বাটনে ট্যাপ করে ওয়ালেট যুক্ত করুন।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {wallets.map((w) => (
            <div
              key={w.id}
              className="bg-white rounded-2xl p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] border border-slate-100 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ProviderIcon provider={w.provider} size="lg" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {w.provider}
                    </h3>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        w.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {w.status === 'active' ? 'সক্রিয়' : 'বন্ধ'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800 font-mono-num mt-0.5 truncate">
                    {w.accountNumber}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{w.accountName}</p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    {w.supportsBuy && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600">
                        ক্রয়
                      </span>
                    )}
                    {w.supportsSell && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-600">
                        বিক্রয়
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleWallet(w)}
                  title={w.status === 'active' ? 'বন্ধ করুন' : 'চালু করুন'}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                    w.status === 'active'
                      ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  <Power className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteWallet(w.id)}
                  title="মুছে ফেলুন"
                  className="w-9 h-9 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ফ্লোটিং বাটন */}
      <div className="fixed bottom-[68px] md:bottom-6 left-4 right-4 md:left-auto md:right-8 md:w-80 z-30">
        <button
          type="button"
          onClick={openProviderSheet}
          className="w-full h-12 rounded-2xl bg-[#2563EB] hover:bg-blue-700 active:scale-[0.99] transition-all text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 cursor-pointer"
        >
          <PlusCircle className="w-5 h-5" />
          <span>ওয়ালেট অ্যাকাউন্ট যোগ করুন</span>
        </button>
      </div>

      {/* ওয়ালেট প্রোভাইডার নির্বাচন বটম শিট */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex items-end md:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="ওয়ালেট প্রোভাইডার নির্বাচন করুন"
        >
          <div className="w-full max-w-md bg-white rounded-t-3xl md:rounded-3xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              {selectedProvider ? (
                <button
                  type="button"
                  onClick={() => setSelectedProvider(null)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
                  aria-label="পেছনে যান"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              ) : (
                <div className="w-8" />
              )}

              <h3 className="text-[15px] font-bold text-slate-900">
                {selectedProvider
                  ? `${selectedProvider} অ্যাকাউন্ট লিঙ্ক`
                  : 'ওয়ালেট প্রোভাইডার নির্বাচন করুন'}
              </h3>

              <button
                type="button"
                onClick={handleCloseSheet}
                className="w-8 h-8 rounded-full hover:bg-blue-50 text-[#2563EB] flex items-center justify-center cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!selectedProvider ? (
              <div className="p-4 space-y-2.5 max-h-[65vh] overflow-y-auto bg-[#F8FAFC]">
                {PROVIDERS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setSelectedProvider(p.name)}
                    className="w-full bg-white hover:bg-blue-50/40 rounded-2xl p-3.5 border border-slate-100 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <ProviderIcon provider={p.name} size="lg" />
                      <div className="text-left">
                        <p className="text-sm font-bold text-slate-900">{p.name}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600">
                            ক্রয়
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-600">
                            বিক্রয়
                          </span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>
            ) : (
              <form onSubmit={handleSubmitWallet} className="p-5 space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <ProviderIcon provider={selectedProvider} size="lg" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{selectedProvider}</p>
                    <p className="text-xs text-slate-500">ক্রয় ও বিক্রয়ের জন্য ওয়ালেট যুক্ত করুন</p>
                  </div>
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    অ্যাকাউন্ট হোল্ডারের নাম
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    placeholder="যেমন: মোঃ রাকিব হাসান"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    {selectedProvider} ওয়ালেট নম্বর
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="যেমন: 017XXXXXXXX"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSupportsBuy((v) => !v)}
                    className={`flex-1 h-10 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      supportsBuy
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    {supportsBuy && <Check className="w-3.5 h-3.5" />}
                    <span>ক্রয় চালু</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSupportsSell((v) => !v)}
                    className={`flex-1 h-10 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      supportsSell
                        ? 'bg-blue-50 border-blue-300 text-blue-700'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    {supportsSell && <Check className="w-3.5 h-3.5" />}
                    <span>বিক্রয় চালু</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-sm shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'যুক্ত হচ্ছে...' : 'ওয়ালেট লিঙ্ক করুন'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
