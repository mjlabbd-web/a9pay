import { useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  Home,
  Gift,
  Wallet,
  User as UserIcon,
  Bell,
  Database,
  Sparkles,
  LogOut,
  X,
  Headphones,
  Download,
  ArrowDownToLine,
  MessageCircle,
} from 'lucide-react';
import { auth } from './firebase';
import {
  activateEarnPlan,
  addWalletAccount,
  cancelOrder,
  claimEarnPlanProfit,
  claimRewardTier,
  completeOrder,
  deleteWalletAccount,
  ensureUserProfile,
  markNotificationRead,
  redeemGiftCode,
  spinLuckyCard,
  submitGoPayDeposit,
  subscribeNotifications,
  subscribeRewardClaims,
  subscribeTransactions,
  subscribeUserOrders,
  subscribeUserProfile,
  subscribeUserWallets,
  toggleWalletStatus,
  updateUserProfileName,
} from './services/a8payService';
import type {
  AppTab,
  NotificationItem,
  OrderRecord,
  RewardClaim,
  TransactionRecord,
  UserProfile,
  WalletAccount,
  WalletProvider,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginScreen } from './components/LoginScreen';
import { HomeView } from './components/HomeView';
import { GiftCodeView } from './components/GiftCodeView';
import { GoPayCheckoutPage } from './components/GoPayCheckoutPage';
import { WalletView } from './components/WalletView';
import { MyView } from './components/MyView';
import { DatabaseManagerView } from './components/DatabaseManagerView';
import { NagadPromoModal } from './components/NagadPromoModal';
import {
  ActiveOrdersModal,
  LuckyCardModal,
  NotificationsModal,
  RecordsModal,
  RewardTiersModal,
  SettingsModal,
  TeamReferModal,
} from './components/ActionModals';

