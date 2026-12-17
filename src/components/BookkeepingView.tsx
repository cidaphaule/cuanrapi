import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Bluetooth,
  FileDown,
  Filter,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  ACCOUNTING_PRESETS,
  getSuggestedPresetKeysForBusiness,
} from '../data/accountingPresets';
import {
  connectBluetoothPrinter,
  printEscPosReport,
  type BluetoothPrinterSession,
} from '../utils/bluetoothPrinter';
import {
  exportFinancialReportPdf,
  formatIDR,
  type AccountingSummary,
} from '../utils/pdfReport';
import type { TranslationDict } from '../i18n/translations';
import type { Language, Transaction, UserProfile } from '../types';

export type BookTab =
  | 'overview'
  | 'history'
  | 'journal'
  | 'ledger'
  | 'trialBalance'
  | 'adjustments'
  | 'incomeStatement'
  | 'balanceSheet';

interface BookkeepingViewProps {
  language: Language;
  t: TranslationDict;
  user: UserProfile | null;
  token: string | null;
  transactions: Transaction[];
  initialTab?: BookTab;
  onTabChange?: (tab: BookTab) => void;
  onTransactionAdded: (tx: Transaction) => void;
  onTransactionDeleted: (id: string) => void;
  onGoToAuth: () => void;
}

