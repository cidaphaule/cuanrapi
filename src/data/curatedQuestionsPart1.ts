import type { Language, QuizQuestion } from '../types';

export interface CuratedModuleQuizSet {
  id: QuizQuestion[];
  en: QuizQuestion[];
  zh: QuizQuestion[];
}

export const MODULE_CURATED_QUIZZES: Record<string, CuratedModuleQuizSet> = {
  'mod-01-lingkungan-eksternal': {
    id: [
      {
        question: 'Dalam matriks analisis SWOT UMKM, faktor "Strengths" (Kekuatan) dan "Weaknesses" (Kelemahan) berasal dari lingkungan mana?',
        options: [
          'Lingkungan eksternal yang tidak dapat dikendalikan usaha',
          'Lingkungan internal yang berada dalam kendali pemilik usaha',
          'Peraturan pemerintah pusat dan suku bunga bank',
          'Perubahan selera konsumen global dan tren media sosial',
        ],
        correctIndex: 1,
        explanation: 'Strengths dan Weaknesses adalah faktor internal usaha (seperti kualitas produk, modal, atau SDM) yang dapat dikelola langsung oleh pemilik UMKM.',
      },
      {
        question: 'Sebuah kedai kopi memiliki racikan signature yang disukai pelanggan, namun antrean kasir masih lambat karena pencatatan manual. Dalam SWOT, racikan signature dan antrean lambat berturut-turut masuk kategori apa?',
        options: [
          'Opportunity dan Threat',
          'Strength dan Threat',
          'Strength dan Weakness',
          'Weakness dan Opportunity',
        ],
        correctIndex: 2,
        explanation: 'Racikan signature adalah keunggulan internal (Strength), sedangkan sistem kasir lambat adalah keterbatasan internal (Weakness).',
      },
      {
        question: 'Tren meningkatnya pembayaran non-tunai (QRIS) di kalangan anak muda merupakan contoh faktor eksternal apa bagi toko kelontong modern?',
        options: [
          'Opportunity (Peluang)',
          'Weakness (Kelemahan)',
          'Strength (Kekuatan)',
          'Internal Liability',
        ],
        correctIndex: 0,
        explanation: 'Tren eksternal yang menguntungkan dan dapat dimanfaatkan untuk menaikkan omzet diklasifikasikan sebagai Opportunity (Peluang).',
      },
      {
        question: 'Langkah pertama yang paling tepat dalam menyusun strategi SO (Strength–Opportunity) pada tabel TOWS adalah:',
        options: [
          'Menutup toko sementara untuk memangkas biaya',
          'Menggunakan kekuatan utama usaha untuk menangkap peluang pasar yang muncul',
          'Meniru persis harga termurah milik kompetitor besar',
          'Mengabaikan ancaman kenaikan harga bahan baku',
        ],
        correctIndex: 1,
        explanation: 'Strategi SO (agresif/ekspansif) memadukan kekuatan internal (S) dengan peluang pasar eksternal (O) guna mendorong pertumbuhan usaha.',
      },
      {
        question: 'Kenaikan harga tepung dan gula secara nasional yang menekan margin toko kue UMKM termasuk ke dalam kategori SWOT:',
        options: [
          'Weakness (Kelemahan)',
          'Opportunity (Peluang)',
          'Strength (Kekuatan)',
          'Threat (Ancaman)',
        ],
        correctIndex: 3,
        explanation: 'Kenaikan harga komoditas pasar berasal dari luar kendali perusahaan dan berisiko menurunkan laba, sehingga masuk kategori Threat (Ancaman).',
      },
    ],
    en: [
      {
        question: 'In a SWOT matrix for MSMEs, which environment do Strengths and Weaknesses originate from?',
        options: [
          'Uncontrollable external macro market trends',
          'Internal business factors within the owner’s direct control',
          'Central government tax regulation changes',
          'Competitor pricing moves',
        ],
        correctIndex: 1,
        explanation: 'Strengths and Weaknesses reflect internal capabilities and limitations (product quality, staff, systems) controlled by the business.',
      },
      {
        question: 'A coffee shop has a signature house blend loved by regulars, but slow manual cashier queues. How are these categorized in SWOT?',
        options: [
          'Opportunity and Threat',
          'Strength and Threat',
          'Strength and Weakness',
          'Weakness and Opportunity',
        ],
        correctIndex: 2,
        explanation: 'The signature blend is an internal Strength, while slow manual checkout is an internal Weakness.',
      },
      {
        question: 'Rising adoption of cashless QRIS payments among young shoppers represents which SWOT category for a retail store?',
        options: [
          'Opportunity',
          'Weakness',
          'Strength',
          'Fixed Liability',
        ],
        correctIndex: 0,
        explanation: 'Favorable external market trends that a business can leverage are Opportunities.',
      },
      {
        question: 'What is the main focus of an SO (Strength–Opportunity) strategy in a TOWS action plan?',
        options: [
          'Liquidating core equipment immediately',
          'Leveraging internal strengths to capture emerging market opportunities',
          'Ignoring competitor expansion completely',
          'Halting all marketing campaigns',
        ],
        correctIndex: 1,
        explanation: 'An SO strategy pairs your strongest internal advantage with external demand to drive growth.',
      },
      {
        question: 'A nationwide surge in sugar and flour prices squeezing bakery margins is classified as:',
        options: [
          'Weakness',
          'Opportunity',
          'Strength',
          'Threat',
        ],
        correctIndex: 3,
        explanation: 'External cost shocks outside the owner’s control that threaten profitability are Threats.',
      },
    ],
    zh: [
      {
        question: '在中小微企业 SWOT 分析矩阵中，“优势 (Strengths)”和“劣势 (Weaknesses)”源自哪一环境？',
        options: [
          '无法控制的外部宏观市场',
          '企业主可直接掌控的内部经营环境',
          '央行利率政策',
          '竞争对手的降价促销',
        ],
        correctIndex: 1,
        explanation: '优势与劣势属于企业内部可控要素（如产品配方、员工能力、记账与收银效率）。',
      },
      {
        question: '一家咖啡店拥有深受喜爱的招牌配方，但手工收银排队太慢。这两项在 SWOT 中分别属于：',
        options: [
          '机会与威胁',
          '优势与威胁',
          '优势与劣势',
          '劣势与机会',
        ],
        correctIndex: 2,
        explanation: '招牌配方属于内部优势 (S)，手工收银较慢属于内部劣势 (W)。',
      },
      {
        question: '年轻消费者越来越普及手机扫码支付，这对零售店而言属于：',
        options: [
          '机会 (Opportunity)',
          '劣势 (Weakness)',
          '优势 (Strength)',
          '内部负债',
        ],
        correctIndex: 0,
        explanation: '有利于业绩增长的外部消费趋势属于机会 (O)。',
      },
      {
        question: '在 TOWS 行动矩阵中，SO（优势—机会）战略的核心思路是：',
        options: [
          '立即裁减全部门店员工',
          '发挥企业内部核心优势去抓住外部市场机会',
          '忽略所有供应链成本上涨',
          '盲目打价格战亏损销售',
        ],
        correctIndex: 1,
        explanation: 'SO 战略旨在把内部强项与外部需求结合，实现增长。',
      },
      {
        question: '全国面粉和白糖原料价格大涨挤压烘焙店利润，这在 SWOT 中属于：',
        options: [
          '劣势 (Weakness)',
          '机会 (Opportunity)',
          '优势 (Strength)',
          '威胁 (Threat)',
        ],
        correctIndex: 3,
        explanation: '来自外部市场且可能削弱利润的不利冲击属于威胁 (T)。',
      },
    ],
  },
  'mod-02-ilmu-ekonomi-bisnis': {
    id: [
      {
        question: 'Menurut hukum permintaan (Law of Demand), apabila harga suatu barang naik sementara faktor lain tetap (ceteris paribus), maka jumlah barang yang diminta cenderung:',
        options: [
          'Meningkat tajam',
          'Menurun',
          'Selalu tetap nol',
          'Tidak terpengaruh sama sekali',
        ],
        correctIndex: 1,
        explanation: 'Ketika harga naik, daya beli dan minat beli konsumen atas barang tersebut biasanya menurun sehingga jumlah yang diminta berkurang.',
      },
      {
        question: 'Titik keseimbangan pasar (Market Equilibrium) tercapai pada kondisi:',
        options: [
          'Jumlah penawaran jauh lebih besar daripada permintaan',
          'Harga ditetapkan di bawah biaya bahan baku',
          'Jumlah barang yang diminta sama dengan jumlah barang yang ditawarkan pada harga tertentu',
          'Tidak ada transaksi jual beli sama sekali',
        ],
        correctIndex: 2,
        explanation: 'Keseimbangan pasar terjadi saat kurva permintaan berpotongan dengan kurva penawaran (Qd = Qs).',
      },
      {
        question: 'Jika harga pokok produksi (HPP) nasi kotak adalah Rp 18.000 dan pemilik warung ingin mengambil margin 25% di atas HPP, berapakah harga jualnya?',
        options: [
          'Rp 20.500',
          'Rp 22.500',
          'Rp 24.000',
          'Rp 25.000',
        ],
        correctIndex: 1,
        explanation: '25% × Rp 18.000 = Rp 4.500. Jadi harga jual = Rp 18.000 + Rp 4.500 = Rp 22.500.',
      },
      {
        question: 'Mengapa UMKM yang menjual produk komoditas (seperti air mineral atau sembako) sulit menaikkan harga jauh di atas pasar?',
        options: [
          'Karena bersifat monopoli murni',
          'Karena permintaan konsumen sangat elastis dan tersedia banyak barang pengganti',
          'Karena biaya produksi selalu nol rupiah',
          'Karena konsumen tidak pernah membandingkan harga',
        ],
        correctIndex: 1,
        explanation: 'Produk dengan banyak substitusi memiliki elastisitas harga tinggi; kenaikan harga kecil membuat pembeli mudah berpindah ke toko lain.',
      },
      {
        question: 'Diferensiasi produk (misalnya kemasan higienis dan layanan kirim cepat) bermanfaat bagi UMKM untuk:',
        options: [
          'Meningkatkan pemborosan bahan baku',
          'Membangun nilai tambah agar tidak terjebak perang harga semata',
          'Menghilangkan kebutuhan pembukuan kas',
          'Menurunkan kualitas pelayanan pelanggan',
        ],
        correctIndex: 1,
        explanation: 'Nilai tambah membuat pelanggan bersedia membayar harga wajar karena merasakan kualitas dan kenyamanan lebih.',
      },
    ],
    en: [
      {
        question: 'Under the Law of Demand (ceteris paribus), when the price of a good rises, the quantity demanded tends to:',
        options: [
          'Rise sharply',
          'Decrease',
          'Stay infinite',
          'Always double',
        ],
        correctIndex: 1,
        explanation: 'Higher prices reduce buyer willingness and affordability, lowering quantity demanded.',
      },
      {
        question: 'Market equilibrium occurs when:',
        options: [
          'Supply permanently exceeds demand',
          'Price is below raw material cost',
          'Quantity demanded equals quantity supplied at a given price',
          'No buyers enter the market',
        ],
        correctIndex: 2,
        explanation: 'Equilibrium is the intersection where Qd equals Qs with neither surplus nor shortage.',
      },
      {
        question: 'If COGS per meal box is Rp 18,000 and an owner adds a 25% markup on cost, what is the selling price?',
        options: [
          'Rp 20,500',
          'Rp 22,500',
          'Rp 24,000',
          'Rp 25,000',
        ],
        correctIndex: 1,
        explanation: '25% of Rp 18,000 is Rp 4,500, making the selling price Rp 22,500.',
      },
      {
        question: 'Why do commodity-selling MSMEs struggle to raise prices far above local competitors?',
        options: [
          'They hold a strict legal monopoly',
          'Demand is highly price-elastic with abundant substitutes nearby',
          'Production cost is zero',
          'Customers ignore prices',
        ],
        correctIndex: 1,
        explanation: 'High availability of close substitutes makes buyers switch quickly if prices jump.',
      },
      {
        question: 'Product differentiation helps an MSME primarily by:',
        options: [
          'Increasing packaging waste',
          'Creating added value to avoid destructive price wars',
          'Eliminating cash records',
          'Lowering product consistency',
        ],
        correctIndex: 1,
        explanation: 'Differentiation justifies healthy margins without competing solely on lowest price.',
      },
    ],
    zh: [
      {
        question: '在其他条件不变时，根据需求定理，商品价格上涨通常会导致需求量：',
        options: [
          '大幅增加',
          '下降',
          '变为无穷大',
          '翻倍',
        ],
        correctIndex: 1,
        explanation: '价格上升通常降低消费者购买意愿与支付能力，导致需求量减少。',
      },
      {
        question: '市场均衡 (Equilibrium) 在以下哪种情况下达成？',
        options: [
          '供给远大于需求',
          '售价低于原料成本',
          '在特定价格下，需求量等于供给量',
          '市场停止交易',
        ],
        correctIndex: 2,
        explanation: '当需求曲线与供给曲线相交（Qd = Qs）时，达到市场均衡。',
      },
      {
        question: '某盒饭的单位成本 (COGS) 为 Rp 18,000，若商家按成本加价 25%，售价应为：',
        options: [
          'Rp 20,500',
          'Rp 22,500',
          'Rp 24,000',
          'Rp 25,000',
        ],
        correctIndex: 1,
        explanation: '18,000 × 25% = 4,500，因此售价为 18,000 + 4,500 = Rp 22,500。',
      },
      {
        question: '销售同质化商品的小店为何难以大幅提高售价？',
        options: [
          '因为处于完全垄断',
          '因为替代品众多，消费者对价格高度敏感',
          '因为没有成本',
          '因为顾客不看价格',
        ],
        correctIndex: 1,
        explanation: '替代品越多，需求价格弹性越高，轻微涨价也会导致客流转向对手。',
      },
      {
        question: '产品差异化（如精致包装与快速配送）对中小微企业的核心价值是：',
        options: [
          '增加原料浪费',
          '创造附加值，避免陷入单纯的价格战',
          '省去日常记账',
          '降低服务品质',
        ],
        correctIndex: 1,
        explanation: '差异化能建立品牌溢价，守住合理利润率。',
      },
    ],
  },
  'mod-03-bisnis-global': {
    id: [
      {
        question: 'Ketika nilai tukar Rupiah melemah terhadap Dolar AS (misalnya dari Rp 15.000 menjadi Rp 16.000 per USD), dampaknya bagi UMKM eksportir kerajinan yang dibayar dalam USD adalah:',
        options: [
          'Pendapatan dalam Rupiah untuk nilai ekspor USD yang sama menjadi lebih besar',
          'Harga bahan baku impor otomatis gratis',
          'Pesanan luar negeri dilarang masuk',
          'Pembeli luar negeri membayar lebih mahal dalam USD',
        ],
        correctIndex: 0,
        explanation: 'Saat USD menguat terhadap IDR, hasil konversi pendapatan ekspor Dolar ke Rupiah menjadi lebih tinggi.',
      },
      {
        question: 'Dokumen standar kepabeanan utama yang mencantumkan rincian barang, harga satuan, dan nilai total transaksi untuk pengiriman ekspor UMKM adalah:',
        options: [
          'Kartu Keluarga',
          'Commercial Invoice & Packing List',
          'Struk parkir pusat perbelanjaan',
          'Buku agenda harian kasir',
        ],
        correctIndex: 1,
        explanation: 'Commercial Invoice dan Packing List adalah dokumen inti pengiriman ekspor internasional untuk verifikasi bea cukai dan pembeli.',
      },
      {
        question: 'Mengapa UMKM eksportir makanan olahan wajib memenuhi standar sertifikasi (seperti BPOM, Halal, atau HACCP) sejak awal?',
        options: [
          'Hanya sebagai hiasan brosur promosi',
          'Agar lolos regulasi impor negara tujuan dan membangun kepercayaan pembeli global',
          'Supaya produk tidak bisa dijual di dalam negeri',
          'Untuk memperlambat proses pengiriman kargo',
        ],
        correctIndex: 1,
        explanation: 'Negara tujuan impor menerapkan standar keamanan pangan yang ketat sebagai syarat utama masuk pasar.',
      },
      {
        question: 'Apa keuntungan utama UMKM menggunakan skema ekspor konsolidasi (LCL / Less than Container Load) untuk pengiriman perdana?',
        options: [
          'Harus menyewa satu kapal kargo penuh',
          'Bisa mengirim barang volume kecil dengan berbagi ruang kontainer sehingga ongkos kirim terjangkau',
          'Tidak perlu mengemas barang dengan aman',
          'Bebas dari perhitungan biaya logistik',
        ],
        correctIndex: 1,
        explanation: 'Skema LCL memungkinkan UMKM mengirim jumlah barang terbatas tanpa menanggung sewa satu kontainer penuh (FCL).',
      },
      {
        question: 'Jika harga jual produk ekspor USD 20/unit dan kurs Rp 15.500/USD dengan biaya produksi + logistik Rp 220.000/unit, berapa laba kotor per unit dalam Rupiah?',
        options: [
          'Rp 70.000',
          'Rp 85.000',
          'Rp 90.000',
          'Rp 110.000',
        ],
        correctIndex: 2,
        explanation: 'USD 20 × Rp 15.500 = Rp 310.000. Dikurangi biaya Rp 220.000 menghasilkan laba kotor Rp 90.000/unit.',
      },
    ],
    en: [
      {
        question: 'When IDR depreciates against USD (e.g., from Rp 15,000 to Rp 16,000 per USD), how does it affect an Indonesian craft exporter paid in USD?',
        options: [
          'Converted IDR revenue per USD earned increases',
          'Imported packaging becomes free',
          'Foreign orders are blocked',
          'Foreign buyers pay more in USD for the same USD price',
        ],
        correctIndex: 0,
        explanation: 'A stronger USD yields more Rupiah per dollar of export sales upon conversion.',
      },
      {
        question: 'Which core customs documents detail itemized goods, unit prices, weight, and box counts for export shipments?',
        options: [
          'Personal household ID',
          'Commercial Invoice & Packing List',
          'Parking receipt',
          'Cashier scratch pad',
        ],
        correctIndex: 1,
        explanation: 'Commercial Invoices and Packing Lists are mandatory for international customs clearance.',
      },
      {
        question: 'Why must food & beverage MSMEs secure quality certifications (such as Halal or HACCP) before exporting?',
        options: [
          'Purely as decorative brochure icons',
          'To clear destination import compliance and gain buyer trust',
          'To stop domestic sales',
          'To slow shipping times',
        ],
        correctIndex: 1,
        explanation: 'Importing countries strictly verify food safety and labeling before goods enter retail.',
      },
      {
        question: 'What is the main advantage of LCL (Less than Container Load) shipping for first-time MSME exporters?',
        options: [
          'Renting an entire cargo vessel',
          'Sharing container space for smaller batches at manageable freight cost',
          'Skipping protective packaging',
          'Avoiding freight insurance',
        ],
        correctIndex: 1,
        explanation: 'LCL enables small shipments without paying for a full 20ft/40ft container.',
      },
      {
        question: 'An export product sells for USD 20 at Rp 15,500/USD, while total unit cost is Rp 220,000. What is gross profit per unit?',
        options: [
          'Rp 70,000',
          'Rp 85,000',
          'Rp 90,000',
          'Rp 110,000',
        ],
        correctIndex: 2,
        explanation: '20 × 15,500 = Rp 310,000 revenue minus Rp 220,000 cost = Rp 90,000 gross profit.',
      },
    ],
    zh: [
      {
        question: '当印尼盾兑美元贬值（如从 15,000 变为 16,000 印尼盾/美元）时，以美元收款的印尼手工艺出口商将：',
        options: [
          '同样美元销售额兑换回的印尼盾收入增加',
          '进口材料免费',
          '无法接收海外订单',
          '海外买家需要支付更多美元',
        ],
        correctIndex: 0,
        explanation: '美元升值使出口收汇兑换为本币的金额提高。',
      },
      {
        question: '国际出口清关中详细列明商品明细、单价、总价与装箱数量的核心单据是：',
        options: [
          '户口本',
          '商业发票与装箱单 (Commercial Invoice & Packing List)',
          '停车小票',
          '店员草稿本',
        ],
        correctIndex: 1,
        explanation: '商业发票和装箱单是海关查验与国际结算的必备核心单据。',
      },
      {
        question: '食品加工类中小微企业在出口前必须取得食品合规认证（如清真认证或 HACCP），原因是：',
        options: [
          '只用于宣传册装饰',
          '满足进口国准入法规并建立国际买家信任',
          '禁止国内销售',
          '延长海运时间',
        ],
        correctIndex: 1,
        explanation: '各国海关对进口食品的卫生安全与合规标签有着严格规定。',
      },
      {
        question: '首次试水出口的中小微企业采用拼箱 (LCL) 运输的最大优势是：',
        options: [
          '包租整艘货船',
          '小批量货物与其他货主拼箱，显著降低物流门槛成本',
          '无需任何防震包装',
          '免除运费计算',
        ],
        correctIndex: 1,
        explanation: '拼箱让小批出口订单无需承担整柜高额运费。',
      },
      {
        question: '某出口单品售价 USD 20，汇率 Rp 15,500/USD，生产加物流总成本为 Rp 220,000，每件毛利为：',
        options: [
          'Rp 70,000',
          'Rp 85,000',
          'Rp 90,000',
          'Rp 110,000',
        ],
        correctIndex: 2,
        explanation: '20 × 15,500 = 310,000；310,000 - 220,000 = Rp 90,000。',
      },
    ],
  },
  'mod-04-etika-tanggung-jawab': {
    id: [
      {
        question: 'Siapakah yang termasuk pemangku kepentingan (stakeholders) primer dalam kegiatan operasional harian UMKM?',
        options: [
          'Pelanggan, karyawan, pemasok, dan pemilik usaha',
          'Hanya investor bursa saham internasional',
          'Wisatawan luar negeri yang tidak pernah berbelanja',
          'Kompetitor dari benua lain',
        ],
        correctIndex: 0,
        explanation: 'Stakeholder primer berinteraksi langsung dan menentukan kelangsungan usaha sehari-hari.',
      },
      {
        question: 'Praktik bisnis UMKM yang secara jujur mencantumkan komposisi bahan dan tanggal kedaluwarsa pada kemasan mencerminkan:',
        options: [
          'Etika bisnis dan tanggung jawab perlindungan konsumen',
          'Strategi menyembunyikan informasi produk',
          'Pelanggaran standar operasional toko',
          'Pemborosan tinta cetak kemasan',
        ],
        correctIndex: 0,
        explanation: 'Kejujuran label produk melindungi keselamatan konsumen dan membangun reputasi jangka panjang.',
      },
      {
        question: 'Contoh penerapan CSR (Corporate Social Responsibility) skala UMKM yang efektif dan terjangkau adalah:',
        options: [
          'Membuang limbah minyak goreng langsung ke saluran air umum',
          'Memilah sampah kemasan untuk didaur ulang dan memberdayakan warga sekitar sebagai tenaga kerja',
          'Mengurangi hak upah lembur karyawan tanpa pemberitahuan',
          'Menolak menerima komplain barang cacat dari pembeli',
        ],
        correctIndex: 1,
        explanation: 'CSR UMKM tidak harus mahal—pengelolaan limbah yang bersih dan pelibatan komunitas sekitar memberikan dampak nyata.',
      },
      {
        question: 'Mengapa praktik membayar pemasok (supplier) tepat waktu merupakan bagian penting dari etika bisnis?',
        options: [
          'Agar arus kas usaha cepat habis tanpa rencana',
          'Menjaga kepercayaan mitra rantai pasok sehingga pasokan bahan baku tetap lancar',
          'Membuat catatan utang dagang tidak perlu dibuat',
          'Supaya pelanggan tidak bisa meminta diskon',
        ],
        correctIndex: 1,
        explanation: 'Integritas pembayaran menjaga hubungan jangka panjang dan kelancaran bahan baku saat permintaan meningkat.',
      },
      {
        question: 'Penerapan prinsip keberlanjutan (ESG) sederhana di kafe UMKM dapat diwujudkan dengan cara:',
        options: [
          'Menggunakan sedotan sekali pakai sebanyak mungkin',
          'Menyediakan insentif diskon kecil bagi pelanggan yang membawa tumbler sendiri',
          'Membiarkan AC dan lampu menyala 24 jam saat toko tutup',
          'Mencampur limbah organik dengan bahan kimia pembersih',
        ],
        correctIndex: 1,
        explanation: 'Insentif tumbler mengurangi biaya kemasan sekali pakai sekaligus menarik pelanggan peduli lingkungan.',
      },
    ],
    en: [
      {
        question: 'Who are the primary stakeholders in day-to-day MSME operations?',
        options: [
          'Customers, employees, suppliers, and the owner',
          'Only foreign stock market speculators',
          'Tourists who never visit the business',
          'Unrelated overseas competitors',
        ],
        correctIndex: 0,
        explanation: 'Primary stakeholders interact directly with and sustain daily operations.',
      },
      {
        question: 'Honestly listing ingredients and expiration dates on food packaging reflects:',
        options: [
          'Business ethics and consumer protection responsibility',
          'Hiding product flaws',
          'Violating retail procedures',
          'Wasting ink',
        ],
        correctIndex: 0,
        explanation: 'Transparent labeling protects consumers and earns lasting repeat trust.',
      },
      {
        question: 'Which is an effective, affordable CSR practice for a neighborhood MSME?',
        options: [
          'Dumping used cooking oil into public drains',
          'Sorting recyclable packaging waste and hiring local community workers',
          'Withholding agreed overtime pay',
          'Refusing defective item returns',
        ],
        correctIndex: 1,
        explanation: 'Clean waste management and local hiring create meaningful community goodwill.',
      },
      {
        question: 'Why is paying suppliers on schedule vital to business ethics?',
        options: [
          'It empties cash blindly',
          'It builds supply-chain trust and reliable inventory priority',
          'It eliminates accounts payable records',
          'It prevents customer discounts',
        ],
        correctIndex: 1,
        explanation: 'Reliable settlement secures priority stock and better payment terms over time.',
      },
      {
        question: 'A simple sustainability initiative for a small café is:',
        options: [
          'Maximizing single-use plastics',
          'Offering a small discount when customers bring reusable tumblers',
          'Leaving all lights and AC running overnight',
          'Mixing chemical cleaners with food waste',
        ],
        correctIndex: 1,
        explanation: 'Reusable cup discounts cut packaging costs while lowering waste.',
      },
    ],
    zh: [
      {
        question: '中小微企业日常运营中的核心利益相关方包括：',
        options: [
          '顾客、员工、供应商与企业主',
          '仅限海外股市投机者',
          '从未进店的海外游客',
          '无关的跨国同行',
        ],
        correctIndex: 0,
        explanation: '顾客、员工、供应商与企业主直接参与并支撑企业每日运作。',
      },
      {
        question: '在食品包装上如实标注配料表与保质期体现了：',
        options: [
          '商业伦理与消费者保护责任',
          '刻意隐瞒信息',
          '违反门店规范',
          '浪费印刷油墨',
        ],
        correctIndex: 0,
        explanation: '透明诚信的标签保障消费者安全并赢得长期回头客信任。',
      },
      {
        question: '适合社区中小微企业执行的务实社会责任 (CSR) 做法是：',
        options: [
          '将废油直接倒入市政下水道',
          '分类回收包装废弃物并优先聘用周边社区居民',
          '无故克扣员工加班费',
          '拒绝处理质量投诉',
        ],
        correctIndex: 1,
        explanation: '做好环保回收与社区就业扶持成本可控且社会价值显著。',
      },
      {
        question: '按时向供应商结清货款在商业伦理上为何重要？',
        options: [
          '为了盲目花光现金',
          '维护供应链信任，保障旺季原料稳定供应',
          '省去应付账款记录',
          '阻止顾客议价',
        ],
        correctIndex: 1,
        explanation: '守信履约能换来更稳固的供货保障与合作条件。',
      },
      {
        question: '咖啡小店推行绿色可持续 (ESG) 的可行做法是：',
        options: [
          '大量赠送一次性塑料吸管',
          '为自带随行杯的顾客提供小额立减优惠',
          '打烊后通宵开启空调照明',
          '混合化学废液与厨余垃圾',
        ],
        correctIndex: 1,
        explanation: '自带杯优惠既减少一次性耗材成本，又树立环保品牌形象。',
      },
    ],
  },
  'mod-05-memulai-mengelola-bisnis': {
    id: [
      {
        question: 'Apa identitas resmi paling mendasar yang memisahkan kepemilikan usaha dari pribadi saat mengurus perizinan berusaha di Indonesia?',
        options: [
          'Nomor Induk Berusaha (NIB) dan nama usaha yang terdaftar',
          'Akun media sosial pribadi pemilik',
          'Kartu anggota pusat kebugaran',
          'Nota tulisan tangan tanpa nama toko',
        ],
        correctIndex: 0,
        explanation: 'NIB (Nomor Induk Berusaha) melalui OSS dan nama brand/badan usaha resmi menjadi fondasi legalitas UMKM di Indonesia.',
      },
      {
        question: 'Bentuk badan usaha paling ringkas yang memiliki pemisahan tanggung jawab harta pribadi dan dapat didirikan 1 orang di Indonesia saat ini adalah:',
        options: [
          'Firma Dagang Tanpa Akta',
          'PT Perorangan',
          'Perusahaan Umum Negara',
          'Koperasi Primer beranggotakan 50 orang',
        ],
        correctIndex: 1,
        explanation: 'PT Perorangan dirancang khusus untuk usaha mikro dan kecil oleh satu pendiri dengan status badan hukum terbatas.',
      },
      {
        question: 'Saat membangun identitas bisnis baru (Brand Identity), komponen mana yang harus konsisten disampaikan kepada pelanggan?',
        options: [
          'Hanya warna dinding dapur produksi',
          'Nama brand, proposisi nilai unik (USP), logo/visual, dan nada komunikasi',
          'Nomor PIN kartu ATM pribadi pemilik',
          'Daftar utang pribadi anggota keluarga',
        ],
        correctIndex: 1,
        explanation: 'Identitas bisnis yang kuat menyatukan nama, nilai pembeda, visual, serta pengalaman layanan.',
      },
      {
        question: 'Mengapa pemilik UMKM baru disarankan membuka rekening bank khusus usaha terpisah dari rekening pribadi?',
        options: [
          'Agar lebih mudah mencampur uang belanja rumah tangga',
          'Agar arus kas masuk/keluar bisnis tercatat jelas dan mudah diaudit saat mengajukan pembiayaan',
          'Supaya biaya administrasi menjadi dua kali lipat',
          'Untuk menyembunyikan omzet penjualan dari tim internal',
        ],
        correctIndex: 1,
        explanation: 'Pemisahan rekening mencegah uang pribadi tercampur dan menjadi syarat penting kredibilitas bisnis di mata bank.',
      },
      {
        question: 'Sebelum menyewa ruko mahal untuk bisnis baru, langkah validasi awal yang paling hemat risiko adalah:',
        options: [
          'Langsung mengontrak ruko 5 tahun sebelum ada pembeli',
          'Menguji produk ke target pasar skala kecil (MVP / pre-order) dan menghitung titik impasnya',
          'Membeli semua mesin industri sekaligus secara kredit',
          'Merekrut 20 staf pemasaran di hari pertama',
        ],
        correctIndex: 1,
        explanation: 'Uji pasar awal (MVP/pre-order) memvalidasi minat beli sebelum modal terkunci pada biaya tetap yang besar.',
      },
    ],
    en: [
      {
        question: 'What foundational legal identity formalizes an MSME’s business registration in Indonesia?',
        options: [
          'Business Identification Number (NIB) and registered business name',
          'Owner’s personal social media handle',
          'Gym membership card',
          'Blank handwritten receipt',
        ],
        correctIndex: 0,
        explanation: 'An official NIB via OSS and registered brand identity establish core legal standing.',
      },
      {
        question: 'Which legal entity separates personal assets from business liability while allowing a single founder for Indonesian MSMEs?',
        options: [
          'Informal unregistered partnership',
          'PT Perorangan (Individual LLC)',
          'State-owned conglomerate',
          '50-member cooperative',
        ],
        correctIndex: 1,
        explanation: 'PT Perorangan offers single-founder limited liability tailored to small businesses.',
      },
      {
        question: 'Which core elements must align when building a coherent Business Identity?',
        options: [
          'Only back-kitchen wall paint',
          'Brand name, unique value proposition (UVP), visual marks, and customer tone',
          'Owner’s private ATM PIN',
          'Family grocery bills',
        ],
        correctIndex: 1,
        explanation: 'A cohesive brand identity unifies naming, UVP, visuals, and service consistency.',
      },
      {
        question: 'Why should new MSMEs separate business bank accounts from personal accounts from day one?',
        options: [
          'To mix personal shopping effortlessly',
          'To keep cash flow clean, traceable, and bank-ready for future financing',
          'To double bank fees',
          'To hide sales volume',
        ],
        correctIndex: 1,
        explanation: 'Clean account separation prevents cash leakage and proves financial discipline to lenders.',
      },
      {
        question: 'Before signing an expensive multi-year store lease, what is the smartest validation move?',
        options: [
          'Lock into a 5-year lease immediately without sales proof',
          'Test demand via pre-orders or small-batch MVP and verify break-even math',
          'Buy heavy factory machinery on high-interest credit first',
          'Hire 20 full-time staff on day one',
        ],
        correctIndex: 1,
        explanation: 'Validating demand early protects scarce working capital before committing to heavy fixed rent.',
      },
    ],
    zh: [
      {
        question: '在印尼创立中小微企业时，最基础的官方营业身份证明是：',
        options: [
          '企业登记号 (NIB) 与正式商号名称',
          '个人娱乐社交账号',
          '健身房会员卡',
          '空白手写收条',
        ],
        correctIndex: 0,
        explanation: '通过 OSS 申请的 NIB 与正式品牌名是合规经营与开户的基石。',
      },
      {
        question: '允许单人设立、且将企业债务与个人财产隔离的印尼轻量级法人形式是：',
        options: [
          '无契约口头合伙',
          '个人有限责任公司 (PT Perorangan)',
          '大型国有企业',
          '50 人以上合作社',
        ],
        correctIndex: 1,
        explanation: 'PT Perorangan 专为中小微企业主设计，支持单人设立并享受有限责任保护。',
      },
      {
        question: '打造企业品牌身份 (Brand Identity) 时，需保持一致的核心要素包括：',
        options: [
          '仅后厨墙面颜色',
          '品牌名称、核心卖点 (USP)、视觉标志与对外沟通风格',
          '老板私人银行卡密码',
          '家庭日常买菜账单',
        ],
        correctIndex: 1,
        explanation: '统一的名称、差异化卖点与视觉语言有助于建立清晰客户记忆。',
      },
      {
        question: '为什么建议初创中小微企业设立独立对公/经营专用银行账户？',
        options: [
          '方便混用家庭生活开支',
          '保持企业现金流清晰可追溯，便于日后申请银行融资',
          '特意多交手续费',
          '隐瞒真实营业额',
        ],
        correctIndex: 1,
        explanation: '公私分账能避免资金混杂，并让财务报表具备融资公信力。',
      },
      {
        question: '在签约高昂长租商铺之前，最稳妥的低风险验证步骤是：',
        options: [
          '无客户验证先签 5 年租约',
          '先用小批量试卖或预售 (MVP) 验证市场需求并核算盈亏平衡点',
          '第一天贷款购齐重型工业设备',
          '立即招聘 20 名全职销售',
        ],
        correctIndex: 1,
        explanation: '先做小规模需求验证，可防止固定租金在产品未成熟前吞噬现金流。',
      },
    ],
  },
  'mod-06-manajemen-organisasi': {
    id: [
      {
        question: 'Urutan fungsi manajemen klasik POAC yang benar adalah:',
        options: [
          'Planning, Organizing, Actuating, Controlling',
          'Printing, Ordering, Auditing, Closing',
          'Pricing, Offering, Advertising, Collecting',
          'Purchasing, Operating, Adjusting, Counting',
        ],
        correctIndex: 0,
        explanation: 'POAC terdiri dari Perencanaan (Planning), Pengorganisasian (Organizing), Pelaksanaan (Actuating), dan Pengawasan (Controlling).',
      },
      {
        question: 'Dalam struktur organisasi UMKM restoran kecil, pembagian tugas antara bagian Dapur, Kasir, dan Pembelian termasuk fungsi manajemen:',
        options: [
          'Organizing (Pengorganisasian)',
          'Controlling (Pengendalian)',
          'Liquidating',
          'Depreciation',
        ],
        correctIndex: 0,
        explanation: 'Organizing membagi tugas, wewenang, dan tanggung jawab secara jelas agar pekerjaan tidak tumpang tindih.',
      },
      {
        question: 'Apa tujuan utama tahap Controlling (Pengawasan) seperti cek stok harian dan rekonsiliasi kas tutup toko?',
        options: [
          'Mempersulit karyawan saat pulang kerja',
          'Memastikan hasil aktual sesuai target rencana dan mendeteksi selisih sejak dini',
          'Mengganti seluruh fungsi perencanaan',
          'Menghapus catatan penjualan tunai',
        ],
        correctIndex: 1,
        explanation: 'Controlling membandingkan realisasi dengan target untuk mencegah kebocoran stok atau kesalahan kas.',
      },
      {
        question: 'Contoh penerapan SOP (Standard Operating Procedure) yang tepat pada tahap Actuating di usaha laundry adalah:',
        options: [
          'Setiap karyawan mencuci dengan takaran deterjen kira-kira saja',
          'Panduan tertulis standar takaran deterjen, suhu pengeringan, dan pengecekan nota pelanggan',
          'Membiarkan pakaian pelanggan tanpa label nama',
          'Tidak menetapkan jam buka dan tutup toko',
        ],
        correctIndex: 1,
        explanation: 'SOP menjaga konsistensi kualitas layanan siapa pun karyawan yang bertugas.',
      },
      {
        question: 'Apabila target penjualan bulanan meleset 20% dari rencana awal, tindakan manajer yang sesuai prinsip Controlling adalah:',
        options: [
          'Menyalahkan kondisi cuaca tanpa melihat data',
          'Mengevaluasi data produk terlaris, jam sepi, dan efektivitas promo untuk perbaikan bulan berikutnya',
          'Berhenti mencatat transaksi harian',
          'Menghapus target penjualan selamanya',
        ],
        correctIndex: 1,
        explanation: 'Evaluasi berbasis data memungkinkan penyesuaian strategi yang tepat sasaran.',
      },
    ],
    en: [
      {
        question: 'What does the classic management cycle POAC stand for?',
        options: [
          'Planning, Organizing, Actuating, Controlling',
          'Printing, Ordering, Auditing, Closing',
          'Pricing, Offering, Advertising, Collecting',
          'Purchasing, Operating, Adjusting, Counting',
        ],
        correctIndex: 0,
        explanation: 'POAC covers Planning, Organizing, Actuating (leading), and Controlling.',
      },
      {
        question: 'Assigning clear responsibilities across Kitchen, Cashier, and Purchasing roles in an MSME falls under:',
        options: [
          'Organizing',
          'Controlling',
          'Liquidating',
          'Amortization',
        ],
        correctIndex: 0,
        explanation: 'Organizing clarifies division of work and reporting accountability.',
      },
      {
        question: 'What is the main goal of Controlling (e.g., end-of-day cash reconciliation and inventory checks)?',
        options: [
          'Delaying staff departures unnecessarily',
          'Verifying actual results against plans and catching discrepancies early',
          'Replacing business planning entirely',
          'Deleting cash receipts',
        ],
        correctIndex: 1,
        explanation: 'Controlling identifies variance early so cash and stock leaks do not compound.',
      },
      {
        question: 'An effective SOP during Actuating in a laundry MSME looks like:',
        options: [
          'Guessing detergent scoops by eye',
          'Written steps for detergent measurement, dryer temperature, and order tagging',
          'Leaving customer garments unlabeled',
          'Opening at random hours daily',
        ],
        correctIndex: 1,
        explanation: 'Clear SOPs deliver uniform service quality across all shifts.',
      },
      {
        question: 'When monthly sales fall 20% short of target, a Controlling-minded manager should:',
        options: [
          'Blame luck without checking sales data',
          'Review top/slow items, quiet hours, and promo ROI to refine next month’s plan',
          'Stop recording transactions',
          'Remove all future targets',
        ],
        correctIndex: 1,
        explanation: 'Data-driven review turns variances into actionable operational fixes.',
      },
    ],
    zh: [
      {
        question: '经典管理职能 POAC 的正确全称顺序是：',
        options: [
          '计划 (Planning)、组织 (Organizing)、领导执行 (Actuating)、控制 (Controlling)',
          '打印、订货、审计、关账',
          '定价、报价、广告、收款',
          '采购、运营、调整、计数',
        ],
        correctIndex: 0,
        explanation: 'POAC 即计划、组织、执行领导与控制监督四大职能。',
      },
      {
        question: '在小型餐饮店中明确划分厨房、收银和采购岗位职责属于哪项管理职能？',
        options: [
          '组织 (Organizing)',
          '控制 (Controlling)',
          '清算',
          '折旧',
        ],
        correctIndex: 0,
        explanation: '组织职能的核心是合理分工与明确权责关系。',
      },
      {
        question: '打烊时执行现金对账与库存盘点（控制职能 Controlling）的核心目的是：',
        options: [
          '故意拖延员工下班时间',
          '核对实际结果与计划目标，尽早发现库存或现金差错',
          '取代所有计划工作',
          '销毁现金交易凭证',
        ],
        correctIndex: 1,
        explanation: '控制环节能及时发现损耗或账实不符并纠偏。',
      },
      {
        question: '干洗店在执行阶段落实标准作业程序 (SOP) 的正确示范是：',
        options: [
          '员工凭感觉估算洗涤剂用量',
          '书面规范洗涤剂配比、烘干温度与衣物标签核对流程',
          '衣物不贴客户编码标签',
          '营业时间每天随机变动',
        ],
        correctIndex: 1,
        explanation: '明确 SOP 能确保不同班次人员都能交付稳定的服务质量。',
      },
      {
        question: '若本月实际营收低于目标 20%，符合控制职能的管理者做法是：',
        options: [
          '只归咎于天气不看报表',
          '复盘热销品结构、冷清时段及促销转化，制定下月改进方案',
          '停止每日记账',
          '取消所有业绩目标',
        ],
        correctIndex: 1,
        explanation: '基于数据的复盘可将偏差转化为具体的经营优化措施。',
      },
    ],
  },
  'mod-07-kepemimpinan-motivasi': {
    id: [
      {
        question: 'Menurut hierarki kebutuhan Maslow, kebutuhan mendasar karyawan berupa upah yang layak untuk makan, tempat tinggal, dan biaya hidup sehari-hari termasuk level:',
        options: [
          'Aktualisasi Diri',
          'Kebutuhan Fisiologis & Rasa Aman',
          'Penghargaan Simbolik',
          'Otonomi Strategis',
        ],
        correctIndex: 1,
        explanation: 'Upah layak memenuhi kebutuhan dasar (fisiologis) dan stabilitas hidup (rasa aman) sebelum motivator tingkat lanjut efektif.',
      },
      {
        question: 'Dalam teori Dua Faktor Herzberg, manakah yang termasuk "Motivator" (pendorong kepuasan dan semangat berprestasi) dan bukan sekadar Hygiene Factor?',
        options: [
          'Kebersihan toilet karyawan',
          'Pengakuan atas capaian kinerja, tanggung jawab lebih, dan peluang berkembang',
          'Aturan absensi datang tepat waktu',
          'Ventilasi ruang kerja',
        ],
        correctIndex: 1,
        explanation: 'Kondisi kerja dasar adalah Hygiene Factor; sedangkan pengakuan prestasi dan pengembangan diri adalah Motivator intrinsik.',
      },
      {
        question: 'Kapan gaya kepemimpinan direktif (memberi arahan jelas langkah demi langkah) paling efektif diterapkan di UMKM?',
        options: [
          'Saat menerima karyawan baru yang belum memahami SOP kerja',
          'Ketika tim sudah sangat ahli dan berinisiatif tinggi',
          'Saat bisnis tidak memiliki produk sama sekali',
          'Untuk membatasi kreativitas desainer senior setiap jam',
        ],
        correctIndex: 0,
        explanation: 'Karyawan baru membutuhkan arahan terstruktur dan pendampingan teknis agar cepat mandiri.',
      },
      {
        question: 'Bonus berbasis target (komisi penjualan atau bonus bebas komplain bulanan) bekerja paling baik apabila:',
        options: [
          'Kriteria perhitungannya dirahasiakan pemilik',
          'Aturannya transparan, terukur secara objektif, dan dibayar tepat waktu',
          'Nilainya berubah-ubah tanpa pemberitahuan',
          'Hanya diberikan jika karyawan tidak pernah bertanya',
        ],
        correctIndex: 1,
        explanation: 'Sistem insentif yang adil, transparan, dan terukur mendorong kinerja nyata tanpa memicu kecemburuan tim.',
      },
      {
        question: 'Mengapa komunikasi dua arah (briefing singkat dan ruang masukan staf) penting bagi retensi tim UMKM?',
        options: [
          'Karena menggantikan seluruh sistem penggajian',
          'Membuat staf merasa dihargai dan lebih cepat menyampaikan kendala di lapangan',
          'Memperpanjang waktu rapat hingga 4 jam setiap pagi',
          'Menghilangkan tanggung jawab pemimpin',
        ],
        correctIndex: 1,
        explanation: 'Staf garis depan paling cepat melihat keluhan pelanggan; mendengarkan mereka meningkatkan loyalitas dan mutu layanan.',
      },
    ],
    en: [
      {
        question: 'In Maslow’s Hierarchy, fair wages covering food, rent, and basic living security address which levels first?',
        options: [
          'Self-Actualization',
          'Physiological & Safety Needs',
          'Symbolic Prestige',
          'Strategic Autonomy',
        ],
        correctIndex: 1,
        explanation: 'Fair, timely pay secures physiological survival and financial safety first.',
      },
      {
        question: 'According to Herzberg’s Two-Factor Theory, which example acts as an active "Motivator" rather than a Hygiene Factor?',
        options: [
          'Clean restroom facilities',
          'Public recognition for performance, meaningful responsibility, and skill growth',
          'Clock-in attendance rules',
          'Workspace lighting',
        ],
        correctIndex: 1,
        explanation: 'Hygiene factors prevent dissatisfaction, while achievement recognition and growth drive intrinsic motivation.',
      },
      {
        question: 'When is directive step-by-step leadership most effective in an MSME?',
        options: [
          'When onboarding new staff still learning standard procedures',
          'When guiding highly autonomous senior specialists',
          'When there are no products',
          'To micromanage experienced designers hourly',
        ],
        correctIndex: 0,
        explanation: 'New hires need clear structured instructions until competence is established.',
      },
      {
        question: 'Performance-based bonuses in small teams work best when:',
        options: [
          'Calculation rules remain secret',
          'Targets are transparent, objective, and paid promptly',
          'Payout formulas change arbitrarily',
          'Staff never ask questions',
        ],
        correctIndex: 1,
        explanation: 'Objective, transparent metrics build trust and drive consistent effort.',
      },
      {
        question: 'Why do brief 10-minute two-way team huddles boost MSME staff retention?',
        options: [
          'They replace salaries completely',
          'Employees feel heard and surface frontline customer insights early',
          'They turn every morning into a 4-hour lecture',
          'They remove leadership accountability',
        ],
        correctIndex: 1,
        explanation: 'Frontline staff notice customer friction first; respectful listening strengthens loyalty.',
      },
    ],
    zh: [
      {
        question: '在马斯洛需求层次理论中，满足基本温饱与安稳居住的合理薪资首先回应的是：',
        options: [
          '自我实现需求',
          '生理需求与安全需求',
          '象征性荣誉',
          '战略自主权',
        ],
        correctIndex: 1,
        explanation: '按时发放的合理薪酬优先保障员工基础生活与安全感。',
      },
      {
        question: '根据赫茨伯格双因素理论，以下哪项属于真正提升主动性的“激励因素”而非仅是保健因素？',
        options: [
          '洗手间整洁',
          '工作成就感、公开认可、更高责任与成长机会',
          '考勤打卡制度',
          '办公区照明',
        ],
        correctIndex: 1,
        explanation: '基础环境属于保健因素，而认可、晋升与成长属于深层激励因素。',
      },
      {
        question: '指示型（手把手分步指导）领导风格在中小微企业中最适合用于：',
        options: [
          '刚入职、尚未熟悉工作流程 (SOP) 的新员工',
          '经验高度丰富的资深专家',
          '没有任何产品的阶段',
          '每小时微管理成熟设计师',
        ],
        correctIndex: 0,
        explanation: '新员工初期需要清晰明确的指令，待熟练后再逐步放权。',
      },
      {
        question: '小微企业的业绩提成或达标奖金制度最有效的前提是：',
        options: [
          '计算方式完全保密',
          '指标透明客观、员工易懂且按时兑现',
          '发放标准随时随意变更',
          '员工从不提问',
        ],
        correctIndex: 1,
        explanation: '公平透明且即时兑现的激励最能调动团队积极性。',
      },
      {
        question: '简短的每日双向晨会与倾听反馈为何有助于留住员工？',
        options: [
          '可以取代工资',
          '让一线员工感到被尊重并及时反馈门店痛点',
          '每天开 4 小时冗长会议',
          '免除店长管理责任',
        ],
        correctIndex: 1,
        explanation: '一线员工最先察觉顾客变化，充分倾听能增强归属感。',
      },
    ],
  },
  'mod-08-manajemen-sdm': {
    id: [
      {
        question: 'Langkah pertama sebelum memasang lowongan kerja di UMKM adalah menyusun:',
        options: [
          'Desain kartu nama mewah',
          'Job Description (uraian tugas) & Job Specification (kualifikasi minimum yang dibutuhkan)',
          'Jadwal liburan tahunan sebelum ada karyawan',
          'Daftar denda keterlambatan sebesar 100% gaji',
        ],
        correctIndex: 1,
        explanation: 'Mengetahui tugas spesifik dan kualifikasi yang dibutuhkan mencegah salah rekrut (mismatch) yang mahal.',
      },
      {
        question: 'Apa keunggulan wawancara berbasis perilaku (Behavioral Interview) atau tes praktik singkat saat merekrut kasir/barista UMKM?',
        options: [
          'Membuat kandidat hafal teori buku tanpa praktik',
          'Menguji sikap kerja nyata, ketelitian hitung, dan cara menghadapi situasi nyata pelanggan',
          'Menghemat waktu dengan langsung menerima tanpa wawancara',
          'Menilai pelamar hanya dari warna pakaian',
        ],
        correctIndex: 1,
        explanation: 'Simulasi kerja singkat membuktikan kemampuan nyata dan ketelitian kandidat di lapangan.',
      },
      {
        question: 'Mengapa kontrak kerja tertulis (PKWT/PKWTT) sederhana tetap penting meskipun jumlah karyawan UMKM baru 3 orang?',
        options: [
          'Agar karyawan tidak pernah bisa cuti',
          'Memberikan kejelasan hak upah, jam kerja, masa percobaan, dan menghindari sengketa di kemudian hari',
          'Supaya pajak usaha langsung naik',
          'Hanya berlaku untuk perusahaan multinasional',
        ],
        correctIndex: 1,
        explanation: 'Perjanjian tertulis melindungi kedua pihak—baik pemilik maupun pekerja—dari kesalahpahaman.',
      },
      {
        question: 'Program Onboarding 7 hari pertama untuk karyawan baru sebaiknya berisi:',
        options: [
          'Langsung dibiarkan bekerja sendiri tanpa penjelasan apa pun',
          'Pengenalan budaya kerja, pelatihan SOP inti, sistem kasir/alat, dan evaluasi singkat',
          'Pemberian seluruh kata sandi rekening pribadi pemilik',
          'Ujian hafalan undang-undang 200 halaman',
        ],
        correctIndex: 1,
        explanation: 'Onboarding terarah mempercepat adaptasi staf baru dan menurunkan kesalahan operasional di minggu pertama.',
      },
      {
        question: 'Penilaian kinerja (Performance Appraisal) UMKM yang objektif paling tepat diukur berdasarkan:',
        options: [
          'Kedekatan pribadi atau gosip di ruang istirahat',
          'Indikator terukur seperti ketepatan waktu, akurasi kas, jumlah komplain, dan pencapaian target tim',
          'Zodiak dan tanggal lahir karyawan',
          'Seberapa keras suara karyawan saat berbicara',
        ],
        correctIndex: 1,
        explanation: 'Penilaian berbasis KPI nyata menjaga keadilan saat menentukan bonus atau kenaikan gaji.',
      },
    ],
    en: [
      {
        question: 'What must an MSME prepare before posting a job opening?',
        options: [
          'Fancy business cards',
          'Job Description (duties) & Job Specification (minimum skills)',
          'Holiday schedules before hiring anyone',
          'A 100% salary penalty chart',
        ],
        correctIndex: 1,
        explanation: 'Clear role duties and skill criteria prevent costly mis-hires.',
      },
      {
        question: 'Why include a short practical trial or behavioral questions when hiring a cashier or barista?',
        options: [
          'To test memorized textbook definitions only',
          'To observe real math accuracy, customer empathy, and composure under pressure',
          'To skip interviews altogether',
          'To judge solely by shirt color',
        ],
        correctIndex: 1,
        explanation: 'Practical scenarios verify real competence better than resume claims alone.',
      },
      {
        question: 'Why does a simple written employment agreement matter even for a 3-person MSME?',
        options: [
          'To ban vacation time',
          'To clarify pay, hours, probation terms, and prevent future disputes',
          'To artificially inflate taxes',
          'It only applies to multinationals',
        ],
        correctIndex: 1,
        explanation: 'Written terms protect both the owner and staff with shared expectations.',
      },
      {
        question: 'What should a structured 7-day onboarding plan include for a new hire?',
        options: [
          'Leaving them completely alone on day one',
          'Work culture intro, core SOP training, tool/POS walkthrough, and feedback check-ins',
          'Sharing the owner’s private bank PIN',
          'A 200-page legal memorization exam',
        ],
        correctIndex: 1,
        explanation: 'Guided onboarding shortens ramp-up time and cuts rookie mistakes.',
      },
      {
        question: 'An objective MSME performance appraisal relies on:',
        options: [
          'Personal favoritism or breakroom rumors',
          'Measurable indicators like punctuality, register accuracy, low complaints, and output targets',
          'Birth dates',
          'Speaking volume',
        ],
        correctIndex: 1,
        explanation: 'KPI-backed appraisals ensure fair raises and bonuses.',
      },
    ],
    zh: [
      {
        question: '中小微企业在发布招聘启事之前，第一步应该先拟定：',
        options: [
          '高档名片',
          '岗位职责描述 (Job Description) 与任职资格 (Job Specification)',
          '全员旅游日程',
          '全额扣薪清单',
        ],
        correctIndex: 1,
        explanation: '明确岗位职责与用人标准能大幅降低招错人的成本。',
      },
      {
        question: '招聘门店收银员或咖啡师时，加入行为面试或短时实操测试的优势在于：',
        options: [
          '只考察书本背诵',
          '检验真实算账准确度、服务态度与客流压力下的应变能力',
          '跳过面试直接录用',
          '仅凭着装颜色决定',
        ],
        correctIndex: 1,
        explanation: '现场实操能比简历更直观反映真实工作胜任力。',
      },
      {
        question: '即使团队只有 3 人，为什么仍应签订简明书面劳动协议？',
        options: [
          '为了禁止员工休假',
          '明确薪资结构、工时、试用期与双方权利义务，避免日后劳资纠纷',
          '故意增加企业税负',
          '仅大企业才需要合同',
        ],
        correctIndex: 1,
        explanation: '书面协议同时保障老板与员工双方的合法权益。',
      },
      {
        question: '新员工入职前 7 天的科学引导 (Onboarding) 应当包括：',
        options: [
          '第一天起放任自流不作任何说明',
          '门店文化介绍、核心 SOP 实操带教、收银设备演练及阶段反馈',
          '把老板私人银行密码交给他',
          '背诵 200 页法律条文',
        ],
        correctIndex: 1,
        explanation: '系统化的入职带教能加快胜任速度并减少早期操作失误。',
      },
      {
        question: '公平客观的小微企业员工绩效评估应基于：',
        options: [
          '私人亲疏或办公室闲话',
          '出勤守时率、账款准确率、客诉率及目标达成度等量化指标',
          '星座与出生日期',
          '说话嗓门大小',
        ],
        correctIndex: 1,
        explanation: '以明确指标为依据，加薪和奖金分配才能让团队信服。',
      },
    ],
  },
  'mod-09-manajemen-pemasaran': {
    id: [
      {
        question: 'Keempat elemen utama dalam Bauran Pemasaran (Marketing Mix 4P) adalah:',
        options: [
          'Product, Price, Place, Promotion',
          'Profit, Payment, Paper, Printing',
          'People, Politics, Policy, Planet',
          'Plan, Prepare, Produce, Pause',
        ],
        correctIndex: 0,
        explanation: 'Marketing Mix 4P terdiri dari Product (Produk), Price (Harga), Place (Saluran/Lokasi), dan Promotion (Promosi).',
      },
      {
        question: 'Strategi penetapan harga psikologis seperti Rp 49.000 dibanding Rp 50.000 bertujuan untuk:',
        options: [
          'Membuat rugi toko sebesar seribu rupiah tanpa manfaat',
          'Memberi persepsi harga lebih terjangkau di angka kepala empat untuk mendorong konversi beli',
          'Menghapus pencatatan penjualan',
          'Menolak pelanggan yang membayar tunai',
        ],
        correctIndex: 1,
        explanation: 'Charm pricing (angka ganjil tepat di bawah pembulatan) secara psikologis terasa jauh lebih murah bagi pembeli ritel.',
      },
      {
        question: 'Apa urutan kerangka STP sebelum UMKM menentukan kampanye promosi?',
        options: [
          'Saving, Taxing, Paying',
          'Segmentation, Targeting, Positioning',
          'Selling, Trading, Purchasing',
          'Shipping, Tracking, Packing',
        ],
        correctIndex: 1,
        explanation: 'STP membagi segmen pasar, memilih target paling potensial, lalu menanamkan citra unik produk di benak mereka.',
      },
      {
        question: 'Jika sebuah brand hijab lokal memilih berjualan melalui live shopping TikTok dan Instagram Reels untuk segmen mahasiswi, elemen 4P mana saja yang sedang dijalankan?',
        options: [
          'Hanya Place saja tanpa elemen lain',
          'Place (saluran digital) dan Promotion (konten video/live)',
          'Hanya biaya sewa gudang',
          'Pembayaran pajak daerah',
        ],
        correctIndex: 1,
        explanation: 'Platform social commerce berfungsi sebagai saluran distribusi (Place) sekaligus media promosi interaktif (Promotion).',
      },
      {
        question: 'Mengapa mempertahankan pelanggan lama (Customer Retention) biasanya lebih hemat biaya dibanding terus mencari pembeli baru?',
        options: [
          'Karena pelanggan lama tidak pernah membutuhkan produk lagi',
          'Biaya akuisisi iklan lebih tinggi dibanding menjaga kepuasan pelanggan yang sudah percaya untuk repeat order',
          'Karena pelanggan lama selalu membayar dua kali lipat tanpa alasan',
          'Karena produk tidak perlu dijaga mutunya',
        ],
        correctIndex: 1,
        explanation: 'Repeat order dari pelanggan puas menekan biaya iklan per transaksi dan menghasilkan promosi mulut ke mulut.',
      },
    ],
    en: [
      {
        question: 'What are the four classic elements of the 4P Marketing Mix?',
        options: [
          'Product, Price, Place, Promotion',
          'Profit, Payment, Paper, Printing',
          'People, Politics, Policy, Planet',
          'Plan, Prepare, Produce, Pause',
        ],
        correctIndex: 0,
        explanation: 'The 4Ps stand for Product, Price, Place, and Promotion.',
      },
      {
        question: 'Using charm pricing such as Rp 49,000 instead of Rp 50,000 aims to:',
        options: [
          'Lose money without strategic reason',
          'Create a lower left-digit perception that boosts conversion',
          'Stop recording revenue',
          'Reject cash buyers',
        ],
        correctIndex: 1,
        explanation: 'Psychological pricing lowers perceived cost at key threshold numbers.',
      },
      {
        question: 'Before launching ads, what does the strategic framework STP stand for?',
        options: [
          'Saving, Taxing, Paying',
          'Segmentation, Targeting, Positioning',
          'Selling, Trading, Purchasing',
          'Shipping, Tracking, Packing',
        ],
        correctIndex: 1,
        explanation: 'STP segments the market, picks target buyers, and positions your unique promise.',
      },
      {
        question: 'Selling local apparel via Instagram Reels and TikTok Live Shop activates which two 4P pillars simultaneously?',
        options: [
          'Only warehouse rent',
          'Place (digital storefront) and Promotion (live video storytelling)',
          'Local tax filing only',
          'Fixed asset depreciation',
        ],
        correctIndex: 1,
        explanation: 'Social commerce bridges distribution (Place) with real-time Promotion.',
      },
      {
        question: 'Why is retaining existing customers usually far more cost-effective than chasing only new buyers?',
        options: [
          'Returning customers stop needing goods',
          'Acquisition ad costs exceed retention costs, and loyal buyers generate repeat orders & referrals',
          'Existing buyers blindly pay double',
          'Product quality no longer matters',
        ],
        correctIndex: 1,
        explanation: 'Repeat purchases lower customer acquisition cost (CAC) and drive organic referrals.',
      },
    ],
    zh: [
      {
        question: '经典营销组合 4P 理论包含的四个核心要素是：',
        options: [
          '产品 (Product)、价格 (Price)、渠道 (Place)、促销推广 (Promotion)',
          '利润、支付、纸张、印刷',
          '人员、政治、政策、星球',
          '计划、准备、生产、暂停',
        ],
        correctIndex: 0,
        explanation: '4P 营销组合即产品、价格、渠道与促销。',
      },
      {
        question: '零售采用 Rp 49,000 而非 Rp 50,000 的尾数心理定价，主要目的是：',
        options: [
          '无意义亏损',
          '利用首位数字效应降低顾客心理门槛，提升下单转化率',
          '取消销售记账',
          '拒收现金',
        ],
        correctIndex: 1,
        explanation: '尾数定价在心理学上给顾客更划算的价格认知，刺激购买。',
      },
      {
        question: '在投放推广前，STP 营销定位框架依次代表：',
        options: [
          '储蓄、纳税、付款',
          '市场细分 (Segmentation)、目标选择 (Targeting)、品牌定位 (Positioning)',
          '销售、贸易、采购',
          '发货、追踪、打包',
        ],
        correctIndex: 1,
        explanation: 'STP 帮助企业先找准细分人群，再塑造独特品牌心智。',
      },
      {
        question: '本地服饰品牌通过短视频和直播间带货，同时融合了 4P 中的哪两项？',
        options: [
          '仅仓库租金',
          '渠道 (Place，线上成交场景) 与促销推广 (Promotion，内容演示)',
          '仅地方报税',
          '设备折旧',
        ],
        correctIndex: 1,
        explanation: '社交电商既是交易渠道 (Place)，也是互动式推广载体 (Promotion)。',
      },
      {
        question: '为什么维系老客户复购通常比盲目拉新更省钱高效？',
        options: [
          '老客户不再需要商品',
          '拉新广告费更高，而满意的老客户复购成本低且会带来口碑转介绍',
          '老客户会无故支付双倍价钱',
          '以后不再需要保障品质',
        ],
        correctIndex: 1,
        explanation: '提高留存与复购能显著摊薄获客成本并带来自然推荐。',
      },
    ],
  },
  'mod-10-distribusi-nilai-pelanggan': {
    id: [
      {
        question: 'Dalam rumus Nilai Pelanggan (Customer Value), pelanggan merasakan nilai terbaik apabila:',
        options: [
          'Total manfaat yang dirasakan lebih besar daripada total biaya (uang, waktu, dan tenaga) yang dikeluarkan',
          'Harga semurah mungkin walaupun produk langsung rusak',
          'Waktu pengiriman dibuat sangat lama tanpa kabar',
          'Pelanggan harus mengisi 10 formulir rumit untuk membeli',
        ],
        correctIndex: 0,
        explanation: 'Nilai pelanggan = Manfaat Total − Biaya Total (harga, ongkir, waktu tunggu, dan kemudahan proses).',
      },
      {
        question: 'Perbedaan utama antara saluran distribusi langsung (Direct) dan tidak langsung (Indirect) adalah:',
        options: [
          'Saluran langsung menjual tanpa perantara (toko sendiri/website), sedangkan tidak langsung melalui distributor/reseller/marketplace pihak ketiga',
          'Saluran langsung hanya menerima barter barang',
          'Saluran tidak langsung dilarang menggunakan kurir',
          'Tidak ada perbedaan margin ataupun kontrol harga',
        ],
        correctIndex: 0,
        explanation: 'Saluran langsung menjaga margin penuh dan data pelanggan, sementara reseller memperluas jangkauan wilayah lebih cepat.',
      },
      {
        question: 'Untuk menjaga kualitas layanan pengiriman produk makanan beku (frozen food) ke luar kota, indikator logistik terpenting adalah:',
        options: [
          'Memilih kardus bekas paling tipis',
          'Kecepatan tiba (lead time) dan pengemasan rantai dingin (ice gel/insulated bag) agar suhu aman',
          'Mengirim tanpa nomor resi pelacakan',
          'Menggunakan pengiriman laut reguler 14 hari',
        ],
        correctIndex: 1,
        explanation: 'Lead time singkat dan cold-chain packaging menjaga keamanan pangan hingga tiba di tangan pembeli.',
      },
      {
        question: 'Apa metrik sederhana yang digunakan UMKM untuk mengukur kepuasan pelanggan serta kemauan mereka merekomendasikan produk?',
        options: [
          'NPS (Net Promoter Score) dan rasio repeat order',
          'Jumlah nota yang hilang di kasir',
          'Tingginya biaya listrik bulanan',
          'Banyaknya stok kadaluarsa di gudang',
        ],
        correctIndex: 0,
        explanation: 'NPS dan persentase pembelian ulang langsung mencerminkan kepuasan dan loyalitas pelanggan.',
      },
      {
        question: 'Langkah paling bijak ketika sebuah paket pelanggan mengalami keterlambatan atau kerusakan di perjalanan adalah:',
        options: [
          'Memblokir nomor WhatsApp pembeli',
          'Merespons cepat dengan empati, mengirim pengganti atau kompensasi wajar, lalu mengevaluasi kurir/kemasan',
          'Menyalahkan pelanggan karena salah alamat tanpa memeriksa bukti',
          'Menghapus ulasan tanpa perbaikan layanan',
        ],
        correctIndex: 1,
        explanation: 'Service recovery yang cepat dan tulus kerap mengubah pelanggan kecewa menjadi pelanggan paling loyal.',
      },
    ],
    en: [
      {
        question: 'Customers perceive high Customer Value when:',
        options: [
          'Total perceived benefits exceed total monetary, time, and effort costs',
          'Prices are rock-bottom even if items break immediately',
          'Shipping takes weeks with zero updates',
          'Checkout requires 10 complicated forms',
        ],
        correctIndex: 0,
        explanation: 'Customer Value compares overall quality and convenience against total price and friction.',
      },
      {
        question: 'What distinguishes Direct vs. Indirect distribution channels?',
        options: [
          'Direct sells straight to end buyers; indirect relies on resellers, wholesalers, or distributors',
          'Direct accepts only barter',
          'Indirect forbids delivery couriers',
          'Both carry identical margin structures',
        ],
        correctIndex: 0,
        explanation: 'Direct channels protect full margin and customer relationships; indirect partners accelerate geographic reach.',
      },
      {
        question: 'For shipping perishable or frozen MSME goods intercity, the top logistics priorities are:',
        options: [
          'Thinnest scrap cardboard',
          'Fast transit lead time paired with cold-chain insulation (ice packs/thermal liners)',
          'Un-tracked unmarked parcels',
          '14-day economy sea freight',
        ],
        correctIndex: 1,
        explanation: 'Fast transit plus temperature insulation protects food safety and prevents costly spoilage claims.',
      },
      {
        question: 'Which metrics track customer satisfaction and willingness to refer your MSME?',
        options: [
          'Net Promoter Score (NPS) and repeat purchase rate',
          'Count of lost receipts',
          'Electricity tariff rate',
          'Expired warehouse stock',
        ],
        correctIndex: 0,
        explanation: 'NPS and repeat order rates directly validate customer value delivery.',
      },
      {
        question: 'What is the smartest response when a parcel arrives damaged?',
        options: [
          'Block the buyer’s phone number',
          'Apologize swiftly, issue a replacement/fair refund, and upgrade packaging',
          'Blame the customer immediately without checking logs',
          'Ignore the message indefinitely',
        ],
        correctIndex: 1,
        explanation: 'Fast empathetic service recovery preserves lifetime trust and prevents public negative reviews.',
      },
    ],
    zh: [
      {
        question: '在顾客价值 (Customer Value) 公式中，顾客感到物超所值是因为：',
        options: [
          '感知总利益高于付出的金钱、时间与精力总成本',
          '价格极低但商品立刻损坏',
          '物流遥遥无期且无通知',
          '下单需填写 10 份繁琐表格',
        ],
        correctIndex: 0,
        explanation: '顾客总价值等于体验总收益减去购买总成本与等待摩擦。',
      },
      {
        question: '直销渠道与间接分销渠道的主要区别在于：',
        options: [
          '直销直接面对终端买家（门店/官网），间接渠道则借助代理商或批发商触达市场',
          '直销只能以物易物',
          '间接渠道禁止使用快递',
          '两者利润率毫无区别',
        ],
        correctIndex: 0,
        explanation: '直销保留更高利润和客户数据，分销商则有助于快速铺开地域覆盖。',
      },
      {
        question: '跨城配送冷冻或易腐食品时，最核心的物流指标是：',
        options: [
          '最薄的废旧纸箱',
          '缩短运输时效并配齐冷链保温包装（冰袋与保温袋）',
          '不提供物流单号',
          '选用 14 天普通海运',
        ],
        correctIndex: 1,
        explanation: '冷链控温与快速送达是守住食品品质与好评的关键。',
      },
      {
        question: '最适合中小微企业衡量客户满意度与口碑推荐意愿的指标是：',
        options: [
          '净推荐值 (NPS) 与老客复购率',
          '收银台丢失的小票数',
          '每月电费单价',
          '仓库过期损耗量',
        ],
        correctIndex: 0,
        explanation: 'NPS 和复购率直接反映客户对产品价值的真实认可。',
      },
      {
        question: '当客户收到的包裹因运输受损时，最明智的售后服务是：',
        options: [
          '拉黑客户联系方式',
          '迅速诚恳致歉、安排补发或合理赔付，并改进防震包装',
          '不核实便直接指责客户',
          '删除留言不予解决',
        ],
        correctIndex: 1,
        explanation: '高效贴心的售后补救往往能把危机转化为长期客户忠诚度。',
      },
    ],
  },
  'mod-11-teknologi-informasi': {
    id: [
      {
        question: 'Mengapa sistem kasir digital (POS) yang terintegrasi dengan pembukuan jauh lebih baik dibanding buku tulis manual?',
        options: [
          'Karena tidak membutuhkan listrik atau baterai',
          'Mengurangi kesalahan hitung manual, mencatat stok otomatis, dan mempercepat rekap laporan harian',
          'Agar pemilik tidak pernah perlu melihat laporan keuangan',
          'Membuat harga jual naik otomatis tanpa persetujuan',
        ],
        correctIndex: 1,
        explanation: 'Integrasi POS ke pembukuan memastikan setiap struk penjualan langsung memperbarui saldo kas dan laporan laba rugi.',
      },
      {
        question: 'Keuntungan utama penggunaan QRIS dinamis/statis bagi UMKM ritel dan kuliner adalah:',
        options: [
          'Pembeli bisa berbelanja tanpa harus membawa uang pas dan dana masuk tercatat rapi di riwayat bank',
          'Mengurangi jumlah pembeli yang datang',
          'Menghapus kewajiban mencatat pendapatan usaha',
          'Membuat kasir lebih lama menghitung uang kembalian',
        ],
        correctIndex: 0,
        explanation: 'QRIS mempercepat transaksi, menghilangkan risiko uang palsu, dan mencatat mutasi secara elektronik.',
      },
      {
        question: 'Manakah praktik keamanan siber dasar yang wajib diterapkan UMKM pada akun toko online & pembukuan cloud?',
        options: [
          'Menggunakan kata sandi "123456" untuk semua staf',
          'Mengaktifkan verifikasi 2 langkah (2FA) dan mencadangkan data rutin',
          'Membagikan kode OTP ke siapa pun yang menelepon',
          'Membiarkan akun login terbuka di komputer warnet umum',
        ],
        correctIndex: 1,
        explanation: 'Autentikasi 2 langkah dan cadangan data rutin melindungi rekening serta catatan transaksi usaha dari pembajakan.',
      },
      {
        question: 'Data riwayat penjualan digital selama 6 bulan dapat dimanfaatkan UMKM untuk:',
        options: [
          'Menghapus semua produk unggulan',
          'Menganalisis produk paling laris, jam ramai toko, dan memprediksi kebutuhan belanja bahan baku',
          'Mengganti seluruh karyawan dengan komputer tanpa pelayanan manusia',
          'Membuat nota fiktif untuk menaikkan biaya',
        ],
        correctIndex: 1,
        explanation: 'Analitik data membantu UMKM mengatur stok lebih efisien sehingga modal tidak menumpuk di barang kurang laku.',
      },
      {
        question: 'Contoh otomasi alur kerja sederhana yang sangat membantu admin UMKM membalas pesan pelanggan adalah:',
        options: [
          'Membalas pesan pelanggan sebulan sekali',
          'Menyiapkan template balasan cepat FAQ (jam buka, katalog, cara pesan) dan tautan katalog rapi',
          'Mematikan ponsel setiap jam makan siang',
          'Meminta pelanggan datang langsung hanya untuk menanyakan harga',
        ],
        correctIndex: 1,
        explanation: 'Template cepat mempercepat waktu tanggap (response time) tanpa kehilangan sentuhan ramah.',
      },
    ],
    en: [
      {
        question: 'Why does connecting a digital POS to bookkeeping outperform paper notebooks?',
        options: [
          'It never uses electricity',
          'It eliminates mental math errors, tracks inventory, and generates instant daily summaries',
          'Owners never have to read financial reports',
          'It raises prices randomly',
        ],
        correctIndex: 1,
        explanation: 'Connected digital records turn every checkout directly into accurate ledger entries.',
      },
      {
        question: 'How does QRIS adoption benefit everyday retail and F&B MSMEs?',
        options: [
          'Faster checkout without change hassles, zero counterfeit notes, and clean bank audit trails',
          'Fewer walk-in customers',
          'Removes need to track sales',
          'Slower cashier handovers',
        ],
        correctIndex: 0,
        explanation: 'QRIS streamlines checkout speed and leaves verifiable electronic audit records.',
      },
      {
        question: 'Which basic cybersecurity habit is essential for online stores and cloud bookkeeping?',
        options: [
          'Reusing password "123456" everywhere',
          'Enabling 2-step verification (2FA) and backing up records regularly',
          'Sharing OTP codes with unknown callers',
          'Leaving accounts logged in on public computers',
        ],
        correctIndex: 1,
        explanation: '2FA and backups shield business accounts and funds from unauthorized access.',
      },
      {
        question: 'Six months of digital sales logs empower an MSME owner to:',
        options: [
          'Delete best-selling items',
          'Spot top items, peak store hours, and forecast smarter restock quantities',
          'Remove all human hospitality',
          'Invent fake expenses',
        ],
        correctIndex: 1,
        explanation: 'Historical sales analytics prevent overstocking slow items and running out of stars.',
      },
      {
        question: 'A simple workflow automation that boosts MSME chat responsiveness is:',
        options: [
          'Replying once a month',
          'Preparing quick-reply FAQ templates (hours, price list, ordering steps) and a clean digital catalog',
          'Turning off phones at noon',
          'Requiring store visits just to hear prices',
        ],
        correctIndex: 1,
        explanation: 'Prepared templates cut wait times and convert casual inquiries into orders.',
      },
    ],
    zh: [
      {
        question: '数字化收银 (POS) 与财务记账系统打通相比传统手写本的最大优势是：',
        options: [
          '完全不需要电源',
          '消除人工算错风险、实时扣减库存并自动汇总每日财务报表',
          '老板从此不必看报表',
          '随意自动涨价',
        ],
        correctIndex: 1,
        explanation: 'POS 与记账一体化让每笔销售自动转化为可追溯的财务分录。',
      },
      {
        question: '普及 QRIS 二维码收款对零售及餐饮小微企业的直接好处是：',
        options: [
          '免找零更快捷、杜绝假币风险且银行流水清晰可查',
          '减少进店顾客数量',
          '免去记录营业收入',
          '拖慢收银交接班速度',
        ],
        correctIndex: 0,
        explanation: '移动扫码加速结账并自动保留电子资金流水，利于对账与融资。',
      },
      {
        question: '小微企业在网店和云端记账中最基本的网络安全习惯是：',
        options: [
          '所有账号统一使用 "123456"',
          '开启两步验证 (2FA) 并定期备份数据',
          '向陌生来电分享短信验证码 (OTP)',
          '在公共电脑长期保持登录状态',
        ],
        correctIndex: 1,
        explanation: '开启两步验证与定期备份能有效防止账务及资金账户被盗。',
      },
      {
        question: '积累半年以上的数字化销售数据最适合用来：',
        options: [
          '下架全部畅销商品',
          '分析爆款排行、客流高峰时段并精准预测原料补货量',
          '彻底取消人工服务',
          '编造虚假开支',
        ],
        correctIndex: 1,
        explanation: '数据复盘可避免滞销压货与旺季断货。',
      },
      {
        question: '有效提升小微企业客服回复速度的轻量自动化做法是：',
        options: [
          '每月只回复一次消息',
          '设置常见问题快捷回复模板（营业时间、价目表、下单指引）与电子目录',
          '每天中午关机',
          '要求顾客必须到店才告知价格',
        ],
        correctIndex: 1,
        explanation: '预设快捷模板可在保留热情服务的同时大幅提高成交率。',
      },
    ],
  },
  'mod-12-akuntansi-keuangan': {
    id: [
      {
        question: 'Persamaan dasar akuntansi yang selalu harus seimbang pada Neraca adalah:',
        options: [
          'Aset = Utang + Ekuitas (Modal)',
          'Pendapatan = Utang + Prive',
          'Kas = Harga Pokok Penjualan',
          'Laba Bersih = Total Utang Usaha',
        ],
        correctIndex: 0,
        explanation: 'Setiap aset yang dimiliki usaha berasal dari pendanaan kewajiban (utang) atau modal pemilik (ekuitas), sehingga Aset = Utang + Ekuitas.',
      },
      {
        question: 'Urutan 6 langkah siklus akuntansi inti dari pencatatan hingga pelaporan akhir adalah:',
        options: [
          'Jurnal Umum → Buku Besar → Neraca Saldo → Penyesuaian → Laba Rugi → Neraca',
          'Neraca → Kasir → Laba Rugi → Penyesuaian → Buku Besar → Jurnal',
          'Buku Besar → Neraca → Jurnal → Hapus Data',
          'Promosi → Penjualan → Penyesuaian → Libur',
        ],
        correctIndex: 0,
        explanation: 'Siklus dimulai dari Jurnal Umum, diposting ke Buku Besar, dirangkum di Neraca Saldo, disesuaikan, lalu menghasilkan Laba Rugi & Neraca.',
      },
      {
        question: 'Jika toko kelontong menerima penjualan tunai Rp 1.500.000, bagaimanakah jurnal debit dan kreditnya?',
        options: [
          'Debit Beban Gaji Rp 1.500.000 / Kredit Kas Rp 1.500.000',
          'Debit Kas Rp 1.500.000 / Kredit Pendapatan Penjualan Rp 1.500.000',
          'Debit Utang Usaha Rp 1.500.000 / Kredit Piutang Rp 1.500.000',
          'Debit Modal Rp 1.500.000 / Kredit Peralatan Rp 1.500.000',
        ],
        correctIndex: 1,
        explanation: 'Kas bertambah dicatat di sisi Debit, sedangkan Pendapatan Penjualan bertambah dicatat di sisi Kredit.',
      },
      {
        question: 'Penghasilan UMKM dalam sebulan Rp 20.000.000, HPP bahan baku Rp 11.000.000, dan beban sewa+listrik Rp 4.000.000. Berapakah Laba Bersih usaha?',
        options: [
          'Rp 9.000.000',
          'Rp 5.000.000',
          'Rp 15.000.000',
          'Rp 4.000.000',
        ],
        correctIndex: 1,
        explanation: 'Laba Kotor = Rp 20 jt − Rp 11 jt = Rp 9 jt. Laba Bersih = Rp 9 jt − Rp 4 jt beban operasional = Rp 5.000.000.',
      },
      {
        question: 'Mengapa Jurnal Penyesuaian di akhir periode penting untuk mencatat penyusutan (depresiasi) peralatan usaha?',
        options: [
          'Untuk membuang peralatan yang masih baru',
          'Agar nilai penurunan manfaat aset dan beban periode berjalan tercermin akurat di Laba Rugi & Neraca',
          'Untuk menyembunyikan saldo kas tunai',
          'Karena mesin tidak pernah mengalami aus',
        ],
        correctIndex: 1,
        explanation: 'Penyesuaian depresiasi mengalokasikan biaya perolehan aset tetap sesuai masa pemakaiannya sehingga laba tidak tampak terlalu tinggi semu.',
      },
    ],
    en: [
      {
        question: 'What is the fundamental accounting equation that must always balance on a Balance Sheet?',
        options: [
          'Assets = Liabilities + Equity',
          'Revenue = Liabilities + Drawings',
          'Cash = Cost of Goods Sold',
          'Net Profit = Total Payables',
        ],
        correctIndex: 0,
        explanation: 'Every business asset is funded either by creditors (Liabilities) or owners (Equity).',
      },
      {
        question: 'Which sequence correctly reflects the 6-step accounting cycle?',
        options: [
          'General Journal → General Ledger → Trial Balance → Adjustments → Income Statement → Balance Sheet',
          'Balance Sheet → POS → Income Statement → Ledger → Journal',
          'Ledger → Balance Sheet → Journal → Reset',
          'Promotion → Sales → Adjustments → Pause',
        ],
        correctIndex: 0,
        explanation: 'Entries flow from Journal to Ledger to Trial Balance, then Adjustments, Income Statement, and Balance Sheet.',
      },
      {
        question: 'When a grocery MSME collects Rp 1,500,000 in cash sales, what is the double-entry journal?',
        options: [
          'Debit Salary Expense Rp 1,500,000 / Credit Cash Rp 1,500,000',
          'Debit Cash Rp 1,500,000 / Credit Sales Revenue Rp 1,500,000',
          'Debit Accounts Payable Rp 1,500,000 / Credit Receivables Rp 1,500,000',
          'Debit Equity Rp 1,500,000 / Credit Equipment Rp 1,500,000',
        ],
        correctIndex: 1,
        explanation: 'Cash (asset) rises on the Debit side while Sales Revenue rises on the Credit side.',
      },
      {
        question: 'Monthly sales are Rp 20,000,000, COGS is Rp 11,000,000, and operating rent + utilities total Rp 4,000,000. What is Net Profit?',
        options: [
          'Rp 9,000,000',
          'Rp 5,000,000',
          'Rp 15,000,000',
          'Rp 4,000,000',
        ],
        correctIndex: 1,
        explanation: 'Gross profit is Rp 9,000,000 minus Rp 4,000,000 operating expenses = Rp 5,000,000 Net Profit.',
      },
      {
        question: 'Why do period-end Adjustments include equipment depreciation?',
        options: [
          'To throw away working equipment',
          'To accurately reflect wear-and-tear expense and true asset book value across periods',
          'To hide daily cash balance',
          'Because equipment lasts forever without cost',
        ],
        correctIndex: 1,
        explanation: 'Depreciation spreads asset cost across its useful life so profit isn’t overstated.',
      },
    ],
    zh: [
      {
        question: '资产负债表中必须永远保持平衡的基础会计恒等式是：',
        options: [
          '资产 = 负债 + 所有者权益',
          '收入 = 负债 + 业主提款',
          '现金 = 销售成本',
          '净利润 = 应付账款总额',
        ],
        correctIndex: 0,
        explanation: '企业全部资产均来源于债权人融资（负债）或业主投入（权益）。',
      },
      {
        question: '六步核心会计循环的正确顺序是：',
        options: [
          '普通日记账 → 分类总账 → 试算平衡表 → 期末调整 → 利润表 → 资产负债表',
          '资产负债表 → 收银 → 利润表 → 调整 → 总账 → 日记账',
          '总账 → 资产负债表 → 日记账 → 删除',
          '促销 → 销售 → 调整 → 停业',
        ],
        correctIndex: 0,
        explanation: '账务依次经过日记账、总账、试算平衡与调整后，生成利润表和资产负债表。',
      },
      {
        question: '若杂货店取得 Rp 1,500,000 现金销售收入，正确的复式借贷分录是：',
        options: [
          '借：工资费用 / 贷：现金',
          '借：现金 Rp 1,500,000 / 贷：销售收入 Rp 1,500,000',
          '借：应付账款 / 贷：应收账款',
          '借：实收资本 / 贷：设备资产',
        ],
        correctIndex: 1,
        explanation: '现金资产增加记借方，主营业务收入增加记贷方。',
      },
      {
        question: '某店月营收 Rp 20,000,000，销售成本 Rp 11,000,000，房租水电等运营费用 Rp 4,000,000，当月净利润为：',
        options: [
          'Rp 9,000,000',
          'Rp 5,000,000',
          'Rp 15,000,000',
          'Rp 4,000,000',
        ],
        correctIndex: 1,
        explanation: '毛利 = 2,000 万 - 1,100 万 = 900 万；减运营费 400 万得净利润 Rp 5,000,000。',
      },
      {
        question: '期末调整分录为何要计提门店设备折旧？',
        options: [
          '为了丢弃完好设备',
          '让资产损耗成本与真实账面净值在当期利润表和资产负债表中准确反映',
          '隐瞒现金余额',
          '因为设备永远不会损耗',
        ],
        correctIndex: 1,
        explanation: '折旧将固定资产成本分摊至使用寿命内，避免虚增当期利润。',
      },
    ],
  },
  'mod-13-uang-perbankan': {
    id: [
      {
        question: 'Apa peran utama Bank Sentral (seperti Bank Indonesia) dalam perekonomian?',
        options: [
          'Menjual bahan pokok eceran ke warung kopi',
          'Menjaga stabilitas nilai rupiah, menetapkan suku bunga acuan, dan menjaga stabilitas sistem pembayaran',
          'Mengatur resep masakan restoran lokal',
          'Mencetak struk belanja restoran',
        ],
        correctIndex: 1,
        explanation: 'Bank Indonesia menjaga stabilitas moneter, mengendalikan inflasi lewat suku bunga acuan, dan mengawasi sistem pembayaran nasional.',
      },
      {
        question: 'Ketika Bank Sentral menaikkan suku bunga acuan untuk meredam inflasi, dampak yang paling sering dirasakan UMKM peminjam modal kerja adalah:',
        options: [
          'Bunga kredit bank cenderung ikut menyesuaikan naik sehingga cicilan baru lebih mahal',
          'Utang lama otomatis lunas tanpa dibayar',
          'Harga listrik turun menjadi nol',
          'Semua rekening bank ditutup',
        ],
        correctIndex: 0,
        explanation: 'Kenaikan suku bunga acuan memperketat likuiditas dan biasanya mendorong bunga pinjaman komersial naik.',
      },
      {
        question: 'Apa fungsi fasilitas Kredit Usaha Rakyat (KUR) yang disalurkan bank bagi pelaku UMKM?',
        options: [
          'Membayar utang kartu kredit konsumtif pribadi',
          'Menyediakan pembiayaan modal kerja atau investasi produktif dengan suku bunga bersubsidi pemerintah',
          'Membeli tiket liburan keluarga',
          'Menggantikan catatan pembukuan harian',
        ],
        correctIndex: 1,
        explanation: 'KUR dirancang untuk memperluas akses modal produktif UMKM dengan beban bunga lebih ringan.',
      },
      {
        question: 'Syarat non-agunan paling berharga yang dilihat analis bank sebelum menyetujui kredit UMKM adalah:',
        options: [
          'Jumlah pengikut akun hiburan pemilik',
          'Laporan pembukuan keuangan rapi dan mutasi kas usaha yang konsisten',
          'Warna logo toko',
          'Banyaknya rencana tanpa realisasi penjualan',
        ],
        correctIndex: 1,
        explanation: 'Rekam jejak kas masuk-keluar serta laba rugi yang rapi membuktikan kemampuan usaha membayar angsuran (repayment capacity).',
      },
      {
        question: 'Mengapa rasio cicilan utang usaha sebaiknya dijaga di bawah 30% dari arus kas bersih bulanan?',
        options: [
          'Agar uang habis hanya untuk membayar bunga',
          'Supaya usaha tetap memiliki ruang kas aman saat omzet musiman berfluktuasi',
          'Karena bank melarang toko menghasilkan laba',
          'Supaya persediaan bahan baku habis terjual dalam satu jam',
        ],
        correctIndex: 1,
        explanation: 'Menjaga beban cicilan tetap proporsional melindungi usaha dari gagal bayar ketika penjualan sedang sepi.',
      },
    ],
    en: [
      {
        question: 'What is a central bank’s core mandate (such as Bank Indonesia)?',
        options: [
          'Retailing groceries to coffee shops',
          'Maintaining currency stability, setting policy interest rates, and overseeing national payment systems',
          'Writing restaurant kitchen recipes',
          'Printing cafe thermal receipts',
        ],
        correctIndex: 1,
        explanation: 'Central banks steer monetary stability, inflation control, and payment infrastructure.',
      },
      {
        question: 'When a central bank raises benchmark interest rates to cool inflation, how does it affect MSME borrowers?',
        options: [
          'Commercial loan rates tend to rise, increasing borrowing costs on new debt',
          'Existing loans vanish automatically',
          'Electricity bills drop to zero',
          'All bank accounts close',
        ],
        correctIndex: 0,
        explanation: 'Higher policy rates pass through to commercial lending rates, making new credit costlier.',
      },
      {
        question: 'What is the primary purpose of government-subsidized MSME loans like KUR?',
        options: [
          'Funding personal holiday shopping',
          'Supplying affordable working capital and productive equipment financing',
          'Paying off personal entertainment debt',
          'Replacing daily bookkeeping',
        ],
        correctIndex: 1,
        explanation: 'KUR provides subsidized productive credit to scale qualified MSMEs.',
      },
      {
        question: 'Beyond collateral, what documentation most convinces loan officers of MSME creditworthiness?',
        options: [
          'Follower count on meme pages',
          'Clean bookkeeping statements and steady bank cash-flow history',
          'Store logo color',
          'Unverified sales wishes',
        ],
        correctIndex: 1,
        explanation: 'Consistent cash flow and clean income statements prove reliable repayment capacity.',
      },
      {
        question: 'Why should monthly business debt repayments stay below ~30% of net operating cash flow?',
        options: [
          'To spend everything on bank interest',
          'To preserve a healthy cash buffer during seasonal sales dips',
          'Because banks forbid business profit',
          'To empty warehouse stock immediately',
        ],
        correctIndex: 1,
        explanation: 'Keeping debt service manageable protects solvency in slower months.',
      },
    ],
    zh: [
      {
        question: '中央银行（如印尼央行）在经济中的核心职能是：',
        options: [
          '向咖啡馆零售日用品',
          '维持本币币值稳定、制定基准利率并监管国家支付体系',
          '编写餐厅菜谱',
          '替门店打印结账小票',
        ],
        correctIndex: 1,
        explanation: '央行负责货币政策调控、通胀管理与金融支付系统稳定。',
      },
      {
        question: '当央行为抑制通胀而上调基准利率时，准备贷款的中小微企业通常会面临：',
        options: [
          '商业银行贷款利率趋于上调，新借款利息成本增加',
          '原有贷款自动清零',
          '电费降至免费',
          '所有银行账户关闭',
        ],
        correctIndex: 0,
        explanation: '加息收紧流动性并推高商业信贷利率，企业融资成本随之上升。',
      },
      {
        question: '银行发放人民商业信贷 (KUR) 的主要宗旨是：',
        options: [
          '偿还个人娱乐信用卡欠款',
          '以贴息优惠利率为中小微企业提供流动资金与生产设备融资',
          '支付全家旅游费用',
          '取代日常财务记账',
        ],
        correctIndex: 1,
        explanation: 'KUR 旨在降低小微企业获取生产经营资金的利息负担。',
      },
      {
        question: '除抵押物外，银行信贷经理评估小微企业授信额度时最看重的凭证是：',
        options: [
          '个人娱乐账号粉丝数',
          '规范清晰的财务记账报表与稳定真实的银行流水',
          '店铺招牌颜色',
          '未经核实的口头愿望',
        ],
        correctIndex: 1,
        explanation: '清晰账目与持续经营流水是证明企业具备稳健还款能力的核心证据。',
      },
      {
        question: '为什么建议将企业每月还贷本息控制在月净现金流的 30% 以内？',
        options: [
          '为了把利润全交利息',
          '在销售淡季波动时仍保有安全现金缓冲，防范资金链断裂',
          '因为银行不允许企业盈利',
          '为了立刻清空库存',
        ],
        correctIndex: 1,
        explanation: '合理的偿债比例可避免淡季营收下滑引发逾期风险。',
      },
    ],
  },
  'mod-14-keuangan-pribadi': {
    id: [
      {
        question: 'Kesalahan keuangan terbesar pemilik UMKM yang membuat usaha tampak ramai namun kas selalu kosong adalah:',
        options: [
          'Menghitung laba bersih setiap akhir bulan',
          'Mencampur uang kas toko dengan belanja pribadi tanpa mencatatnya sebagai gaji pemilik atau prive',
          'Menyiapkan dana darurat usaha di rekening terpisah',
          'Membuat anggaran pembelian bahan baku',
        ],
        correctIndex: 1,
        explanation: 'Mengambil uang laci kasir sembarangan menggerus modal kerja dan mengacaukan laporan laba rugi.',
      },
      {
        question: 'Bagaimana cara sehat bagi pemilik UMKM mengambil penghasilan dari usahanya sendiri setiap bulan?',
        options: [
          'Mengambil seluruh uang di kasir setiap malam sebelum tidur',
          'Menetapkan gaji bulanan pemilik yang tetap sesuai kemampuan kas dan mencatat penarikan ekstra sebagai Prive',
          'Meminjam uang pemasok untuk biaya liburan keluarga',
          'Tidak pernah membayar diri sendiri selamanya',
        ],
        correctIndex: 1,
        explanation: 'Gaji tetap pemilik menjaga kedisiplinan keuangan pribadi sekaligus menjaga modal kerja usaha tetap utuh.',
      },
      {
        question: 'Alokasi dana darurat pribadi dan usaha idealnya disimpan pada instrumen yang:',
        options: [
          'Sangat berisiko tinggi dan tidak bisa dicairkan selama 10 tahun',
          'Likuid (mudah dicairkan kapan saja), aman, dan terpisah dari uang operasional harian',
          'Diinvestasikan seluruhnya pada aset yang belum dipahami',
          'Disimpan dalam amplop tanpa dicatat',
        ],
        correctIndex: 1,
        explanation: 'Dana darurat harus aman dan segera cair saat muncul kondisi mendadak seperti perbaikan alat atau penurunan omzet.',
      },
      {
        question: 'Dalam pembagian laba bersih bulanan UMKM, manakah porsi yang tepat untuk menjaga usaha terus bertumbuh?',
        options: [
          '100% dihabiskan untuk konsumsi gaya hidup pribadi',
          'Sebagian ditahan sebagai laba ditahan (reinvestasi modal/stok) dan sebagian lagi untuk kesejahteraan pemilik serta tabungan darurat',
          '100% dibagikan kepada pelanggan secara acak',
          'Dibiarkan tidak terhitung sama sekali',
        ],
        correctIndex: 1,
        explanation: 'Menyisihkan laba ditahan memungkinkan UMKM memperbesar kapasitas tanpa terus bergantung pada utang baru.',
      },
      {
        question: 'Jika kebutuhan biaya hidup pribadi pemilik Rp 4.000.000/bulan sedangkan laba bersih UMKM baru Rp 3.000.000/bulan, langkah bijak yang harus dilakukan adalah:',
        options: [
          'Mengambil modal bahan baku Rp 1.000.000 diam-diam tiap bulan sampai toko tutup',
          'Menyesuaikan pengeluaran pribadi, menaikkan margin/penjualan, atau mencari tambahan penghasilan tanpa memakan modal kerja usaha',
          'Berhenti mencatat pembelian bahan baku',
          'Meminjam rentenir berbunga harian tinggi untuk konsumsi',
        ],
        correctIndex: 1,
        explanation: 'Mengambil melebihi laba akan menggerus modal usaha; perbaikan harus datang dari efisiensi pribadi dan pertumbuhan omzet sehat.',
      },
    ],
    en: [
      {
        question: 'What is the #1 financial mistake that leaves busy MSMEs chronically short of cash?',
        options: [
          'Tracking monthly net profit',
          'Mixing personal spending directly with store register cash without recording owner salary or drawings',
          'Keeping an emergency reserve in a separate account',
          'Budgeting raw material purchases',
        ],
        correctIndex: 1,
        explanation: 'Unrecorded personal cash withdrawals silently drain working capital.',
      },
      {
        question: 'What is the healthiest way for an MSME founder to pay themselves monthly?',
        options: [
          'Emptying the cash drawer every evening',
          'Setting a modest fixed owner salary within cash capacity and logging extra withdrawals as Drawings',
          'Using supplier credit for family vacations',
          'Never tracking personal draws',
        ],
        correctIndex: 1,
        explanation: 'A disciplined owner salary protects working capital while supporting personal budgeting.',
      },
      {
        question: 'Where should personal and business emergency funds ideally be kept?',
        options: [
          'Locked in illiquid high-risk speculation for 10 years',
          'Safe, liquid accounts separate from daily working cash',
          'Unverified speculative tokens',
          'Unrecorded cash envelopes',
        ],
        correctIndex: 1,
        explanation: 'Emergency savings must remain safe and instantly accessible for equipment repairs or slow months.',
      },
      {
        question: 'How should monthly MSME net profit ideally be allocated for long-term growth?',
        options: [
          '100% spent immediately on lifestyle upgrades',
          'Split between retained earnings (reinvestment), owner compensation, and emergency reserves',
          'Given away randomly',
          'Left uncalculated',
        ],
        correctIndex: 1,
        explanation: 'Reinvesting retained profits fuels organic expansion without unnecessary debt.',
      },
      {
        question: 'If personal living costs are Rp 4,000,000/mo while business net profit is Rp 3,000,000/mo, the wisest step is:',
        options: [
          'Quietly spend Rp 1,000,000 of inventory capital monthly until empty',
          'Trim personal expenses, improve profit margins/volume, and protect business working capital',
          'Stop recording supplier bills',
          'Take high-interest daily loans for lifestyle spending',
        ],
        correctIndex: 1,
        explanation: 'Protecting working capital prevents business collapse while margins grow.',
      },
    ],
    zh: [
      {
        question: '导致很多门店看似生意兴隆却始终缺钱的最常见财务错误是：',
        options: [
          '每月核算净利润',
          '未记录业主薪酬或提款便把收银台营业款混作个人日常花销',
          '设立独立应急备用金账户',
          '提前做原料采购预算',
        ],
        correctIndex: 1,
        explanation: '公私资金混用会悄无声息地消耗营运周转资金并导致账目失真。',
      },
      {
        question: '中小微企业主每月给自己发钱最健康的做法是：',
        options: [
          '每晚打烊直接清空收银机现金',
          '依据现金承载力设定固定业主月薪，额外支取规范记为“业主提款”',
          '拿供应商货款去全家旅游',
          '永远不记个人取款流水',
        ],
        correctIndex: 1,
        explanation: '固定合理薪资既保障个人生活预算，又保护门店周转资金不受侵蚀。',
      },
      {
        question: '企业及个人应急备用金应当存放在怎样的账户中？',
        options: [
          '锁定 10 年无法变现的高风险投机品',
          '安全稳健、流动性强（随时可取）且与日常经营现金隔离的账户',
          '自己完全看不懂的投机项目',
          '塞在抽屉不记账',
        ],
        correctIndex: 1,
        explanation: '应急金的核心要求是安全且能随时变现应对设备维修或淡季波动。',
      },
      {
        question: '为了保持企业持续壮大，月度净利润合理的分配原则是：',
        options: [
          '100% 立即用于个人享乐消费',
          '兼顾留存收益（用于扩大再生产）、业主回报与应急储备',
          '全部随机送人',
          '完全不作核算',
        ],
        correctIndex: 1,
        explanation: '留存部分利润进行内生再投资，可减少对高息举债的依赖。',
      },
      {
        question: '若个人月生活开支需 Rp 4,000,000 而小店月净利仅 Rp 3,000,000，理性做法是：',
        options: [
          '每月悄悄挪用 100 万进货本金直到倒闭',
          '优化个人开支、着力提升毛利与销量，绝不透支门店周转本金',
          '停止记录原料采购账单',
          '借高利贷维持个人消费',
        ],
        correctIndex: 1,
        explanation: '守住经营本金底线，通过提升经营盈利和压缩私人开支实现良性循环。',
      },
    ],
  },
};
