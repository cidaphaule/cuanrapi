import type {
  GeneratedQuestionItem,
  Language,
  QuestionDifficulty,
  QuestionType,
  QuizQuestion,
} from '../types';
import { MODULE_CURATED_QUIZZES } from './curatedQuestionsPart1';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function getCuratedModuleQuiz(
  moduleId: string,
  language: Language,
  difficulty: 'easy' | 'medium' | 'hard'
): QuizQuestion[] {
  const bank = MODULE_CURATED_QUIZZES[moduleId] ?? MODULE_CURATED_QUIZZES['mod-01-lingkungan-eksternal'];
  const langSet = language === 'en' ? bank.en : language === 'zh' ? bank.zh : bank.id;

  // Order subtly tailored to difficulty and shuffled cleanly on replay
  if (difficulty === 'easy') {
    return shuffleArray(langSet.slice(0, 5));
  }
  if (difficulty === 'hard') {
    return shuffleArray([...langSet].reverse());
  }
  return shuffleArray(langSet);
}

interface CuratedTopicPool {
  keywords: string[];
  mc: Omit<GeneratedQuestionItem, 'id'>[];
  shortAnswer: Omit<GeneratedQuestionItem, 'id'>[];
  caseStudy: Omit<GeneratedQuestionItem, 'id'>[];
}

