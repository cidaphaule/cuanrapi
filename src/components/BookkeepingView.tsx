import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Bluetooth,
  CheckCircle2,
  FileDown,
  Filter,
  Pencil,
  Plus,
  Printer,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  ACCOUNTING_PRESETS,
  getSuggestedPresetKeysForBusiness,
} from '../data/accountingPresets';
import {
  computeAccountingState,
  computeCashNet,
  getLocalDateIso,
  resolveAccountsForPresetAndMethod,
} from '../utils/accountingEngine';
import {
  connectBluetoothPrinter,
  printEscPosReport,
  type BluetoothPrinterSession,
} from '../utils/bluetoothPrinter';
import { exportFinancialReportPdf, formatIDR } from '../utils/pdfReport';
import type { TranslationDict } from '../i18n/translations';
import type {
  BookkeepingAdjustments,
  Language,
  Transaction,
  UserProfile,
} from '../types';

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
  adjustments: BookkeepingAdjustments;
  initialTab?: BookTab;
  onTabChange?: (tab: BookTab) => void;
  onTransactionAdded: (tx: Transaction) => void;
  onTransactionUpdated: (tx: Transaction) => void;
  onTransactionDeleted: (id: string) => void;
  onAdjustmentsUpdated: (adj: BookkeepingAdjustments) => void;
  onGoToAuth: () => void;
}

const NON_CREDIT_PRESET_KEYS = new Set([
  'collect_receivable',
  'owner_capital',
  'owner_drawing',
  'business_loan',
  'repay_loan',
]);

