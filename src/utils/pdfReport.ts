import { jsPDF } from 'jspdf';
import type { ReconciledAccountingSummary } from './accountingEngine';
import type { Transaction, UserProfile } from '../types';

export function formatIDR(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export type AccountingSummary = ReconciledAccountingSummary;

export function exportFinancialReportPdf(
  user: UserProfile,
  summary: ReconciledAccountingSummary,
  transactions: Transaction[],
  periodLabel: string
) {
  const doc = new jsPDF();
  let y = 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('CUANRAPI — LAPORAN KEUANGAN UMKM', 14, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Perusahaan: ${user.companyName} (${user.businessType})`, 14, y);
  y += 5;
  doc.text(`Pemilik: ${user.ownerName} | Periode: ${periodLabel}`, 14, y);
  y += 8;

  doc.setDrawColor(10, 36, 114);
  doc.line(14, y, 196, y);
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Ringkasan Laba Rugi & Posisi Keuangan (Neraca Balance)', 14, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const rows: [string, string][] = [
    ['Total Pendapatan Penjualan', formatIDR(summary.revenue)],
    ['Harga Pokok Penjualan / Bahan Baku', formatIDR(summary.cogs)],
    ['Laba Kotor', formatIDR(summary.grossProfit)],
    ['Beban Operasional & Penyesuaian', formatIDR(summary.expenses)],
    ['Laba / (Rugi) Bersih', formatIDR(summary.netProfit)],
    ['Saldo Kas / Bank (101)', formatIDR(summary.cashBalance)],
    ['Piutang Usaha (102)', formatIDR(summary.receivables)],
    ['Peralatan Bersih (121 - 122)', formatIDR(summary.equipment)],
    ['TOTAL ASET', formatIDR(summary.totalAssets)],
    ['Utang Usaha & Pinjaman (201 + 202)', formatIDR(summary.liabilities)],
    ['Modal Disetor (301)', formatIDR(summary.equity)],
    ['Prive Pemilik (302)', `(${formatIDR(summary.drawings)})`],
    ['TOTAL KEWAJIBAN & EKUITAS', formatIDR(summary.totalLiabilitiesAndEquity)],
  ];

  rows.forEach(([label, val]) => {
    doc.text(label, 14, y);
    doc.text(val, 196, y, { align: 'right' });
    y += 5.8;
  });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Daftar Transaksi (${transactions.length})`, 14, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  transactions.slice(0, 30).forEach((tx) => {
    if (y > 275) {
      doc.addPage();
      y = 18;
    }
    doc.text(`${tx.date}  |  ${tx.description.slice(0, 42)}`, 14, y);
    doc.text(formatIDR(tx.amount), 196, y, { align: 'right' });
    y += 5.5;
  });

  doc.save(`Cuanrapi-${user.companyName.replace(/\s+/g, '_')}-${periodLabel}.pdf`);
}