const TOPIC_POOLS: Record<string, CuratedTopicPool> = {
  swot: {
    keywords: ['swot', 'tows', 'lingkungan', 'eksternal', 'internal', 'kekuatan', 'peluang'],
    mc: [
      {
        question: 'Dalam matriks analisis SWOT UMKM, dua komponen yang berasal dari faktor internal (dalam kendali pemilik) adalah:',
        options: [
          'Opportunities dan Threats',
          'Strengths dan Weaknesses',
          'Regulasi Pajak dan Suku Bunga',
          'Tren Konsumen dan Inflasi',
        ],
        correctIndex: 1,
        answerKey: 'Strengths dan Weaknesses',
        steps: [
          'Langkah 1: Identifikasi empat huruf SWOT: Strengths, Weaknesses, Opportunities, Threats.',
          'Langkah 2: Pisahkan faktor internal usaha (S dan W) dari faktor eksternal pasar (O dan T).',
          'Langkah 3: Jadi faktor internal yang dikendalikan pemilik adalah Strengths dan Weaknesses.',
        ],
        hint: 'Ingat dua huruf pertama dalam SWOT mencerminkan kondisi dari dalam usaha sendiri.',
      },
      {
        question: 'Sebuah toko roti rumahan memiliki resep bolu lembut unggulan, tetapi sering terlambat mengirim pesanan karena hanya punya 1 kurir. Hal ini menggambarkan:',
        options: [
          'Strength dan Opportunity',
          'Weakness dan Threat',
          'Strength dan Weakness',
          'Opportunity dan Threat',
        ],
        correctIndex: 2,
        answerKey: 'Strength dan Weakness',
        steps: [
          'Langkah 1: Resep bolu unggulan adalah keunggulan produk milik internal usaha (Strength).',
          'Langkah 2: Kekurangan kurir pengantar adalah kendala operasional internal (Weakness).',
          'Langkah 3: Keduanya berada di kuadran internal, yakni Strength dan Weakness.',
        ],
        hint: 'Perhatikan apakah kedua kondisi tersebut terjadi di dalam operasional toko sendiri.',
      },
      {
        question: 'Ketika pemerintah membuka bazar UMKM gratis di alun-alun kota tiap akhir pekan, bagi penjual kopi keliling hal ini termasuk kategori:',
        options: [
          'Opportunity (Peluang)',
          'Weakness (Kelemahan)',
          'Threat (Ancaman)',
          'Strength (Kekuatan)',
        ],
        correctIndex: 0,
        answerKey: 'Opportunity (Peluang)',
        steps: [
          'Langkah 1: Bazar kota berasal dari luar kendali toko (faktor eksternal).',
          'Langkah 2: Dampaknya positif karena membuka akses ribuan calon pembeli baru.',
          'Langkah 3: Faktor eksternal yang menguntungkan selalu dikelompokkan ke Opportunity.',
        ],
        hint: 'Peluang berasal dari luar usaha dan berpotensi menaikkan penjualan.',
      },
      {
        question: 'Strategi WO (Weakness–Opportunity) pada lanjutan analisis TOWS bertujuan untuk:',
        options: [
          'Memanfaatkan kekuatan untuk menyerang pesaing',
          'Memperbaiki kelemahan internal dengan memanfaatkan peluang eksternal yang tersedia',
          'Menutup seluruh cabang secara permanen',
          'Mengabaikan permintaan pelanggan online',
        ],
        correctIndex: 1,
        answerKey: 'Memperbaiki kelemahan internal dengan memanfaatkan peluang eksternal yang tersedia',
        steps: [
          'Langkah 1: Strategi WO menggabungkan huruf W (kelemahan dalam) dan O (peluang luar).',
          'Langkah 2: Contohnya toko dengan promosi lemah (W) bergabung ke marketplace/aplikasi pesan antar (O).',
          'Langkah 3: Tujuannya menutup celah kelemahan melalui momentum pasar.',
        ],
        hint: 'Gabungkan arti kata Weakness (perlu dibenahi) dan Opportunity (momentum luar).',
      },
      {
        question: 'Masuknya kompetitor waralaba besar dengan harga promo agresif tepat di seberang kios Anda termasuk faktor:',
        options: [
          'Strength',
          'Weakness',
          'Opportunity',
          'Threat (Ancaman)',
        ],
        correctIndex: 3,
        answerKey: 'Threat (Ancaman)',
        steps: [
          'Langkah 1: Kehadiran pesaing baru merupakan peristiwa dari lingkungan eksternal.',
          'Langkah 2: Risiko perang harga dan tergerusnya pelanggan bersifat menekan usaha.',
          'Langkah 3: Faktor eksternal berisiko negatif dikategorikan sebagai Threat.',
        ],
        hint: 'Amati faktor dari luar toko yang berpotensi mengurangi pangsa pasar.',
      },
      {
        question: 'Mengapa analisis SWOT wajib ditinjau ulang setiap 3 hingga 6 bulan oleh pelaku UMKM?',
        options: [
          'Agar daftar pesaing tidak perlu dicatat lagi',
          'Karena tren konsumen, biaya bahan, dan kemampuan tim terus berubah dinamis',
          'Supaya dokumen SWOT hanya disimpan di laci',
          'Untuk menunda pencatatan transaksi kasir',
        ],
        correctIndex: 1,
        answerKey: 'Karena tren konsumen, biaya bahan, dan kemampuan tim terus berubah dinamis',
        steps: [
          'Langkah 1: Harga bahan baku dan minat pembeli berubah cepat setiap kuartal.',
          'Langkah 2: Peninjauan rutin membuat strategi SO/WO/ST/WT selalu relevan dengan kondisi terkini.',
        ],
      },
      {
        question: 'Strategi ST (Strength–Threat) dapat diterapkan oleh warung makan keluarga dengan cara:',
        options: [
          'Menggunakan kekuatan pelayanan hangat & resep autentik untuk mempertahankan pelanggan meski ada pesaing baru',
          'Menurunkan kualitas bahan agar harga paling murah',
          'Berhenti melayani pesan antar',
          'Mengurangi porsi tanpa pemberitahuan',
        ],
        correctIndex: 0,
        answerKey: 'Menggunakan kekuatan pelayanan hangat & resep autentik untuk mempertahankan pelanggan meski ada pesaing baru',
        steps: [
          'Langkah 1: ST memadukan kekuatan inti usaha (S) untuk menangkal ancaman luar (T).',
          'Langkah 2: Kekuatan rasa autentik menjaga loyalitas sehingga pembeli tidak mudah pindah.',
        ],
      },
      {
        question: 'Berikut ini yang BUKAN merupakan aturan baik saat menulis poin SWOT untuk UMKM adalah:',
        options: [
          'Menuliskan poin secara spesifik dan terukur (contoh: durasi kirim 20 menit)',
          'Memasukkan opini umum yang kabur tanpa bukti data penjualan',
          'Menindaklanjuti tabel SWOT ke dalam rencana aksi TOWS',
          'Melibatkan staf kasir/produksi saat menggali kelemahan operasional',
        ],
        correctIndex: 1,
        answerKey: 'Memasukkan opini umum yang kabur tanpa bukti data penjualan',
        steps: [
          'Langkah 1: SWOT yang efektif bersandar pada fakta nyata, bukan asumsi samar.',
          'Langkah 2: Data konkret mempermudah penyusunan solusi yang terukur.',
        ],
      },
      {
        question: 'Dalam strategi WT (Weakness–Threat / Defensif), prioritas utama pemilik usaha saat menghadapi penurunan daya beli adalah:',
        options: [
          'Melakukan ekspansi utang besar-besaran tanpa perhitungan',
          'Menekan pemborosan internal dan menjaga likuiditas kas agar usaha tetap bertahan',
          'Membagikan seluruh stok secara cuma-cuma',
          'Mengabaikan tagihan pemasok utama',
        ],
        correctIndex: 1,
        answerKey: 'Menekan pemborosan internal dan menjaga likuiditas kas agar usaha tetap bertahan',
        steps: [
          'Langkah 1: Kondisi WT mempertemukan kelemahan internal dan ancaman eksternal.',
          'Langkah 2: Fokus defensif adalah efisiensi biaya serta perlindungan arus kas.',
        ],
      },
      {
        question: 'Data apa yang paling membantu pemilik UMKM membedakan Strength (keunggulan) nyata dari sekadar klaim pribadi?',
        options: [
          'Persentase repeat order, rating ulasan pelanggan, dan margin laba produk unggulan',
          'Warna cat dinding gudang penyimpanan',
          'Jumlah kerabat dekat pemilik usaha',
          'Banyaknya rencana yang belum dijalankan',
        ],
        correctIndex: 0,
        answerKey: 'Persentase repeat order, rating ulasan pelanggan, dan margin laba produk unggulan',
        steps: [
          'Langkah 1: Keunggulan sejati harus terbukti oleh respons pasar dan kinerja finansial.',
          'Langkah 2: Repeat order dan ulasan tinggi membuktikan nilai produk di mata pembeli.',
        ],
      },
    ],
    shortAnswer: [
      {
        question: 'Sebutkan kepanjangan lengkap dari akronim analisis S-W-O-T dalam bahasa Inggris dan artinya dalam bahasa Indonesia!',
        options: [],
        correctIndex: -1,
        answerKey: 'Strengths (Kekuatan), Weaknesses (Kelemahan), Opportunities (Peluang), Threats (Ancaman).',
        steps: [
          'Langkah 1: S = Strengths (Kekuatan internal usaha).',
          'Langkah 2: W = Weaknesses (Kelemahan internal usaha).',
          'Langkah 3: O = Opportunities (Peluang eksternal pasar).',
          'Langkah 4: T = Threats (Ancaman eksternal pasar).',
        ],
        hint: 'Dua unsur pertama bersifat internal, dua unsur terakhir bersifat eksternal.',
      },
      {
        question: 'Dalam matriks TOWS, strategi apa yang memadukan Kelemahan internal (W) dengan Peluang pasar eksternal (O)?',
        options: [],
        correctIndex: -1,
        answerKey: 'Strategi WO (Weakness–Opportunity / Strategi Perbaikan & Turnaround).',
        steps: [
          'Langkah 1: Identifikasi kelemahan yang menghambat pertumbuhan (W).',
          'Langkah 2: Cocokkan dengan peluang luar (O) yang dapat menutup kekurangan tersebut.',
        ],
      },
      {
        question: 'Berikan dua contoh faktor eksternal yang termasuk kategori Threats (Ancaman) bagi toko minuman kekinian!',
        options: [],
        correctIndex: -1,
        answerKey: 'Kenaikan harga bahan baku susu/gula dan munculnya banyak gerai pesaing baru dengan harga promo agresif.',
        steps: [
          'Langkah 1: Pilih kejadian di luar kendali gerai.',
          'Langkah 2: Pastikan dampak kejadian tersebut berpotensi menekan omzet atau margin laba.',
        ],
      },
      {
        question: 'Mengapa kualitas pelayanan ramah dan resep unik masuk ke kuadran Strength dan bukan Opportunity?',
        options: [],
        correctIndex: -1,
        answerKey: 'Karena pelayanan dan resep berasal dari dalam usaha serta dapat dikendalikan langsung oleh pemilik.',
        steps: [
          'Langkah 1: Evaluasi sumber faktor: internal vs eksternal.',
          'Langkah 2: Hal positif yang berasal dari internal usaha tergolong Strength.',
        ],
      },
      {
        question: 'Apa output akhir yang harus dihasilkan setelah selesai mengisi 4 kotak tabel SWOT?',
        options: [],
        correctIndex: -1,
        answerKey: 'Rencana aksi strategis terukur (Matriks TOWS: SO, WO, ST, WT) beserta penanggung jawab dan tenggat waktu.',
        steps: [
          'Langkah 1: SWOT hanya memetakan kondisi.',
          'Langkah 2: Silangkan faktor internal dan eksternal menjadi langkah tindakan nyata.',
        ],
      },
    ],
    caseStudy: [
      {
        question: 'Studi Kasus: "Kedai Kopi Senja" memiliki lokasi strategis dekat kampus dan barista ramah (S), namun belum menerima pembayaran QRIS dan pencatatan kasnya masih berantakan (W). Saat ini 85% mahasiswa lebih suka membayar non-tunai (O), sementara dua coffee shop waralaba baru mulai buka di radius 200 meter (T). Susun 2 strategi konkret (1 Strategi WO dan 1 Strategi ST) untuk Kedai Kopi Senja!',
        options: [],
        correctIndex: -1,
        answerKey: 'Strategi WO: Mengaktifkan pembayaran QRIS dan sistem pembukuan digital agar menarik pembayaran non-tunai mahasiswa. Strategi ST: Memaksimalkan kedekatan barista dengan pelanggan & lokasi dekat kampus melalui program member/paket hemat mahasiswa untuk menghadapi waralaba baru.',
        steps: [
          'Langkah 1 (WO): Tutup kelemahan pembayaran manual (W) dengan menangkap kebiasaan non-tunai mahasiswa (O) via aktivasi QRIS.',
          'Langkah 2 (ST): Gunakan keunggulan lokasi kampus dan keramahan barista (S) untuk membangun komunitas loyal guna membendung ancaman waralaba (T).',
          'Langkah 3: Tetapkan target waktu 14 hari untuk aktivasi QRIS dan peluncuran kartu stempel loyalitas.',
        ],
        hint: 'Pasangkan W dengan O untuk membenahi kekurangan, lalu S dengan T untuk mempertahankan pelanggan.',
      },
      {
        question: 'Studi Kasus: Usaha keripik singkong "Renyah Jaya" terkenal tahan lama 6 bulan dan renyah tanpa pengawet (S), tetapi desain kemasannya masih plastik bening polos tanpa merek (W). Permintaan oleh-oleh di toko modern bandara sedang tinggi (O), namun syarat masuk ritel modern sangat ketat soal izin PIRT dan barcode (T). Apa langkah strategis prioritas agar Renyah Jaya lolos ke ritel modern?',
        options: [],
        correctIndex: -1,
        answerKey: 'Mendesain ulang kemasan standing pouch berlabel identitas merek lengkap, mengurus izin PIRT/Halal serta barcode produk (mengatasi W & T) agar produk unggulan dapat masuk ke gerai oleh-oleh modern (menangkap O).',
        steps: [
          'Langkah 1: Audit syarat ritel modern (kemasan, NIB, PIRT, tanggal kedaluwarsa).',
          'Langkah 2: Alokasikan anggaran untuk cetak kemasan profesional (strategi WO).',
          'Langkah 3: Ajukan sampel produk unggulan ke manajer pembelian toko oleh-oleh.',
        ],
      },
      {
        question: 'Studi Kasus: Penjahit batik lokal memiliki keterampilan jahit sangat rapi (S), tetapi belum aktif promosi di media sosial (W). Jelang Lebaran, tren baju sarimbit keluarga melonjak tajam (O), di tengah maraknya batik printing murah dari luar daerah (T). Rancang strategi pemasaran berbasis SWOT yang tepat!',
        options: [],
        correctIndex: -1,
        answerKey: 'Membuka pre-order paket sarimbit keluarga dengan katalog foto/video singkat di Instagram & WhatsApp (WO) sambil menonjolkan keunggulan jahitan rapi custom dan bahan batik berkualitas (SO/ST) agar terhindar dari perang harga batik printing murah.',
        steps: [
          'Langkah 1: Fokuskan produksi pada segmen keluarga yang menghargai kerapian jahitan (bukan segmen harga termurah).',
          'Langkah 2: Publikasikan 5 contoh hasil jahitan terbaik ke media sosial 6 minggu sebelum puncak musim.',
        ],
      },
    ],
  },
  akuntansi: {
    keywords: ['akuntansi', 'neraca', 'jurnal', 'buku besar', 'laba rugi', 'pembukuan', 'saldo', 'aset'],
    mc: [
      {
        question: 'Persamaan dasar akuntansi yang wajib selalu seimbang antara sisi kiri dan kanan Neraca adalah:',
        options: [
          'Aset = Utang + Ekuitas (Modal)',
          'Pendapatan = Kas + Beban',
          'Laba Bersih = Utang − Modal',
          'Prive = Total Penjualan',
        ],
        correctIndex: 0,
        answerKey: 'Aset = Utang + Ekuitas (Modal)',
        steps: [
          'Langkah 1: Aset mencerminkan seluruh kekayaan yang dikuasai usaha.',
          'Langkah 2: Sumber perolehan kekayaan berasal dari pinjaman pihak luar (Utang) dan setoran/laba pemilik (Ekuitas).',
          'Langkah 3: Oleh sebab itu, Aset selalu sama dengan Utang + Ekuitas.',
        ],
        hint: 'Ingat sisi harta selalu dibiayai oleh kewajiban dan modal sendiri.',
      },
      {
        question: 'Pemilik usaha menyetor modal awal tunai Rp 15.000.000 ke rekening bisnis. Bagaimanakah pencatatan jurnal umumnya?',
        options: [
          'Debit Modal Rp 15.000.000 / Kredit Kas Rp 15.000.000',
          'Debit Kas Rp 15.000.000 / Kredit Modal Pemilik Rp 15.000.000',
          'Debit Beban Sewa Rp 15.000.000 / Kredit Kas Rp 15.000.000',
          'Debit Utang Usaha Rp 15.000.000 / Kredit Pendapatan Rp 15.000.000',
        ],
        correctIndex: 1,
        answerKey: 'Debit Kas Rp 15.000.000 / Kredit Modal Pemilik Rp 15.000.000',
        steps: [
          'Langkah 1: Kas (Aset) perusahaan bertambah Rp 15.000.000 → aset bertambah dicatat di Debit.',
          'Langkah 2: Modal Pemilik (Ekuitas) bertambah Rp 15.000.000 → ekuitas bertambah dicatat di Kredit.',
        ],
        hint: 'Saldo normal Aset bertambah di Debit, sedangkan Modal bertambah di Kredit.',
      },
      {
        question: 'Urutan 6 langkah siklus akuntansi yang benar adalah:',
        options: [
          'Jurnal Umum → Buku Besar → Neraca Saldo → Penyesuaian → Laba Rugi → Neraca',
          'Neraca → Laba Rugi → Jurnal Umum → Buku Besar → Penyesuaian → Neraca Saldo',
          'Buku Besar → Neraca Saldo → Jurnal Umum → Neraca',
          'Laba Rugi → Penyesuaian → Jurnal Umum → Kasir',
        ],
        correctIndex: 0,
        answerKey: 'Jurnal Umum → Buku Besar → Neraca Saldo → Penyesuaian → Laba Rugi → Neraca',
        steps: [
          'Langkah 1: Transaksi dicatat kronologis di Jurnal Umum lalu dikelompokkan ke Buku Besar.',
          'Langkah 2: Saldo akun diringkas pada Neraca Saldo dan dimutakhirkan melalui Penyesuaian.',
          'Langkah 3: Hasil akhirnya adalah Laporan Laba Rugi dan Neraca.',
        ],
      },
      {
        question: 'Dalam satu bulan, kedai makanan mencatat Penjualan Rp 12.000.000, HPP Bahan Baku Rp 6.500.000, dan Beban Listrik+Gaji Rp 2.500.000. Berapakah Laba Bersihnya?',
        options: [
          'Rp 5.500.000',
          'Rp 3.000.000',
          'Rp 4.000.000',
          'Rp 9.500.000',
        ],
        correctIndex: 1,
        answerKey: 'Rp 3.000.000',
        steps: [
          'Langkah 1: Hitung Laba Kotor = Penjualan Rp 12.000.000 − HPP Rp 6.500.000 = Rp 5.500.000.',
          'Langkah 2: Kurangi Laba Kotor dengan Beban Operasional Rp 2.500.000.',
          'Langkah 3: Laba Bersih = Rp 5.500.000 − Rp 2.500.000 = Rp 3.000.000.',
        ],
      },
      {
        question: 'Laporan keuangan yang khusus menggambarkan posisi harta, kewajiban, dan modal usaha pada satu tanggal tertentu disebut:',
        options: [
          'Laporan Laba Rugi',
          'Neraca (Laporan Posisi Keuangan)',
          'Jurnal Pengeluaran Kas',
          'Kartu Persediaan Barang',
        ],
        correctIndex: 1,
        answerKey: 'Neraca (Laporan Posisi Keuangan)',
        steps: [
          'Langkah 1: Laba Rugi mengukur kinerja selama periode tertentu.',
          'Langkah 2: Neraca memotret posisi Aset, Utang, dan Modal pada akhir tanggal pelaporan.',
        ],
      },
      {
        question: 'Ketika UMKM membeli mesin cetak secara tunai Rp 4.000.000, pengaruhnya terhadap total Aset pada Neraca adalah:',
        options: [
          'Total aset langsung berkurang Rp 4.000.000',
          'Total aset tetap sama karena aset Peralatan bertambah Rp 4.000.000 dan aset Kas berkurang Rp 4.000.000',
          'Total utang bertambah Rp 4.000.000',
          'Laba bersih langsung berkurang Rp 4.000.000 di hari pembelian',
        ],
        correctIndex: 1,
        answerKey: 'Total aset tetap sama karena aset Peralatan bertambah Rp 4.000.000 dan aset Kas berkurang Rp 4.000.000',
        steps: [
          'Langkah 1: Pembelian alat secara tunai merupakan pertukaran sesama akun Aset.',
          'Langkah 2: Kas turun Rp 4 jt (-), Peralatan naik Rp 4 jt (+), sehingga total Aset tidak berubah.',
        ],
      },
      {
        question: 'Penarikan uang kas toko oleh pemilik untuk keperluan pribadi dicatat sebagai akun:',
        options: [
          'Pendapatan Lain-lain',
          'Prive (Penarikan Pemilik)',
          'Utang Dagang',
          'Harga Pokok Penjualan',
        ],
        correctIndex: 1,
        answerKey: 'Prive (Penarikan Pemilik)',
        steps: [
          'Langkah 1: Penarikan pribadi bukan biaya operasional usaha.',
          'Langkah 2: Dicatat di akun Prive (mengurangi Ekuitas pemilik di akhir periode).',
        ],
      },
      {
        question: 'Mengapa buku pembantu Piutang Usaha sangat penting bagi UMKM yang melayani sistem bayar tempo?',
        options: [
          'Agar tagihan pelanggan yang belum lunas terlacak nilai dan jatuh temponya sehingga kas tidak macet',
          'Untuk menghapus daftar nama pelanggan lama',
          'Supaya pelanggan tidak perlu membayar tagihan',
          'Mengganti fungsi rekening bank',
        ],
        correctIndex: 0,
        answerKey: 'Agar tagihan pelanggan yang belum lunas terlacak nilai dan jatuh temponya sehingga kas tidak macet',
        steps: [
          'Langkah 1: Penjualan tempo belum menghasilkan uang tunai di laci.',
          'Langkah 2: Daftar piutang memudahkan penagihan tepat waktu demi menjaga arus kas.',
        ],
      },
      {
        question: 'Jika akun Beban Penyusutan Peralatan Rp 500.000 dicatat dalam Jurnal Penyesuaian, pasangan Kreditnya adalah:',
        options: [
          'Kas Rp 500.000',
          'Akumulasi Penyusutan Peralatan Rp 500.000',
          'Modal Pemilik Rp 500.000',
          'Pendapatan Penjualan Rp 500.000',
        ],
        correctIndex: 1,
        answerKey: 'Akumulasi Penyusutan Peralatan Rp 500.000',
        steps: [
          'Langkah 1: Penyusutan bukan pengeluaran kas tunai bulanan.',
          'Langkah 2: Kredit dicatat ke akun kontra-aset Akumulasi Penyusutan Peralatan.',
        ],
      },
      {
        question: 'Tujuan utama penyusunan Neraca Saldo (Trial Balance) sebelum membuat laporan keuangan akhir adalah:',
        options: [
          'Memastikan jumlah total saldo Debit dan total saldo Kredit seluruh akun buku besar seimbang',
          'Menghapus seluruh transaksi penjualan kredit',
          'Menghitung bonus akhir tahun seluruh karyawan',
          'Menentukan desain logo kemasan baru',
        ],
        correctIndex: 0,
        answerKey: 'Memastikan jumlah total saldo Debit dan total saldo Kredit seluruh akun buku besar seimbang',
        steps: [
          'Langkah 1: Kumpulkan saldo akhir tiap akun dari Buku Besar.',
          'Langkah 2: Verifikasi bahwa Total Debit = Total Kredit sebelum penyesuaian.',
        ],
      },
    ],
    shortAnswer: [
      {
        question: 'Tuliskan persamaan dasar akuntansi beserta tiga unsur utamanya!',
        options: [],
        correctIndex: -1,
        answerKey: 'Aset = Liabilitas (Utang) + Ekuitas (Modal).',
        steps: [
          'Langkah 1: Aset di sisi kiri mewakili kekayaan usaha.',
          'Langkah 2: Liabilitas + Ekuitas di sisi kanan mewakili sumber pendanaan kekayaan tersebut.',
        ],
      },
      {
        question: 'Jika Pendapatan Rp 25.000.000, HPP Rp 14.000.000, dan Beban Operasional Rp 5.000.000, berapa Laba Bersihnya?',
        options: [],
        correctIndex: -1,
        answerKey: 'Rp 6.000.000.',
        steps: [
          'Langkah 1: Laba Kotor = 25.000.000 − 14.000.000 = 11.000.000.',
          'Langkah 2: Laba Bersih = 11.000.000 − 5.000.000 = Rp 6.000.000.',
        ],
      },
      {
        question: 'Apa nama akun pencatatan bila pemilik toko mengambil uang kas usaha untuk belanja keperluan pribadi?',
        options: [],
        correctIndex: -1,
        answerKey: 'Prive (Drawings / Penarikan Pemilik).',
        steps: [
          'Langkah 1: Belanja pribadi bukan biaya operasional toko.',
          'Langkah 2: Catat sebagai Debit Prive dan Kredit Kas.',
        ],
      },
      {
        question: 'Sebutkan dua laporan keuangan utama yang menjadi hasil akhir dari siklus akuntansi UMKM!',
        options: [],
        correctIndex: -1,
        answerKey: 'Laporan Laba Rugi (Income Statement) dan Neraca / Laporan Posisi Keuangan (Balance Sheet).',
        steps: [
          'Langkah 1: Laba Rugi melaporkan pendapatan dikurangi beban.',
          'Langkah 2: Neraca melaporkan posisi Aset, Utang, dan Ekuitas.',
        ],
      },
      {
        question: 'Dalam pencatatan debit-kredit, berada di sisi manakah saldo normal kenaikan akun Kas dan Utang Usaha?',
        options: [],
        correctIndex: -1,
        answerKey: 'Kas bertambah di sisi Debit, sedangkan Utang Usaha bertambah di sisi Kredit.',
        steps: [
          'Langkah 1: Kas termasuk Aset → naik di Debit.',
          'Langkah 2: Utang termasuk Liabilitas → naik di Kredit.',
        ],
      },
    ],
    caseStudy: [
      {
        question: 'Studi Kasus: Pada awal bulan, Bu Sari mendirikan usaha katering dengan menyetor kas Rp 10.000.000. Minggu pertama ia membeli kompor & panci tunai Rp 3.000.000, belanja bahan baku tunai Rp 2.500.000, dan menerima pembayaran pesanan nasi kotak Rp 6.000.000. Hitunglah Saldo Kas akhir dan Laba Kotor sederhana usaha Bu Sari!',
        options: [],
        correctIndex: -1,
        answerKey: 'Saldo Kas Akhir = Rp 10.500.000 (10 jt − 3 jt − 2,5 jt + 6 jt). Laba Kotor = Rp 3.500.000 (Penjualan 6 jt − Bahan Baku 2,5 jt).',
        steps: [
          'Langkah 1 (Kas Masuk): Modal Rp 10.000.000 + Penjualan Rp 6.000.000 = Rp 16.000.000.',
          'Langkah 2 (Kas Keluar): Kompor Rp 3.000.000 + Bahan Baku Rp 2.500.000 = Rp 5.500.000.',
          'Langkah 3: Saldo Kas Akhir = Rp 16.000.000 − Rp 5.500.000 = Rp 10.500.000; Laba Kotor = Rp 6.000.000 − Rp 2.500.000 = Rp 3.500.000 (pembelian kompor masuk aset peralatan, bukan beban langsung).',
        ],
      },
      {
        question: 'Studi Kasus: Toko Baju "Karya Lokal" mencatat penjualan bulan ini Rp 18.000.000, tetapi Rp 5.000.000 di antaranya masih berupa tagihan tempo kepada pelanggan grosir. Jelaskan mengapa saldo kas di bank terasa lebih kecil dari laba yang tertera di Laporan Laba Rugi, dan bagaimana pencatatan akuntansinya!',
        options: [],
        correctIndex: -1,
        answerKey: 'Karena Rp 5.000.000 belum diterima tunai melainkan dicatat sebagai Piutang Usaha (Debit Piutang Usaha / Kredit Pendapatan). Laba akrual sudah mengakui pendapatan, sementara arus kas baru menerima Rp 13.000.000.',
        steps: [
          'Langkah 1: Bedakan pengakuan laba (akrual) dengan kas masuk riil.',
          'Langkah 2: Catat penjualan kredit ke akun Piutang Usaha agar ditagih sebelum jatuh tempo.',
        ],
      },
    ],
  },
  pemasaran: {
    keywords: ['pemasaran', 'marketing', '4p', 'promosi', 'harga', 'produk', 'stp', 'brand'],
    mc: [
      {
        question: 'Empat pilar Bauran Pemasaran (Marketing Mix 4P) mencakup:',
        options: [
          'Product, Price, Place, Promotion',
          'Profit, Plan, Paper, People',
          'Payment, Packaging, Policy, Print',
          'Purchase, Produce, Pack, Pause',
        ],
        correctIndex: 0,
        answerKey: 'Product, Price, Place, Promotion',
        steps: [
          'Langkah 1: Product = barang/jasa yang ditawarkan.',
          'Langkah 2: Price = strategi harga; Place = lokasi/kanal distribusi; Promotion = komunikasi pemasaran.',
        ],
      },
      {
        question: 'Menetapkan harga jual Rp 29.000 alih-alih Rp 30.000 pada produk ritel bertujuan untuk:',
        options: [
          'Mengurangi pendapatan tanpa alasan',
          'Memanfaatkan efek psikologis harga agar tampak jauh lebih terjangkau di mata pembeli',
          'Menghapus kewajiban menghitung laba',
          'Membatasi pembeli yang menggunakan QRIS',
        ],
        correctIndex: 1,
        answerKey: 'Memanfaatkan efek psikologis harga agar tampak jauh lebih terjangkau di mata pembeli',
        steps: [
          'Langkah 1: Otak konsumen membaca angka paling kiri terlebih dahulu (kepala 2 vs kepala 3).',
          'Langkah 2: Selisih seribu rupiah sering meningkatkan konversi klik dan pembelian.',
        ],
      },
      {
        question: 'Dalam kerangka pemasaran STP, langkah menentukan citra unik produk di benak target pembeli disebut:',
        options: [
          'Segmentation',
          'Targeting',
          'Positioning',
          'Discounting',
        ],
        correctIndex: 2,
        answerKey: 'Positioning',
        steps: [
          'Langkah 1: Segmentation membagi kelompok pasar; Targeting memilih segmen terbaik.',
          'Langkah 2: Positioning menanamkan keunikan produk di pikiran audiens.',
        ],
      },
      {
        question: 'Promosi paket bundling (contoh: Kopi Susu + Croissant Rp 38.000 dari harga satuan Rp 46.000) efektif bagi UMKM karena:',
        options: [
          'Menaikkan nilai rata-rata belanja per pelanggan (Average Order Value) sekaligus mengenalkan menu pendamping',
          'Mengurangi jumlah pelanggan yang datang',
          'Membuat pelanggan bingung memilih menu',
          'Menghabiskan bahan baku tanpa penjualan',
        ],
        correctIndex: 0,
        answerKey: 'Menaikkan nilai rata-rata belanja per pelanggan (Average Order Value) sekaligus mengenalkan menu pendamping',
        steps: [
          'Langkah 1: Pembeli merasa mendapat harga lebih hemat.',
          'Langkah 2: Toko menerima pendapatan per struk lebih besar daripada menjual minuman saja.',
        ],
      },
      {
        question: 'Mengapa kualitas foto produk yang terang dan deskripsi ukuran yang jelas wajib ada pada kanal Place digital (marketplace/Instagram)?',
        options: [
          'Mengurangi keraguan pembeli karena mereka tidak dapat menyentuh barang secara langsung',
          'Supaya harga produk terlihat lebih mahal dari kualitasnya',
          'Untuk memperlambat pemuatan halaman toko',
          'Agar pembeli tidak membaca ulasan produk',
        ],
        correctIndex: 0,
        answerKey: 'Mengurangi keraguan pembeli karena mereka tidak dapat menyentuh barang secara langsung',
        steps: [
          'Langkah 1: Di toko online, foto dan deskripsi menggantikan pengalaman melihat barang fisik.',
          'Langkah 2: Kejelasan visual menurunkan tingkat retur dan pertanyaan berulang.',
        ],
      },
    ],
    shortAnswer: [
      {
        question: 'Sebutkan arti dari S, T, dan P dalam strategi pemasaran STP!',
        options: [],
        correctIndex: -1,
        answerKey: 'Segmentation (Segmentasi pasar), Targeting (Penentuan sasaran), dan Positioning (Penempatan citra produk).',
        steps: [
          'Langkah 1: Segmentasi mengelompokkan karakter pembeli.',
          'Langkah 2: Targeting memilih segmen paling potensial; Positioning merancang daya tarik utamanya.',
        ],
      },
      {
        question: 'Jika biaya produksi (HPP) kerajinan tas Rp 80.000 dan Anda menginginkan margin keuntungan 35% dari HPP, berapa harga jualnya?',
        options: [],
        correctIndex: -1,
        answerKey: 'Rp 108.000 (80.000 + 28.000).',
        steps: [
          'Langkah 1: 35% × Rp 80.000 = Rp 28.000.',
          'Langkah 2: Harga jual = Rp 80.000 + Rp 28.000 = Rp 108.000.',
        ],
      },
      {
        question: 'Berikan dua contoh aktivitas elemen Promotion yang hemat biaya untuk UMKM lokal!',
        options: [],
        correctIndex: -1,
        answerKey: 'Konten video pendek proses pembuatan produk di Reels/TikTok dan program referral diskon bagi pelanggan yang mengajak teman.',
        steps: [
          'Langkah 1: Pilih kanal organik atau komunitas lokal.',
          'Langkah 2: Pastikan ajakan bertindak (CTA) jelas menuju pemesanan.',
        ],
      },
    ],
    caseStudy: [
      {
        question: 'Studi Kasus: Brand skincare lokal baru meluncurkan sabun wajah alami seharga Rp 65.000, namun selama 2 bulan pertama penjualan masih sepi karena audiens belum mengenal mereknya dan masih takut mencoba. Rancang strategi Marketing Mix 4P untuk mengatasi hambatan kepercayaan pembeli baru!',
        options: [],
        correctIndex: -1,
        answerKey: 'Product: Sediakan ukuran travel-size terjangkau + cantumkan nomor izin BPOM. Price: Buat harga perkenalan paket bundling 2 item. Place: Hadirkan di marketplace resmi & klinik mitra terdekat. Promotion: Tampilkan video edukasi ahli/testimoni asli pelanggan selama 14 hari pemakaian.',
        steps: [
          'Langkah 1 (Product/Price): Turunkan risiko mencoba pertama kali lewat kemasan mini/travel-size.',
          'Langkah 2 (Promotion): Bangun bukti sosial (social proof) melalui ulasan jujur & nomor registrasi resmi.',
        ],
      },
    ],
  },
  arusKas: {
    keywords: ['kas', 'arus kas', 'cash', 'likuiditas', 'modal kerja', 'harian', 'keuangan pribadi', 'prive'],
    mc: [
      {
        question: 'Mengapa usaha yang mencatat laba tinggi di kertas masih bisa mengalami kesulitan membayar gaji tepat waktu?',
        options: [
          'Karena seluruh penjualan masih berbentuk piutang tempo atau menumpuk menjadi stok barang belum laku',
          'Karena laba tinggi selalu berarti kas bertambah seketika',
          'Karena kas tidak perlu dicatat di buku harian',
          'Karena pemasok memberikan barang secara gratis selamanya',
        ],
        correctIndex: 0,
        answerKey: 'Karena seluruh penjualan masih berbentuk piutang tempo atau menumpuk menjadi stok barang belum laku',
        steps: [
          'Langkah 1: Laba akuntansi mengakui penjualan meski uang belum diterima.',
          'Langkah 2: Pembayaran gaji membutuhkan uang kas cair, bukan sekadar piutang atau stok.',
        ],
      },
      {
        question: 'Cara paling disiplin agar pemilik UMKM tidak menghabiskan modal kerja usaha untuk belanja rumah tangga adalah:',
        options: [
          'Mengambil uang laci kasir setiap kali butuh tanpa dicatat',
          'Memisahkan rekening bank usaha dengan rekening pribadi dan menetapkan gaji tetap pemilik',
          'Menutup toko setiap akhir pekan',
          'Tidak mencatat pengeluaran pembelian bahan baku',
        ],
        correctIndex: 1,
        answerKey: 'Memisahkan rekening bank usaha dengan rekening pribadi dan menetapkan gaji tetap pemilik',
        steps: [
          'Langkah 1: Rekening terpisah mencegah pencampuran dana.',
          'Langkah 2: Gaji tetap memberi batas jelas penghasilan pemilik sesuai kemampuan kas.',
        ],
      },
      {
        question: 'Rumus cepat menghitung Arus Kas Bersih (Net Cash Flow) harian toko adalah:',
        options: [
          'Total Kas Masuk Harian − Total Kas Keluar Harian',
          'Total Utang + Total Persediaan',
          'Total Penjualan Tempo × 2',
          'Harga Jual − Nilai Sewa Tahunan',
        ],
        correctIndex: 0,
        answerKey: 'Total Kas Masuk Harian − Total Kas Keluar Harian',
        steps: [
          'Langkah 1: Jumlahkan seluruh penerimaan tunai & QRIS/transfer yang benar-benar masuk hari itu.',
          'Langkah 2: Kurangkan dengan seluruh pengeluaran tunai/transfer hari itu.',
        ],
      },
    ],
    shortAnswer: [
      {
        question: 'Sebutkan tiga komponen arus kas dalam laporan keuangan (berdasarkan aktivitasnya)!',
        options: [],
        correctIndex: -1,
        answerKey: 'Arus kas dari aktivitas Operasional, Investasi, dan Pendanaan.',
        steps: [
          'Langkah 1: Operasional = jual-beli barang & biaya harian.',
          'Langkah 2: Investasi = beli/jual peralatan; Pendanaan = modal pemilik atau pinjaman bank.',
        ],
      },
      {
        question: 'Berapa idealnya dana darurat operasional usaha UMKM disimpan dalam bentuk kas likuid?',
        options: [],
        correctIndex: -1,
        answerKey: 'Minimal setara 3 hingga 6 bulan biaya operasional tetap (sewa, gaji pokok, utilitas).',
        steps: [
          'Langkah 1: Hitung total biaya tetap bulanan saat toko sepi.',
          'Langkah 2: Kumpulkan cadangan bertahap dari sebagian laba bersih bulanan.',
        ],
      },
    ],
    caseStudy: [
      {
        question: 'Studi Kasus: Warung sembako memiliki saldo kas awal hari Rp 2.000.000. Hari ini terjual tunai Rp 3.400.000 dan QRIS cair Rp 1.100.000, sementara kulakan beras & minyak dibayar Rp 2.900.000 serta bayar listrik Rp 350.000. Berapa saldo kas akhir hari tersebut?',
        options: [],
        correctIndex: -1,
        answerKey: 'Rp 3.250.000 (Kas awal 2.000.000 + masuk 4.500.000 − keluar 3.250.000).',
        steps: [
          'Langkah 1: Total kas masuk = Rp 3.400.000 + Rp 1.100.000 = Rp 4.500.000.',
          'Langkah 2: Total kas keluar = Rp 2.900.000 + Rp 350.000 = Rp 3.250.000.',
          'Langkah 3: Saldo kas akhir = Rp 2.000.000 + Rp 4.500.000 − Rp 3.250.000 = Rp 3.250.000.',
        ],
      },
    ],
  },
  identitas: {
    keywords: ['identitas', 'hukum', 'nib', 'pt', 'cv', 'badan usaha', 'legalitas', 'memulai'],
    mc: [
      {
        question: 'Nomor identitas usaha resmi yang wajib dimiliki pelaku UMKM di Indonesia melalui sistem OSS adalah:',
        options: [
          'Nomor Induk Berusaha (NIB)',
          'Nomor Seri Kartu Belanja',
          'Nomor Antrean Kasir',
          'Nomor Rekening Pribadi',
        ],
        correctIndex: 0,
        answerKey: 'Nomor Induk Berusaha (NIB)',
        steps: [
          'Langkah 1: NIB diterbitkan resmi lewat sistem Online Single Submission (OSS).',
          'Langkah 2: NIB berfungsi sebagai identitas pelaku usaha sekaligus mempermudah pengurusan sertifikasi halal/PIRT dan akses KUR.',
        ],
      },
      {
        question: 'Bentuk badan hukum yang memisahkan harta pribadi dan harta usaha serta dapat didirikan cukup oleh 1 orang untuk skala mikro/kecil adalah:',
        options: [
          'PT Perorangan',
          'Firma Informal',
          'Koperasi Sekunder',
          'Perusahaan Daerah',
        ],
        correctIndex: 0,
        answerKey: 'PT Perorangan',
        steps: [
          'Langkah 1: PT Perorangan diakui dalam UU Cipta Kerja bagi UMK.',
          'Langkah 2: Pendirinya cukup 1 WNI dengan biaya registrasi terjangkau serta perlindungan pemisahan aset pribadi.',
        ],
      },
      {
        question: 'Mengapa penting mengecek ketersediaan merek di DJKI sebelum mencetak kemasan ribuan buah?',
        options: [
          'Menghindari risiko tuntutan hukum pelanggaran merek dan biaya cetak ulang akibat nama sama dengan pihak lain',
          'Supaya warna kemasan tidak perlu dibuat',
          'Agar harga bahan baku turun otomatis',
          'Supaya pelanggan tidak mengingat nama toko',
        ],
        correctIndex: 0,
        answerKey: 'Menghindari risiko tuntutan hukum pelanggaran merek dan biaya cetak ulang akibat nama sama dengan pihak lain',
        steps: [
          'Langkah 1: Cek pangkalan data merek sebelum meluncurkan brand.',
          'Langkah 2: Daftarkan merek dagang unik untuk melindungi nilai jangka panjang bisnis.',
        ],
      },
    ],
    shortAnswer: [
      {
        question: 'Sebutkan tiga manfaat nyata memiliki NIB (Nomor Induk Berusaha) bagi pemilik UMKM!',
        options: [],
        correctIndex: -1,
        answerKey: 'Legalitas usaha resmi, kemudahan akses pembiayaan bank/KUR, dan syarat pengurusan sertifikasi seperti PIRT/Halal/BPOM.',
        steps: [
          'Langkah 1: Pikirkan aspek hukum, akses modal, dan kelanjutan perizinan produk.',
        ],
      },
    ],
    caseStudy: [
      {
        question: 'Studi Kasus: Dua sahabat sepakat membangun studio desain & sablon kaos. Andi menyetor modal Rp 20 juta dan mengelola produksi, sedangkan Budi mengelola pemasaran dan menyetor Rp 20 juta. Apa risiko jika mereka tidak membuat perjanjian tertulis pembagian hasil & tanggung jawab sejak hari pertama?',
        options: [],
        correctIndex: -1,
        answerKey: 'Berisiko memicu sengketa saat usaha mulai ramai atau merugi terkait hak bagi hasil, wewenang penarikan kas, beban kerja, serta mekanisme keluar jika salah satu mitra mengundurkan diri.',
        steps: [
          'Langkah 1: Catat porsi modal, peran harian, dan skema gaji/bagi hasil dalam kesepakatan tertulis.',
          'Langkah 2: Jika siap berkembang, pertimbangkan bentuk badan usaha resmi (CV atau PT).',
        ],
      },
    ],
  },
};

