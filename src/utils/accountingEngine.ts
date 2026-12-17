import type { AccountingPreset } from '../data/accountingPresets';
import type { BookkeepingAdjustments, Transaction } from '../types';

export function getLocalDateIso(dateObj: Date = new Date()): string {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function resolveAccountsForPresetAndMethod(
  preset: AccountingPreset,
  paymentMethod: 'cash' | 'bank' | 'credit'
): {
  debitAccount: string;
  creditAccount: string;
  effectivePaymentMethod: 'cash' | 'bank' | 'credit';
} {
  let debitAccount = preset.debitAccount;
  let creditAccount = preset.creditAccount;
  let effectivePaymentMethod = paymentMethod;

  if (preset.key === 'credit_sales') {
    debitAccount = '102 - Piutang Usaha';
    creditAccount = '401 - Pendapatan Penjualan';
    effectivePaymentMethod = 'credit';
    return { debitAccount, creditAccount, effectivePaymentMethod };
  }

  if (paymentMethod === 'credit') {
    if (preset.key === 'cash_sales' || preset.key === 'other_income') {
      debitAccount = '102 - Piutang Usaha';
    } else if (preset.creditAccount.startsWith('101') && preset.category !== 'drawing') {
      // Purchases, operational expenses, or equipment bought on credit create Accounts Payable
      creditAccount = '201 - Utang Usaha / Pinjaman';
    }
  }

  return { debitAccount, creditAccount, effectivePaymentMethod };
}

export function getAccountCodePrefix(accountName: string): string {
  const match = accountName.trim().match(/^(\d{3})/);
  return match ? match[1] : '999';
}

export function getAccountNormalSide(accountName: string): 'debit' | 'credit' {
  const code = getAccountCodePrefix(accountName);
  if (code === '122') return 'credit'; // Akumulasi Penyusutan (Contra-Asset)
  if (code === '302') return 'debit'; // Prive (Contra-Equity)
  if (code.startsWith('1') || code.startsWith('5') || code.startsWith('6')) {
    return 'debit';
  }
  return 'credit'; // 2xx Liabilities, 301 Equity, 4xx Revenue
}

export interface LedgerEntryItem {
  id: string;
  date: string;
  desc: string;
  notes?: string;
  counterparty: string;
  debit: number;
  credit: number;
  runningBalance: number;
  isAdjustment?: boolean;
}

export interface LedgerAccountSummary {
  account: string;
  code: string;
  normalSide: 'debit' | 'credit';
  mutasiDebit: number;
  mutasiCredit: number;
  saldoDebit: number;
  saldoCredit: number;
  netNormalBalance: number;
  entries: LedgerEntryItem[];
}

export interface AdjustingJournalLine {
  id: string;
  label: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
}

export interface ReconciledAccountingSummary {
  revenue: number;
  cogs: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  cashBalance: number;
  receivables: number;
  equipmentGross: number;
  accumulatedDepreciation: number;
  equipment: number;
  totalAssets: number;
  accountsPayable: number;
  accruedPayable: number;
  liabilities: number;
  equity: number;
  drawings: number;
  endingEquity: number;
  totalLiabilitiesAndEquity: number;
  balanceDiff: number;
  isBalanced: boolean;
}

export interface FullAccountingState {
  newestFirstTransactions: Transaction[];
  chronologicalTransactions: Transaction[];
  adjustmentEntries: AdjustingJournalLine[];
  ledgerAccounts: LedgerAccountSummary[];
  trialBalance: {
    totalMutasiDebit: number;
    totalMutasiCredit: number;
    totalSaldoDebit: number;
    totalSaldoCredit: number;
    isMutasiBalanced: boolean;
    isSaldoBalanced: boolean;
  };
  summary: ReconciledAccountingSummary;
}

export function sortTransactionsNewest(list: Transaction[]): Transaction[] {
  return [...list].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
  );
}

export function sortTransactionsChronological(list: Transaction[]): Transaction[] {
  return [...list].sort(
    (a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt)
  );
}

