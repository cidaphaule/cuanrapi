import { jsPDF } from 'jspdf';
import type { Transaction, UserProfile } from '../types';

export function formatIDR(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export interface AccountingSummary {
  revenue: number;
  cogs: number;
  expenses: number;
  netProfit: number;
  cashBalance: number;
  receivables: number;
  equipment: number;
  liabilities: number;
  equity: number;
  drawings: number;
}

export function exportFinancialReportPdf(
  user: UserProfile,
  summary: AccountingSummary,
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
  doc.text('Ringkasan Laba Rugi & Posisi Keuangan', 14, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const rows: [string, string][] = [
    ['Total Pendapatan Penjualan', formatIDR(summary.revenue)],
    ['Harga Pokok Penjualan / Bahan Baku', formatIDR(summary.cogs)],
    ['Beban Operasional', formatIDR(summary.expenses)],
    ['Laba / (Rugi) Bersih', formatIDR(summary.netProfit)],
    ['Saldo Kas / Bank', formatIDR(summary.cashBalance)],
    ['Piutang Usaha', formatIDR(summary.receivables)],
    ['Peralatan & Aset Usaha', formatIDR(summary.equipment)],
    ['Utang / Pinjaman Usaha', formatIDR(summary.liabilities)],
    ['Ekuitas / Modal Bersih', formatIDR(summary.equity + summary.netProfit - summary.drawings)],
  ];

  rows.forEach(([label, val]) => {
    doc.text(label, 14, y);
    doc.text(val, 196, y, { align: 'right' });
    y += 6;
  });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Daftar Transaksi (${transactions.length})`, 14, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  transactions.slice(0, 28).forEach((tx) => {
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