function findMatchingPool(topic: string): CuratedTopicPool | null {
  const lower = topic.toLowerCase();
  for (const pool of Object.values(TOPIC_POOLS)) {
    if (pool.keywords.some((kw) => lower.includes(kw))) {
      return pool;
    }
  }
  return null;
}

function buildGenericQuestionsForTopic(
  topic: string,
  questionType: QuestionType,
  difficulty: QuestionDifficulty
): Omit<GeneratedQuestionItem, 'id'>[] {
  const cleanTopic = topic.trim() || 'Pengelolaan Usaha UMKM';
  const depthTag =
    difficulty === 'sulit'
      ? 'analisis strategis tingkat lanjut'
      : difficulty === 'mudah'
      ? 'pemahaman konsep dasar'
      : 'penerapan praktis';

  if (questionType === 'isian_singkat') {
    return [
      {
        question: `Jelaskan dengan kalimat Anda sendiri pengertian inti dari "${cleanTopic}" dalam konteks ${depthTag}!`,
        options: [],
        correctIndex: -1,
        answerKey: `${cleanTopic} merupakan konsep dan praktik terstruktur untuk merencanakan, mengukur, dan mengoptimalkan keputusan kerja agar tujuan organisasi atau UMKM tercapai secara konsisten.`,
        steps: [
          `Langkah 1: Definisikan objek utama yang dipelajari dalam ${cleanTopic}.`,
          'Langkah 2: Hubungkan manfaat langsungnya terhadap efisiensi atau peningkatan hasil nyata.',
        ],
        hint: `Fokus pada definisi singkat serta tujuan utama penerapan ${cleanTopic}.`,
      },
      {
        question: `Sebutkan dua faktor kunci yang paling menentukan keberhasilan penerapan "${cleanTopic}" di lapangan!`,
        options: [],
        correctIndex: -1,
        answerKey: 'Perencanaan indikator yang jelas/terukur serta kedisiplinan pelaksanaan dan evaluasi berkala berbasis data.',
        steps: [
          `Langkah 1: Tinjau aspek persiapan sebelum menerapkan ${cleanTopic}.`,
          'Langkah 2: Tinjau aspek pemantauan atau kontrol selama proses berlangsung.',
        ],
      },
      {
        question: `Apa kesalahan umum yang sering dilakukan pemula saat mempelajari atau mempraktikkan "${cleanTopic}"?`,
        options: [],
        correctIndex: -1,
        answerKey: 'Melakukan eksekusi berdasarkan perkiraan semata tanpa pencatatan, ukuran kinerja yang jelas, maupun evaluasi rutin.',
        steps: [
          'Langkah 1: Identifikasi celah antara teori dan kebiasaan praktis.',
          'Langkah 2: Tetapkan langkah pencegahan sederhana agar kesalahan tidak berulang.',
        ],
      },
      {
        question: `Berikan satu contoh indikator atau tolok ukur keberhasilan untuk mengevaluasi "${cleanTopic}"!`,
        options: [],
        correctIndex: -1,
        answerKey: `Peningkatan konsistensi hasil, penurunan tingkat kesalahan/pemborosan, serta pencapaian target waktu maupun anggaran pada ${cleanTopic}.`,
        steps: [
          'Langkah 1: Pilih angka atau metrik nyata yang dapat diamati.',
          'Langkah 2: Bandingkan kondisi sebelum dan sesudah perbaikan diterapkan.',
        ],
      },
      {
        question: `Bagaimana langkah pertama yang disarankan bagi seorang pemula sebelum menerapkan "${cleanTopic}" secara penuh?`,
        options: [],
        correctIndex: -1,
        answerKey: 'Melakukan pemetaan kondisi awal, menetapkan satu prioritas kecil sebagai uji coba terukur, lalu mendokumentasikan hasilnya.',
        steps: [
          'Langkah 1: Mulai dari lingkup terkecil dengan risiko paling rendah.',
          'Langkah 2: Catat hasil uji coba sebelum memperluas skala.',
        ],
      },
    ];
  }

  if (questionType === 'studi_kasus') {
    return [
      {
        question: `Studi Kasus (${cleanTopic}): Sebuah tim usaha kecil ingin membenahi penerapan "${cleanTopic}" karena selama 3 bulan terakhir hasil kerja masih naik-turun dan sulit dievaluasi. Susun rencana perbaikan awal dalam 3 langkah terstruktur!`,
        options: [],
        correctIndex: -1,
        answerKey: `1) Audit kondisi saat ini terkait ${cleanTopic} menggunakan data riil; 2) Susun standar kerja sederhana (SOP) dan target 30 hari; 3) Lakukan evaluasi mingguan berbasis hasil terukur.`,
        steps: [
          `Langkah 1: Kumpulkan data dasar dan akar masalah utama pada ${cleanTopic}.`,
          'Langkah 2: Tetapkan indikator keberhasilan yang bisa dipantau tiap minggu.',
          'Langkah 3: Libatkan tim pelaksana agar perubahan berjalan konsisten.',
        ],
        hint: 'Gunakan urutan audit kondisi awal → penetapan aturan/target → evaluasi berkala.',
      },
      {
        question: `Studi Kasus (${cleanTopic}): Anggaran tim Anda terbatas hanya Rp 1.500.000 per bulan, namun target kualitas hasil di bidang "${cleanTopic}" wajib dipertahankan. Keputusan prioritas apa yang harus Anda ambil agar biaya tetap hemat namun mutu terjaga?`,
        options: [],
        correctIndex: -1,
        answerKey: 'Memprioritaskan pos pengeluaran yang langsung berdampak pada kualitas inti serta mengurangi aktivitas berbiaya tinggi yang belum teruji efektivitasnya.',
        steps: [
          'Langkah 1: Pisahkan kebutuhan wajib (core value) dari pengeluaran tambahan.',
          'Langkah 2: Uji solusi berbiaya rendah dan ukur dampaknya sebelum menambah anggaran.',
        ],
      },
      {
        question: `Studi Kasus (${cleanTopic}): Setelah 6 minggu berjalan, strategi baru terkait "${cleanTopic}" menunjukkan gejala penurunan performa sebesar 15%. Bagaimana langkah diagnosis dan koreksi yang paling tepat?`,
        options: [],
        correctIndex: -1,
        answerKey: 'Menelusuri titik penurunan pada tahapan proses secara objektif, membandingkan data sebelum dan sesudah perubahan, lalu menyesuaikan satu variabel perbaikan utama terlebih dahulu.',
        steps: [
          'Langkah 1: Hindari mengubah seluruh sistem secara mendadak tanpa data.',
          'Langkah 2: Uji perbaikan pada hambatan paling dominan terlebih dahulu.',
        ],
      },
    ];
  }

  // Default: Pilihan Ganda adaptable to any topic
  return [
    {
      question: `Apa tujuan utama dari pemahaman terstruktur mengenai "${cleanTopic}" (${depthTag})?`,
      options: [
        `Membantu pengambilan keputusan yang terukur, efisien, dan minim kesalahan saat menerapkan ${cleanTopic}`,
        'Menghilangkan seluruh kebutuhan pencatatan dan evaluasi data',
        'Membuat proses kerja berjalan tanpa arah maupun target yang jelas',
        'Hanya sebagai teori hafalan tanpa manfaat di praktik nyata',
      ],
      correctIndex: 0,
      answerKey: `Membantu pengambilan keputusan yang terukur, efisien, dan minim kesalahan saat menerapkan ${cleanTopic}`,
      steps: [
        `Langkah 1: Pahami bahwa ${cleanTopic} dirancang untuk memecahkan persoalan nyata secara sistematis.`,
        'Langkah 2: Keputusan yang didasari kerangka jelas mengurangi risiko pemborosan sumber daya.',
      ],
      hint: 'Pilih jawaban yang menekankan keterukuran, efisiensi, dan praktik nyata.',
    },
    {
      question: `Langkah persiapan awal paling tepat sebelum menerapkan "${cleanTopic}" pada skala nyata adalah:`,
      options: [
        'Mengabaikan data kondisi awal dan langsung berutang besar',
        'Mengumpulkan data kondisi saat ini, menentukan tujuan spesifik, dan menetapkan indikator keberhasilan',
        'Meniru langkah pihak lain secara acak tanpa menyesuaikan kebutuhan sendiri',
        'Menunda seluruh perencanaan hingga terjadi masalah besar',
      ],
      correctIndex: 1,
      answerKey: 'Mengumpulkan data kondisi saat ini, menentukan tujuan spesifik, dan menetapkan indikator keberhasilan',
      steps: [
        'Langkah 1: Setiap proses perbaikan dimulai dari pemetaan kondisi awal (baseline).',
        'Langkah 2: Tujuan spesifik mempermudah pemantauan kemajuan secara objektif.',
      ],
    },
    {
      question: `Dalam mengevaluasi keberhasilan "${cleanTopic}", manakah indikator yang paling objektif untuk dipantau?`,
      options: [
        'Perasaan pribadi tanpa bukti catatan apa pun',
        'Perbandingan data realisasi sebelum dan sesudah penerapan terhadap target yang telah disepakati',
        'Banyaknya rumor yang beredar tanpa verifikasi',
        'Lama waktu rapat tanpa tindak lanjut tertulis',
      ],
      correctIndex: 1,
      answerKey: 'Perbandingan data realisasi sebelum dan sesudah penerapan terhadap target yang telah disepakati',
      steps: [
        'Langkah 1: Evaluasi objektif selalu membandingkan angka aktual dengan sasaran awal.',
        'Langkah 2: Dari selisih data tersebut, perbaikan selanjutnya dapat dirancang tepat sasaran.',
      ],
    },
    {
      question: `Apabila ditemukan kendala berulang saat mempraktikkan "${cleanTopic}", pendekatan solusi yang paling efektif adalah:`,
      options: [
        'Menyalahkan pihak luar tanpa meninjau proses internal',
        'Mencari akar penyebab masalah (root cause), menyusun penyesuaian SOP ringkas, lalu mengujinya secara terukur',
        'Menghentikan seluruh pencatatan agar kendala tidak terlihat',
        'Mengganti seluruh tujuan utama setiap hari',
      ],
      correctIndex: 1,
      answerKey: 'Mencari akar penyebab masalah (root cause), menyusun penyesuaian SOP ringkas, lalu mengujinya secara terukur',
      steps: [
        'Langkah 1: Menyelesaikan gejala luar saja akan membuat masalah kembali muncul.',
        'Langkah 2: Menangani akar penyebab lewat perbaikan prosedur memberi hasil jangka panjang.',
      ],
    },
    {
      question: `Mengapa konsistensi pencatatan dan tinjauan rutin berperan besar dalam keberhasilan "${cleanTopic}"?`,
      options: [
        'Karena membantu mendeteksi penyimpangan sejak dini sebelum berdampak besar',
        'Karena membuat pekerjaan menjadi lambat tanpa manfaat',
        'Supaya tim tidak perlu berkolaborasi satu sama lain',
        'Agar rencana awal tidak pernah boleh diperbarui',
      ],
      correctIndex: 0,
      answerKey: 'Karena membantu mendeteksi penyimpangan sejak dini sebelum berdampak besar',
      steps: [
        'Langkah 1: Catatan berkala membentuk rekam jejak historis yang akurat.',
        'Langkah 2: Deteksi dini memudahkan koreksi cepat dengan biaya minimal.',
      ],
    },
  ];
}