function AppShell() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [wallets, setWallets] = useState<WalletAccount[]>([]);
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [rewardClaims, setRewardClaims] = useState<RewardClaim[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [walletPreselectProvider, setWalletPreselectProvider] =
    useState<WalletProvider | null>(null);

  const [showPromoModal, setShowPromoModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTeam, setShowTeam] = useState(false);
  const [showActiveOrders, setShowActiveOrders] = useState(false);
  const [showLuckyCard, setShowLuckyCard] = useState(false);
  const [rewardTierMode, setRewardTierMode] = useState<
    'milestone' | 'group_stage' | 'starter_task' | null
  >(null);
  const [recordsFilter, setRecordsFilter] = useState<
    'all' | 'reward' | 'buy' | 'sell' | 'recharge' | null
  >(null);
  const [showSettings, setShowSettings] = useState(false);
  const [infoModal, setInfoModal] = useState<'download' | 'support' | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await ensureUserProfile(user);
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = firebaseUser?.uid;
  const isAdmin =
    Boolean(firebaseUser?.emailVerified) &&
    (firebaseUser?.email === 'mjlabbd@gmail.com' || profile?.role === 'admin');

  useEffect(() => {
    if (!authReady || !uid) return;
    const unsubs = [
      subscribeUserProfile(uid, setProfile),
      subscribeUserWallets(uid, setWallets),
      subscribeUserOrders(uid, setMyOrders),
      subscribeTransactions(uid, setTransactions),
      subscribeRewardClaims(uid, setRewardClaims),
      subscribeNotifications(uid, setNotifications),
    ];
    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, uid]);

  const clearPreselectProvider = useCallback(() => {
    setWalletPreselectProvider(null);
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-3 border-[#2563EB] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!firebaseUser) {
    return <LoginScreen />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center space-y-2">
          <div className="w-9 h-9 rounded-full border-3 border-[#2563EB] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-700">A9pay.com লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  const activeOrdersList = myOrders.filter((o) => o.status === 'active');
  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  const headerTitle: Record<AppTab, string> = {
    home: 'ওয়ার্কবেঞ্চ',
    gift: 'গিফট কোড',
    deposit: 'GoPay Cashier ডিপোজিট',
    wallet: 'ওয়ালেট ম্যানেজমেন্ট',
    my: 'আমার প্রোফাইল',
    database: 'ডাটাবেস ম্যানেজার',
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] flex">
      {/* ডেস্কটপ সাইডবার */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="px-5 h-16 border-b border-slate-100 flex items-center gap-3">
          <img
            src="/assets/aistudio/logo_22648825.png"
            alt="a9pay লোগো"
            className="h-7 object-contain"
          />
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {(
            [
              { id: 'home', label: 'হোম ও প্ল্যান', icon: Home },
              { id: 'deposit', label: 'GoPay ডিপোজিট', icon: ArrowDownToLine },
              { id: 'gift', label: 'গিফট কোড', icon: Gift },
              { id: 'wallet', label: 'ওয়ালেট', icon: Wallet },
              { id: 'my', label: 'প্রোফাইল', icon: UserIcon },
              { id: 'database', label: 'ডাটাবেস ম্যানেজার', icon: Database },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-50 text-[#2563EB]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-2">
          <button
            type="button"
            onClick={() => setInfoModal('support')}
            className="w-full px-3.5 py-2 rounded-xl bg-blue-50 text-[#2563EB] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Headphones className="w-4 h-4" />
            <span>কাস্টমার সার্ভিস</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPromoModal(true)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#1E5AF2] to-[#1644C2] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>১,২০০ টাকা নগদ বোনাস</span>
          </button>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="w-full px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>সাইন আউট</span>
          </button>
        </div>
      </aside>

      {/* মূল কন্টেন্ট */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen w-full">
        <header className="sticky top-0 z-30 px-3 sm:px-6 pt-2.5 pb-1 bg-[#F4F6FA]/95 backdrop-blur-sm">
          <div className="max-w-5xl mx-auto bg-white rounded-xl px-3.5 h-[50px] shadow-[0_1px_3px_rgba(15,23,42,0.04)] border border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/assets/aistudio/logo_22648825.png"
                alt="a9pay"
                className="h-5 object-contain shrink-0"
              />
              <span className="text-slate-300">|</span>
              <h1 className="text-[14px] font-bold text-slate-800 truncate">
                {headerTitle[activeTab]}
              </h1>
            </div>

            <div className="flex items-center gap-1.5">
              {(activeTab === 'database' || activeTab === 'deposit') && (
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="md:hidden text-xs font-semibold text-slate-500 px-2 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  হোম
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowNotifications(true)}
                aria-label="নোটিফিকেশন"
                className="relative w-9 h-9 rounded-full hover:bg-blue-50 text-[#2563EB] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifs > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-orange-500" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-3 sm:px-6 pt-2.5 pb-20 md:pb-8">
          <div className="max-w-5xl mx-auto">
            {activeTab === 'home' && (
              <HomeView
                profile={profile}
                rewardClaims={rewardClaims}
                onOpenDeposit={() => setActiveTab('deposit')}
                onOpenGiftCode={() => setActiveTab('gift')}
                onOpenCustomerService={() => setInfoModal('support')}
                onOpenTeam={() => setShowTeam(true)}
                onViewHistory={() => setRecordsFilter('all')}
                onOpenLuckyCard={() => setShowLuckyCard(true)}
                onOpenMilestone={() => setRewardTierMode('milestone')}
                onOpenGroupStage={() => setRewardTierMode('group_stage')}
                onOpenStarterTasks={() => setRewardTierMode('starter_task')}
                onOpenNagadPromo={() => setShowPromoModal(true)}
                onActivatePlan={(plan) => activateEarnPlan(profile.uid, plan)}
                onClaimPlanProfit={(plan) => claimEarnPlanProfit(profile.uid, plan)}
              />
            )}

            {activeTab === 'deposit' && (
              <GoPayCheckoutPage
                numericId={profile.numericId}
                onBackHome={() => setActiveTab('home')}
                onSubmitDeposit={(input) => submitGoPayDeposit(profile.uid, input)}
              />
            )}

            {activeTab === 'gift' && (
              <GiftCodeView
                claims={rewardClaims}
                onRedeemCode={(code) => redeemGiftCode(profile.uid, code, rewardClaims)}
              />
            )}

            {activeTab === 'wallet' && (
              <WalletView
                wallets={wallets}
                initialProviderToOpen={walletPreselectProvider}
                onClearInitialProvider={clearPreselectProvider}
                onAddWallet={(input) => addWalletAccount(profile.uid, input)}
                onToggleWallet={toggleWalletStatus}
                onDeleteWallet={deleteWalletAccount}
              />
            )}

            {activeTab === 'my' && (
              <MyView
                profile={profile}
                onOpenSettings={() => setShowSettings(true)}
                onOpenRecords={(filter) => setRecordsFilter(filter)}
                onOpenDownloadApp={() => setInfoModal('download')}
                onOpenSupport={() => setInfoModal('support')}
                onOpenRefer={() => setShowTeam(true)}
                onOpenDatabase={() => setActiveTab('database')}
              />
            )}

            {activeTab === 'database' && (
              <DatabaseManagerView
                currentUser={profile}
                isAdmin={isAdmin}
                ownOrders={myOrders}
                ownWallets={wallets}
                ownTransactions={transactions}
              />
            )}
          </div>
        </main>
      </div>

      {/* মোবাইল বটম নেভিগেশন বার */}
      <nav
        aria-label="মোবাইল নেভিগেশন"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200/90 h-[58px] grid grid-cols-4 items-center"
      >
        {(
          [
            { id: 'home', label: 'হোম', icon: Home },
            { id: 'gift', label: 'গিফট কোড', icon: Gift },
            { id: 'wallet', label: 'ওয়ালেট', icon: Wallet },
            { id: 'my', label: 'প্রোফাইল', icon: UserIcon },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors cursor-pointer ${
                active ? 'text-[#2563EB]' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
              <span className={`text-[10.5px] ${active ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* মোডালসমূহ */}
      <NagadPromoModal
        open={showPromoModal}
        onClose={() => setShowPromoModal(false)}
        onLinkWallet={() => {
          setShowPromoModal(false);
          setWalletPreselectProvider('Nagad');
          setActiveTab('wallet');
        }}
      />

      <NotificationsModal
        open={showNotifications}
        notifications={notifications}
        onClose={() => setShowNotifications(false)}
        onMarkRead={markNotificationRead}
        onOpenPromo={() => setShowPromoModal(true)}
      />

      <TeamReferModal
        open={showTeam}
        profile={profile}
        onClose={() => setShowTeam(false)}
      />

      <ActiveOrdersModal
        open={showActiveOrders}
        orders={activeOrdersList}
        onClose={() => setShowActiveOrders(false)}
        onComplete={(order) => completeOrder(profile.uid, order)}
        onCancel={cancelOrder}
      />

      <LuckyCardModal
        open={showLuckyCard}
        profile={profile}
        claims={rewardClaims}
        onClose={() => setShowLuckyCard(false)}
        onSpin={() => spinLuckyCard(profile.uid)}
      />

      <RewardTiersModal
        mode={rewardTierMode}
        claims={rewardClaims}
        walletCount={wallets.length}
        onClose={() => setRewardTierMode(null)}
        onClaim={(input) => claimRewardTier(profile.uid, input)}
      />

      <RecordsModal
        filter={recordsFilter}
        transactions={transactions}
        orders={myOrders}
        onClose={() => setRecordsFilter(null)}
      />

      <SettingsModal
        open={showSettings}
        profile={profile}
        onClose={() => setShowSettings(false)}
        onSaveProfile={(name, phone) =>
          updateUserProfileName(profile.uid, name, phone)
        }
        onOpenDatabase={() => setActiveTab('database')}
        onSignOut={() => signOut(auth)}
      />

      {infoModal && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src="/assets/aistudio/logo_22648825.png"
                  alt="a9pay"
                  className="h-4 object-contain"
                />
                <h3 className="text-base font-bold text-slate-900">
                  {infoModal === 'download' ? 'অ্যাপ ডাউনলোড' : 'কাস্টমার সার্ভিস'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {infoModal === 'download' ? (
              <div className="space-y-3 text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                  <Download className="w-6 h-6" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  মোবাইল ব্রাউজার মেনু থেকে &quot;Add to Home Screen&quot; অথবা &quot;Install App&quot; নির্বাচন করে A9pay.com সরাসরি ফোনে ব্যবহার করুন।
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-center">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
                  <Headphones className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">২৪/৭ লাইভ কাস্টমার সার্ভিস</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  ডিপোজিট, GoPay সেন্ড মানি, ওয়ালেট বা প্ল্যান সংক্রান্ত যেকোনো সহায়তার জন্য আপনার ইউজার আইডি{' '}
                  <span className="font-mono-num font-bold text-slate-900">{profile.numericId}</span>{' '}
                  উল্লেখ করে যোগাযোগ করুন।
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-100 text-xs font-bold text-sky-700 flex items-center justify-center gap-1.5">
                    <MessageCircle className="w-4 h-4" />
                    <span>টেলিগ্রাম সাপোর্ট</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-xs font-bold text-emerald-700 flex items-center justify-center gap-1.5">
                    <Headphones className="w-4 h-4" />
                    <span>হোয়াটসঅ্যাপ হেল্প</span>
                  </div>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="w-full h-10 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
