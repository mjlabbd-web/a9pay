import type { WalletProvider } from '../types';

export function ProviderIcon({
  provider,
  size = 'md',
}: {
  provider: WalletProvider | 'USDT' | 'GoPay' | 'Binance Pay';
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim =
    size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';

  switch (provider) {
    case 'Nagad':
      return (
        <div
          className={`${dim} rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-xs overflow-hidden p-0.5`}
        >
          <img
            src="/assets/aistudio/nagan-logo-mobile-banking-app-icon-transparent-background-free-png_b09158e0.png"
            alt="Nagad"
            className="w-full h-full object-contain"
          />
        </div>
      );

    case 'bKash':
      return (
        <div
          className={`${dim} rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 shadow-xs overflow-hidden p-0.5`}
        >
          <img
            src="/assets/aistudio/images__1___3__e2d7830b.jpeg"
            alt="bKash"
            className="w-full h-full object-contain rounded-lg"
          />
        </div>
      );

    case 'Uddokta':
      return (
        <div
          className={`${dim} rounded-xl bg-gradient-to-br from-[#EF4444] to-[#EA580C] flex flex-col items-center justify-center shrink-0 shadow-xs text-white`}
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
            <path
              d="M6 15c2-4 5-7 9-7-1 3-3 6-6 8"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="15" cy="7" r="1.6" fill="#FDE047" />
          </svg>
          <span className="text-[7px] font-bold leading-none">নগদ</span>
        </div>
      );

    case 'bKash Agent':
      return (
        <div
          className={`${dim} rounded-xl bg-[#00A896] flex flex-col items-center justify-center shrink-0 shadow-xs overflow-hidden`}
        >
          <svg viewBox="0 0 32 24" className="w-4/5 h-3/5" fill="none">
            <path d="M7 6l9 4 9-5-5 12-4-3.5-5 3.5-4-11z" fill="#FFFFFF" />
          </svg>
          <span className="text-[6.5px] font-extrabold uppercase tracking-tight bg-white/95 text-[#007F73] w-full text-center leading-tight py-[1px]">
            Agent
          </span>
        </div>
      );

    case 'UPay':
      return (
        <div
          className={`${dim} rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-xs`}
        >
          <svg viewBox="0 0 32 32" className="w-3/4 h-3/4" fill="none">
            <path
              d="M9 10v8a7 7 0 007 7"
              stroke="#FACC15"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M23 10v8a7 7 0 01-7 7"
              stroke="#1D4ED8"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    case 'Rocket':
      return (
        <div
          className={`${dim} rounded-xl bg-[#8C3494] flex items-center justify-center shrink-0 shadow-xs`}
        >
          <svg viewBox="0 0 32 32" className="w-3/4 h-3/4" fill="none">
            <path
              d="M16 6c4 4 6 9 6 14l-6 4-6-4c0-5 2-10 6-14z"
              fill="#FFFFFF"
            />
            <circle cx="16" cy="14" r="2.2" fill="#8C3494" />
          </svg>
        </div>
      );

    case 'GoPay':
      return (
        <div
          className={`${dim} rounded-xl bg-gradient-to-br from-[#00AED6] to-[#0081A7] flex items-center justify-center shrink-0 shadow-xs text-white font-black`}
        >
          <svg viewBox="0 0 32 32" className="w-3/4 h-3/4" fill="none">
            <circle cx="16" cy="16" r="10" stroke="#FFFFFF" strokeWidth="2.6" />
            <path d="M16 12v8M12 16h8" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'Binance Pay':
      return (
        <div
          className={`${dim} rounded-xl bg-black flex items-center justify-center shrink-0 shadow-xs overflow-hidden`}
        >
          <img
            src="/assets/aistudio/binance-logo-free-download-free-vector_34892bf4.jpg"
            alt="Binance Pay"
            className="w-full h-full object-cover"
          />
        </div>
      );

    case 'USDT':
      return (
        <div
          className={`${dim} rounded-full bg-[#10B981] flex items-center justify-center shrink-0 text-white font-bold`}
        >
          <span className="text-base leading-none">₮</span>
        </div>
      );
  }
}