export function computeCashNet(list: Transaction[]): number {
  return list.reduce((sum, tx) => {
    const debitIsCash = getAccountCodePrefix(tx.debitAccount) === '101';
    const creditIsCash = getAccountCodePrefix(tx.creditAccount) === '101';
    if (debitIsCash && !creditIsCash) return sum + tx.amount;
    if (creditIsCash && !debitIsCash) return sum - tx.amount;
    return sum;
  }, 0);
}

export function computeAccountingState(
  transactions: Transaction[],
  adjustments: BookkeepingAdjustments = { depreciation: 0, accruedExpense: 0 }
): FullAccountingState {
  const newestFirstTransactions = sortTransactionsNewest(transactions);
  const chronologicalTransactions = sortTransactionsChronological(transactions);

  const depAdj = Math.max(0, Math.round(Number(adjustments.depreciation) || 0));
  const accAdj = Math.max(0, Math.round(Number(adjustments.accruedExpense) || 0));

  const adjustmentEntries: AdjustingJournalLine[] = [];
  if (depAdj > 0) {
    adjustmentEntries.push({
      id: 'adj-depreciation',
      label: 'Penyesuaian Beban Penyusutan Peralatan Periode Berjalan',
      debitAccount: '604 - Beban Penyusutan Peralatan',
      creditAccount: '122 - Akumulasi Penyusutan Peralatan',
      amount: depAdj,
    });
  }
  if (accAdj > 0) {
    adjustmentEntries.push({
      id: 'adj-accrued-expense',
      label: 'Penyesuaian Beban Masih Harus Dibayar (Utang Beban)',
      debitAccount: '605 - Beban Operasional YMH Dibayar',
      creditAccount: '202 - Utang Beban / Biaya YMH Dibayar',
      amount: accAdj,
    });
  }

  const rawMap = new Map<
    string,
    {
      mutasiDebit: number;
      mutasiCredit: number;
      entries: LedgerEntryItem[];
    }
  >();

  const postLine = (
    account: string,
    counterparty: string,
    id: string,
    date: string,
    desc: string,
    debit: number,
    credit: number,
    notes?: string,
    isAdjustment?: boolean
  ) => {
    let bucket = rawMap.get(account);
    if (!bucket) {
      bucket = { mutasiDebit: 0, mutasiCredit: 0, entries: [] };
      rawMap.set(account, bucket);
    }
    bucket.mutasiDebit += debit;
    bucket.mutasiCredit += credit;
    const normalSide = getAccountNormalSide(account);
    const runningBalance =
      normalSide === 'debit'
        ? bucket.mutasiDebit - bucket.mutasiCredit
        : bucket.mutasiCredit - bucket.mutasiDebit;

    bucket.entries.push({
      id,
      date,
      desc,
      notes,
      counterparty,
      debit,
      credit,
      runningBalance,
      isAdjustment,
    });
  };

  for (const tx of chronologicalTransactions) {
    postLine(
      tx.debitAccount,
      tx.creditAccount,
      `${tx.id}-d`,
      tx.date,
      tx.description,
      tx.amount,
      0,
      tx.notes,
      false
    );
    postLine(
      tx.creditAccount,
      tx.debitAccount,
      `${tx.id}-c`,
      tx.date,
      tx.description,
      0,
      tx.amount,
      tx.notes,
      false
    );
  }

  const adjDate =
    chronologicalTransactions.length > 0
      ? chronologicalTransactions[chronologicalTransactions.length - 1].date
      : getLocalDateIso();

  for (const adj of adjustmentEntries) {
    postLine(
      adj.debitAccount,
      adj.creditAccount,
      `${adj.id}-d`,
      adjDate,
      adj.label,
      adj.amount,
      0,
      'Jurnal Penyesuaian',
      true
    );
    postLine(
      adj.creditAccount,
      adj.debitAccount,
      `${adj.id}-c`,
      adjDate,
      adj.label,
      0,
      adj.amount,
      'Jurnal Penyesuaian',
      true
    );
  }

  const ledgerAccounts: LedgerAccountSummary[] = Array.from(rawMap.entries())
    .map(([account, data]) => {
      const code = getAccountCodePrefix(account);
      const normalSide = getAccountNormalSide(account);
      const diff = data.mutasiDebit - data.mutasiCredit;
      const saldoDebit = diff > 0 ? diff : 0;
      const saldoCredit = diff < 0 ? -diff : 0;
      const netNormalBalance = normalSide === 'debit' ? diff : -diff;
      return {
        account,
        code,
        normalSide,
        mutasiDebit: data.mutasiDebit,
        mutasiCredit: data.mutasiCredit,
        saldoDebit,
        saldoCredit,
        netNormalBalance,
        entries: data.entries,
      };
    })
    .sort((a, b) => a.code.localeCompare(b.code) || a.account.localeCompare(b.account));

  let totalMutasiDebit = 0;
  let totalMutasiCredit = 0;
  let totalSaldoDebit = 0;
  let totalSaldoCredit = 0;

  let cashBalance = 0;
  let receivables = 0;
  let equipmentGross = 0;
  let accumulatedDepreciation = 0;
  let accountsPayable = 0;
  let accruedPayable = 0;
  let equity = 0;
  let drawings = 0;
  let revenue = 0;
  let cogs = 0;
  let expenses = 0;

  for (const acc of ledgerAccounts) {
    totalMutasiDebit += acc.mutasiDebit;
    totalMutasiCredit += acc.mutasiCredit;
    totalSaldoDebit += acc.saldoDebit;
    totalSaldoCredit += acc.saldoCredit;

    const debitMinusCredit = acc.mutasiDebit - acc.mutasiCredit;
    const creditMinusDebit = acc.mutasiCredit - acc.mutasiDebit;

    if (acc.code === '101') cashBalance += debitMinusCredit;
    else if (acc.code === '102') receivables += debitMinusCredit;
    else if (acc.code === '121') equipmentGross += debitMinusCredit;
    else if (acc.code === '122') accumulatedDepreciation += creditMinusDebit;
    else if (acc.code === '201') accountsPayable += creditMinusDebit;
    else if (acc.code === '202') accruedPayable += creditMinusDebit;
    else if (acc.code === '301') equity += creditMinusDebit;
    else if (acc.code === '302') drawings += debitMinusCredit;
    else if (acc.code.startsWith('4')) revenue += creditMinusDebit;
    else if (acc.code.startsWith('5')) cogs += debitMinusCredit;
    else if (acc.code.startsWith('6')) expenses += debitMinusCredit;
  }

  const grossProfit = revenue - cogs;
  const netProfit = grossProfit - expenses;
  const equipment = equipmentGross - accumulatedDepreciation;
  const totalAssets = cashBalance + receivables + equipment;
  const liabilities = accountsPayable + accruedPayable;
  const endingEquity = equity + netProfit - drawings;
  const totalLiabilitiesAndEquity = liabilities + endingEquity;
  const balanceDiff = totalAssets - totalLiabilitiesAndEquity;

  return {
    newestFirstTransactions,
    chronologicalTransactions,
    adjustmentEntries,
    ledgerAccounts,
    trialBalance: {
      totalMutasiDebit,
      totalMutasiCredit,
      totalSaldoDebit,
      totalSaldoCredit,
      isMutasiBalanced: totalMutasiDebit === totalMutasiCredit,
      isSaldoBalanced: totalSaldoDebit === totalSaldoCredit,
    },
    summary: {
      revenue,
      cogs,
      grossProfit,
      expenses,
      netProfit,
      cashBalance,
      receivables,
      equipmentGross,
      accumulatedDepreciation,
      equipment,
      totalAssets,
      accountsPayable,
      accruedPayable,
      liabilities,
      equity,
      drawings,
      endingEquity,
      totalLiabilitiesAndEquity,
      balanceDiff,
      isBalanced: balanceDiff === 0,
    },
  };
}
