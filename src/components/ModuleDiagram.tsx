import type { Language, ModuleDiagramType } from '../types';

interface ModuleDiagramProps {
  type: ModuleDiagramType;
  language: Language;
}

export function ModuleDiagram({ type, language }: ModuleDiagramProps) {
  if (type === 'swot') {
    const labels =
      language === 'en'
        ? {
            title: 'SWOT Analysis Framework',
            s: 'Strengths (Internal +)',
            sd: 'Unique recipe, loyal customers, fast service',
            w: 'Weaknesses (Internal -)',
            wd: 'Manual bookkeeping, limited capital',
            o: 'Opportunities (External +)',
            od: 'QRIS adoption, online marketplace growth',
            t: 'Threats (External -)',
            td: 'Raw material inflation, price competition',
          }
        : language === 'zh'
        ? {
            title: 'SWOT 战略分析矩阵图',
            s: '优势 Strengths (内部正向)',
            sd: '独特产品配方、老客户复购高、服务响应快',
            w: '劣势 Weaknesses (内部短板)',
            wd: '手工记账易出错、流动资金规模有限',
            o: '机遇 Opportunities (外部利好)',
            od: 'QRIS 扫码普及、电商与外卖渠道增长',
            t: '威胁 Threats (外部挑战)',
            td: '原材料通胀涨价、同业低价竞争',
          }
        : {
            title: 'Kerangka Matriks Analisis SWOT UMKM',
            s: 'Strengths / Kekuatan (Internal +)',
            sd: 'Resep unik, lokasi strategis, pelanggan loyal',
            w: 'Weaknesses / Kelemahan (Internal -)',
            wd: 'Pembukuan masih manual, modal kerja terbatas',
            o: 'Opportunities / Peluang (Eksternal +)',
            od: 'Pembayaran QRIS, pasar online & layanan antar',
            t: 'Threats / Ancaman (Eksternal -)',
            td: 'Kenaikan harga bahan baku, perang harga pesaing',
          };

    return (
      <div className="rounded-xl border border-[#123499]/25 dark:border-white/15 bg-[#dbe7ff] dark:bg-[#00072d]/70 p-4 space-y-3">
        <p className="font-display text-sm font-bold text-[#00072d] dark:text-white">
          {labels.title}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg bg-[#0a2472] text-white p-3.5">
            <p className="font-bold text-[#5eaf73]">{labels.s}</p>
            <p className="mt-1 text-white/90">{labels.sd}</p>
          </div>
          <div className="rounded-lg bg-[#123499] text-white p-3.5">
            <p className="font-bold text-amber-300">{labels.w}</p>
            <p className="mt-1 text-white/90">{labels.wd}</p>
          </div>
          <div className="rounded-lg bg-[#1f47b2] text-white p-3.5">
            <p className="font-bold text-sky-200">{labels.o}</p>
            <p className="mt-1 text-white/90">{labels.od}</p>
          </div>
          <div className="rounded-lg bg-[#051650] text-white p-3.5">
            <p className="font-bold text-rose-300">{labels.t}</p>
            <p className="mt-1 text-white/90">{labels.td}</p>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'supply_demand') {
    return (
      <div className="rounded-xl border border-[#123499]/25 dark:border-white/15 bg-[#dbe7ff] dark:bg-[#00072d]/70 p-4">
        <p className="font-display text-sm font-bold text-[#00072d] dark:text-white mb-2">
          {language === 'en'
            ? 'Market Equilibrium Curve (Supply vs. Demand)'
            : language === 'zh'
            ? '市场供需均衡曲线图'
            : 'Kurva Keseimbangan Permintaan & Penawaran (Ekuilibrium)'}
        </p>
        <svg viewBox="0 0 420 190" className="w-full max-w-md h-auto mx-auto">
          <line x1="45" y1="20" x2="45" y2="160" stroke="#0a2472" strokeWidth="2" />
          <line x1="45" y1="160" x2="380" y2="160" stroke="#0a2472" strokeWidth="2" />
          <path d="M 70 40 L 340 145" stroke="#123499" strokeWidth="3" fill="none" />
          <path d="M 70 145 L 340 40" stroke="#5eaf73" strokeWidth="3" fill="none" />
          <line x1="45" y1="92" x2="205" y2="92" stroke="#051650" strokeDasharray="4 4" strokeWidth="1.5" />
          <line x1="205" y1="92" x2="205" y2="160" stroke="#051650" strokeDasharray="4 4" strokeWidth="1.5" />
          <circle cx="205" cy="92" r="6" fill="#062ee6" stroke="#ffffff" strokeWidth="2" />
          <text x="15" y="28" fontSize="11" fontWeight="bold" fill="#0a2472">P</text>
          <text x="382" y="164" fontSize="11" fontWeight="bold" fill="#0a2472">Q</text>
          <text x="216" y="88" fontSize="11" fontWeight="bold" fill="#00072d">E (Equilibrium)</text>
          <text x="305" y="36" fontSize="11" fontWeight="bold" fill="#5eaf73">Supply (S)</text>
          <text x="300" y="152" fontSize="11" fontWeight="bold" fill="#123499">Demand (D)</text>
        </svg>
      </div>
    );
  }

  if (type === 'accounting_6step') {
    const steps =
      language === 'en'
        ? ['1. Journal', '2. Ledger', '3. Trial Balance', '4. Adjustments', '5. Statements', '6. Analysis']
        : language === 'zh'
        ? ['1. 日记账', '2. 总账', '3. 试算平衡', '4. 期末调整', '5. 财务报表', '6. 分析结账']
        : ['1. Jurnal Umum', '2. Buku Besar', '3. Neraca Saldo', '4. Penyesuaian', '5. Laba Rugi & Neraca', '6. Analisis'];
    return (
      <div className="rounded-xl border border-[#123499]/25 dark:border-white/15 bg-[#dbe7ff] dark:bg-[#00072d]/70 p-4">
        <p className="font-display text-sm font-bold text-[#00072d] dark:text-white mb-3">
          {language === 'en'
            ? '6-Step Accounting Cycle Flow'
            : language === 'zh'
            ? '6 步完整会计循环流程图'
            : 'Alur Otomatis 6 Langkah Siklus Akuntansi'}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {steps.map((s, idx) => (
            <div
              key={idx}
              className="rounded-lg bg-[#0a2472] text-white px-2.5 py-3 text-center text-xs font-semibold flex items-center justify-center"
            >
              {s}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Unified conceptual pillar cards for remaining diagrams
  const flowItems: Record<ModuleDiagramType, { title: string; items: string[] }> = {
    swot: { title: 'SWOT', items: [] },
    supply_demand: { title: 'Supply Demand', items: [] },
    accounting_6step: { title: 'Accounting', items: [] },
    global_trade: {
      title:
        language === 'en'
          ? 'Global Market Entry Pathway'
          : language === 'zh'
          ? '全球市场准入路径图'
          : 'Alur Penetrasi Pasar Global UMKM',
      items: ['Comparative Advantage', 'Export Compliance & QC', 'Cross-Border Marketplace', 'Global Distributor'],
    },
    sdg_stakeholders: {
      title:
        language === 'en'
          ? 'CSR & UN SDG 8 / SDG 12 Link'
          : language === 'zh'
          ? '社会责任与 SDG 8 / SDG 12 联动图'
          : 'Peta Pemangku Kepentingan & SDG 8 + SDG 12',
      items: ['Internal Team (SDG 8)', 'Suppliers & Eco-Packaging (SDG 12)', 'Customers & Community', 'Impact KPIs'],
    },
    legal_forms: {
      title:
        language === 'en'
          ? 'MSME Legal Form Progression'
          : language === 'zh'
          ? '企业法律形式演进图'
          : 'Perbandingan Tingkatan Badan Hukum Usaha',
      items: ['Perseorangan (NIB)', 'CV (Sekutu Aktif/Pasif)', 'PT Perorangan (Aset Terpisah)', 'PT / Koperasi'],
    },
    poac: {
      title:
        language === 'en'
          ? 'POAC Management Loop'
          : language === 'zh'
          ? 'POAC 管理循环图'
          : 'Siklus Manajemen POAC',
      items: ['Planning (Rencana)', 'Organizing (Struktur)', 'Actuating (Eksekusi)', 'Controlling (Evaluasi)'],
    },
    motivation: {
      title:
        language === 'en'
          ? 'Herzberg & Maslow Motivation Ladder'
          : language === 'zh'
          ? '团队激励双因素模型'
          : 'Tangga Motivasi Tim UMKM',
      items: ['Gaji & Keamanan (Hygiene)', 'SOP & Budaya Kerja', 'Apresiasi & Bonus KPI', 'Pertumbuhan Karier'],
    },
    hrm_cycle: {
      title:
        language === 'en'
          ? 'MSME HR Lifecycle'
          : language === 'zh'
          ? '人力资源管理闭环'
          : 'Siklus Manajemen SDM UMKM',
      items: ['Analisa Beban Kerja', 'Rekrutmen Selektif', 'Pelatihan SOP 14 Hari', 'Kompensasi Berbasis KPI'],
    },
    four_p: {
      title:
        language === 'en'
          ? '4P Marketing & Total Product Layers'
          : language === 'zh'
          ? '4P 营销组合与产品层次'
          : 'Bauran 4P & Paket Produk Total',
      items: ['Product (Inti + Kemasan)', 'Price (HPP + Margin)', 'Place (Toko + Online)', 'Promotion (Iklan + Loyalty)'],
    },
    distribution_kpi: {
      title:
        language === 'en'
          ? 'Order Fulfillment & Promotion KPIs'
          : language === 'zh'
          ? '订单履约与促销指标链'
          : 'Alur Distribusi & Indikator Promosi',
      items: ['Order Masuk', 'Packing & Kurir', 'Conversion Rate (%)', 'Repeat Order & CAC'],
    },
    it_pipeline: {
      title:
        language === 'en'
          ? 'Business Information Pipeline & Security'
          : language === 'zh'
          ? '企业信息流与安全防护'
          : 'Alur Informasi TI & Keamanan Data',
      items: ['Input Kasir / Nota', 'Klasifikasi Cloud', 'Dashboard Real-Time', 'Verifikasi 2 Langkah'],
    },
    central_bank: {
      title:
        language === 'en'
          ? 'Money Supply & Financing Ecosystem'
          : language === 'zh'
          ? '货币供应与融资生态图'
          : 'Ekosistem Suplai Uang, Bank Sentral & Pembiayaan',
      items: ['Bank Sentral (Suku Bunga)', 'Suplai Uang M1 & M2', 'Bank / KUR / Koperasi', 'Modal Kerja UMKM'],
    },
    personal_split: {
      title:
        language === 'en'
          ? 'Strict Separation: Personal vs. Business Cash'
          : language === 'zh'
          ? '公私财务严格隔离模型'
          : 'Pemisahan Kas Usaha vs. Keuangan Pribadi',
      items: ['Rekening Kas Toko', 'Gaji Tetap Pemilik / Prive', 'Anggaran 50/30/20', 'Dana Darurat & Pensiun'],
    },
  };

  const block = flowItems[type];
  return (
    <div className="rounded-xl border border-[#123499]/25 dark:border-white/15 bg-[#dbe7ff] dark:bg-[#00072d]/70 p-4">
      <p className="font-display text-sm font-bold text-[#00072d] dark:text-white mb-3">
        {block.title}
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {block.items.map((item, idx) => (
          <div
            key={idx}
            className="rounded-lg bg-[#123499] text-white px-3 py-2.5 text-xs font-medium text-center flex items-center justify-center"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}
