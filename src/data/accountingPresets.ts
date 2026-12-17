import type { Language, TransactionCategory } from '../types';

export interface AccountingPreset {
  key: string;
  category: TransactionCategory;
  debitAccount: string;
  creditAccount: string;
  labels: Record<Language, string>;
  hint: Record<Language, string>;
}

export const ACCOUNTING_PRESETS: AccountingPreset[] = [
  {
    key: 'cash_sales',
    category: 'revenue',
    debitAccount: '101 - Kas / Bank',
    creditAccount: '401 - Pendapatan Penjualan',
    labels: {
      id: 'Penjualan Produk / Jasa (Lunas)',
      en: 'Product / Service Sales (Paid)',
      zh: '商品 / 服务销售收入（已收款）',
    },
    hint: {
      id: 'Uang masuk dari pelanggan hari ini',
      en: 'Cash or transfer received from customers',
      zh: '当日客户现金或转账收入',
    },
  },
  {
    key: 'credit_sales',
    category: 'revenue',
    debitAccount: '102 - Piutang Usaha',
    creditAccount: '401 - Pendapatan Penjualan',
    labels: {
      id: 'Penjualan Tempo (Piutang Pelanggan)',
      en: 'Credit Sales (Accounts Receivable)',
      zh: '赊销收入（应收账款）',
    },
    hint: {
      id: 'Pelanggan belum bayar tunai hari ini',
      en: 'Customer will pay on an agreed due date',
      zh: '客户将在约定账期后付款',
    },
  },
  {
    key: 'collect_receivable',
    category: 'asset',
    debitAccount: '101 - Kas / Bank',
    creditAccount: '102 - Piutang Usaha',
    labels: {
      id: 'Terima Pelunasan Piutang Pelanggan',
      en: 'Customer Receivable Collection',
      zh: '收回客户应收账款',
    },
    hint: {
      id: 'Pelanggan melunasi tagihan penjualan tempo sebelumnya',
      en: 'Customer pays an existing receivable balance',
      zh: '客户结清前期赊销欠款',
    },
  },
  {
    key: 'other_income',
    category: 'revenue',
    debitAccount: '101 - Kas / Bank',
    creditAccount: '402 - Pendapatan Lain-lain',
    labels: {
      id: 'Pendapatan Lain-lain (Komisi / Jasa Tambahan)',
      en: 'Other Income (Commission / Service Fee)',
      zh: '其他业务收入（佣金 / 附加服务费）',
    },
    hint: {
      id: 'Pemasukan usaha di luar penjualan produk utama',
      en: 'Non-core business income such as commissions or tips',
      zh: '主营销售以外的佣金或附加收入',
    },
  },
  {
    key: 'raw_materials',
    category: 'cogs',
    debitAccount: '501 - Harga Pokok Penjualan / Bahan Baku',
    creditAccount: '101 - Kas / Bank',
    labels: {
      id: 'Belanja Bahan Baku / Stok Barang Dagang',
      en: 'Raw Materials / Inventory Purchase',
      zh: '原材料 / 商品库存采购',
    },
    hint: {
      id: 'Pembelian bahan produksi atau barang jualan',
      en: 'Purchase of production inputs or resale stock',
      zh: '采购生产原料或待售商品',
    },
  },
  {
    key: 'salary_expense',
    category: 'expense',
    debitAccount: '601 - Beban Gaji & Upah',
    creditAccount: '101 - Kas / Bank',
    labels: {
      id: 'Pembayaran Gaji / Upah Karyawan',
      en: 'Employee Salaries & Wages',
      zh: '员工工资与薪酬支出',
    },
    hint: {
      id: 'Gaji tetap, komisi, atau upah harian',
      en: 'Fixed salaries, commissions, or daily wages',
      zh: '固定薪资、提成或日结工资',
    },
  },
  {
    key: 'rent_utility',
    category: 'expense',
    debitAccount: '602 - Beban Sewa, Listrik & Air',
    creditAccount: '101 - Kas / Bank',
    labels: {
      id: 'Bayar Sewa Tempat, Listrik, Air & Internet',
      en: 'Rent, Electricity, Water & Internet',
      zh: '房租、水电与网络费',
    },
    hint: {
      id: 'Biaya operasional tempat usaha',
      en: 'Recurring facility and utility bills',
      zh: '门店运营与水电固定支出',
    },
  },
  {
    key: 'packaging_marketing',
    category: 'expense',
    debitAccount: '603 - Beban Kemasan & Promosi',
    creditAccount: '101 - Kas / Bank',
    labels: {
      id: 'Biaya Kemasan, Ongkir & Iklan Promosi',
      en: 'Packaging, Delivery & Marketing',
      zh: '包装、物流与广告推广费',
    },
    hint: {
      id: 'Kemasan produk, iklan media sosial, atau kurir',
      en: 'Product packaging, social ads, or courier costs',
      zh: '产品包装、社媒推广或配送支出',
    },
  },
  {
    key: 'equipment_asset',
    category: 'asset',
    debitAccount: '121 - Peralatan & Aset Usaha',
    creditAccount: '101 - Kas / Bank',
    labels: {
      id: 'Beli Peralatan / Mesin / Inventaris Usaha',
      en: 'Purchase Business Equipment / Assets',
      zh: '购置设备 / 生产工具 / 固定资产',
    },
    hint: {
      id: 'Kompor, mesin kasir, laptop, etalase, dll.',
      en: 'Stoves, POS hardware, laptops, display racks',
      zh: '炉具、收银设备、电脑或货架等',
    },
  },
  {
    key: 'owner_capital',
    category: 'equity',
    debitAccount: '101 - Kas / Bank',
    creditAccount: '301 - Modal Pemilik',
    labels: {
      id: 'Setoran Modal Awal / Tambahan Pemilik',
      en: 'Owner Capital Injection',
      zh: '股东 / 业主投入资本',
    },
    hint: {
      id: 'Dana pribadi pemilik yang disetor ke kas usaha',
      en: 'Personal owner funds invested into the business',
      zh: '业主投入企业运营的资金',
    },
  },
  {
    key: 'owner_drawing',
    category: 'drawing',
    debitAccount: '302 - Prive (Penarikan Pemilik)',
    creditAccount: '101 - Kas / Bank',
    labels: {
      id: 'Prive / Penarikan Kas oleh Pemilik',
      en: 'Owner Drawing / Personal Withdrawal',
      zh: '业主提款（私人提取资金）',
    },
    hint: {
      id: 'Pisahkan dari biaya usaha agar laporan akurat',
      en: 'Separated from business expenses for clean reporting',
      zh: '与企业经营费用分离，保证账目清晰',
    },
  },
  {
    key: 'business_loan',
    category: 'liability',
    debitAccount: '101 - Kas / Bank',
    creditAccount: '201 - Utang Usaha / Pinjaman',
    labels: {
      id: 'Terima Pinjaman Modal / Utang Usaha',
      en: 'Receive Business Loan / Credit',
      zh: '取得经营借款 / 应付账款',
    },
    hint: {
      id: 'Pinjaman KUR, koperasi, atau supplier',
      en: 'Micro-credit, cooperative loan, or supplier credit',
      zh: '银行小微贷、合作社或供应商借款',
    },
  },
  {
    key: 'repay_loan',
    category: 'liability',
    debitAccount: '201 - Utang Usaha / Pinjaman',
    creditAccount: '101 - Kas / Bank',
    labels: {
      id: 'Cicilan / Pelunasan Utang Usaha',
      en: 'Loan / Payable Repayment',
      zh: '偿还借款 / 应付账款',
    },
    hint: {
      id: 'Pembayaran pokok utang kepada pemberi pinjaman',
      en: 'Principal repayment to lender or supplier',
      zh: '向债权人或供应商偿还本金',
    },
  },
];

export function getSuggestedPresetKeysForBusiness(businessType: string): string[] {
  const lower = businessType.toLowerCase();
  if (lower.includes('kuliner') || lower.includes('f&b') || lower.includes('餐饮')) {
    return ['cash_sales', 'raw_materials', 'packaging_marketing', 'salary_expense', 'rent_utility', 'equipment_asset'];
  }
  if (lower.includes('jasa') || lower.includes('service') || lower.includes('服务')) {
    return ['cash_sales', 'credit_sales', 'collect_receivable', 'salary_expense', 'rent_utility', 'owner_capital'];
  }
  return ['cash_sales', 'raw_materials', 'salary_expense', 'rent_utility', 'collect_receivable', 'owner_capital'];
}
