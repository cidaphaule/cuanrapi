import type { BusinessModule } from '../types';

export const MODULES_PART_1: BusinessModule[] = [
  {
    id: 'business-profile-digital-env',
    number: 1,
    imagePath: '/src/assets/images/illus_digital_swot_1797008345816.jpg',
    diagramType: 'swot',
    idContent: {
      title: 'Profil Bisnis & Lingkungan Digital',
      rpsLink: '1. Lingkungan Bisnis Digital yang Dinamis',
      summary:
        'Materi ini membahas fondasi paling awal sebelum usaha berkembang jauh: bagaimana merumuskan identitas bisnis yang kuat, memetakan target pasar secara presisi, memahami evolusi organisasi, menyusun analisis SWOT langkah demi langkah, serta membaca peluang di era bisnis digital.',
      sections: [
        {
          heading: '1. Pengertian & Cara Membuat Identitas Bisnis (Nama, Tagline & Nilai Pelanggan)',
          paragraphs: [
            'Identitas bisnis adalah wajah sekaligus janji utama sebuah usaha kepada calon pembeli. Banyak pelaku UMKM keliru mengira identitas hanya sebatas logo atau nama toko yang terdengar unik. Padahal, identitas bisnis mencakup tiga elemen yang saling terhubung: Nama Usaha, Tagline, dan Proposisi Nilai Pelanggan (Customer Value Proposition), yaitu alasan kuat mengapa pembeli harus memilih produk Anda dibandingkan pesaing.',
            'Untuk merumuskan nilai pelanggan yang tajam, pelaku usaha perlu menjawab dua pertanyaan mendasar: masalah apa yang sedang dihadapi target pasar, dan manfaat spesifik apa yang produk atau jasa Anda selesaikan. Jika Anda menjual kopi kemasan, nilainya bukan sekadar "kopi hitam", melainkan "kopi susu gula aren siap minum tanpa pengawet yang hemat waktu bagi pekerja kantoran".',
          ],
          howToSteps: [
            {
              stepTitle: 'Langkah 1 — Tentukan Target Pasar Spesifik',
              detail:
                'Kelompokkan calon pembeli berdasarkan usia, domisili, daya beli, dan kebiasaan belanja. Hindari menjawab "semua orang" sebagai target pasar.',
            },
            {
              stepTitle: 'Langkah 2 — Pilih Nama Usaha yang Mudah Diucapkan',
              detail:
                'Gunakan 1–2 kata yang singkat, relevan dengan produk, dan cek ketersediaannya di media sosial maupun domain web.',
            },
            {
              stepTitle: 'Langkah 3 — Rangkai Tagline Berbasis Manfaat',
              detail:
                'Buat kalimat pendek maksimal 5–7 kata yang merangkum solusi usaha Anda, misalnya "Pembukuan Rapi, Bisnis UMKM Makin Pasti".',
            },
          ],
          example:
            'Contoh Penerapan: UMKM "Dapur Sehat Nusantara" menyasar pekerja urban usia 23–40 tahun dengan tagline "Makan Siang Rumahan, Higenis & Tepat Waktu". Nilai pelanggannya adalah jaminan kalori terukur dan pengiriman sebelum pukul 12.00.',
        },
        {
          heading: '2. Evolusi Organisasi Usaha',
          paragraphs: [
            'Setiap bisnis kecil mengalami evolusi bentuk pengelolaan seiring bertambahnya pelanggan dan volume transaksi. Pada tahap awal (perintisan), pemilik biasanya merangkap semua peran mulai dari belanja bahan, melayani pembeli, hingga mencatat kas di buku tulis. Kondisi ini wajar di awal, namun menjadi penghambat ketika pesanan meningkat.',
            'Pada tahap pertumbuhan dan digitalisasi, organisasi mulai memecah tanggung jawab menjadi fungsi produksi, pemasaran, layanan pelanggan, dan pembukuan keuangan berbasis sistem agar pemilik bisa mengambil keputusan berdasarkan data akurat, bukan sekadar perkiraan.',
          ],
        },
        {
          heading: '3. Apa Itu Analisis SWOT & Cara Membuatnya Langkah Demi Langkah',
          paragraphs: [
            'Analisis SWOT adalah metode evaluasi strategis untuk memotret kondisi bisnis dari dua sisi: Faktor Internal yang bisa Anda kendalikan sendiri, yaitu Strengths (Kekuatan) dan Weaknesses (Kelemahan), serta Faktor Eksternal yang datang dari luar usaha, yaitu Opportunities (Peluang) dan Threats (Ancaman).',
            'Tujuan membuat analisis SWOT bukan sekadar mengisi empat kotak tabel, melainkan melahirkan strategi nyata: bagaimana memakai Kekuatan untuk menangkap Peluang (strategi SO), serta bagaimana menutup Kelemahan agar terhindar dari Ancaman (strategi WT).',
          ],
          howToSteps: [
            {
              stepTitle: '1. Audit Kekuatan Internal (Strengths)',
              detail:
                'Tuliskan keunggulan nyata usaha Anda saat ini. Contoh: bahan baku lebih segar, lokasi dekat kampus, atau harga 15% lebih efisien.',
            },
            {
              stepTitle: '2. Jujur pada Kelemahan Internal (Weaknesses)',
              detail:
                'Catat hal yang menghambat bisnis dari dalam. Contoh: belum punya pencatatan laba rugi harian, kapasitas produksi masih terbatas, atau promosi belum rutin.',
            },
            {
              stepTitle: '3. Petakan Peluang Pasar (Opportunities)',
              detail:
                'Amati tren luar yang menguntungkan, seperti meningkatnya pengguna QRIS, tren belanja online, atau program pembiayaan KUR UMKM.',
            },
            {
              stepTitle: '4. Antisipasi Ancaman Eksternal (Threats)',
              detail:
                'Identifikasi risiko dari luar seperti kenaikan harga bahan baku musiman, munculnya kompetitor baru, atau perubahan selera konsumen.',
            },
          ],
          example:
            'Strategi Hasil SWOT: Karena kekuatan utama kedai adalah rasa otentik (S) dan peluangnya adalah pesanan kantor via WhatsApp/QRIS (O), kedai meluncurkan paket langganan mingguan khusus perkantoran dan menggunakan Cuanrapi untuk menutup kelemahan pencatatan manual (W).',
        },
        {
          heading: '4. Prospek Lingkungan Bisnis Digital',
          paragraphs: [
            'Lingkungan bisnis digital memungkinkan UMKM bersaing dengan perusahaan besar tanpa harus menyewa ruko di jalan utama. Integrasi kasir digital, pembukuan cloud, pemasaran konten media sosial, dan pembayaran non-tunai membantu pelaku usaha membaca jam paling ramai, produk paling menguntungkan, serta tren arus kas setiap hari.',
          ],
        },
      ],
      keyTakeaway:
        'Bisnis digital yang kuat dimulai dari identitas usaha yang jelas, pemahaman evolusi peran tim, serta penyusunan analisis SWOT yang langsung diterjemahkan menjadi aksi bisnis.',
    },
    enContent: {
      title: 'Business Profile & Digital Environment',
      rpsLink: '1. Dynamic Digital Business Environment',
      summary:
        'A complete guide to crafting an unforgettable business identity, defining target segments, navigating organizational growth stages, building an actionable SWOT analysis step-by-step, and leveraging digital business trends.',
      sections: [
        {
          heading: '1. Understanding & Building Your Business Identity',
          paragraphs: [
            'Your business identity is your brand promise to the market. Beyond a visual logo, it aligns your Business Name, Tagline, and Customer Value Proposition—the exact reason buyers pick you over alternatives.',
            'Strong MSMEs frame value around specific pain points solved: faster turnaround, healthier ingredients, or transparent pricing.',
          ],
          howToSteps: [
            {
              stepTitle: 'Step 1 — Narrow Your Target Audience',
              detail: 'Define age group, neighborhood/region, income bracket, and buying habits instead of targeting "everyone".',
            },
            {
              stepTitle: 'Step 2 — Craft a Memorable Name & Benefit Tagline',
              detail: 'Choose a clear 1–2 word name paired with a short benefit-led tagline under 7 words.',
            },
          ],
          example:
            'Case Study: A local lunch kitchen targets urban office staff with the tagline "Clean Home Cooking Delivered Before Noon", solving time scarcity and nutrition.',
        },
        {
          heading: '2. What is SWOT Analysis & How to Build One',
          paragraphs: [
            'SWOT evaluates internal controllable factors—Strengths (S) and Weaknesses (W)—alongside external market forces—Opportunities (O) and Threats (T).',
            'Instead of stopping at four bullet boxes, convert them into concrete moves: pair Strengths with Opportunities to grow, and shore up Weaknesses to neutralize Threats.',
          ],
          howToSteps: [
            {
              stepTitle: '1. List Internal Strengths',
              detail: 'Document genuine advantages such as loyal repeat buyers, proprietary recipes, or prime location.',
            },
            {
              stepTitle: '2. Audit Internal Weaknesses',
              detail: 'Identify bottlenecks honestly—manual cashbooks, slow order packing, or narrow working capital.',
            },
            {
              stepTitle: '3. Scan External Opportunities & Threats',
              detail: 'Spot growth catalysts (QRIS adoption, social commerce) and external risks (ingredient inflation, price wars).',
            },
          ],
          example:
            'Action Plan: Pair a popular beverage recipe (S) with corporate catering demand (O) while adopting digital accounting (fixing W) to protect margins.',
        },
        {
          heading: '3. Organizational Evolution & Digital Prospects',
          paragraphs: [
            'MSMEs mature from solo founder operations into specialized functions (production, marketing, bookkeeping). Digital systems keep daily cash flow transparent as order volume scales.',
          ],
        },
      ],
      keyTakeaway:
        'Clear brand identity paired with a step-by-step SWOT action plan prepares MSMEs to thrive in digital markets.',
    },
    zhContent: {
      title: '企业画像与数字商业环境',
      rpsLink: '1. 动态数字商业环境',
      summary:
        '系统讲解如何塑造企业核心身份、精准定位目标客群、理解组织演进阶段，并手把手学会编制可落地的 SWOT 战略分析。',
      sections: [
        {
          heading: '1. 什么是企业身份及如何打造品牌核心价值',
          paragraphs: [
            '企业身份不仅仅是商标设计，而是由企业名称、品牌口号与核心客户价值主张构成的完整承诺，清晰回答“客户为什么选择你而非竞争对手”。',
          ],
          howToSteps: [
            {
              stepTitle: '第1步：锁定细分客群',
              detail: '按年龄、区域与消费习惯精准界定目标人群，避免泛泛面向“所有人”。',
            },
            {
              stepTitle: '第2步：提炼简明口号',
              detail: '用简洁有力的语言概括核心利益，如“极速记账，稳健经营”。',
            },
          ],
          example: '案例：社区健康便当品牌主打“午间12点前准时送达的家庭营养餐”，精准解决上班族时间痛点。',
        },
        {
          heading: '2. 什么是 SWOT 分析及制作步骤',
          paragraphs: [
            'SWOT 从内部可控因素（优势 S、劣势 W）与外部环境因素（机遇 O、威胁 T）全面评估企业现状，核心价值在于将四象限转化为具体经营行动。',
          ],
          howToSteps: [
            {
              stepTitle: '1. 盘点内部优势与劣势',
              detail: '客观列出产品口碑优势与手工记账、产能有限等内部短板。',
            },
            {
              stepTitle: '2. 扫描外部机遇与威胁',
              detail: '把握移动支付与社交电商机遇，同时提前防范原料涨价与同质竞争风险。',
            },
          ],
        },
      ],
      keyTakeaway:
        '清晰的品牌价值主张配合可执行的 SWOT 行动计划，是数字时代中小微企业立于不败之地的起点。',
    },
  },
  {
    id: 'economic-market-analysis',
    number: 2,
    imagePath: '/src/assets/images/illus_global_economics_1797008344679.jpg',
    diagramType: 'supply_demand',
    idContent: {
      title: 'Analisis Ekonomi & Pasar',
      rpsLink: '2. Bagaimana Ekonomi Mempengaruhi Bisnis Digital',
      summary:
        'Memahami bagaimana hukum ekonomi bekerja di balik harga barang dan daya beli pelanggan, membedakan ekonomi mikro dan makro, melakukan simulasi permintaan-penawaran, membandingkan sistem ekonomi, serta membaca indikator ekonomi untuk keputusan bisnis.',
      sections: [
        {
          heading: '1. Ekonomi Mikro vs. Ekonomi Makro dalam Keseharian Usaha',
          paragraphs: [
            'Ekonomi Mikro mempelajari keputusan di tingkat pelaku usaha individu dan rumah tangga—misalnya mengapa pelanggan berpindah merek saat harga naik Rp 2.000, bagaimana menentukan harga jual optimal, dan berapa banyak bahan baku yang perlu dibeli agar biaya per unit paling hemat.',
            'Sebaliknya, Ekonomi Makro melihat gambaran besar perekonomian suatu negara secara keseluruhan, seperti pertumbuhan ekonomi (PDB), tingkat inflasi nasional, suku bunga bank sentral, serta angka pengangguran yang menentukan daya beli masyarakat.',
          ],
        },
        {
          heading: '2. Simulasi Permintaan, Penawaran & Titik Ekuilibrium',
          paragraphs: [
            'Permintaan (Demand) menggambarkan kesediaan konsumen membeli produk pada berbagai tingkat harga. Secara umum, jika harga naik, jumlah permintaan akan turun karena pembeli mencari alternatif lebih murah. Penawaran (Supply) menggambarkan jumlah barang yang bersedia dijual produsen; semakin tinggi harga jual di pasar, semakin terdorong produsen memproduksi lebih banyak.',
            'Titik temu antara kurva permintaan dan penawaran disebut Titik Ekuilibrium (harga keseimbangan), di mana stok yang diproduksi habis terjual pada harga yang diterima pembeli maupun menguntungkan penjual.',
          ],
          example:
            'Simulasi UMKM: Jika kedai menjual bakso Rp 25.000/porsi, hanya 30 orang membeli (surplus stok). Jika diturunkan ke Rp 18.000/porsi, 90 orang mau membeli dan seluruh 90 porsi habis terjual—di titik inilah ekuilibrium tercapai.',
        },
        {
          heading: '3. Perbandingan Sistem Ekonomi & Indikator Keputusan Bisnis',
          paragraphs: [
            'Di dunia dikenal tiga sistem ekonomi utama: Sistem Ekonomi Pasar Bebas (harga ditentukan murni mekanisme pasar), Sistem Ekonomi Terencana/Komando (negara mengatur produksi dan harga), serta Sistem Ekonomi Campuran (seperti Indonesia, di mana usaha swasta bebas bersaing namun negara hadir lewat regulasi upah minimum, subsidi KUR UMKM, dan perlindungan konsumen).',
            'Saat membaca indikator ekonomi, perhatikan tiga sinyal utama: (1) Inflasi naik berarti biaya bahan baku meningkat, sehingga usaha perlu kontrak pasokan atau paket bundling; (2) Suku Bunga Kredit naik berarti biaya cicilan pinjaman mahal, sehingga lebih aman menahan utang baru; (3) Daya Beli melambat berarti fokuskan promosi pada produk kebutuhan pokok bernilai ekonomis.',
          ],
        },
      ],
      keyTakeaway:
        'Pelaku UMKM yang memahami keseimbangan permintaan-penawaran dan sinyal inflasi maupun suku bunga dapat menentukan harga jual dan jadwal ekspansi jauh lebih tepat.',
    },
    enContent: {
      title: 'Economic & Market Analysis',
      rpsLink: '2. How Economics Shapes Digital Business',
      summary:
        'Understanding how microeconomics and macroeconomics drive customer purchasing power, simulating supply-demand equilibrium, comparing economic systems, and reading economic indicators.',
      sections: [
        {
          heading: '1. Microeconomics vs. Macroeconomics',
          paragraphs: [
            'Microeconomics examines individual business and buyer choices: price sensitivity, unit production costs, and local competition. Macroeconomics tracks national aggregates—GDP growth, inflation, interest rates, and employment.',
          ],
        },
        {
          heading: '2. Supply, Demand & Market Equilibrium',
          paragraphs: [
            'Demand slopes downward (higher price lowers quantity demanded), while Supply slopes upward (higher price incentivizes more output). Market Equilibrium occurs where both curves intersect, clearing inventory smoothly without shortages or unsold waste.',
          ],
          example:
            'Pricing Simulation: Pricing a lunch bowl at Rp 35,000 leaves half the batch unsold, whereas Rp 24,000 clears all 80 bowls profitably.',
        },
        {
          heading: '3. Economic Systems & Business Indicators',
          paragraphs: [
            'Free markets prioritize competition, planned economies centralize allocation, and mixed economies balance private entrepreneurship with MSME credit subsidies and fair labor rules. Watch inflation (lock supplier contracts early) and interest rates (favor organic cash flow when borrowing costs climb).',
          ],
        },
      ],
      keyTakeaway:
        'Reading equilibrium pricing alongside inflation and interest-rate signals prevents costly inventory and expansion mistakes.',
    },
    zhContent: {
      title: '经济与市场分析',
      rpsLink: '2. 经济环境如何影响数字商业',
      summary:
        '深入理解微观与宏观经济学如何影响客户购买力、供需均衡模拟、不同经济体制差异以及宏观指标在定价与扩张中的应用。',
      sections: [
        {
          heading: '1. 微观经济与宏观经济',
          paragraphs: [
            '微观经济聚焦企业个体定价、成本控制与消费者弹性；宏观经济则监测 GDP、通货膨胀率、基准利率与就业水平。',
          ],
        },
        {
          heading: '2. 供需模拟与市场均衡',
          paragraphs: [
            '价格过高导致滞销，价格过低压缩利润。供需曲线交点即为市场均衡价格，实现库存高效出清与合理盈利。',
          ],
          example: '模拟案例：盒饭定价 35,000 印尼盾仅售出 30 份，调整为 24,000 印尼盾后 80 份全部售罄且总利润更高。',
        },
        {
          heading: '3. 经济体制对比与指标决策',
          paragraphs: [
            '混合经济兼顾市场活力与小微扶持政策。面对高通胀应提前锁定原料价；面对高利率应优先依托自有现金流稳健经营。',
          ],
        },
      ],
      keyTakeaway:
        '把供需均衡和通胀、利率指标纳入日常经营分析，才能做到科学定价与稳健扩张。',
    },
  },
  {
    id: 'global-market-strategy',
    number: 3,
    imagePath: 'svg:global-trade',
    diagramType: 'global_trade',
    idContent: {
      title: 'Strategi Pasar Global',
      rpsLink: '3. Bisnis Digital di Tingkat Pasar Global',
      summary:
        'Menjelaskan peluang perdagangan internasional bagi UMKM Indonesia, perbedaan keunggulan absolut dan komparatif, cara membaca neraca perdagangan, bentuk perlindungan pasar, hingga langkah praktis menembus pasar ekspor.',
      sections: [
        {
          heading: '1. Peluang Perdagangan Global, Keunggulan Absolut & Komparatif',
          paragraphs: [
            'Berkat internet dan logistik lintas negara, produk UMKM kini tidak lagi hanya bersaing di tingkat kecamatan. Produk khas Indonesia seperti kopi spesialti, kerajinan rotan, cokelat artisan, hingga busana modest fashion memiliki permintaan tinggi di mancanegara.',
            'Keunggulan Absolut terjadi ketika suatu negara atau produsen mampu membuat barang dengan biaya dan waktu lebih hemat dibanding pihak lain. Sementara itu, Keunggulan Komparatif berfokus pada spesialisasi produk yang memiliki biaya peluang (opportunity cost) paling rendah—artinya walau sebuah negara tidak paling murah di semua sektor, fokus pada komoditas unggulan khas daerah tetap membuat perdagangan saling menguntungkan.',
          ],
        },
        {
          heading: '2. Memahami Neraca Perdagangan & Kebijakan Perlindungan Pasar',
          paragraphs: [
            'Neraca Perdagangan (Balance of Trade) adalah selisih antara total nilai ekspor dan impor suatu negara dalam periode tertentu. Jika nilai ekspor lebih besar daripada impor, terjadi Surplus Perdagangan yang memperkuat cadangan devisa. Jika impor lebih tinggi, terjadi Defisit Perdagangan.',
            'Dalam perdagangan global, negara tujuan sering menerapkan perlindungan pasar (proteksionisme) seperti tarif bea masuk, kuota batas jumlah barang, serta standar mutu ketat (sertifikasi keamanan pangan, sertifikasi halal, atau label asal barang). Memenuhi standar ini sejak awal menjadi syarat wajib agar produk UMKM tidak tertahan di bea cukai.',
          ],
          example:
            'Contoh: Produsen keripik tempe asal Malang menyesuaikan kemasan kedap udara berstandar ekspor dan mengurus sertifikat keamanan pangan sebelum masuk marketplace B2B di Singapura dan Jepang.',
        },
        {
          heading: '3. Langkah Praktis Penetrasi Pasar Global',
          paragraphs: [
            'Penetrasi pasar global sebaiknya dilakukan bertahap agar risiko modal tetap terkendali. Mulailah dari riset permintaan negara tujuan, pilih jalur ekspor tidak langsung melalui agregator/trading house atau platform e-commerce lintas batas, lalu tingkatkan ke kemitraan distributor lokal di negara tujuan setelah volume stabil.',
          ],
        },
      ],
      keyTakeaway:
        'Keunggulan komparatif produk lokal yang dipadukan dengan kepatuhan standar mutu ekspor membuka pintu pasar global bagi UMKM secara aman.',
    },
    enContent: {
      title: 'Global Market Strategy',
      rpsLink: '3. Digital Business in the Global Marketplace',
      summary:
        'Exploring global trade access for MSMEs, absolute vs. comparative advantage, balance of trade interpretation, trade protection barriers, and phased international expansion.',
      sections: [
        {
          heading: '1. Global Opportunities, Absolute & Comparative Advantage',
          paragraphs: [
            'Cross-border commerce lets specialty MSMEs export local strengths—artisan coffee, rattan crafts, and modest fashion—worldwide. Absolute advantage measures raw output efficiency, while comparative advantage focuses on goods with the lowest opportunity cost.',
          ],
        },
        {
          heading: '2. Balance of Trade & Market Protection',
          paragraphs: [
            'Balance of Trade equals Exports minus Imports (surplus when exports exceed imports). Exporters must navigate tariffs, quotas, and strict customs standards such as food safety and origin certifications.',
          ],
          example:
            'Example: A regional snack maker upgrades to nitrogen-flushed export packaging and food-safety certification before selling into Singapore.',
        },
        {
          heading: '3. Phased Global Entry',
          paragraphs: [
            'Start lean through export aggregators or cross-border B2B marketplaces before signing regional distributor contracts.',
          ],
        },
      ],
      keyTakeaway:
        'Combining local comparative advantage with export compliance unlocks sustainable cross-border revenue.',
    },
    zhContent: {
      title: '全球市场战略',
      rpsLink: '3. 全球市场中的数字商业',
      summary:
        '解析中小微企业跨境贸易机遇、绝对优势与比较优势、贸易差额含义、贸易壁垒与分阶段海外市场进入策略。',
      sections: [
        {
          heading: '1. 全球贸易机遇与比较优势',
          paragraphs: [
            '绝对优势强调生产效率领先，而比较优势强调专注机会成本最低的本土特色产品（如精品咖啡、藤编家居），使中小企业也能在全球分工中获益。',
          ],
        },
        {
          heading: '2. 贸易平衡与合规壁垒',
          paragraphs: [
            '贸易差额 = 出口额 − 进口额。出海企业需提前了解目的国关税、配额及食品安全、原产地等准入认证。',
          ],
          example: '案例：地方食品品牌升级真空防潮包装并取得合规检测后，顺利入驻新加坡与日本跨境平台。',
        },
        {
          heading: '3. 渐进式出海路径',
          paragraphs: [
            '初期可借助外贸代理或跨境 B2B 平台试水，订单稳定后再对接海外本地经销商。',
          ],
        },
      ],
      keyTakeaway:
        '立足本土比较优势并严守海外合规标准，是中小微企业稳步拓展全球市场的关键。',
    },
  },
  {
    id: 'ethics-csr-stakeholders',
    number: 4,
    imagePath: '/src/assets/images/illus_ethics_csr_green_1797481755142.jpg',
    diagramType: 'sdg_stakeholders',
    idContent: {
      title: 'Etika Bisnis, CSR & Pemangku Kepentingan',
      rpsLink: '4. Perilaku Etis dan Tanggung Jawab Sosial',
      summary:
        'Memahami bagaimana menyusun kode etik usaha, cara mengambil keputusan saat menghadapi dilema etika, memetakan seluruh pemangku kepentingan, serta merancang program CSR yang berdampak nyata bagi SDG 8 dan SDG 12.',
      sections: [
        {
          heading: '1. Kode Etik Usaha & Menyelesaikan Dilema Etika',
          paragraphs: [
            'Kode etik bisnis adalah pedoman tertulis mengenai sikap jujur dan adil dalam menjalankan usaha: tidak mengurangi takaran timbangan, mencantumkan bahan baku dengan jujur, menjaga kerahasiaan data kontak pelanggan, serta membayar upah staf tepat waktu.',
            'Dilema etika muncul ketika pilihan yang secara finansial menguntungkan dalam jangka pendek bertabrakan dengan nilai moral. Mengambil keputusan etis memang terkadang menahan keuntungan sesaat, tetapi menjaga reputasi dan kepercayaan pembeli jangka panjang.',
          ],
          example:
            'Dilema Nyata: Pemasok menawarkan minyak goreng curah daur ulang setengah harga. Pemilik yang beretika menolak demi kesehatan konsumen dan menjaga kepercayaan merek.',
        },
        {
          heading: '2. Pemetaan Pemangku Kepentingan (Stakeholders)',
          paragraphs: [
            'Stakeholder adalah seluruh pihak yang memengaruhi atau dipengaruhi oleh operasional bisnis Anda. Kelompok internal meliputi pemilik modal dan karyawan; kelompok eksternal meliputi pelanggan, pemasok bahan, tetangga sekitar lokasi usaha, pemerintah/regulator, serta lembaga keuangan.',
          ],
        },
        {
          heading: '3. Program CSR UMKM & Kaitan SDG 8 dan SDG 12',
          paragraphs: [
            'Tanggung Jawab Sosial Perusahaan (CSR) bukan hanya milik korporasi besar. UMKM dapat menerapkannya secara realistis dengan menyelaraskan program pada dua Tujuan Pembangunan Berkelanjutan (SDGs): SDG 8 (Pekerjaan Layak & Pertumbuhan Ekonomi) melalui upah adil dan pelatihan kerja bagi pemuda sekitar, serta SDG 12 (Konsumsi & Produksi Bertanggung Jawab) melalui pengurangan kemasan plastik sekali pakai dan pengolahan limbah.',
            'Agar tidak sekadar slogan, ukur dampaknya lewat indikator jelas seperti persentase penggunaan kemasan ramah lingkungan, kilogram limbah produksi yang didaur ulang per bulan, serta jumlah jam pelatihan staf setiap tahun.',
          ],
        },
      ],
      keyTakeaway:
        'Keputusan bisnis yang etis dan CSR terukur sesuai SDG 8 dan 12 menciptakan reputasi kuat yang sulit ditiru pesaing.',
    },
    enContent: {
      title: 'Business Ethics, CSR & Stakeholders',
      rpsLink: '4. Ethical Behavior and Social Responsibility',
      summary:
        'Establishing an MSME code of ethics, navigating ethical dilemmas, mapping internal and external stakeholders, and designing measurable CSR programs tied to SDG 8 and SDG 12.',
      sections: [
        {
          heading: '1. Code of Ethics & Ethical Decision Making',
          paragraphs: [
            'A clear code of ethics guarantees honest weights, transparent ingredient labels, customer data privacy, and timely payroll. Ethical choices protect long-term brand trust even when short-term shortcuts look tempting.',
          ],
        },
        {
          heading: '2. Stakeholder Mapping & UN SDG 8 / SDG 12',
          paragraphs: [
            'Balance responsibilities toward employees, suppliers, customers, local neighbors, and regulators. Align CSR with SDG 8 (fair wages, safe work, local skill training) and SDG 12 (packaging reduction, waste recycling), measured via monthly waste-diverted kg and eco-packaging %.',
          ],
        },
      ],
      keyTakeaway:
        'Measurable ethics and sustainability aligned with SDG 8 and 12 convert social trust into durable customer loyalty.',
    },
    zhContent: {
      title: '商业伦理、社会责任与利益相关者',
      rpsLink: '4. 道德行为与社会责任',
      summary:
        '建立企业道德规范、应对伦理两难抉择、梳理利益相关者，并围绕联合国 SDG 8 与 SDG 12 设计可量化的 CSR 行动。',
      sections: [
        {
          heading: '1. 商业道德准则与两难抉择',
          paragraphs: [
            '诚信经营涵盖足斤足两、如实标识成分、保护客户隐私与按时发薪。面对短期低价劣质诱惑时坚守底线，才能赢得长期复购。',
          ],
        },
        {
          heading: '2. 利益相关者与 SDG 8 / SDG 12 落地',
          paragraphs: [
            '平衡员工、供应商、顾客与社区诉求：通过体面薪酬与技能培训落实 SDG 8，通过减塑包装与余料回收落实 SDG 12，并用月度减废公斤数等指标跟踪成效。',
          ],
        },
      ],
      keyTakeaway:
        '坚持商业伦理并量化践行 SDG 8 与 SDG 12，能够建立竞争对手难以复制的品牌信誉。',
    },
  },
  {
    id: 'entrepreneurship-legal-form',
    number: 5,
    imagePath: '/src/assets/images/illus_legal_entrepreneur_1797481757493.jpg',
    diagramType: 'legal_forms',
    idContent: {
      title: 'Kewirausahaan & Bentuk Hukum Usaha',
      rpsLink: '5. Kewirausahaan untuk Memulai Bisnis Kecil',
      summary:
        'Panduan lengkap menggali ide bisnis layak jual, tahapan mendirikan usaha dari nol, perbandingan aspek hukum dan finansial tiap bentuk badan usaha, serta rencana pengembangan bisnis kecil.',
      sections: [
        {
          heading: '1. Dari Ide Bisnis ke Pendirian Usaha',
          paragraphs: [
            'Ide usaha yang baik lahir dari masalah nyata di sekitar kita. Sebelum mengeluarkan modal besar, lakukan validasi dengan membuat produk uji coba (Minimum Viable Product), hitung Break-Even Point (titik impas), dan urus Nomor Induk Berusaha (NIB) secara daring agar usaha resmi diakui.',
          ],
          howToSteps: [
            {
              stepTitle: 'Tahap 1 — Riset Masalah & Uji Produk Kecil',
              detail: 'Jual batch pertama ke 15–30 calon pelanggan untuk mengecek kesediaan membayar.',
            },
            {
              stepTitle: 'Tahap 2 — Hitung Modal & Urus Perizinan NIB',
              detail: 'Pisahkan rekening bank khusus usaha dan daftarkan NIB/NPWP usaha.',
            },
          ],
        },
        {
          heading: '2. Memilih Bentuk Badan Hukum: Aspek Hukum & Finansial',
          paragraphs: [
            'Usaha Perseorangan paling cepat dan murah dijalankan, tetapi memiliki tanggung jawab tidak terbatas—artinya jika usaha mengalami gagal bayar utang, harta pribadi pemilik dapat ikut ditagih.',
            'CV (Persekutuan Komanditer) cocok ketika ada sekutu aktif (pengelola operasional) dan sekutu pasif (penanam modal). Sementara itu, PT Perorangan atau PT Biasa menciptakan pemisahan tegas antara kekayaan pribadi dan aset perusahaan (tanggung jawab terbatas pada modal disetor), sehingga jauh lebih dipercaya bank maupun mitra B2B besar. Koperasi menjadi opsi ideal jika usaha dibangun berbasis keanggotaan bersama.',
          ],
          example:
            'Contoh: Pemilik katering rumahan yang mulai menerima pesanan rutin korporasi beralih dari Usaha Perseorangan ke PT Perorangan agar bisa menerbitkan faktur resmi dan melindungi aset rumah pribadi.',
        },
        {
          heading: '3. Tantangan Awal & Rencana Pengembangan',
          paragraphs: [
            'Tantangan tersering bisnis baru adalah kehabisan kas akibat piutang menumpuk dan mencampur uang pribadi dengan kas toko. Rencana pengembangan harus memuat target cadangan kas minimal 3 bulan biaya tetap sebelum membuka cabang baru.',
          ],
        },
      ],
      keyTakeaway:
        'Legalitas dan bentuk badan hukum yang tepat sejak dini melindungi aset keluarga sekaligus membuka pintu pendanaan perbankan.',
    },
    enContent: {
      title: 'Entrepreneurship & Legal Form',
      rpsLink: '5. Entrepreneurship for Starting a Small Business',
      summary:
        'Validating business ideas, step-by-step startup launch, comparing legal entities across liability and finance, and building resilient expansion plans.',
      sections: [
        {
          heading: '1. Idea Validation & Launch Steps',
          paragraphs: [
            'Test demand with a lean MVP before committing heavy capital, calculate break-even volume, and register official business licensing (NIB) with a separate business bank account.',
          ],
        },
        {
          heading: '2. Comparing Legal Forms',
          paragraphs: [
            'Sole Proprietorships are effortless to start but carry unlimited personal liability. Partnerships (CV) pair active operators with silent investors. Limited Liability Companies (PT / PT Perorangan) shield personal wealth and unlock institutional contracts and bank credit.',
          ],
        },
      ],
      keyTakeaway:
        'Selecting the right legal structure safeguards personal assets and accelerates access to formal financing.',
    },
    zhContent: {
      title: '创业与企业法律形式',
      rpsLink: '5. 创办小型企业的创业管理',
      summary:
        '从商业创意验证、创业设立流程到不同企业法律主体的责任边界与融资差异，助力小微企业稳健起步。',
      sections: [
        {
          heading: '1. 创意验证与合规设立',
          paragraphs: [
            '先通过小批量试销验证市场需求与盈亏平衡点，随后申请企业登记编号 (NIB) 并开设独立企业账户。',
          ],
        },
        {
          heading: '2. 企业法律形式与风险隔离',
          paragraphs: [
            '个体户设立简单但承担无限责任；合伙企业 (CV) 适合分工出资；一人或标准有限责任公司 (PT) 可实现个人资产与企业债务隔离，更易赢得大客户与银行授信。',
          ],
        },
      ],
      keyTakeaway:
        '尽早选定合适的法律实体并严格隔离公私资金，是企业长期安全发展的保护伞。',
    },
  },
  {
    id: 'management-organization',
    number: 6,
    imagePath: '/src/assets/images/illus_leadership_team_1797008344775.jpg',
    diagramType: 'poac',
    idContent: {
      title: 'Manajemen & Struktur Organisasi',
      rpsLink: '6. Manajemen: Fungsi dan Gaya',
      summary:
        'Menjelaskan cara merumuskan visi, misi, struktur organisasi serta deskripsi tugas yang jelas, menerapkan siklus fungsi POAC dalam operasional UMKM, serta memilih gaya manajerial berbasis teori perilaku.',
      sections: [
        {
          heading: '1. Visi, Misi, Struktur Organisasi & Deskripsi Tugas',
          paragraphs: [
            'Visi adalah cita-cita jangka panjang ke mana perusahaan hendak dibawa dalam 3–5 tahun ke depan, sedangkan Misi adalah langkah nyata sehari-hari untuk mewujudkan visi tersebut. Tanpa visi dan misi, tim bekerja tanpa arah prioritas.',
            'Struktur organisasi dan deskripsi tugas (job description) memastikan setiap staf mengetahui tugas utama, wewenang kas, serta kepada siapa harus melapor—misalnya memisahkan peran Kasir/Admin Keuangan dari Bagian Produksi agar pengawasan stok berjalan objektif.',
          ],
        },
        {
          heading: '2. Penerapan Fungsi POAC Langkah Demi Langkah',
          paragraphs: [
            'Manajemen modern bertumpu pada empat fungsi berurutan yang disebut POAC: Planning (Perencanaan), Organizing (Pengorganisasian), Actuating (Pengarahan), dan Controlling (Pengendalian). Keempat fungsi ini dapat langsung diterapkan pada usaha berskala kecil sekalipun.',
          ],
          howToSteps: [
            {
              stepTitle: 'P — Planning (Perencanaan)',
              detail: 'Tetapkan target penjualan bulanan, jadwal belanja bahan baku, dan batas anggaran promosi.',
            },
            {
              stepTitle: 'O — Organizing (Pengorganisasian)',
              detail: 'Susun jadwal shift kerja dan bagi kewenangan akses kas serta gudang.',
            },
            {
              stepTitle: 'A — Actuating (Pengarahan)',
              detail: 'Lakukan briefing singkat sebelum buka toko dan latih staf mengikuti SOP layanan.',
            },
            {
              stepTitle: 'C — Controlling (Pengendalian)',
              detail: 'Lakukan tutup kas harian di Cuanrapi, cocokkan stok fisik dengan laporan, dan evaluasi deviasi target.',
            },
          ],
        },
        {
          heading: '3. Gaya Manajerial & Teori Perilaku Manusia',
          paragraphs: [
            'Menurut Teori X dan Y Douglas McGregor, manajer yang menganggap karyawan malas cenderung memakai gaya otoriter kaku (Teori X), sedangkan manajer yang percaya staf mau berkembang jika diberi kejelasan tujuan akan menerapkan gaya partisipatif dan delegatif (Teori Y) yang menumbuhkan inisiatif kerja.',
          ],
        },
      ],
      keyTakeaway:
        'Penerapan POAC yang disiplin mengubah usaha yang bergantung pada pemilik menjadi sistem organisasi yang rapi dan siap bertumbuh.',
    },
    enContent: {
      title: 'Management & Organization',
      rpsLink: '6. Management: Functions and Styles',
      summary:
        'Defining vision, mission, organizational roles, step-by-step POAC management routines, and adaptive managerial styles grounded in behavioral theory.',
      sections: [
        {
          heading: '1. Vision, Mission & Organizational Clarity',
          paragraphs: [
            'Vision sets the long-term north star while Mission defines daily execution standards. Clear job descriptions prevent overlap between cashiering, inventory, and production.',
          ],
        },
        {
          heading: '2. Executing the POAC Cycle',
          paragraphs: [
            'Planning sets monthly revenue and budget targets; Organizing assigns shifts and authority; Actuating aligns daily execution via briefings; Controlling reconciles daily cash and inventory.',
          ],
        },
      ],
      keyTakeaway:
        'Consistent POAC management transforms founder-dependent businesses into scalable teams.',
    },
    zhContent: {
      title: '管理职能与组织架构',
      rpsLink: '6. 管理学：职能与风格',
      summary:
        '系统阐述愿景使命制定、清晰岗位分工、POAC 四步管理闭环以及结合行为理论的灵活管理风格。',
      sections: [
        {
          heading: '1. 愿景、使命与岗位分工',
          paragraphs: [
            '愿景指明长期方向，使命规范日常行动；将收银记账、生产备货与销售岗位分离，能显著减少内耗与账目漏洞。',
          ],
        },
        {
          heading: '2. POAC 管理循环落地',
          paragraphs: [
            '计划设定营收预算，组织明确排班权限，领导做好日常培训与沟通，控制紧盯每日现金盘点与库存核对。',
          ],
        },
      ],
      keyTakeaway:
        '坚持 POAC 管理循环，是小微团队走向规范化与规模化的必经之路。',
    },
  },
  {
    id: 'leadership-motivation',
    number: 7,
    imagePath: '/src/assets/images/hero_umkm_atelier_1797009335544.jpg',
    diagramType: 'motivation',
    idContent: {
      title: 'Kepemimpinan & Motivasi Tim',
      rpsLink: '7. Kepemimpinan dan Motivasi',
      summary:
        'Membedah perbedaan peran manajer dan pemimpin, kualitas serta gaya kepemimpinan pilihan untuk UMKM, serta teknik menerapkan teori motivasi Maslow dan Herzberg agar kinerja tim konsisten meningkat.',
      sections: [
        {
          heading: '1. Perbedaan Manajer vs. Pemimpin',
          paragraphs: [
            'Manajer memastikan roda operasional berjalan sesuai aturan: jadwal buka tepat waktu, stok tercatat, dan biaya tidak bocor. Pemimpin melakukan langkah lebih jauh: memberi teladan integritas, menyatukan semangat tim saat omzet sedang lesu, dan membimbing staf agar berani mengambil tanggung jawab.',
            'Pemilik UMKM yang unggul mampu memadukan keduanya—tertib secara manajerial, namun hangat dan inspiratif sebagai pemimpin.',
          ],
        },
        {
          heading: '2. Kualitas & Gaya Kepemimpinan yang Tepat',
          paragraphs: [
            'Kualitas kepemimpinan yang paling dihargai tim meliputi konsistensi ucapan dengan tindakan, keterbukaan menerima masukan lapangan dari kasir atau staf produksi, serta ketegasan saat menegakkan standar mutu. Gaya kepemimpinan transformasional dan coaching sangat cocok bagi tim kecil karena membangun rasa memiliki terhadap kemajuan usaha.',
          ],
        },
        {
          heading: '3. Penerapan Teori Motivasi untuk Kinerja Tim',
          paragraphs: [
            'Teori Hierarki Kebutuhan Maslow mengingatkan bahwa karyawan sulit termotivasi oleh pujian semata bila kebutuhan dasarnya (gaji layak dan tepat waktu serta rasa aman kerja) belum terpenuhi.',
            'Selanjutnya, Teori Dua Faktor Herzberg membedakan Faktor Higienis (gaji pokok, kebersihan ruang kerja, hubungan harmonis—jika buruk membuat kecewa) dan Faktor Motivator (penghargaan prestasi, bonus target penjualan, peluang belajar skill baru—yang benar-benar mendorong semangat berprestasi).',
          ],
          example:
            'Contoh Nyata: Selain gaji pokok tepat waktu setiap tanggal 1 (faktor higienis), pemilik toko memberikan bonus tim 2% apabila target omzet bulanan tercapai dan kesalahan input kasir nol (faktor motivator).',
        },
      ],
      keyTakeaway:
        'Karyawan yang loyal lahir ketika ketertiban sistem manajerial berjalan seiring dengan pemenuhan kebutuhan dasar dan penghargaan atas prestasi.',
    },
    enContent: {
      title: 'Leadership & Motivation',
      rpsLink: '7. Leadership and Motivation',
      summary:
        'Contrasting managers and leaders, selecting high-trust leadership styles, and applying Maslow and Herzberg motivation frameworks in daily MSME operations.',
      sections: [
        {
          heading: '1. Manager vs. Leader',
          paragraphs: [
            'Managers uphold SOPs, budgets, and schedules; Leaders inspire resilience, model financial integrity, and coach staff to grow.',
          ],
        },
        {
          heading: '2. Motivation Theories in Practice',
          paragraphs: [
            'Ensure Herzberg hygiene factors (on-time fair base pay, safe workspace) are solid before expecting high performance from motivators (KPI bonuses, public recognition, skill growth).',
          ],
        },
      ],
      keyTakeaway:
        'Combining disciplined operations with empathetic coaching and KPI recognition retains top MSME talent.',
    },
    zhContent: {
      title: '领导力与团队激励',
      rpsLink: '7. 领导力与激励机制',
      summary:
        '区分管理者与领导者的角色定位，培养高信任领导特质，并运用马斯洛与赫茨伯格理论激发团队持续高绩效。',
      sections: [
        {
          heading: '1. 管理者与领导者的协同',
          paragraphs: [
            '管理者抓制度与成本执行，领导者聚人心、定方向；优秀的小微企业主需兼顾刚性规范与柔性引导。',
          ],
        },
        {
          heading: '2. 激励理论实战应用',
          paragraphs: [
            '先夯实准时发薪与安全环境等保健因素，再配合业绩提成、月度表彰与技能培训等激励因素，能显著降低员工流失率。',
          ],
        },
      ],
      keyTakeaway:
        '公平保障为基础、正向激励为引擎，方能打造高凝聚力小微团队。',
    },
  },
];
