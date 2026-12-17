import { useEffect, useRef, useState } from 'react';
import {
  BellRing,
  ChevronDown,
  Coins,
  Compass,
  FileSpreadsheet,
  Globe,
  LogOut,
  Menu,
  Moon,
  Sun,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { AiStudyStudioView } from './components/AiStudyStudioView';
import { AuthView } from './components/AuthView';
import { BookkeepingView, type BookTab } from './components/BookkeepingView';
import { BusinessModulesView } from './components/BusinessModulesView';
import { CoinCursorOverlay } from './components/CoinCursorOverlay';
import { CuanRapiLogoMark, CuanRapiWordmark } from './components/CuanRapiBrand';
import { FloatingWhatsAppWidget } from './components/FloatingWhatsAppWidget';
import { FoundersView } from './components/FoundersView';
import { LandingHero } from './components/LandingHero';
import { OnboardingTourModal } from './components/OnboardingTourModal';
import { PackagesAndConsultationView } from './components/PackagesAndConsultationView';
import { BUSINESS_MODULES } from './data/businessModules';
import { useGlobalSync } from './hooks/useGlobalSync';
import { TRANSLATIONS } from './i18n/translations';
import { sortTransactionsNewest } from './utils/accountingEngine';
import type {
  Appointment,
  BookkeepingAdjustments,
  FounderSession,
  Language,
  Transaction,
  UserProfile,
} from './types';

type ActivePage = 'home' | 'modules' | 'aistudio' | 'bookkeeping' | 'packages' | 'founders' | 'auth';

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('cuanrapi_lang');
      if (saved === 'en' || saved === 'zh' || saved === 'id') return saved;
    } catch {
      // Ignore storage error
    }
    return 'id';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cuanrapi_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [coinCursorEnabled, setCoinCursorEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('cuanrapi_coin_cursor');
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });

  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(BUSINESS_MODULES[0].id);
  const [bookkeepingTab, setBookkeepingTab] = useState<BookTab>('overview');
  const [modulesMenuOpen, setModulesMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem('cuanrapi_token');
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<UserProfile | null>(null);
  const [founderSession, setFounderSession] = useState<FounderSession | null>(null);
  const [foundersInitialTab, setFoundersInitialTab] = useState<'profile' | 'console'>('profile');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [adjustments, setAdjustments] = useState<BookkeepingAdjustments>({
    depreciation: 0,
    accruedExpense: 0,
  });
  const [showTour, setShowTour] = useState(false);
  const [globalAccAlert, setGlobalAccAlert] = useState<Appointment | null>(null);

  const t = TRANSLATIONS[language];

  // Close profile dropdown on outside click
  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutside = (ev: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(ev.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [profileMenuOpen]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('cuanrapi_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('cuanrapi_lang', language);
    } catch {
      // Ignore storage error
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem('cuanrapi_coin_cursor', coinCursorEnabled ? '1' : '0');
    } catch {
      // Ignore storage error
    }
  }, [coinCursorEnabled]);

  // Global cross-device WebSocket sync for logged-in users across all tabs & devices
  useGlobalSync({
    token,
    onUserUpdated: (syncedUser) => setUser(syncedUser),
    onFullTransactionsSync: (syncedTxs) => setTransactions(sortTransactionsNewest(syncedTxs)),
    onTransactionCreated: (newTx) => {
      setTransactions((prev) =>
        prev.some((x) => x.id === newTx.id) ? prev : sortTransactionsNewest([newTx, ...prev])
      );
    },
    onTransactionUpdated: (updatedTx) => {
      setTransactions((prev) =>
        sortTransactionsNewest(prev.map((x) => (x.id === updatedTx.id ? updatedTx : x)))
      );
    },
    onTransactionDeleted: (deletedId) => {
      setTransactions((prev) => prev.filter((x) => x.id !== deletedId));
    },
    onAdjustmentsUpdated: (syncedAdj) => setAdjustments(syncedAdj),
    onAppointmentEvent: (updatedApp) => {
      if (updatedApp.status === 'confirmed' || updatedApp.status === 'rejected') {
        setGlobalAccAlert(updatedApp);
      }
    },
    onSessionInvalid: () => {
      setToken(null);
      setUser(null);
      setTransactions([]);
      setAdjustments({ depreciation: 0, accruedExpense: 0 });
      try {
        localStorage.removeItem('cuanrapi_token');
      } catch {
        // Ignore
      }
    },
  });

  // Restore session and load transactions & adjustments
  useEffect(() => {
    if (!token) {
      setUser(null);
      setTransactions([]);
      setAdjustments({ depreciation: 0, accruedExpense: 0 });
      return;
    }
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data.user) {
          setUser(data.user);
          return Promise.all([
            fetch('/api/transactions', {
              headers: { Authorization: `Bearer ${token}` },
            }).then((r) => r.json()),
            fetch('/api/bookkeeping/adjustments', {
              headers: { Authorization: `Bearer ${token}` },
            }).then((r) => (r.ok ? r.json() : null)),
          ]).then(([txData, adjData]) => {
            if (Array.isArray(txData?.transactions)) {
              setTransactions(sortTransactionsNewest(txData.transactions));
            }
            if (adjData?.adjustments) {
              setAdjustments(adjData.adjustments);
            }
          });
        }
      })
      .catch(() => {
        setToken(null);
        setUser(null);
        try {
          localStorage.removeItem('cuanrapi_token');
        } catch {
          // Ignore
        }
      });
  }, [token]);

  // Restore dedicated Founder session if saved
  useEffect(() => {
    let savedFounderToken: string | null = null;
    try {
      savedFounderToken = localStorage.getItem('cuanrapi_founder_token');
    } catch {
      savedFounderToken = null;
    }
    if (!savedFounderToken) return;

    fetch('/api/founder/me', {
      headers: { Authorization: `Bearer ${savedFounderToken}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data?.founderName) {
          setFounderSession({
            token: savedFounderToken as string,
            founderName: data.founderName,
            roleTitle: data.roleTitle,
          });
          setFoundersInitialTab('console');
        }
      })
      .catch(() => {
        try {
          localStorage.removeItem('cuanrapi_founder_token');
        } catch {
          // Ignore
        }
      });
  }, []);

  const handleAuthenticated = (
    newToken: string,
    profile: UserProfile,
    isNewRegistration?: boolean
  ) => {
    setToken(newToken);
    setUser(profile);
    try {
      localStorage.setItem('cuanrapi_token', newToken);
    } catch {
      // Ignore
    }
    setBookkeepingTab('overview');
    setActivePage('bookkeeping');
    if (isNewRegistration || !profile.hasCompletedTour) {
      setShowTour(true);
    }
  };

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setUser(null);
    setTransactions([]);
    setAdjustments({ depreciation: 0, accruedExpense: 0 });
    try {
      localStorage.removeItem('cuanrapi_token');
    } catch {
      // Ignore
    }
    setActivePage('home');
  };

  const handleFounderAuthenticated = (session: FounderSession) => {
    setFounderSession(session);
    setFoundersInitialTab('console');
    try {
      localStorage.setItem('cuanrapi_founder_token', session.token);
    } catch {
      // Ignore
    }
    setActivePage('founders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFounderLogout = async () => {
    if (founderSession?.token) {
      await fetch('/api/founder/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${founderSession.token}` },
      }).catch(() => {});
    }
    setFounderSession(null);
    setFoundersInitialTab('profile');
    try {
      localStorage.removeItem('cuanrapi_founder_token');
    } catch {
      // Ignore
    }
  };

  const handleCloseTour = async () => {
    setShowTour(false);
    if (token && user && !user.hasCompletedTour) {
      try {
        const res = await fetch('/api/auth/tour-complete', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.user) setUser(data.user);
      } catch {
        // Ignore
      }
    }
  };

  const navigate = (page: ActivePage) => {
    setActivePage(page);
    setModulesMenuOpen(false);
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openFinancialReport = (tab: BookTab) => {
    setBookkeepingTab(tab);
    navigate('bookkeeping');
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-gradient-to-b from-[#cfe0ff] via-[#dceaff] to-[#c4daff] dark:from-[#00072d] dark:via-[#020c3b] dark:to-[#00072d] text-[#00072d] dark:text-[#eef3ff] transition-colors duration-200 flex flex-col">
      {/* Unified Single-Row Brand Header aligned with Masuk/Daftar & User Profile Dropdown */}
      <header className="sticky top-0 z-40 border-b border-white/15 bg-[#120D54]/95 dark:bg-[#00072d]/95 text-white backdrop-blur-md no-print">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 py-3 sm:py-3.5">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CuanRapiLogoMark className="h-6 w-6 sm:h-7 sm:w-7" />
            <CuanRapiWordmark className="text-lg sm:text-2xl" />
          </button>

          {/* Zone 2: Primary Nav Menus aligned on the top row */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-white/90">
            <button
              type="button"
              onClick={() => navigate('home')}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'home' ? 'text-white font-bold underline' : ''
              }`}
            >
              {t.nav.home}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setModulesMenuOpen((o) => !o);
                  setProfileMenuOpen(false);
                }}
                className={`inline-flex items-center gap-1 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'modules' ? 'text-white font-bold underline underline-offset-4' : ''
                }`}
              >
                <span>{t.nav.modules}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {modulesMenuOpen && (
                <div className="absolute left-0 top-full mt-3 w-[min(calc(100vw-2rem),20rem)] max-h-96 overflow-y-auto rounded-xl border border-[#123499]/30 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650] p-2 shadow-xl z-50">
                  {BUSINESS_MODULES.map((mod) => {
                    const modTitle =
                      language === 'en'
                        ? mod.enContent.title
                        : language === 'zh'
                        ? mod.zhContent.title
                        : mod.idContent.title;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => {
                          setSelectedModuleId(mod.id);
                          navigate('modules');
                        }}
                        className="w-full text-left rounded-lg px-3 py-2 text-xs font-medium text-[#00072d] dark:text-white hover:bg-[#cfe0ff] dark:hover:bg-[#123499] transition-colors cursor-pointer"
                      >
                        {String(mod.number).padStart(2, '0')}. {modTitle}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('aistudio')}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'aistudio' ? 'text-white font-bold underline' : ''
              }`}
            >
              {t.nav.aiStudio}
            </button>

            <button
              type="button"
              onClick={() => openFinancialReport('overview')}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'bookkeeping' ? 'text-white font-bold underline' : ''
              }`}
            >
              {t.nav.bookkeeping}
            </button>

            <button
              type="button"
              onClick={() => navigate('packages')}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'packages' ? 'text-white font-bold underline' : ''
              }`}
            >
              {t.nav.packages}
            </button>

            <button
              type="button"
              onClick={() => navigate('founders')}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'founders' ? 'text-white font-bold underline' : ''
              }`}
            >
              {t.nav.founders}
            </button>
          </nav>

          {/* Zone 3: Language, Theme, Tour, Profile Dropdown & Masuk/Daftar aligned in one row */}
          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={() => setShowTour(true)}
                title={t.tour.replayTour}
                aria-label={t.tour.replayTour}
                className="hidden sm:inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 p-2 text-white cursor-pointer"
              >
                <Compass className="h-4 w-4" />
              </button>
            )}

            {/* Trilingual Switcher */}
            <div className="hidden sm:flex items-center gap-0.5 rounded-lg border border-white/25 bg-[#0a2472]/70 p-0.5">
              <Globe className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-white/80" />
              {(['id', 'en', 'zh'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    language === lang
                      ? 'bg-white text-[#0a2472]'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {lang === 'id' ? 'ID' : lang === 'en' ? 'EN' : '中文'}
                </button>
              ))}
            </div>

            {/* Light / Dark Mode Switch */}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              title={darkMode ? t.nav.lightMode : t.nav.darkMode}
              aria-label={darkMode ? t.nav.lightMode : t.nav.darkMode}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              {darkMode ? (
                <Sun className="h-3.5 w-3.5 text-amber-300" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-white" />
              )}
              <span className="hidden xl:inline">
                {darkMode ? t.nav.lightMode : t.nav.darkMode}
              </span>
            </button>

            {/* Coin Cursor Toggle (Desktop) */}
            <button
              type="button"
              onClick={() => setCoinCursorEnabled((c) => !c)}
              aria-pressed={coinCursorEnabled}
              title={t.nav.coinCursorTitle}
              aria-label={coinCursorEnabled ? t.nav.coinCursorOn : t.nav.coinCursorOff}
              className={`hidden md:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                coinCursorEnabled
                  ? 'border-[#FFC700]/65 bg-[#FFC700]/20 text-[#FFC700] hover:bg-[#FFC700]/30'
                  : 'border-white/25 bg-white/10 text-white/75 hover:bg-white/20'
              }`}
            >
              <Coins className="h-3.5 w-3.5" />
            </button>

            {founderSession && (
              <button
                type="button"
                onClick={() => {
                  setFoundersInitialTab('console');
                  navigate('founders');
                }}
                className="rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-3.5 py-2 text-xs font-bold text-[#00072d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.founderPortalBtn}
              </button>
            )}

            {/* User Profile Dropdown (Biodata + Financial Reports + Logout) */}
            {user ? (
              <div ref={profileMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen((o) => !o);
                    setModulesMenuOpen(false);
                  }}
                  aria-expanded={profileMenuOpen}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#FFC700]/45 bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#FFC700] text-[#120D54] font-bold">
                    <User className="h-3.5 w-3.5" />
                  </span>
                  <span className="hidden md:inline max-w-[130px] truncate">{user.companyName}</span>
                  <span className="md:hidden">{t.nav.profileMenu}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${profileMenuOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 top-full mt-3 w-[min(calc(100vw-1.5rem),22rem)] sm:w-96 rounded-2xl border border-[#123499]/30 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650] text-[#00072d] dark:text-white shadow-2xl overflow-hidden z-50">
                    {/* User Identity Banner */}
                    <div className="bg-gradient-to-r from-[#120D54] to-[#0a2472] p-4 text-white flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold truncate">{user.companyName}</p>
                        <p className="text-xs text-white/80 truncate">{user.ownerName}</p>
                      </div>
                      <span className="rounded-lg bg-[#5eaf73] px-2.5 py-1 text-[10px] font-bold uppercase text-[#00072d] shrink-0">
                        {user.plan}
                      </span>
                    </div>

                    {/* Biodata Pemilik & UMKM */}
                    <div className="p-4 border-b border-[#0a2472]/10 dark:border-white/10 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#123499] dark:text-[#5eaf73]">
                        {t.nav.profileBiodata}
                      </p>
                      <dl className="grid grid-cols-3 gap-x-2 gap-y-1.5 text-xs">
                        <dt className="text-[#051650]/70 dark:text-[#eef3ff]/65">{t.nav.biodataOwner}</dt>
                        <dd className="col-span-2 font-semibold truncate">{user.ownerName}</dd>

                        <dt className="text-[#051650]/70 dark:text-[#eef3ff]/65">{t.nav.biodataCompany}</dt>
                        <dd className="col-span-2 font-semibold truncate">{user.companyName}</dd>

                        <dt className="text-[#051650]/70 dark:text-[#eef3ff]/65">{t.nav.biodataType}</dt>
                        <dd className="col-span-2 truncate">{user.businessType}</dd>

                        <dt className="text-[#051650]/70 dark:text-[#eef3ff]/65">{t.nav.biodataEmail}</dt>
                        <dd className="col-span-2 truncate">{user.email}</dd>

                        <dt className="text-[#051650]/70 dark:text-[#eef3ff]/65">{t.nav.biodataPhone}</dt>
                        <dd className="col-span-2 font-mono-num truncate">{user.personalPhone}</dd>

                        {user.officePhone && (
                          <>
                            <dt className="text-[#051650]/70 dark:text-[#eef3ff]/65">{t.nav.biodataOffice}</dt>
                            <dd className="col-span-2 font-mono-num truncate">{user.officePhone}</dd>
                          </>
                        )}

                        <dt className="text-[#051650]/70 dark:text-[#eef3ff]/65">{t.nav.biodataAddress}</dt>
                        <dd className="col-span-2 line-clamp-2 text-[11px]">{user.address}</dd>
                      </dl>
                    </div>

                    {/* Quick Links to Financial Reports */}
                    <div className="p-3 border-b border-[#0a2472]/10 dark:border-white/10 space-y-1">
                      <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#123499] dark:text-[#5eaf73]">
                        {t.nav.profileReports}
                      </p>
                      {(
                        [
                          ['overview', t.nav.reportOverview],
                          ['incomeStatement', t.nav.reportIncome],
                          ['balanceSheet', t.nav.reportBalance],
                          ['journal', t.nav.reportJournal],
                        ] as [BookTab, string][]
                      ).map(([tabKey, label]) => (
                        <button
                          key={tabKey}
                          type="button"
                          onClick={() => openFinancialReport(tabKey)}
                          className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#00072d] dark:text-white hover:bg-[#cfe0ff] dark:hover:bg-[#123499] transition-colors cursor-pointer text-left"
                        >
                          <span className="inline-flex items-center gap-2">
                            {tabKey === 'incomeStatement' ? (
                              <TrendingUp className="h-3.5 w-3.5 text-[#5eaf73]" />
                            ) : (
                              <FileSpreadsheet className="h-3.5 w-3.5 text-[#123499] dark:text-[#93c5fd]" />
                            )}
                            <span>{label}</span>
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* Logout */}
                    <div className="p-3 bg-[#dbe7ff]/60 dark:bg-[#00072d]/45">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>{t.nav.logout}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="rounded-xl bg-white hover:bg-[#dbe7ff] px-2.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-[#0a2472] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.loginRegister}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle Menu"
              className="lg:hidden rounded-lg p-2 text-white hover:bg-white/15 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/15 bg-[#0a2472] dark:bg-[#051650] px-4 py-3 space-y-2">
            {(
              [
                ['home', t.nav.home],
                ['modules', t.nav.modules],
                ['aistudio', t.nav.aiStudio],
                ['bookkeeping', t.nav.bookkeeping],
                ['packages', t.nav.packages],
                ['founders', t.nav.founders],
              ] as [ActivePage, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => navigate(key)}
                className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-white hover:bg-[#123499]"
              >
                {label}
              </button>
            ))}

            {user && (
              <div className="rounded-xl bg-white/10 p-3 space-y-2 text-xs text-white">
                <p className="font-bold text-[#FFC700]">
                  {user.companyName} · {user.ownerName}
                </p>
                <p className="text-white/80">
                  {user.businessType} · {user.email}
                </p>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => openFinancialReport('incomeStatement')}
                    className="rounded-lg bg-white/15 px-2.5 py-1.5 text-left font-semibold hover:bg-white/25"
                  >
                    {t.nav.reportIncome}
                  </button>
                  <button
                    type="button"
                    onClick={() => openFinancialReport('balanceSheet')}
                    className="rounded-lg bg-white/15 px-2.5 py-1.5 text-left font-semibold hover:bg-white/25"
                  >
                    {t.nav.reportBalance}
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15">
              <div className="flex items-center gap-1">
                {(['id', 'en', 'zh'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      language === lang ? 'bg-white text-[#0a2472]' : 'bg-white/10 text-white'
                    }`}
                  >
                    {lang === 'id' ? 'ID' : lang === 'en' ? 'EN' : '中文'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"
              >
                {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span>{darkMode ? t.nav.lightMode : t.nav.darkMode}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Global Cross-Device Founder ACC Live Notification Banner */}
      {globalAccAlert && (
        <div className="no-print border-b border-[#5eaf73]/40 bg-[#5eaf73]/20 dark:bg-[#051650] px-4 py-2.5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-xs font-semibold text-[#00072d] dark:text-white">
            <div className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-[#2d7a47] dark:text-[#5eaf73] shrink-0" />
              <span>
                {globalAccAlert.status === 'confirmed'
                  ? `Janji temu "${globalAccAlert.topic}" (${globalAccAlert.date} ${globalAccAlert.time}) telah DI-ACC oleh ${globalAccAlert.consultantName}.`
                  : `Pengajuan janji temu "${globalAccAlert.topic}" ditolak oleh Founder.`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {globalAccAlert.status === 'confirmed' && activePage !== 'packages' && (
                <button
                  type="button"
                  onClick={() => {
                    navigate('packages');
                    setGlobalAccAlert(null);
                  }}
                  className="rounded-lg bg-[#0a2472] px-3 py-1 text-white cursor-pointer"
                >
                  {t.nav.packages}
                </button>
              )}
              <button
                type="button"
                onClick={() => setGlobalAccAlert(null)}
                className="rounded-lg border border-[#0a2472]/25 dark:border-white/20 px-2.5 py-1 cursor-pointer"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-3 sm:px-6 pt-6 sm:pt-8">
        {activePage === 'home' && (
          <LandingHero
            t={t}
            isLoggedIn={Boolean(user)}
            onStartBookkeeping={() => navigate(user ? 'bookkeeping' : 'auth')}
            onOpenModules={() => navigate('modules')}
            onOpenAiStudio={() => navigate('aistudio')}
          />
        )}

        {activePage === 'modules' && (
          <BusinessModulesView
            language={language}
            t={t}
            selectedModuleId={selectedModuleId}
            onSelectModule={setSelectedModuleId}
          />
        )}

        {activePage === 'aistudio' && <AiStudyStudioView language={language} t={t} />}

        {activePage === 'bookkeeping' && (
          <BookkeepingView
            language={language}
            t={t}
            user={user}
            token={token}
            transactions={transactions}
            adjustments={adjustments}
            initialTab={bookkeepingTab}
            onTabChange={setBookkeepingTab}
            onTransactionAdded={(tx) =>
              setTransactions((prev) =>
                prev.some((item) => item.id === tx.id)
                  ? prev
                  : sortTransactionsNewest([tx, ...prev])
              )
            }
            onTransactionUpdated={(tx) =>
              setTransactions((prev) =>
                sortTransactionsNewest(prev.map((item) => (item.id === tx.id ? tx : item)))
              )
            }
            onTransactionDeleted={(id) =>
              setTransactions((prev) => prev.filter((item) => item.id !== id))
            }
            onAdjustmentsUpdated={setAdjustments}
            onGoToAuth={() => navigate('auth')}
          />
        )}

        {activePage === 'packages' && (
          <PackagesAndConsultationView
            t={t}
            user={user}
            token={token}
            transactions={transactions}
            onUserUpdated={setUser}
            onGoToAuth={() => navigate('auth')}
          />
        )}

        {activePage === 'founders' && (
          <FoundersView
            t={t}
            founderSession={founderSession}
            initialTab={foundersInitialTab}
            onFounderAuthenticated={handleFounderAuthenticated}
            onFounderLogout={handleFounderLogout}
          />
        )}

        {activePage === 'auth' && (
          <AuthView
            t={t}
            onAuthenticated={handleAuthenticated}
            onFounderAuthenticated={handleFounderAuthenticated}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-[#123499]/20 dark:border-white/10 bg-[#bed4ff]/80 dark:bg-[#00072d] py-6">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-[#051650]/85 dark:text-[#eef3ff]/70">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#120D54] px-2.5 py-1 shadow-xs">
              <CuanRapiLogoMark className="h-4 w-4" />
              <CuanRapiWordmark className="text-sm" />
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.hero.subtitle}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => navigate('modules')} className="hover:underline cursor-pointer">
              {t.nav.modules}
            </button>
            <button type="button" onClick={() => navigate('founders')} className="hover:underline cursor-pointer">
              {t.nav.founders}
            </button>
            <button type="button" onClick={() => navigate('packages')} className="hover:underline cursor-pointer">
              {t.nav.packages}
            </button>
          </div>
        </div>
      </footer>

      {/* New-User Feature Onboarding Tour */}
      {showTour && (
        <OnboardingTourModal
          t={t}
          onClose={handleCloseTour}
        />
      )}

      {/* Global Floating WhatsApp Chat Widget */}
      <FloatingWhatsAppWidget language={language} />

      {/* Custom Gold Coin Cursor & Navbar Burst Overlay */}
      <CoinCursorOverlay enabled={coinCursorEnabled} />
    </div>
  );
}