export function BookkeepingView({
  language,
  t,
  user,
  token,
  transactions,
  initialTab,
  onTabChange,
  onTransactionAdded,
  onTransactionDeleted,
  onGoToAuth,
}: BookkeepingViewProps) {
  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);
  const currentYear = today.slice(0, 4);

  const [activeTab, setActiveTab] = useState<BookTab>(initialTab ?? 'overview');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  const [presetKey, setPresetKey] = useState<string>('cash_sales');
  const [amountInput, setAmountInput] = useState<string>('');
  const [txDate, setTxDate] = useState<string>(today);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank' | 'credit'>('cash');
  const [notes, setNotes] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // History filters
  const [filterDate, setFilterDate] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');

  // Period-end Adjustment inputs
  const [depreciationAdj, setDepreciationAdj] = useState<number>(0);
  const [accruedExpenseAdj, setAccruedExpenseAdj] = useState<number>(0);

  // Bluetooth printer state
  const [btSession, setBtSession] = useState<BluetoothPrinterSession | null>(null);
  const [btStatus, setBtStatus] = useState<string>('');

  const suggestedKeys = useMemo(
    () => (user ? getSuggestedPresetKeysForBusiness(user.businessType) : []),
    [user]
  );

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (filterDate && tx.date !== filterDate) return false;
      if (filterMonth && !tx.date.startsWith(filterMonth)) return false;
      if (filterYear && !tx.date.startsWith(filterYear)) return false;
      return true;
    });
  }, [transactions, filterDate, filterMonth, filterYear]);

  // Cash flow helper for a list of transactions
  const computeCashNet = (list: Transaction[]) =>
    list.reduce((sum, tx) => {
      const debitIsCash = tx.debitAccount.startsWith('101');
      const creditIsCash = tx.creditAccount.startsWith('101');
      if (debitIsCash && !creditIsCash) return sum + tx.amount;
      if (creditIsCash && !debitIsCash) return sum - tx.amount;
      return sum;
    }, 0);

  const dailyCash = useMemo(
    () => computeCashNet(transactions.filter((tx) => tx.date === today)),
    [transactions, today]
  );
  const monthlyCash = useMemo(
    () => computeCashNet(transactions.filter((tx) => tx.date.startsWith(currentMonth))),
    [transactions, currentMonth]
  );
  const yearlyCash = useMemo(
    () => computeCashNet(transactions.filter((tx) => tx.date.startsWith(currentYear))),
    [transactions, currentYear]
  );

  // Compute full 6-step Accounting Summary from filtered transactions
  const summary: AccountingSummary = useMemo(() => {
    let revenue = 0;
    let cogs = 0;
    let expenses = 0;
    let cashBalance = 0;
    let receivables = 0;
    let equipment = 0;
    let liabilities = 0;
    let equity = 0;
    let drawings = 0;

    for (const tx of filteredTransactions) {
      if (tx.category === 'revenue') revenue += tx.amount;
      if (tx.category === 'cogs') cogs += tx.amount;
      if (tx.category === 'expense') expenses += tx.amount;
      if (tx.category === 'drawing') drawings += tx.amount;

      if (tx.debitAccount.startsWith('101')) cashBalance += tx.amount;
      if (tx.creditAccount.startsWith('101')) cashBalance -= tx.amount;

      if (tx.debitAccount.startsWith('102')) receivables += tx.amount;
      if (tx.creditAccount.startsWith('102')) receivables -= tx.amount;

      if (tx.debitAccount.startsWith('121')) equipment += tx.amount;
      if (tx.creditAccount.startsWith('121')) equipment -= tx.amount;

      if (tx.creditAccount.startsWith('201')) liabilities += tx.amount;
      if (tx.debitAccount.startsWith('201')) liabilities -= tx.amount;

      if (tx.creditAccount.startsWith('301')) equity += tx.amount;
      if (tx.debitAccount.startsWith('301')) equity -= tx.amount;
    }

    const adjustedExpenses = expenses + depreciationAdj + accruedExpenseAdj;
    const netProfit = revenue - cogs - adjustedExpenses;

    return {
      revenue,
      cogs,
      expenses: adjustedExpenses,
      netProfit,
      cashBalance,
      receivables,
      equipment: Math.max(0, equipment - depreciationAdj),
      liabilities: Math.max(0, liabilities + accruedExpenseAdj),
      equity,
      drawings,
    };
  }, [filteredTransactions, depreciationAdj, accruedExpenseAdj]);

  // Ledger accounts map
  const ledgerMap = useMemo(() => {
    const map = new Map<
      string,
      { debit: number; credit: number; entries: { date: string; desc: string; debit: number; credit: number }[] }
    >();
    const ensure = (acc: string) => {
      if (!map.has(acc)) {
        map.set(acc, { debit: 0, credit: 0, entries: [] });
      }
      return map.get(acc)!;
    };

    for (const tx of [...filteredTransactions].reverse()) {
      const d = ensure(tx.debitAccount);
      d.debit += tx.amount;
      d.entries.push({ date: tx.date, desc: tx.description, debit: tx.amount, credit: 0 });

      const c = ensure(tx.creditAccount);
      c.credit += tx.amount;
      c.entries.push({ date: tx.date, desc: tx.description, debit: 0, credit: tx.amount });
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredTransactions]);

  const trialBalanceTotals = useMemo(() => {
    let totalDebit = 0;
    let totalCredit = 0;
    for (const [, data] of ledgerMap) {
      totalDebit += data.debit;
      totalCredit += data.credit;
    }
    return { totalDebit, totalCredit };
  }, [ledgerMap]);

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#00072d] dark:text-white">
            {t.bookkeeping.loginRequiredTitle}
          </h1>
          <p className="text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
            {t.bookkeeping.loginRequiredDesc}
          </p>
          <button
            type="button"
            onClick={onGoToAuth}
            className="rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] px-6 py-3 text-sm font-semibold text-white cursor-pointer"
          >
            {t.bookkeeping.goToLogin}
          </button>
        </div>
      </div>
    );
  }

  const activePreset =
    ACCOUNTING_PRESETS.find((p) => p.key === presetKey) ?? ACCOUNTING_PRESETS[0];

  const handleCreateTransaction = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const numericAmount = Number(amountInput.replace(/\D/g, ''));
    if (!numericAmount || numericAmount <= 0) {
      setFormError('Masukkan nominal rupiah lebih dari 0.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          date: txDate,
          presetKey: activePreset.key,
          description: activePreset.labels[language],
          category: activePreset.category,
          debitAccount: activePreset.debitAccount,
          creditAccount: activePreset.creditAccount,
          amount: numericAmount,
          paymentMethod,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Gagal menyimpan transaksi.');
        return;
      }
      onTransactionAdded(data.transaction);
      setAmountInput('');
      setNotes('');
    } catch {
      setFormError('Gagal terhubung ke server.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        onTransactionDeleted(id);
      }
    } catch {
      // Ignore error
    }
  };

  const handleBluetoothPrint = async () => {
    setBtStatus('');
    try {
      let session = btSession;
      if (!session) {
        session = await connectBluetoothPrinter();
        setBtSession(session);
      }
      const lines = [
        '================================',
        '          CUANRAPI UMKM         ',
        user.companyName.toUpperCase(),
        `Jenis: ${user.businessType}`,
        `Tanggal Cetak: ${today}`,
        '--------------------------------',
        `Pendapatan : ${formatIDR(summary.revenue)}`,
        `HPP/Bahan  : ${formatIDR(summary.cogs)}`,
        `Beban Ops  : ${formatIDR(summary.expenses)}`,
        `Laba Bersih: ${formatIDR(summary.netProfit)}`,
        '--------------------------------',
        `Saldo Kas  : ${formatIDR(summary.cashBalance)}`,
        `Transaksi  : ${filteredTransactions.length}`,
        '================================',
      ];
      await printEscPosReport(session, lines);
      setBtStatus(`${t.bookkeeping.bluetoothConnected}: ${session.deviceName}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal mencetak via Bluetooth.';
      setBtStatus(msg);
    }
  };

  const periodLabel = filterDate || filterMonth || filterYear || 'Semua_Periode';

  const tabs: { id: BookTab; label: string }[] = [
    { id: 'overview', label: t.bookkeeping.tabs.overview },
    { id: 'history', label: t.bookkeeping.tabs.history },
    { id: 'journal', label: t.bookkeeping.tabs.journal },
    { id: 'ledger', label: t.bookkeeping.tabs.ledger },
    { id: 'trialBalance', label: t.bookkeeping.tabs.trialBalance },
    { id: 'adjustments', label: t.bookkeeping.tabs.adjustments },
    { id: 'incomeStatement', label: t.bookkeeping.tabs.incomeStatement },
    { id: 'balanceSheet', label: t.bookkeeping.tabs.balanceSheet },
  ];

  return (
    <div className="space-y-8 pb-16 print-only-full">
      {/* Workspace Header & Print / PDF / Bluetooth Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#0a2472]/15 dark:border-white/10 pb-5">
        <div>
          <p className="text-xs font-semibold text-[#123499] dark:text-[#5eaf73]">
            {user.companyName} · {user.businessType}
          </p>
          <h1 className="mt-1 font-display text-2xl md:text-3xl font-bold text-[#00072d] dark:text-white tracking-tight">
            {t.bookkeeping.title}
          </h1>
          <p className="mt-1 text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
            {t.bookkeeping.subtitle}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#eaf1ff] dark:bg-[#051650] px-4 py-2.5 text-xs font-semibold text-[#00072d] dark:text-white hover:bg-[#f4f7ff] cursor-pointer whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            <span>{t.bookkeeping.printReport}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportFinancialReportPdf(user, summary, filteredTransactions, periodLabel)
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
          >
            <FileDown className="h-4 w-4" />
            <span>{t.bookkeeping.exportPdf}</span>
          </button>

          <button
            type="button"
            onClick={handleBluetoothPrint}
            title={t.bookkeeping.bluetoothHelp}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5eaf73] hover:bg-[#4d9960] px-4 py-2.5 text-xs font-semibold text-[#00072d] cursor-pointer whitespace-nowrap"
          >
            <Bluetooth className="h-4 w-4" />
            <span>{t.bookkeeping.bluetoothPrint}</span>
          </button>
        </div>
      </div>

      {btStatus && (
        <div className="no-print rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f4f7ff] dark:bg-[#051650] px-4 py-3 text-xs font-medium text-[#00072d] dark:text-white">
          {btStatus}
        </div>
      )}

      {/* Cash Balance KPI Strip: Daily, Monthly, Yearly + Total Entries */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 p-5">
          <p className="text-xs font-medium text-[#051650]/70 dark:text-[#eef3ff]/70">
            {t.bookkeeping.dailyCash} ({today})
          </p>
          <p className="mt-2 font-mono-num text-xl font-bold text-[#00072d] dark:text-white">
            {formatIDR(dailyCash)}
          </p>
        </div>

        <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 p-5">
          <p className="text-xs font-medium text-[#051650]/70 dark:text-[#eef3ff]/70">
            {t.bookkeeping.monthlyCash} ({currentMonth})
          </p>
          <p className="mt-2 font-mono-num text-xl font-bold text-[#00072d] dark:text-white">
            {formatIDR(monthlyCash)}
          </p>
        </div>

        <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 p-5">
          <p className="text-xs font-medium text-[#051650]/70 dark:text-[#eef3ff]/70">
            {t.bookkeeping.yearlyCash} ({currentYear})
          </p>
          <p className="mt-2 font-mono-num text-xl font-bold text-[#0a2472] dark:text-[#5eaf73]">
            {formatIDR(yearlyCash)}
          </p>
        </div>

        <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 p-5">
          <p className="text-xs font-medium text-[#051650]/70 dark:text-[#eef3ff]/70">
            {t.bookkeeping.totalTransactions}
          </p>
          <p className="mt-2 font-mono-num text-xl font-bold text-[#00072d] dark:text-white">
            {transactions.length}
          </p>
        </div>
      </div>

      {/* Navigation Tabs for Bookkeeping & 6-Step Accounting Cycle */}
      <div className="no-print flex items-center gap-1.5 overflow-x-auto rounded-xl bg-[#eef3ff] dark:bg-[#051650] p-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              onTabChange?.(tab.id);
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                : 'text-[#051650]/80 dark:text-[#eef3ff]/75 hover:text-[#00072d] dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Date / Month / Year Filters */}
      <div className="no-print flex flex-wrap items-end gap-4 rounded-xl border border-[#0a2472]/12 dark:border-white/12 bg-[#eaf1ff] dark:bg-[#051650]/60 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0a2472] dark:text-[#5eaf73]">
          <Filter className="h-4 w-4" />
          <span>{t.bookkeeping.filterPeriod}:</span>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#051650]/70 dark:text-[#eef3ff]/70 mb-1">
            {t.bookkeeping.filterDate}
          </label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => {
              setFilterDate(e.target.value);
              if (e.target.value) {
                setFilterMonth('');
                setFilterYear('');
              }
            }}
            className="rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-3 py-1.5 text-xs text-[#00072d] dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#051650]/70 dark:text-[#eef3ff]/70 mb-1">
            {t.bookkeeping.filterMonth}
          </label>
          <input
            type="month"
            value={filterMonth}
            onChange={(e) => {
              setFilterMonth(e.target.value);
              if (e.target.value) {
                setFilterDate('');
                setFilterYear('');
              }
            }}
            className="rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-3 py-1.5 text-xs text-[#00072d] dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#051650]/70 dark:text-[#eef3ff]/70 mb-1">
            {t.bookkeeping.filterYear}
          </label>
          <select
            value={filterYear}
            onChange={(e) => {
              setFilterYear(e.target.value);
              if (e.target.value) {
                setFilterDate('');
                setFilterMonth('');
              }
            }}
            className="rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-3 py-1.5 text-xs text-[#00072d] dark:text-white"
          >
            <option value="">{t.bookkeeping.allYears}</option>
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>
        </div>

        {(filterDate || filterMonth || filterYear) && (
          <button
            type="button"
            onClick={() => {
              setFilterDate('');
              setFilterMonth('');
              setFilterYear('');
            }}
            className="rounded-lg border border-[#0a2472]/20 dark:border-white/20 px-3 py-1.5 text-xs font-medium text-[#0a2472] dark:text-white hover:bg-[#eef3ff] cursor-pointer"
          >
            {t.bookkeeping.clearFilters}
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Quick Nominal-First Input Form */}
          <form
            onSubmit={handleCreateTransaction}
            className="lg:col-span-6 rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-6 space-y-5"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
                {t.bookkeeping.quickInputTitle}
              </h2>
              <p className="mt-1 text-xs md:text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
                {t.bookkeeping.quickInputDesc}
              </p>
            </div>

            {formError && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/50 p-3 text-xs text-red-700 dark:text-red-200">
                {formError}
              </div>
            )}

            {/* Quick Preset Buttons tailored to UMKM businessType */}
            <div>
              <p className="text-xs font-semibold text-[#051650]/80 dark:text-[#eef3ff]/80 mb-2">
                {t.bookkeeping.presetLabel}
              </p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {suggestedKeys.map((key) => {
                  const p = ACCOUNTING_PRESETS.find((item) => item.key === key);
                  if (!p) return null;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPresetKey(key)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        presetKey === key
                          ? 'border-[#0a2472] bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                          : 'border-[#0a2472]/20 dark:border-white/20 bg-[#f6f8ff] dark:bg-[#00072d] text-[#051650] dark:text-[#eef3ff]'
                      }`}
                    >
                      {p.labels[language]}
                    </button>
                  );
                })}
              </div>

              <select
                value={presetKey}
                onChange={(e) => setPresetKey(e.target.value)}
                className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white"
              >
                {ACCOUNTING_PRESETS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.labels[language]}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
                {activePreset.hint[language]} · Debit: {activePreset.debitAccount} / Kredit:{' '}
                {activePreset.creditAccount}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#00072d] dark:text-white mb-1.5">
                  {t.bookkeeping.amountLabel}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Contoh: 250000"
                  className="w-full font-mono-num rounded-xl border border-[#0a2472]/25 dark:border-white/25 bg-white dark:bg-[#00072d] px-4 py-2.5 text-base font-bold text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
                {amountInput && (
                  <p className="mt-1 text-xs font-mono-num text-[#123499] dark:text-[#5eaf73]">
                    {formatIDR(Number(amountInput))}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#00072d] dark:text-white mb-1.5">
                  {t.bookkeeping.dateLabel}
                </label>
                <input
                  type="date"
                  required
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full rounded-xl border border-[#0a2472]/25 dark:border-white/25 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#00072d] dark:text-white mb-1.5">
                  {t.bookkeeping.paymentMethodLabel}
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as 'cash' | 'bank' | 'credit')
                  }
                  className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white"
                >
                  <option value="cash">{t.bookkeeping.cashMethod}</option>
                  <option value="bank">{t.bookkeeping.bankMethod}</option>
                  <option value="credit">{t.bookkeeping.creditMethod}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#00072d] dark:text-white mb-1.5">
                  {t.bookkeeping.notesLabel}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Nota #102"
                  className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] py-3 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              <span>{t.bookkeeping.saveEntryBtn}</span>
            </button>
          </form>

          {/* Instant Profit & Balance Snapshot */}
          <div className="lg:col-span-6 rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-6 space-y-5">
            <h2 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
              {t.bookkeeping.tabs.incomeStatement} & {t.bookkeeping.tabs.balanceSheet}
            </h2>

            <div className="divide-y divide-[#0a2472]/10 dark:divide-white/10 text-sm">
              <div className="flex justify-between py-2.5">
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">{t.bookkeeping.salesRevenue}</span>
                <span className="font-mono-num font-semibold text-[#00072d] dark:text-white">
                  {formatIDR(summary.revenue)}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">{t.bookkeeping.cogsLabel}</span>
                <span className="font-mono-num font-semibold text-red-600 dark:text-red-300">
                  ({formatIDR(summary.cogs)})
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">{t.bookkeeping.opExpenseLabel}</span>
                <span className="font-mono-num font-semibold text-red-600 dark:text-red-300">
                  ({formatIDR(summary.expenses)})
                </span>
              </div>
              <div className="flex justify-between py-3 font-bold text-base">
                <span className="text-[#00072d] dark:text-white">{t.bookkeeping.netProfit}</span>
                <span
                  className={`font-mono-num ${
                    summary.netProfit >= 0
                      ? 'text-[#5eaf73]'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {formatIDR(summary.netProfit)}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">{t.bookkeeping.endingCash}</span>
                <span className="font-mono-num font-semibold text-[#0a2472] dark:text-[#eef3ff]">
                  {formatIDR(summary.cashBalance)}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">{t.bookkeeping.fixedAssets}</span>
                <span className="font-mono-num font-semibold text-[#00072d] dark:text-white">
                  {formatIDR(summary.equipment)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 overflow-hidden">
          {filteredTransactions.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#051650]/70 dark:text-[#eef3ff]/70">
              {t.bookkeeping.noTransactions}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f4f7ff] dark:bg-[#00072d] text-xs font-semibold text-[#051650] dark:text-[#eef3ff]">
                  <tr>
                    <th className="px-4 py-3">{t.bookkeeping.colDate}</th>
                    <th className="px-4 py-3">{t.bookkeeping.colActivity}</th>
                    <th className="px-4 py-3">{t.bookkeeping.colDebitCredit}</th>
                    <th className="px-4 py-3 text-right">{t.bookkeeping.colAmount}</th>
                    <th className="no-print px-4 py-3 text-right">{t.bookkeeping.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0a2472]/10 dark:divide-white/10">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#f8faff] dark:hover:bg-[#00072d]/40">
                      <td className="px-4 py-3 font-mono-num text-xs text-[#051650] dark:text-[#eef3ff]">
                        {tx.date}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#00072d] dark:text-white">{tx.description}</p>
                        {tx.notes && (
                          <p className="text-xs text-[#051650]/65 dark:text-[#eef3ff]/65">
                            {tx.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#051650]/80 dark:text-[#eef3ff]/80">
                        {tx.debitAccount} → {tx.creditAccount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num font-semibold text-[#00072d] dark:text-white">
                        {formatIDR(tx.amount)}
                      </td>
                      <td className="no-print px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(tx.id)}
                          aria-label="Hapus transaksi"
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'journal' && (
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 overflow-hidden">
          <div className="border-b border-[#0a2472]/10 dark:border-white/10 p-5">
            <h2 className="font-display text-lg font-bold text-[#00072d] dark:text-white">
              {t.bookkeeping.tabs.journal}
            </h2>
          </div>
          {filteredTransactions.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#051650]/70 dark:text-[#eef3ff]/70">
              {t.bookkeeping.noTransactions}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f4f7ff] dark:bg-[#00072d] text-xs font-semibold">
                  <tr>
                    <th className="px-4 py-3">{t.bookkeeping.colDate}</th>
                    <th className="px-4 py-3">{t.bookkeeping.colAccountDesc}</th>
                    <th className="px-4 py-3 text-right">{t.bookkeeping.colTotalDebit}</th>
                    <th className="px-4 py-3 text-right">{t.bookkeeping.colTotalCredit}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0a2472]/10 dark:divide-white/10">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="px-4 py-3 font-mono-num text-xs align-top">{tx.date}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#00072d] dark:text-white">
                          {tx.debitAccount}
                        </p>
                        <p className="pl-6 text-[#051650]/80 dark:text-[#eef3ff]/80">
                          {tx.creditAccount}
                        </p>
                        <p className="text-xs text-[#051650]/60 dark:text-[#eef3ff]/60 mt-0.5">
                          ({tx.description})
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num align-top">
                        {formatIDR(tx.amount)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num align-bottom">
                        {formatIDR(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'ledger' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ledgerMap.length === 0 ? (
            <div className="md:col-span-2 rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-8 text-center text-sm">
              {t.bookkeeping.noTransactions}
            </div>
          ) : (
            ledgerMap.map(([account, data]) => (
              <div
                key={account}
                className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-[#0a2472]/10 dark:border-white/10 bg-[#f4f7ff] dark:bg-[#00072d] px-4 py-3">
                  <h3 className="font-display text-sm font-bold text-[#00072d] dark:text-white">
                    {account}
                  </h3>
                  <span className="font-mono-num text-xs font-semibold text-[#123499] dark:text-[#5eaf73]">
                    Net: {formatIDR(data.debit - data.credit)}
                  </span>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#0a2472]/10 dark:border-white/10 text-[#051650]/70 dark:text-[#eef3ff]/70">
                      <th className="px-3 py-2 text-left">{t.bookkeeping.colDate}</th>
                      <th className="px-3 py-2 text-right">Debit</th>
                      <th className="px-3 py-2 text-right">Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0a2472]/10 dark:divide-white/10">
                    {data.entries.map((entry, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-mono-num">{entry.date}</td>
                        <td className="px-3 py-2 text-right font-mono-num">
                          {entry.debit ? formatIDR(entry.debit) : '-'}
                        </td>
                        <td className="px-3 py-2 text-right font-mono-num">
                          {entry.credit ? formatIDR(entry.credit) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'trialBalance' && (
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 overflow-hidden">
          <div className="border-b border-[#0a2472]/10 dark:border-white/10 p-5">
            <h2 className="font-display text-lg font-bold text-[#00072d] dark:text-white">
              {t.bookkeeping.tabs.trialBalance}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#f4f7ff] dark:bg-[#00072d] text-xs font-semibold">
                <tr>
                  <th className="px-4 py-3 text-left">{t.bookkeeping.colAccountName}</th>
                  <th className="px-4 py-3 text-right">{t.bookkeeping.colTotalDebit}</th>
                  <th className="px-4 py-3 text-right">{t.bookkeeping.colTotalCredit}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0a2472]/10 dark:divide-white/10">
                {ledgerMap.map(([acc, data]) => (
                  <tr key={acc}>
                    <td className="px-4 py-3 font-medium">{acc}</td>
                    <td className="px-4 py-3 text-right font-mono-num">{formatIDR(data.debit)}</td>
                    <td className="px-4 py-3 text-right font-mono-num">{formatIDR(data.credit)}</td>
                  </tr>
                ))}
                <tr className="bg-[#f4f7ff] dark:bg-[#00072d] font-bold">
                  <td className="px-4 py-3">{t.bookkeeping.balancedTotal}</td>
                  <td className="px-4 py-3 text-right font-mono-num text-[#0a2472] dark:text-[#5eaf73]">
                    {formatIDR(trialBalanceTotals.totalDebit)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-[#0a2472] dark:text-[#5eaf73]">
                    {formatIDR(trialBalanceTotals.totalCredit)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'adjustments' && (
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
            {t.bookkeeping.tabs.adjustments}
          </h2>
          <p className="text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
            {t.bookkeeping.adjHint}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                {t.bookkeeping.adjDepLabel}
              </label>
              <input
                type="number"
                min={0}
                value={depreciationAdj}
                onChange={(e) => setDepreciationAdj(Math.max(0, Number(e.target.value)))}
                className="w-full font-mono-num rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                {t.bookkeeping.adjAccruedLabel}
              </label>
              <input
                type="number"
                min={0}
                value={accruedExpenseAdj}
                onChange={(e) => setAccruedExpenseAdj(Math.max(0, Number(e.target.value)))}
                className="w-full font-mono-num rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-4 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'incomeStatement' && (
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-6 md:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#00072d] dark:text-white border-b border-[#0a2472]/10 dark:border-white/10 pb-3">
            {t.bookkeeping.tabs.incomeStatement} — {user.companyName}
          </h2>
          <div className="divide-y divide-[#0a2472]/10 dark:divide-white/10 text-sm">
            <div className="flex justify-between py-3">
              <span>{t.bookkeeping.salesRevenue}</span>
              <span className="font-mono-num font-semibold">{formatIDR(summary.revenue)}</span>
            </div>
            <div className="flex justify-between py-3">
              <span>{t.bookkeeping.cogsLabel}</span>
              <span className="font-mono-num text-red-600 dark:text-red-300">
                ({formatIDR(summary.cogs)})
              </span>
            </div>
            <div className="flex justify-between py-3 font-semibold bg-[#f4f7ff] dark:bg-[#00072d]/40 px-3 rounded-lg">
              <span>{t.bookkeeping.grossProfit}</span>
              <span className="font-mono-num">{formatIDR(summary.revenue - summary.cogs)}</span>
            </div>
            <div className="flex justify-between py-3">
              <span>{t.bookkeeping.opExpenseLabel}</span>
              <span className="font-mono-num text-red-600 dark:text-red-300">
                ({formatIDR(summary.expenses)})
              </span>
            </div>
            <div className="flex justify-between py-4 text-base font-bold">
              <span>{t.bookkeeping.netProfit}</span>
              <span
                className={`font-mono-num ${
                  summary.netProfit >= 0 ? 'text-[#5eaf73]' : 'text-red-500'
                }`}
              >
                {formatIDR(summary.netProfit)}
              </span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'balanceSheet' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-6 space-y-3">
            <h2 className="font-display text-lg font-bold border-b border-[#0a2472]/10 dark:border-white/10 pb-2">
              {t.bookkeeping.assetsTitle}
            </h2>
            <div className="flex justify-between text-sm py-2">
              <span>{t.bookkeeping.cashBankLabel}</span>
              <span className="font-mono-num font-semibold">{formatIDR(summary.cashBalance)}</span>
            </div>
            <div className="flex justify-between text-sm py-2">
              <span>{t.bookkeeping.receivablesLabel}</span>
              <span className="font-mono-num font-semibold">{formatIDR(summary.receivables)}</span>
            </div>
            <div className="flex justify-between text-sm py-2">
              <span>{t.bookkeeping.netEquipmentLabel}</span>
              <span className="font-mono-num font-semibold">{formatIDR(summary.equipment)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold pt-3 border-t border-[#0a2472]/15 dark:border-white/15">
              <span>{t.bookkeeping.totalAssets}</span>
              <span className="font-mono-num">
                {formatIDR(summary.cashBalance + summary.receivables + summary.equipment)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-6 space-y-3">
            <h2 className="font-display text-lg font-bold border-b border-[#0a2472]/10 dark:border-white/10 pb-2">
              {t.bookkeeping.liabilitiesEquityTitle}
            </h2>
            <div className="flex justify-between text-sm py-2">
              <span>{t.bookkeeping.payablesLoansLabel}</span>
              <span className="font-mono-num font-semibold">{formatIDR(summary.liabilities)}</span>
            </div>
            <div className="flex justify-between text-sm py-2">
              <span>{t.bookkeeping.paidInCapitalLabel}</span>
              <span className="font-mono-num font-semibold">{formatIDR(summary.equity)}</span>
            </div>
            <div className="flex justify-between text-sm py-2">
              <span>{t.bookkeeping.retainedEarningsLabel}</span>
              <span className="font-mono-num font-semibold">{formatIDR(summary.netProfit)}</span>
            </div>
            <div className="flex justify-between text-sm py-2">
              <span>{t.bookkeeping.drawingsLabel}</span>
              <span className="font-mono-num text-red-500">({formatIDR(summary.drawings)})</span>
            </div>
            <div className="flex justify-between text-sm font-bold pt-3 border-t border-[#0a2472]/15 dark:border-white/15">
              <span>{t.bookkeeping.totalLiabilitiesEquity}</span>
              <span className="font-mono-num">
                {formatIDR(
                  summary.liabilities + summary.equity + summary.netProfit - summary.drawings
                )}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