export function generateCuratedQuestions(params: {
  topic: string;
  count: 3 | 5 | 10;
  difficulty: QuestionDifficulty;
  questionType: QuestionType;
}): GeneratedQuestionItem[] {
  const { topic, count, difficulty, questionType } = params;
  const matchedPool = findMatchingPool(topic);

  // Pull primary pool or dynamic topic builder
  let sourceList: Omit<GeneratedQuestionItem, 'id'>[] = [];
  if (matchedPool) {
    sourceList =
      questionType === 'isian_singkat'
        ? [...matchedPool.shortAnswer]
        : questionType === 'studi_kasus'
        ? [...matchedPool.caseStudy]
        : [...matchedPool.mc];
  }

  const genericFallback = buildGenericQuestionsForTopic(topic, questionType, difficulty);
  const combined = [...sourceList, ...genericFallback];

  // Adjust ordering by difficulty so Easy picks foundational items first & Hard surfaces deeper items
  const ordered =
    difficulty === 'sulit'
      ? [...combined].reverse()
      : difficulty === 'menengah'
      ? shuffleArray(combined)
      : combined;

  // Also ensure we always have enough unique questions up to `count` (3, 5, or 10)
  const result: GeneratedQuestionItem[] = [];
  let cursor = 0;
  while (result.length < count) {
    const base = ordered[cursor % ordered.length];
    const isDuplicateCycle = cursor >= ordered.length;
    const questionText = isDuplicateCycle
      ? `${base.question} (Pendalaman Lanjutan #${result.length + 1})`
      : base.question;
    result.push({
      id: result.length + 1,
      question: questionText,
      options: base.options ? [...base.options] : [],
      correctIndex: base.correctIndex,
      answerKey: base.answerKey,
      steps: base.steps ? [...base.steps] : [],
      hint: base.hint,
    });
    cursor += 1;
  }

  return result;
}