export function BookkeepingView({
  language,
  t,
  user,
  token,
  transactions,
  adjustments,
  initialTab,
  onTabChange,
  onTransactionAdded,
  onTransactionUpdated,
  onTransactionDeleted,
  onAdjustmentsUpdated,
  onGoToAuth,
}: BookkeepingViewProps) {
  const today = getLocalDateIso();
  const currentMonth = today.slice(0, 7);
  const currentYear = today.slice(0, 4);

  const [activeTab, setActiveTab] = useState<BookTab>(initialTab ?? 'overview');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Quick-entry state
  const [presetKey, setPresetKey] = useState<string>('cash_sales');
  const [customDesc, setCustomDesc] = useState<string>(ACCOUNTING_PRESETS[0].labels[language]);
  const [descEdited, setDescEdited] = useState(false);
  const [amountInput, setAmountInput] = useState<string>('');
  const [txDate, setTxDate] = useState<string>(today);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank' | 'credit'>('cash');
  const [notes, setNotes] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState<{ text: string; hiddenByFilter: boolean } | null>(
    null
  );

  // History inline edit state
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState<string>('');
  const [editPresetKey, setEditPresetKey] = useState<string>('cash_sales');
  const [editDesc, setEditDesc] = useState<string>('');
  const [editAmount, setEditAmount] = useState<string>('');
  const [editMethod, setEditMethod] = useState<'cash' | 'bank' | 'credit'>('cash');
  const [editNotes, setEditNotes] = useState<string>('');
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  // History / report period filters
  const [filterDate, setFilterDate] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');

  // Period-end Adjustment inputs synced with persisted adjustments
  const [depInput, setDepInput] = useState<number>(adjustments.depreciation || 0);
  const [accInput, setAccInput] = useState<number>(adjustments.accruedExpense || 0);
  const [adjSaving, setAdjSaving] = useState(false);
  const [adjFeedback, setAdjFeedback] = useState<string>('');

  useEffect(() => {
    setDepInput(adjustments.depreciation || 0);
    setAccInput(adjustments.accruedExpense || 0);
  }, [adjustments.depreciation, adjustments.accruedExpense]);

  // Bluetooth printer state
  const [btSession, setBtSession] = useState<BluetoothPrinterSession | null>(null);
  const [btStatus, setBtStatus] = useState<string>('');

  const activePreset = useMemo(
    () => ACCOUNTING_PRESETS.find((p) => p.key === presetKey) ?? ACCOUNTING_PRESETS[0],
    [presetKey]
  );

  useEffect(() => {
    if (!descEdited) {
      setCustomDesc(activePreset.labels[language]);
    }
  }, [activePreset, language, descEdited]);

  const handleSelectPreset = (nextKey: string) => {
    setPresetKey(nextKey);
    const nextPreset = ACCOUNTING_PRESETS.find((p) => p.key === nextKey) ?? ACCOUNTING_PRESETS[0];
    if (!descEdited) {
      setCustomDesc(nextPreset.labels[language]);
    }
    if (nextKey === 'credit_sales') {
      setPaymentMethod('credit');
    } else if (NON_CREDIT_PRESET_KEYS.has(nextKey) && paymentMethod === 'credit') {
      setPaymentMethod('cash');
    }
  };

  const resolvedAccounts = useMemo(
    () => resolveAccountsForPresetAndMethod(activePreset, paymentMethod),
    [activePreset, paymentMethod]
  );

  const suggestedKeys = useMemo(
    () => (user ? getSuggestedPresetKeysForBusiness(user.businessType) : []),
    [user]
  );

  const availableYears = useMemo(() => {
    const years = new Set<string>([
      currentYear,
      String(Number(currentYear) - 1),
      String(Number(currentYear) - 2),
    ]);
    for (const tx of transactions) {
      if (tx.date && /^\d{4}/.test(tx.date)) {
        years.add(tx.date.slice(0, 4));
      }
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [transactions, currentYear]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (filterDate && tx.date !== filterDate) return false;
      if (filterMonth && !tx.date.startsWith(filterMonth)) return false;
      if (filterYear && !tx.date.startsWith(filterYear)) return false;
      return true;
    });
  }, [transactions, filterDate, filterMonth, filterYear]);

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

  // Unified reconciled accounting state across Jurnal Umum, Buku Besar, Neraca Saldo, Laba Rugi, dan Neraca
  const liveAdjustments: BookkeepingAdjustments = useMemo(
    () => ({
      depreciation: Math.max(0, Math.round(Number(depInput) || 0)),
      accruedExpense: Math.max(0, Math.round(Number(accInput) || 0)),
      updatedAt: adjustments.updatedAt,
    }),
    [depInput, accInput, adjustments.updatedAt]
  );

  const accountingState = useMemo(
    () => computeAccountingState(filteredTransactions, liveAdjustments),
    [filteredTransactions, liveAdjustments]
  );

  const {
    newestFirstTransactions,
    chronologicalTransactions,
    adjustmentEntries,
    ledgerAccounts,
    trialBalance,
    summary,
  } = accountingState;

  const journalTxTotals = useMemo(() => {
    const base = chronologicalTransactions.reduce((acc, tx) => acc + tx.amount, 0);
    const adj = adjustmentEntries.reduce((acc, item) => acc + item.amount, 0);
    return { base, adj, grandTotal: base + adj };
  }, [chronologicalTransactions, adjustmentEntries]);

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

  const clearPeriodFilters = () => {
    setFilterDate('');
    setFilterMonth('');
    setFilterYear('');
  };

  const handleCreateTransaction = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(null);

    const numericAmount = Number(amountInput.replace(/\D/g, ''));
    if (!numericAmount || numericAmount <= 0) {
      setFormError('Masukkan nominal rupiah lebih dari 0.');
      return;
    }

    const descriptionToSave = customDesc.trim() || activePreset.labels[language];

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
          description: descriptionToSave,
          category: activePreset.category,
          debitAccount: resolvedAccounts.debitAccount,
          creditAccount: resolvedAccounts.creditAccount,
          amount: numericAmount,
          paymentMethod: resolvedAccounts.effectivePaymentMethod,
          notes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setFormError('Sesi login Anda berakhir. Silakan login kembali.');
        onGoToAuth();
        return;
      }
      if (!res.ok) {
        setFormError(data.error || 'Gagal menyimpan transaksi.');
        return;
      }

      const savedTx = data.transaction as Transaction;
      onTransactionAdded(savedTx);
      const hiddenByFilter =
        (Boolean(filterDate) && savedTx.date !== filterDate) ||
        (Boolean(filterMonth) && !savedTx.date.startsWith(filterMonth)) ||
        (Boolean(filterYear) && !savedTx.date.startsWith(filterYear));

      setFormSuccess({
        text: `Transaksi "${savedTx.description}" (${formatIDR(savedTx.amount)}) tersimpan · Debit: ${savedTx.debitAccount} | Kredit: ${savedTx.creditAccount}.`,
        hiddenByFilter,
      });
      setAmountInput('');
      setNotes('');
      setDescEdited(false);
      setCustomDesc(activePreset.labels[language]);
    } catch {
      setFormError('Gagal terhubung ke server.');
    } finally {
      setSaving(false);
    }
  };

  const startEditingTransaction = (tx: Transaction) => {
    setEditingTxId(tx.id);
    setEditDate(tx.date);
    setEditPresetKey(
      ACCOUNTING_PRESETS.some((p) => p.key === tx.presetKey) ? tx.presetKey : 'cash_sales'
    );
    setEditDesc(tx.description);
    setEditAmount(String(tx.amount));
    setEditMethod(tx.paymentMethod);
    setEditNotes(tx.notes || '');
    setEditError('');
  };

  const handleSaveEdit = async (e: FormEvent, originalTx: Transaction) => {
    e.preventDefault();
    setEditError('');
    const numericAmount = Number(editAmount.replace(/\D/g, ''));
    if (!numericAmount || numericAmount <= 0) {
      setEditError('Nominal harus lebih dari 0.');
      return;
    }

    const chosenPreset = ACCOUNTING_PRESETS.find((p) => p.key === editPresetKey);
    let nextCategory = originalTx.category;
    let nextDebit = originalTx.debitAccount;
    let nextCredit = originalTx.creditAccount;
    let nextMethod = editMethod;

    if (chosenPreset) {
      const resolved = resolveAccountsForPresetAndMethod(chosenPreset, editMethod);
      nextCategory = chosenPreset.category;
      nextDebit = resolved.debitAccount;
      nextCredit = resolved.creditAccount;
      nextMethod = resolved.effectivePaymentMethod;
    }

    setEditSaving(true);
    try {
      const res = await fetch(`/api/transactions/${originalTx.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          date: editDate,
          presetKey: editPresetKey,
          description: editDesc.trim() || originalTx.description,
          category: nextCategory,
          debitAccount: nextDebit,
          creditAccount: nextCredit,
          amount: numericAmount,
          paymentMethod: nextMethod,
          notes: editNotes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        onGoToAuth();
        return;
      }
      if (!res.ok) {
        setEditError(data.error || 'Gagal memperbarui transaksi.');
        return;
      }
      onTransactionUpdated(data.transaction as Transaction);
      setEditingTxId(null);
    } catch {
      setEditError('Gagal terhubung ke server.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onGoToAuth();
        return;
      }
      if (res.ok) {
        onTransactionDeleted(id);
        if (editingTxId === id) {
          setEditingTxId(null);
        }
      }
    } catch {
      // Ignore network error
    }
  };

  const handleSaveAdjustments = async (e: FormEvent) => {
    e.preventDefault();
    setAdjSaving(true);
    setAdjFeedback('');
    try {
      const res = await fetch('/api/bookkeeping/adjustments', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          depreciation: Math.max(0, Math.round(Number(depInput) || 0)),
          accruedExpense: Math.max(0, Math.round(Number(accInput) || 0)),
        }),
      });
      if (res.status === 401) {
        onGoToAuth();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAdjFeedback(data.error || 'Gagal menyimpan jurnal penyesuaian.');
        return;
      }
      onAdjustmentsUpdated(data.adjustments as BookkeepingAdjustments);
      setAdjFeedback(
        'Jurnal penyesuaian berhasil disimpan dan disinkronkan ke Buku Besar, Neraca Saldo, Laba Rugi, serta Neraca.'
      );
    } catch {
      setAdjFeedback('Koneksi gagal saat menyimpan penyesuaian.');
    } finally {
      setAdjSaving(false);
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
        `Laba Kotor : ${formatIDR(summary.grossProfit)}`,
        `Beban Ops  : ${formatIDR(summary.expenses)}`,
        `Laba Bersih: ${formatIDR(summary.netProfit)}`,
        '--------------------------------',
        `Kas/Bank   : ${formatIDR(summary.cashBalance)}`,
        `Total Aset : ${formatIDR(summary.totalAssets)}`,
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

  const paymentMethodLabel = (m: Transaction['paymentMethod']) =>
    m === 'bank'
      ? t.bookkeeping.bankMethod
      : m === 'credit'
      ? t.bookkeeping.creditMethod
      : t.bookkeeping.cashMethod;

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
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <p className="font-mono-num text-xl font-bold text-[#00072d] dark:text-white">
              {filteredTransactions.length}
              {filteredTransactions.length !== transactions.length && (
                <span className="ml-1 text-xs font-normal text-[#051650]/65 dark:text-[#eef3ff]/65">
                  / {transactions.length}
                </span>
              )}
            </p>
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                summary.isBalanced
                  ? 'bg-[#5eaf73]/20 text-[#14532d] dark:text-[#5eaf73]'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              <CheckCircle2 className="h-3 w-3" />
              <span>{summary.isBalanced ? 'Neraca Balance' : 'Cek Selisih'}</span>
            </span>
          </div>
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
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        {(filterDate || filterMonth || filterYear) && (
          <button
            type="button"
            onClick={clearPeriodFilters}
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
            className="lg:col-span-6 min-w-0 rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-4 sm:p-6 space-y-5"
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
              <div className="rounded-xl border border-red-400/50 bg-red-50 dark:bg-red-950/50 p-3 text-xs font-medium text-red-700 dark:text-red-200">
                {formError}
              </div>
            )}

            {formSuccess && (
              <div className="rounded-xl border border-[#5eaf73] bg-[#5eaf73]/15 p-3 text-xs font-medium text-[#14532d] dark:text-[#bbf7d0] space-y-2">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#2d7a47] dark:text-[#5eaf73]" />
                  <span>{formSuccess.text}</span>
                </div>
                {formSuccess.hiddenByFilter && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#5eaf73]/30">
                    <span>Filter periode aktif sedang menyembunyikan tanggal transaksi ini.</span>
                    <button
                      type="button"
                      onClick={() => {
                        clearPeriodFilters();
                        setFormSuccess(null);
                      }}
                      className="rounded-lg bg-[#0a2472] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      Tampilkan Semua Periode
                    </button>
                  </div>
                )}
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
                      onClick={() => handleSelectPreset(key)}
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
                onChange={(e) => handleSelectPreset(e.target.value)}
                className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white"
              >
                {ACCOUNTING_PRESETS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.labels[language]}
                  </option>
                ))}
              </select>

              {/* Live resolved double-entry preview */}
              <div className="mt-2 rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-white/80 dark:bg-[#00072d]/70 px-3 py-2 text-xs space-y-0.5">
                <p className="text-[#051650]/75 dark:text-[#eef3ff]/75">
                  {activePreset.hint[language]}
                </p>
                <p className="font-mono-num font-semibold text-[#0a2472] dark:text-[#5eaf73]">
                  Debit: {resolvedAccounts.debitAccount} · Kredit: {resolvedAccounts.creditAccount}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#00072d] dark:text-white mb-1.5">
                Keterangan Transaksi
              </label>
              <input
                type="text"
                required
                value={customDesc}
                onChange={(e) => {
                  setCustomDesc(e.target.value);
                  setDescEdited(true);
                }}
                placeholder={activePreset.labels[language]}
                className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white"
              />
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
                  value={resolvedAccounts.effectivePaymentMethod}
                  disabled={activePreset.key === 'credit_sales'}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as 'cash' | 'bank' | 'credit')
                  }
                  className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white disabled:opacity-75"
                >
                  {activePreset.key !== 'credit_sales' && (
                    <>
                      <option value="cash">{t.bookkeeping.cashMethod}</option>
                      <option value="bank">{t.bookkeeping.bankMethod}</option>
                    </>
                  )}
                  {!NON_CREDIT_PRESET_KEYS.has(activePreset.key) && (
                    <option value="credit">{t.bookkeeping.creditMethod}</option>
                  )}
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
              <span>{saving ? 'Menyimpan...' : t.bookkeeping.saveEntryBtn}</span>
            </button>
          </form>

          {/* Instant Reconciled Profit & Balance Snapshot */}
          <div className="lg:col-span-6 min-w-0 rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
                {t.bookkeeping.tabs.incomeStatement} &amp; {t.bookkeeping.tabs.balanceSheet}
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  summary.isBalanced
                    ? 'bg-[#5eaf73]/20 text-[#14532d] dark:text-[#5eaf73]'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {summary.isBalanced
                    ? 'Matched (Selisih Rp 0)'
                    : `Selisih ${formatIDR(summary.balanceDiff)}`}
                </span>
              </span>
            </div>

            <div className="divide-y divide-[#0a2472]/10 dark:divide-white/10 text-sm">
              <div className="flex justify-between py-2.5">
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">
                  {t.bookkeeping.salesRevenue}
                </span>
                <span className="font-mono-num font-semibold text-[#00072d] dark:text-white">
                  {formatIDR(summary.revenue)}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">
                  {t.bookkeeping.cogsLabel}
                </span>
                <span className="font-mono-num font-semibold text-red-600 dark:text-red-300">
                  ({formatIDR(summary.cogs)})
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">
                  {t.bookkeeping.opExpenseLabel}
                </span>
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
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">
                  {t.bookkeeping.endingCash}
                </span>
                <span className="font-mono-num font-semibold text-[#0a2472] dark:text-[#eef3ff]">
                  {formatIDR(summary.cashBalance)}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">
                  {t.bookkeeping.receivablesLabel}
                </span>
                <span className="font-mono-num font-semibold text-[#00072d] dark:text-white">
                  {formatIDR(summary.receivables)}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-[#051650]/80 dark:text-[#eef3ff]/80">
                  {t.bookkeeping.fixedAssets}
                </span>
                <span className="font-mono-num font-semibold text-[#00072d] dark:text-white">
                  {formatIDR(summary.equipment)}
                </span>
              </div>
              <div className="flex justify-between pt-3 font-bold text-sm">
                <span className="text-[#00072d] dark:text-white">
                  {t.bookkeeping.totalAssets} = {t.bookkeeping.totalLiabilitiesEquity}
                </span>
                <span className="font-mono-num text-[#0a2472] dark:text-[#5eaf73]">
                  {formatIDR(summary.totalAssets)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 overflow-hidden">
          {newestFirstTransactions.length === 0 ? (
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
                  {newestFirstTransactions.map((tx) => {
                    const isEditing = editingTxId === tx.id;
                    if (isEditing) {
                      const editPreset = ACCOUNTING_PRESETS.find((p) => p.key === editPresetKey);
                      return (
                        <tr key={tx.id} className="bg-white dark:bg-[#00072d]/85">
                          <td colSpan={5} className="p-4">
                            <form
                              onSubmit={(e) => handleSaveEdit(e, tx)}
                              className="space-y-3 rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f6f8ff] dark:bg-[#051650]/80 p-4"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#0a2472] dark:text-[#5eaf73]">
                                  Edit &amp; Rapikan Transaksi
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setEditingTxId(null)}
                                  className="rounded-lg p-1 text-[#051650]/65 dark:text-white/65 hover:bg-black/5 cursor-pointer"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                              {editError && (
                                <p className="text-xs font-semibold text-red-600 dark:text-red-300">
                                  {editError}
                                </p>
                              )}
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-[11px] font-semibold mb-1">
                                    {t.bookkeeping.dateLabel}
                                  </label>
                                  <input
                                    type="date"
                                    required
                                    value={editDate}
                                    onChange={(e) => setEditDate(e.target.value)}
                                    className="w-full rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-2.5 py-1.5 text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold mb-1">
                                    Jenis Transaksi
                                  </label>
                                  <select
                                    value={editPresetKey}
                                    onChange={(e) => {
                                      const nextKey = e.target.value;
                                      setEditPresetKey(nextKey);
                                      if (nextKey === 'credit_sales') {
                                        setEditMethod('credit');
                                      } else if (
                                        NON_CREDIT_PRESET_KEYS.has(nextKey) &&
                                        editMethod === 'credit'
                                      ) {
                                        setEditMethod('cash');
                                      }
                                    }}
                                    className="w-full rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-2.5 py-1.5 text-xs"
                                  >
                                    {ACCOUNTING_PRESETS.map((p) => (
                                      <option key={p.key} value={p.key}>
                                        {p.labels[language]}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold mb-1">
                                    {t.bookkeeping.paymentMethodLabel}
                                  </label>
                                  <select
                                    value={
                                      editPresetKey === 'credit_sales' ? 'credit' : editMethod
                                    }
                                    disabled={editPresetKey === 'credit_sales'}
                                    onChange={(e) =>
                                      setEditMethod(e.target.value as 'cash' | 'bank' | 'credit')
                                    }
                                    className="w-full rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-2.5 py-1.5 text-xs"
                                  >
                                    {editPresetKey !== 'credit_sales' && (
                                      <>
                                        <option value="cash">{t.bookkeeping.cashMethod}</option>
                                        <option value="bank">{t.bookkeeping.bankMethod}</option>
                                      </>
                                    )}
                                    {!NON_CREDIT_PRESET_KEYS.has(editPresetKey) && (
                                      <option value="credit">{t.bookkeeping.creditMethod}</option>
                                    )}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold mb-1">
                                    Keterangan
                                  </label>
                                  <input
                                    type="text"
                                    required
                                    value={editDesc}
                                    onChange={(e) => setEditDesc(e.target.value)}
                                    className="w-full rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-2.5 py-1.5 text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold mb-1">
                                    {t.bookkeeping.amountLabel}
                                  </label>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    required
                                    value={editAmount}
                                    onChange={(e) =>
                                      setEditAmount(e.target.value.replace(/\D/g, ''))
                                    }
                                    className="w-full font-mono-num rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-2.5 py-1.5 text-xs font-bold"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold mb-1">
                                    {t.bookkeeping.notesLabel}
                                  </label>
                                  <input
                                    type="text"
                                    value={editNotes}
                                    onChange={(e) => setEditNotes(e.target.value)}
                                    className="w-full rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-2.5 py-1.5 text-xs"
                                  />
                                </div>
                              </div>
                              {editPreset && (
                                <p className="font-mono-num text-[11px] text-[#123499] dark:text-[#5eaf73]">
                                  Akun terpetakan:{' '}
                                  {
                                    resolveAccountsForPresetAndMethod(editPreset, editMethod)
                                      .debitAccount
                                  }{' '}
                                  →{' '}
                                  {
                                    resolveAccountsForPresetAndMethod(editPreset, editMethod)
                                      .creditAccount
                                  }
                                </p>
                              )}
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditingTxId(null)}
                                  className="rounded-lg border border-[#0a2472]/20 dark:border-white/20 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                                >
                                  Batal
                                </button>
                                <button
                                  type="submit"
                                  disabled={editSaving}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0a2472] hover:bg-[#123499] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                                >
                                  <Save className="h-3.5 w-3.5" />
                                  <span>{editSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                                </button>
                              </div>
                            </form>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={tx.id} className="hover:bg-[#f8faff] dark:hover:bg-[#00072d]/40">
                        <td className="px-4 py-3 font-mono-num text-xs text-[#051650] dark:text-[#eef3ff] whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-[#00072d] dark:text-white">
                              {tx.description}
                            </p>
                            <span className="rounded-md bg-[#0a2472]/10 dark:bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#123499] dark:text-[#93c5fd]">
                              {paymentMethodLabel(tx.paymentMethod)}
                            </span>
                          </div>
                          {tx.notes && (
                            <p className="text-xs text-[#051650]/65 dark:text-[#eef3ff]/65 mt-0.5">
                              {tx.notes}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#051650]/80 dark:text-[#eef3ff]/80">
                          <span className="font-medium">{tx.debitAccount}</span> →{' '}
                          <span>{tx.creditAccount}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono-num font-semibold text-[#00072d] dark:text-white whitespace-nowrap">
                          {formatIDR(tx.amount)}
                        </td>
                        <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditingTransaction(tx)}
                              aria-label="Edit transaksi"
                              className="rounded-lg p-1.5 text-[#123499] dark:text-[#93c5fd] hover:bg-[#0a2472]/10 cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(tx.id)}
                              aria-label="Hapus transaksi"
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'journal' && (
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 overflow-hidden">
          <div className="border-b border-[#0a2472]/10 dark:border-white/10 p-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[#00072d] dark:text-white">
              {t.bookkeeping.tabs.journal}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#5eaf73]/20 px-3 py-1 text-xs font-bold text-[#14532d] dark:text-[#5eaf73]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Total Debit = Total Kredit (Urutan Kronologis)</span>
            </span>
          </div>
          {chronologicalTransactions.length === 0 && adjustmentEntries.length === 0 ? (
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
                  {chronologicalTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="px-4 py-3 font-mono-num text-xs align-top whitespace-nowrap">
                        {tx.date}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#00072d] dark:text-white">
                          {tx.debitAccount}
                        </p>
                        <p className="pl-6 text-[#051650]/80 dark:text-[#eef3ff]/80">
                          {tx.creditAccount}
                        </p>
                        <p className="text-xs text-[#051650]/60 dark:text-[#eef3ff]/60 mt-0.5">
                          ({tx.description}
                          {tx.notes ? ` · ${tx.notes}` : ''})
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num align-top whitespace-nowrap">
                        {formatIDR(tx.amount)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num align-bottom whitespace-nowrap">
                        {formatIDR(tx.amount)}
                      </td>
                    </tr>
                  ))}
                  {adjustmentEntries.map((adj) => (
                    <tr key={adj.id} className="bg-amber-50/40 dark:bg-amber-950/20">
                      <td className="px-4 py-3 font-mono-num text-xs align-top whitespace-nowrap">
                        Penyesuaian
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#00072d] dark:text-white">
                          {adj.debitAccount}
                        </p>
                        <p className="pl-6 text-[#051650]/80 dark:text-[#eef3ff]/80">
                          {adj.creditAccount}
                        </p>
                        <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                          ({adj.label})
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num align-top whitespace-nowrap">
                        {formatIDR(adj.amount)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num align-bottom whitespace-nowrap">
                        {formatIDR(adj.amount)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#f4f7ff] dark:bg-[#00072d] font-bold">
                    <td colSpan={2} className="px-4 py-3">
                      {t.bookkeeping.balancedTotal}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-[#0a2472] dark:text-[#5eaf73] whitespace-nowrap">
                      {formatIDR(journalTxTotals.grandTotal)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-[#0a2472] dark:text-[#5eaf73] whitespace-nowrap">
                      {formatIDR(journalTxTotals.grandTotal)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'ledger' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ledgerAccounts.length === 0 ? (
            <div className="md:col-span-2 rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-8 text-center text-sm">
              {t.bookkeeping.noTransactions}
            </div>
          ) : (
            ledgerAccounts.map((acc) => (
              <div
                key={acc.account}
                className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0a2472]/10 dark:border-white/10 bg-[#f4f7ff] dark:bg-[#00072d] px-4 py-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#00072d] dark:text-white">
                      {acc.account}
                    </h3>
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[#051650]/65 dark:text-[#eef3ff]/65">
                      Saldo Normal: {acc.normalSide === 'debit' ? 'Debit' : 'Kredit'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block font-mono-num text-xs font-bold text-[#123499] dark:text-[#5eaf73]">
                      Saldo Akhir: {formatIDR(Math.abs(acc.netNormalBalance))}
                    </span>
                    {acc.netNormalBalance < 0 && (
                      <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                        (Posisi berlawanan saldo normal)
                      </span>
                    )}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-[#0a2472]/10 dark:border-white/10 text-[#051650]/70 dark:text-[#eef3ff]/70">
                        <th className="px-3 py-2 text-left">{t.bookkeeping.colDate}</th>
                        <th className="px-3 py-2 text-left">Keterangan</th>
                        <th className="px-3 py-2 text-right">Debit</th>
                        <th className="px-3 py-2 text-right">Credit</th>
                        <th className="px-3 py-2 text-right">Saldo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0a2472]/10 dark:divide-white/10">
                      {acc.entries.map((entry) => (
                        <tr key={entry.id}>
                          <td className="px-3 py-2 font-mono-num whitespace-nowrap">
                            {entry.date}
                          </td>
                          <td className="px-3 py-2 max-w-[160px] truncate" title={entry.desc}>
                            {entry.desc}
                          </td>
                          <td className="px-3 py-2 text-right font-mono-num whitespace-nowrap">
                            {entry.debit ? formatIDR(entry.debit) : '-'}
                          </td>
                          <td className="px-3 py-2 text-right font-mono-num whitespace-nowrap">
                            {entry.credit ? formatIDR(entry.credit) : '-'}
                          </td>
                          <td className="px-3 py-2 text-right font-mono-num font-semibold whitespace-nowrap">
                            {formatIDR(entry.runningBalance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'trialBalance' && (
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 overflow-hidden">
          <div className="border-b border-[#0a2472]/10 dark:border-white/10 p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#00072d] dark:text-white">
                {t.bookkeeping.tabs.trialBalance}
              </h2>
              <p className="text-xs text-[#051650]/70 dark:text-[#eef3ff]/70 mt-0.5">
                Menampilkan total mutasi dan saldo akhir setiap akun (termasuk jurnal penyesuaian).
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                trialBalance.isMutasiBalanced && trialBalance.isSaldoBalanced
                  ? 'bg-[#5eaf73]/20 text-[#14532d] dark:text-[#5eaf73]'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {trialBalance.isMutasiBalanced && trialBalance.isSaldoBalanced
                  ? 'BALANCE · Selisih Rp 0'
                  : 'Tidak Seimbang'}
              </span>
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#f4f7ff] dark:bg-[#00072d] text-xs font-semibold">
                <tr>
                  <th className="px-4 py-3 text-left">{t.bookkeeping.colAccountName}</th>
                  <th className="px-4 py-3 text-right">Mutasi Debit</th>
                  <th className="px-4 py-3 text-right">Mutasi Kredit</th>
                  <th className="px-4 py-3 text-right">Saldo Debit</th>
                  <th className="px-4 py-3 text-right">Saldo Kredit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0a2472]/10 dark:divide-white/10">
                {ledgerAccounts.map((acc) => (
                  <tr key={acc.account}>
                    <td className="px-4 py-3 font-medium">{acc.account}</td>
                    <td className="px-4 py-3 text-right font-mono-num whitespace-nowrap">
                      {acc.mutasiDebit ? formatIDR(acc.mutasiDebit) : '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num whitespace-nowrap">
                      {acc.mutasiCredit ? formatIDR(acc.mutasiCredit) : '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num font-semibold whitespace-nowrap">
                      {acc.saldoDebit ? formatIDR(acc.saldoDebit) : '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num font-semibold whitespace-nowrap">
                      {acc.saldoCredit ? formatIDR(acc.saldoCredit) : '-'}
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#f4f7ff] dark:bg-[#00072d] font-bold">
                  <td className="px-4 py-3">{t.bookkeeping.balancedTotal}</td>
                  <td className="px-4 py-3 text-right font-mono-num text-[#0a2472] dark:text-[#5eaf73] whitespace-nowrap">
                    {formatIDR(trialBalance.totalMutasiDebit)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-[#0a2472] dark:text-[#5eaf73] whitespace-nowrap">
                    {formatIDR(trialBalance.totalMutasiCredit)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-[#0a2472] dark:text-[#5eaf73] whitespace-nowrap">
                    {formatIDR(trialBalance.totalSaldoDebit)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-[#0a2472] dark:text-[#5eaf73] whitespace-nowrap">
                    {formatIDR(trialBalance.totalSaldoCredit)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'adjustments' && (
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-6 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
              {t.bookkeeping.tabs.adjustments}
            </h2>
            <p className="mt-1 text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
              {t.bookkeeping.adjHint}
            </p>
          </div>

          {adjFeedback && (
            <div className="rounded-xl border border-[#5eaf73] bg-[#5eaf73]/15 px-4 py-3 text-xs font-semibold text-[#14532d] dark:text-[#bbf7d0]">
              {adjFeedback}
            </div>
          )}

          <form onSubmit={handleSaveAdjustments} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  {t.bookkeeping.adjDepLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  value={depInput}
                  onChange={(e) => setDepInput(Math.max(0, Number(e.target.value)))}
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
                  value={accInput}
                  onChange={(e) => setAccInput(Math.max(0, Number(e.target.value)))}
                  className="w-full font-mono-num rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
                {adjustments.updatedAt
                  ? `Terakhir disimpan: ${new Date(adjustments.updatedAt).toLocaleString('id-ID')}`
                  : 'Penyesuaian otomatis dicatat berpasangan (Debit & Kredit) agar Neraca selalu balance.'}
              </p>
              <button
                type="submit"
                disabled={adjSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{adjSaving ? 'Menyimpan...' : 'Simpan Penyesuaian'}</span>
              </button>
            </div>
          </form>

          {adjustmentEntries.length > 0 && (
            <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-white/85 dark:bg-[#00072d]/60 overflow-hidden">
              <div className="border-b border-[#0a2472]/10 dark:border-white/10 px-4 py-2.5 text-xs font-bold text-[#0a2472] dark:text-[#5eaf73]">
                Jurnal Penyesuaian Terbentuk Otomatis
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#f4f7ff] dark:bg-[#00072d] text-[#051650]/80 dark:text-[#eef3ff]/80">
                    <tr>
                      <th className="px-4 py-2.5 text-left">Keterangan &amp; Akun</th>
                      <th className="px-4 py-2.5 text-right">Debit</th>
                      <th className="px-4 py-2.5 text-right">Kredit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0a2472]/10 dark:divide-white/10">
                    {adjustmentEntries.map((adj) => (
                      <tr key={adj.id}>
                        <td className="px-4 py-2.5">
                          <p className="font-semibold text-[#00072d] dark:text-white">
                            {adj.debitAccount}
                          </p>
                          <p className="pl-5 text-[#051650]/80 dark:text-[#eef3ff]/80">
                            {adj.creditAccount}
                          </p>
                          <p className="text-[11px] text-[#051650]/65 dark:text-[#eef3ff]/65">
                            {adj.label}
                          </p>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono-num align-top">
                          {formatIDR(adj.amount)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono-num align-bottom">
                          {formatIDR(adj.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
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
              <span className="font-mono-num">{formatIDR(summary.grossProfit)}</span>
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
        <div className="space-y-4">
          <div
            className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold ${
              summary.isBalanced
                ? 'border-[#5eaf73] bg-[#5eaf73]/15 text-[#14532d] dark:text-[#bbf7d0]'
                : 'border-red-400 bg-red-50 text-red-700'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#2d7a47] dark:text-[#5eaf73]" />
              <span>
                {summary.isBalanced
                  ? 'NERACA SEIMBANG (BALANCE) — Total Aset sama persis dengan Total Kewajiban & Ekuitas'
                  : `Peringatan Selisih Neraca: ${formatIDR(summary.balanceDiff)}`}
              </span>
            </span>
            <span className="font-mono-num">Selisih: {formatIDR(summary.balanceDiff)}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-6 space-y-3">
              <h2 className="font-display text-lg font-bold border-b border-[#0a2472]/10 dark:border-white/10 pb-2">
                {t.bookkeeping.assetsTitle}
              </h2>
              <div className="flex justify-between text-sm py-2">
                <span>{t.bookkeeping.cashBankLabel}</span>
                <span className="font-mono-num font-semibold">
                  {formatIDR(summary.cashBalance)}
                </span>
              </div>
              <div className="flex justify-between text-sm py-2">
                <span>{t.bookkeeping.receivablesLabel}</span>
                <span className="font-mono-num font-semibold">
                  {formatIDR(summary.receivables)}
                </span>
              </div>
              <div className="flex justify-between text-sm py-2">
                <span>Peralatan &amp; Aset Bruto (121)</span>
                <span className="font-mono-num font-semibold">
                  {formatIDR(summary.equipmentGross)}
                </span>
              </div>
              <div className="flex justify-between text-sm py-2">
                <span>Akumulasi Penyusutan (122)</span>
                <span className="font-mono-num text-red-500">
                  ({formatIDR(summary.accumulatedDepreciation)})
                </span>
              </div>
              <div className="flex justify-between text-sm py-2 bg-[#f4f7ff] dark:bg-[#00072d]/40 px-2.5 rounded-lg">
                <span>{t.bookkeeping.netEquipmentLabel}</span>
                <span className="font-mono-num font-semibold">{formatIDR(summary.equipment)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-3 border-t border-[#0a2472]/15 dark:border-white/15">
                <span>{t.bookkeeping.totalAssets}</span>
                <span className="font-mono-num text-[#0a2472] dark:text-[#5eaf73]">
                  {formatIDR(summary.totalAssets)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-6 space-y-3">
              <h2 className="font-display text-lg font-bold border-b border-[#0a2472]/10 dark:border-white/10 pb-2">
                {t.bookkeeping.liabilitiesEquityTitle}
              </h2>
              <div className="flex justify-between text-sm py-2">
                <span>Utang Usaha &amp; Pinjaman (201)</span>
                <span className="font-mono-num font-semibold">
                  {formatIDR(summary.accountsPayable)}
                </span>
              </div>
              <div className="flex justify-between text-sm py-2">
                <span>Utang Beban YMH Dibayar (202)</span>
                <span className="font-mono-num font-semibold">
                  {formatIDR(summary.accruedPayable)}
                </span>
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
                <span className="font-mono-num text-red-500">
                  ({formatIDR(summary.drawings)})
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-3 border-t border-[#0a2472]/15 dark:border-white/15">
                <span>{t.bookkeeping.totalLiabilitiesEquity}</span>
                <span className="font-mono-num text-[#0a2472] dark:text-[#5eaf73]">
                  {formatIDR(summary.totalLiabilitiesAndEquity)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
