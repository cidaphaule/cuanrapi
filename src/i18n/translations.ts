import type { Language } from '../types';

export interface TranslationDict {
  nav: {
    home: string;
    modules: string;
    aiStudio: string;
    bookkeeping: string;
    packages: string;
    founders: string;
    loginRegister: string;
    workspace: string;
    logout: string;
    lightMode: string;
    darkMode: string;
    founderPortalBtn: string;
    profileMenu: string;
    profileBiodata: string;
    profileReports: string;
    reportOverview: string;
    reportIncome: string;
    reportBalance: string;
    reportJournal: string;
    biodataOwner: string;
    biodataCompany: string;
    biodataType: string;
    biodataEmail: string;
    biodataPhone: string;
    biodataOffice: string;
    biodataAddress: string;
    biodataPlan: string;
    coinCursorOn: string;
    coinCursorOff: string;
    coinCursorTitle: string;
  };
  hero: {
    marqueeText: string;
    lanyardTagline: string;
    lanyardSolution: string;
    lanyardIdentityLabel: string;
    advisoryTag: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    ctaAiStudio: string;
    highlight1Title: string;
    highlight1Desc: string;
    highlight2Title: string;
    highlight2Desc: string;
    highlight3Title: string;
    highlight3Desc: string;
    kpiSectionTitle: string;
    editorialKicker: string;
    atelierCaption: string;
    atelierSubcaption: string;
    editorialSectionSub: string;
    pillar01Num: string;
    pillar01Label: string;
    pillar02Num: string;
    pillar02Label: string;
    pillar03Num: string;
    pillar03Label: string;
    gallery01Title: string;
    gallery01Desc: string;
    gallery02Title: string;
    gallery02Desc: string;
    gallery03Title: string;
    gallery03Desc: string;
    gallery04Title: string;
    gallery04Desc: string;
    videoControls: {
      play: string;
      pause: string;
      prev: string;
      next: string;
      slideLabel: string;
      liveAnimationBadge: string;
    };
    videoSlides: {
      id: string;
      stepLabel: string;
      title: string;
      caption: string;
      highlights: string[];
    }[];
  };
  modules: {
    badge: string;
    title: string;
    subtitle: string;
    selectLabel: string;
    rpsPrefix: string;
    exampleLabel: string;
    keyTakeaway: string;
    quizTitle: string;
    quizDesc: string;
    generateQuiz: string;
    generatingQuiz: string;
    submitQuiz: string;
    retakeQuiz: string;
    scoreLabel: string;
    gamePoints: string;
    gameStreak: string;
    gameLives: string;
    gameTimer: string;
    gameQuestionOf: string;
    gameNext: string;
    gameFinish: string;
    gameVictoryTitle: string;
    gameOverTitle: string;
    gameAccuracy: string;
    gameBestStreak: string;
    gameSoundOn: string;
    gameSoundOff: string;
    gamePoweredBy: string;
    diffEasy: string;
    diffMedium: string;
    diffHard: string;
    botTitle: string;
    botDesc: string;
    botPlaceholder: string;
    botSend: string;
    botWelcome: string;
    botStreaming: string;
    botStop: string;
    botClear: string;
    botEnterHint: string;
    botContextQuiz: string;
    botPreviewModeNotice: string;
    botNetworkError: string;
  };
  aiStudio: {
    badge: string;
    title: string;
    subtitle: string;
    tabGenerator: string;
    tabChatbot: string;
    splitView: string;
    genTitle: string;
    genSubtitle: string;
    topicLabel: string;
    topicPlaceholder: string;
    quickTopicsLabel: string;
    sampleTopics: string[];
    countLabel: string;
    countUnit: string;
    difficultyLabel: string;
    diffEasy: string;
    diffMedium: string;
    diffHard: string;
    typeLabel: string;
    typeMc: string;
    typeShort: string;
    typeCase: string;
    generateBtn: string;
    generatingBtn: string;
    copyBtn: string;
    copiedBtn: string;
    regenBtn: string;
    questionsListTitle: string;
    autoScoreLabel: string;
    questionWord: string;
    correctBadge: string;
    unansweredBadge: string;
    wrongBadge: string;
    hintBtn: string;
    hintPrefix: string;
    discussBtn: string;
    yourAnswerLabel: string;
    yourAnswerPlaceholder: string;
    answerKeyPrefix: string;
    stepsTitle: string;
    checkAnswersBtn: string;
    checkedAnswersBtn: string;
    resetAnswersBtn: string;
    askBotAboutSetBtn: string;
    chatbotTitle: string;
    connectedQuestionsPrefix: string;
    activeTopicPrefix: string;
    clearChatBtn: string;
    streamingLabel: string;
    stopStreamBtn: string;
    quickPromptsLabel: string;
    chatPlaceholder: string;
    sendBtn: string;
    enterHint: string;
    welcomeMessage: string;
  };
  founders: {
    title: string;
    subtitle: string;
    photoHint: string;
    uploadPhoto: string;
    orgTitle: string;
    visionTitle: string;
    visionText: string;
    missionTitle: string;
    missionText: string;
    tbaBadge: string;
    portalCalloutKicker: string;
    portalCalloutDesc: string;
    portalOpenBtn: string;
    portalLoginBtn: string;
    roles: Record<string, { role: string; division: string }>;
  };
  auth: {
    loginTab: string;
    registerTab: string;
    founderTab: string;
    loginTitle: string;
    loginSubtitle: string;
    loginIdentifierLabel: string;
    accountPlaceholder: string;
    companyName: string;
    password: string;
    captchaLabel: string;
    captchaPlaceholder: string;
    captchaRefresh: string;
    captchaMismatch: string;
    captchaLoading: string;
    securityCode: string;
    requestCodeBtn: string;
    codeSentNotice: string;
    loginBtn: string;
    registerTitle: string;
    registerSubtitle: string;
    ownerName: string;
    email: string;
    personalPhone: string;
    officePhone: string;
    officePhoneOptional: string;
    address: string;
    businessType: string;
    selectBusinessType: string;
    customBusinessType: string;
    otherOption: string;
    registerBtn: string;
    registerSuccessCode: string;
    showPasswordLabel: string;
    hidePasswordLabel: string;
    forgotPasswordLink: string;
    forgotTitle: string;
    forgotSubtitle: string;
    forgotEmailLabel: string;
    forgotEmailPlaceholder: string;
    forgotSendCodeBtn: string;
    forgotSendingBtn: string;
    forgotCodeLabel: string;
    forgotCodePlaceholder: string;
    forgotVerifyBtn: string;
    forgotVerifyingBtn: string;
    forgotResendBtn: string;
    forgotNewPasswordLabel: string;
    forgotConfirmPasswordLabel: string;
    forgotPasswordMismatch: string;
    forgotSaveBtn: string;
    forgotSavingBtn: string;
    forgotBackToLogin: string;
    forgotPreviewHint: string;
    forgotSuccessReset: string;
  };
  tour: {
    title: string;
    stepOf: string;
    next: string;
    prev: string;
    finish: string;
    replayTour: string;
    steps: { title: string; body: string }[];
  };
  bookkeeping: {
    title: string;
    subtitle: string;
    loginRequiredTitle: string;
    loginRequiredDesc: string;
    goToLogin: string;
    dailyCash: string;
    monthlyCash: string;
    yearlyCash: string;
    totalTransactions: string;
    quickInputTitle: string;
    quickInputDesc: string;
    presetLabel: string;
    amountLabel: string;
    dateLabel: string;
    paymentMethodLabel: string;
    notesLabel: string;
    saveEntryBtn: string;
    cashMethod: string;
    bankMethod: string;
    creditMethod: string;
    tabs: {
      overview: string;
      history: string;
      journal: string;
      ledger: string;
      trialBalance: string;
      adjustments: string;
      incomeStatement: string;
      balanceSheet: string;
    };
    filterPeriod: string;
    filterDate: string;
    filterMonth: string;
    filterYear: string;
    allYears: string;
    clearFilters: string;
    printReport: string;
    exportPdf: string;
    bluetoothPrint: string;
    bluetoothConnected: string;
    bluetoothHelp: string;
    noTransactions: string;
    salesRevenue: string;
    cogsLabel: string;
    grossProfit: string;
    opExpenseLabel: string;
    netProfit: string;
    endingCash: string;
    fixedAssets: string;
    colDate: string;
    colActivity: string;
    colDebitCredit: string;
    colAmount: string;
    colAction: string;
    colAccountDesc: string;
    colAccountName: string;
    colTotalDebit: string;
    colTotalCredit: string;
    balancedTotal: string;
    adjHint: string;
    adjDepLabel: string;
    adjAccruedLabel: string;
    assetsTitle: string;
    cashBankLabel: string;
    receivablesLabel: string;
    netEquipmentLabel: string;
    totalAssets: string;
    liabilitiesEquityTitle: string;
    payablesLoansLabel: string;
    paidInCapitalLabel: string;
    retainedEarningsLabel: string;
    drawingsLabel: string;
    totalLiabilitiesEquity: string;
  };
  packages: {
    title: string;
    subtitle: string;
    trialBannerTitle: string;
    trialBannerDesc: string;
    activePlanLabel: string;
    recommendedLabel: string;
    choosePlan: string;
    currentPlan: string;
    paymentTitle: string;
    paymentSubtitle: string;
    qrisOption: string;
    gopayOption: string;
    barcodeTba: string;
    gopayTba: string;
    confirmPayBtn: string;
    paySuccess: string;
    autoNominalLabel: string;
    barcodeDirectedHint: string;
    barcodeReadyBadge: string;
    hoverToFillHint: string;
    merchantLabel: string;
    nmidNotice: string;
    cancelBtn: string;
    tiers: Record<
      'murah' | 'sedang' | 'lengkap',
      { name: string; audience: string; features: string[] }
    >;
  };
  consultation: {
    title: string;
    subtitle: string;
    lockedTitle: string;
    lockedDesc: string;
    upgradeBtn: string;
    recommendationsTitle: string;
    chatTitle: string;
    chatPlaceholder: string;
    sendBtn: string;
    calendarTitle: string;
    dateLabel: string;
    timeLabel: string;
    topicLabel: string;
    consultantLabel: string;
    bookBtn: string;
    confirmBtn: string;
    videoCallTitle: string;
    joinCall: string;
    leaveCall: string;
    camOn: string;
    camOff: string;
    micOn: string;
    micOff: string;
    clientMode: string;
    consultantMode: string;
    ruleNotice: string;
    manageMediaBtn: string;
    joinRoomTitle: string;
    joinRoomDescActive: string;
    joinRoomDescIdle: string;
    enterRoomBtn: string;
    joinCallNowBtn: string;
    viewCallRoomBtn: string;
    waitingInCallSuffix: string;
    enteredRoomSuffix: string;
    pendingAccBadge: string;
    rejectedBadge: string;
    completedBadge: string;
    submittingAppBtn: string;
  };
  mediaConsent: {
    title: string;
    subtitle: string;
    cameraLabel: string;
    cameraDesc: string;
    micLabel: string;
    micDesc: string;
    privacyNote: string;
    browserStatusLabel: string;
    statusGranted: string;
    statusPrompt: string;
    statusDenied: string;
    statusUnsupported: string;
    approveAndStartBtn: string;
    audioOnlyFallbackNotice: string;
    declineBtn: string;
    requestingBtn: string;
    errorNoSelection: string;
    errorBlockedHint: string;
  };
  founderPortal: {
    profileTab: string;
    consoleTab: string;
    consoleTitle: string;
    consoleSubtitle: string;
    activeFounderLabel: string;
    refreshBtn: string;
    liveSyncLabel: string;
    kpiTotalUsers: string;
    kpiPayingCustomers: string;
    kpiTrialUsers: string;
    kpiPendingAcc: string;
    kpiTotalTx: string;
    kpiOnlineRooms: string;
    planDistTitle: string;
    businessDistTitle: string;
    directoryTitle: string;
    directorySubtitle: string;
    searchBusinessPlaceholder: string;
    filterAllPlans: string;
    colCompany: string;
    colOwner: string;
    colCategory: string;
    colPlan: string;
    colTransactions: string;
    colStatus: string;
    colAction: string;
    emptyBusinesses: string;
    appointmentsTitle: string;
    appointmentsSubtitle: string;
    emptyAppointments: string;
    accBtn: string;
    completeBtn: string;
    openRoomBtn: string;
    statusRequested: string;
    statusConfirmed: string;
    statusCompleted: string;
    monitorTitle: string;
    monitorSubtitle: string;
    activeRoomLabel: string;
    selectRoomPrompt: string;
    inCallTag: string;
    onlineTag: string;
    offlineTag: string;
    startFounderCallBtn: string;
    endFounderCallBtn: string;
    chatWithClientPlaceholder: string;
    noRoomsYet: string;
  };
  businessTypes: string[];
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  id: {
    nav: {
      home: 'Beranda',
      modules: 'Materi Bisnis',
      aiStudio: 'Soal & AI',
      bookkeeping: 'Pembukuan',
      packages: 'Paket & Konsultasi',
      founders: 'Profil Founder',
      loginRegister: 'Masuk / Daftar',
      workspace: 'Ruang Kerja',
      logout: 'Keluar',
      lightMode: 'Mode Terang',
      darkMode: 'Mode Gelap',
      founderPortalBtn: 'ACC & Portal Founder',
      profileMenu: 'Profil Usaha',
      profileBiodata: 'Biodata Pemilik & UMKM',
      profileReports: 'Akses Cepat Laporan Keuangan',
      reportOverview: 'Ringkasan & Input Cepat',
      reportIncome: 'Laporan Laba Rugi',
      reportBalance: 'Neraca & Arus Kas',
      reportJournal: 'Jurnal Umum & Buku Besar',
      biodataOwner: 'Pemilik',
      biodataCompany: 'Usaha',
      biodataType: 'Kategori',
      biodataEmail: 'Email',
      biodataPhone: 'No. HP',
      biodataOffice: 'Telp. Kantor',
      biodataAddress: 'Alamat',
      biodataPlan: 'Paket Aktif',
      coinCursorOn: 'Kursor Koin Aktif',
      coinCursorOff: 'Kursor Standar',
      coinCursorTitle: 'Aktifkan/nonaktifkan kursor koin emas CuanRapi',
    },
    hero: {
      marqueeText: 'Selamat datang di CuanRapi',
      lanyardTagline: 'Grow ✣ Plan ✣ Profit',
      lanyardSolution: 'Solusi Keuangan Lebih Teratur dan Produktif untuk UMKM Indonesia',
      lanyardIdentityLabel: 'Identitas Resmi',
      advisoryTag: 'Private Advisory UMKM Indonesia',
      subtitle: 'Solusi Keuangan Lebih Teratur dan Produktif untuk UMKM Indonesia.',
      ctaPrimary: 'Mulai Pembukuan Gratis 3 Bulan',
      ctaSecondary: 'Pelajari 14 Materi Bisnis',
      ctaAiStudio: 'Generator Soal & Chat AI',
      highlight1Title: 'Input Nominal Instan',
      highlight1Desc: 'Cukup pilih jenis aktivitas usaha lalu masukkan nominal. Jurnal, buku besar, hingga neraca terbentuk otomatis.',
      highlight2Title: '14 Modul Bisnis & AI Tutor',
      highlight2Desc: 'Akses lengkap materi bisnis UMKM berbasis RPS, lengkap dengan generator kuis AI dan asisten belajar 24/7.',
      highlight3Title: 'Cetak PDF & Printer Bluetooth',
      highlight3Desc: 'Unduh laporan keuangan resmi atau hubungkan langsung ke printer thermal Bluetooth terdekat.',
      kpiSectionTitle: 'Dirancang untuk pelaku UMKM dari Sabang sampai Merauke',
      editorialKicker: 'Standar Perbankan & Pembukuan UMKM Indonesia',
      atelierCaption: 'Atelier Kopi, Fesyen & Kriya Nusantara',
      atelierSubcaption: 'Pencatatan kas harian, neraca, dan kendali stok dalam satu tampilan terkurasi.',
      editorialSectionSub: 'Ekosistem Visual & Layanan Inti Cuanrapi',
      pillar01Num: '01 / 06',
      pillar01Label: 'Langkah Siklus Akuntansi',
      pillar02Num: '14 Modul',
      pillar02Label: 'Kurikulum Bisnis Terkurasi',
      pillar03Num: '90 Hari',
      pillar03Label: 'Trial Gratis Akun Baru',
      gallery01Title: '01. Presisi Perbankan untuk Pembukuan Usaha Harian',
      gallery01Desc: 'Setiap pemasukan dan pengeluaran langsung membentuk Jurnal Umum, Buku Besar, Neraca Saldo, Penyesuaian, Laba Rugi, dan Neraca secara otomatis.',
      gallery02Title: '02. Atelier Fesyen, Ritel & Kerajinan Lokal',
      gallery02Desc: 'Preset pembukuan yang menyesuaikan kategori usaha Anda serta akses terbuka ke 14 modul manajemen bisnis.',
      gallery03Title: '03. Produksi Kuliner & Manajemen Arus Kas',
      gallery03Desc: 'Pantau saldo kas harian, bulanan, hingga tahunan dilengkapi cetak laporan PDF resmi dan printer thermal Bluetooth.',
      gallery04Title: '04. Latihan Soal Terkurasi & Konsultasi Founder',
      gallery04Desc: 'Uji pemahaman bisnis dengan bank soal terkurasi dan tingkatkan skala usaha bersama tim konsultan pendiri Cuanrapi.',
      videoControls: {
        play: 'Putar Video',
        pause: 'Jeda Video',
        prev: 'Slide Sebelumnya',
        next: 'Slide Berikutnya',
        slideLabel: 'Slide',
        liveAnimationBadge: 'VIDEO ANIMASI UMKM',
      },
      videoSlides: [
        {
          id: 'umkm-ecosystem',
          stepLabel: 'Animasi UMKM Nusantara',
          title: 'Dari Kedai Kopi, Kuliner hingga Kriya Lokal',
          caption: 'Saksikan bagaimana arus kas harian UMKM dicatat otomatis dan berubah menjadi laporan keuangan rapi berstandar perbankan.',
          highlights: ['Penjualan Kas & QRIS', 'Stok & HPP Bahan Baku', 'Grafik Laba Real-Time'],
        },
        {
          id: 'step-1-auth',
          stepLabel: 'Langkah 01 · Daftar & CAPTCHA',
          title: 'Registrasi UMKM & Login Aman dengan CAPTCHA',
          caption: 'Daftarkan usaha Anda dalam hitungan detik (gratis trial 90 hari), lalu masuk kapan saja dengan Nama Perusahaan/Akun, Password, dan verifikasi CAPTCHA.',
          highlights: ['Trial Gratis 3 Bulan', 'Biodata Profil Usaha', 'Keamanan CAPTCHA Aktif'],
        },
        {
          id: 'step-2-bookkeeping',
          stepLabel: 'Langkah 02 · Input Nominal',
          title: 'Isi Nominal Saja, 6 Siklus Akuntansi Jadi Otomatis',
          caption: 'Tanpa pusing debit-kredit manual. Jurnal Umum, Buku Besar, Neraca Saldo, Laba Rugi, dan PDF siap cetak tersusun seketika.',
          highlights: ['Preset Aktivitas UMKM', 'Laporan Laba Rugi & Neraca', 'Cetak PDF & Bluetooth'],
        },
        {
          id: 'step-3-ai-founder',
          stepLabel: 'Langkah 03 · Belajar & Konsultasi',
          title: '14 Modul Bisnis, AI Tutor Real-Time & Video Founder',
          caption: 'Diskusi interaktif streaming dengan Asisten Belajar AI CuanRapi dan terhubung langsung ke Founder via Paket Lengkap.',
          highlights: ['Asisten AI Streaming', 'Generator Soal Terkurasi', 'Video Call 2 Arah Founder'],
        },
      ],
    },
    modules: {
      badge: 'Akses Terbuka Tanpa Login',
      title: 'Materi Bisnis & Manajemen UMKM',
      subtitle: 'Pelajari 14 topik bisnis komprehensif dalam Bahasa Indonesia, Inggris, atau Mandarin lengkap dengan kuis AI dan asisten belajar.',
      selectLabel: 'Pilih Topik Materi Bisnis',
      rpsPrefix: 'Kaitan RPS',
      exampleLabel: 'Studi Kasus & Contoh Penerapan',
      keyTakeaway: 'Intisari Utama',
      quizTitle: 'Kuis Pemahaman Materi (AI)',
      quizDesc: 'Buat soal latihan otomatis sesuai topik materi yang sedang dipelajari untuk menguji pemahaman Anda.',
      generateQuiz: 'Generate Soal Kuis',
      generatingQuiz: 'Menyusun Soal Kuis...',
      submitQuiz: 'Periksa Jawaban',
      retakeQuiz: 'Buat Kuis Baru',
      scoreLabel: 'Skor Anda',
      gamePoints: 'Poin',
      gameStreak: 'Kombo',
      gameLives: 'Nyawa',
      gameTimer: 'Waktu',
      gameQuestionOf: 'Level',
      gameNext: 'Lanjut Level Berikutnya',
      gameFinish: 'Lihat Hasil Akhir',
      gameVictoryTitle: 'Tantangan Kuis Selesai!',
      gameOverTitle: 'Kesempatan Habis — Coba Lagi!',
      gameAccuracy: 'Akurasi',
      gameBestStreak: 'Kombo Terbaik',
      gameSoundOn: 'Suara Aktif',
      gameSoundOff: 'Suara Mati',
      gamePoweredBy: 'Bank Soal Terkurasi Cuanrapi',
      diffEasy: 'Dasar',
      diffMedium: 'Menengah',
      diffHard: 'Tantangan',
      botTitle: 'Asisten Belajar AI Cuanrapi',
      botDesc: 'Tanyakan konsep, rumus, atau contoh kasus terkait materi dan kuis ini secara real-time.',
      botPlaceholder: 'Tulis pertanyaan seputar materi atau soal kuis ini...',
      botSend: 'Kirim',
      botWelcome: 'Halo! Saya siap membantu Anda memahami materi ini secara real-time. Silakan ajukan pertanyaan kapan saja.',
      botStreaming: 'Sedang mengetik / streaming...',
      botStop: 'Hentikan',
      botClear: 'Bersihkan Chat',
      botEnterHint: 'Tekan Enter untuk kirim · Shift+Enter baris baru',
      botContextQuiz: 'Peka konteks kuis aktif di layar',
      botPreviewModeNotice: 'Mode Simulasi Edukatif Real-Time aktif (Preview)',
      botNetworkError: 'Koneksi ke asisten AI terganggu. Silakan coba lagi.',
    },
    aiStudio: {
      badge: 'Workspace Belajar Interaktif · Soal Otomatis & Asisten Belajar',
      title: 'Generator Soal Otomatis & Asisten Belajar AI',
      subtitle: 'Susun latihan soal terstruktur sesuai topik pilihan Anda, periksa skor otomatis beserta pembahasannya, dan diskusikan secara real-time dengan Asisten Belajar AI.',
      tabGenerator: 'Generator Soal',
      tabChatbot: 'AI Chatbot',
      splitView: 'Tampilan Berdampingan',
      genTitle: '1. Generator Soal Otomatis',
      genSubtitle: 'Atur topik, jumlah soal, tingkat kesulitan, dan tipe soal lalu tekan Generate Soal.',
      topicLabel: 'Topik / Materi Pembelajaran',
      topicPlaceholder: 'Contoh: Analisis SWOT UMKM, Persamaan Dasar Akuntansi, Strategi Harga...',
      quickTopicsLabel: 'Topik cepat:',
      sampleTopics: [
        'Analisis SWOT UMKM',
        'Siklus Akuntansi & Neraca',
        'Strategi Pemasaran 4P',
        'Manajemen Arus Kas Harian',
        'Identitas Bisnis & Bentuk Hukum Usaha',
      ],
      countLabel: 'Jumlah Soal',
      countUnit: 'Soal',
      difficultyLabel: 'Tingkat Kesulitan',
      diffEasy: 'Mudah',
      diffMedium: 'Menengah',
      diffHard: 'Sulit',
      typeLabel: 'Tipe Soal',
      typeMc: 'Pilihan Ganda',
      typeShort: 'Isian',
      typeCase: 'Studi Kasus',
      generateBtn: 'Generate Soal',
      generatingBtn: 'Menyusun Soal Terkurasi...',
      copyBtn: 'Salin Soal',
      copiedBtn: 'Soal Tersalin!',
      regenBtn: 'Buat Ulang Soal',
      questionsListTitle: 'Daftar Soal',
      autoScoreLabel: 'Skor Otomatis',
      questionWord: 'Soal',
      correctBadge: 'Jawaban Benar',
      unansweredBadge: 'Belum Dijawab',
      wrongBadge: 'Kurang Tepat',
      hintBtn: 'Petunjuk',
      hintPrefix: 'Petunjuk:',
      discussBtn: 'Diskusi',
      yourAnswerLabel: 'Jawaban Anda',
      yourAnswerPlaceholder: 'Ketik jawaban Anda di sini sebelum memeriksa kunci jawaban...',
      answerKeyPrefix: 'Kunci Jawaban:',
      stepsTitle: 'Pembahasan Langkah demi Langkah:',
      checkAnswersBtn: 'Periksa Jawaban',
      checkedAnswersBtn: 'Jawaban Sudah Diperiksa',
      resetAnswersBtn: 'Reset Jawaban',
      askBotAboutSetBtn: 'Tanya Chatbot tentang Soal Ini',
      chatbotTitle: '2. AI Chatbot (Asisten Belajar)',
      connectedQuestionsPrefix: 'Terhubung dengan',
      activeTopicPrefix: 'Topik aktif:',
      clearChatBtn: 'Bersihkan Riwayat',
      streamingLabel: 'Sedang mengetik / streaming...',
      stopStreamBtn: 'Hentikan',
      quickPromptsLabel: 'Contoh Pertanyaan Cepat:',
      chatPlaceholder: 'Tanya bebas seputar materi atau bahas soal...',
      sendBtn: 'Kirim',
      enterHint: 'Enter kirim · Shift+Enter baris baru',
      welcomeMessage:
        'Halo! Saya Asisten Belajar AI CuanRapi. Anda dapat bertanya bebas seputar materi apa saja, meminta penjelasan ulang dengan bahasa sederhana, atau berdiskusi real-time tentang soal yang baru dibuat.',
    },
    founders: {
      title: 'Profil Founder & Struktur Organisasi',
      subtitle: 'Tim pendiri CuanRapi yang berdedikasi membantu UMKM Indonesia bertumbuh dengan pencatatan keuangan yang rapi dan terukur.',
      photoHint: 'Foto resmi founder',
      uploadPhoto: 'Unggah Foto',
      orgTitle: 'Struktur Organisasi Perusahaan',
      visionTitle: 'Visi Perusahaan',
      visionText:
        'Menjadi platform manajemen keuangan dan edukasi bisnis UMKM terdepan di Indonesia yang terpercaya, berintegritas, dan berwibawa dalam mewujudkan usaha mikro, kecil, dan menengah yang tertib pembukuan, mandiri secara finansial, serta berdaya saing berkelanjutan.',
      missionTitle: 'Misi Perusahaan',
      missionText:
        '1. Menghadirkan sistem pembukuan otomatis berstandar akuntansi yang mudah diakses oleh seluruh lapisan pelaku UMKM.\n2. Menyediakan kurikulum edukasi bisnis praktis dan pendampingan AI cerdas untuk meningkatkan literasi keuangan pengusaha.\n3. Membuka akses konsultasi strategis langsung bersama tim pendiri bagi mitra bisnis guna mempercepat pertumbuhan usaha yang sehat dan menguntungkan.\n4. Menjaga tata kelola layanan yang transparan, aman, dan berorientasi pada keberhasilan jangka panjang pelanggan.',
      tbaBadge: 'Resmi',
      portalCalloutKicker: 'Portal Khusus Tim Founder Cuanrapi',
      portalCalloutDesc:
        'Masuk menggunakan akun Founder untuk mengakses Tools ACC Janji Temu, statistik pelanggan UMKM, dan memulai panggilan konsultasi 2 arah.',
      portalOpenBtn: 'Buka Tools ACC Founder',
      portalLoginBtn: 'Masuk Founder & Tools ACC',
      roles: {
        jafar: {
          role: 'Chief Executive Officer & Lead Business Strategist',
          division: 'Kepemimpinan Eksekutif & Strategi UMKM',
        },
        davina: {
          role: 'Chief Operating Officer & Client Experience',
          division: 'Operasional & Penjadwalan Konsultan',
        },
        nadya: {
          role: 'Chief Financial Officer & Accounting Architect',
          division: 'Sistem Akuntansi & Kepatuhan Keuangan',
        },
        annisa: {
          role: 'Chief Technology Officer & Product Lead',
          division: 'Rekayasa Platform & Pembelajaran AI',
        },
      },
    },
    auth: {
      loginTab: 'Masuk',
      registerTab: 'Daftar UMKM',
      founderTab: 'Masuk Founder',
      loginTitle: 'Masuk ke Akun Usaha Anda',
      loginSubtitle: 'Masukkan Nama Perusahaan / Akun, Password, dan 6 angka CAPTCHA untuk melanjutkan.',
      loginIdentifierLabel: 'Nama Perusahaan / Akun',
      accountPlaceholder: 'Contoh: Kopi Nusantara Jaya atau email@usaha.id',
      companyName: 'Nama Perusahaan / Usaha',
      password: 'Kata Sandi',
      captchaLabel: 'Verifikasi CAPTCHA (Angka)',
      captchaPlaceholder: 'Ketik 6 angka CAPTCHA di samping...',
      captchaRefresh: 'Muat Ulang Angka',
      captchaMismatch: 'Angka CAPTCHA tidak sesuai. Silakan periksa kembali atau muat ulang.',
      captchaLoading: 'Memuat angka CAPTCHA...',
      securityCode: 'Kode Verifikasi',
      requestCodeBtn: 'Muat Ulang',
      codeSentNotice: 'Kode:',
      loginBtn: 'Masuk Sekarang',
      registerTitle: 'Daftarkan UMKM Anda',
      registerSubtitle: 'Nikmati masa uji coba gratis 3 bulan penuh untuk seluruh pencatatan keuangan.',
      ownerName: 'Nama Pemilik Usaha',
      email: 'Alamat Email',
      personalPhone: 'No. Telepon Pribadi',
      officePhone: 'No. Telepon Kantor / Usaha',
      officePhoneOptional: 'Opsional',
      address: 'Alamat Lengkap Usaha',
      businessType: 'Jenis Usaha UMKM',
      selectBusinessType: 'Pilih jenis usaha...',
      customBusinessType: 'Tulis Jenis Usaha Anda',
      otherOption: 'Lain-lain',
      registerBtn: 'Daftar & Mulai Trial 3 Bulan',
      registerSuccessCode: 'Akun berhasil dibuat! Masa uji coba gratis 3 bulan Anda sudah aktif.',
      showPasswordLabel: 'Tampilkan kata sandi',
      hidePasswordLabel: 'Sembunyikan kata sandi',
      forgotPasswordLink: 'Lupa Password?',
      forgotTitle: 'Reset Kata Sandi via Email',
      forgotSubtitle: 'Masukkan email usaha terdaftar untuk menerima kode verifikasi 6 digit.',
      forgotEmailLabel: 'Email Terdaftar',
      forgotEmailPlaceholder: 'Contoh: owner@usaha.id',
      forgotSendCodeBtn: 'Kirim Kode Verifikasi',
      forgotSendingBtn: 'Mengirim Kode...',
      forgotCodeLabel: 'Kode Verifikasi Email (6 Digit)',
      forgotCodePlaceholder: 'Masukkan 6 angka dari email...',
      forgotVerifyBtn: 'Verifikasi Kode',
      forgotVerifyingBtn: 'Memverifikasi...',
      forgotResendBtn: 'Kirim Ulang Kode',
      forgotNewPasswordLabel: 'Kata Sandi Baru (min. 6 karakter)',
      forgotConfirmPasswordLabel: 'Ulangi Kata Sandi Baru',
      forgotPasswordMismatch: 'Konfirmasi kata sandi baru belum sama.',
      forgotSaveBtn: 'Simpan Kata Sandi Baru',
      forgotSavingBtn: 'Menyimpan...',
      forgotBackToLogin: 'Kembali ke Halaman Masuk',
      forgotPreviewHint: 'Mode Preview (SMTP server belum diatur) — Kode verifikasi Anda:',
      forgotSuccessReset: 'Kata sandi berhasil diperbarui! Silakan masuk menggunakan kata sandi baru Anda.',
    },
    tour: {
      title: 'Tur Pengenalan Fitur Cuanrapi',
      stepOf: 'Langkah',
      next: 'Lanjut',
      prev: 'Kembali',
      finish: 'Selesai & Mulai',
      replayTour: 'Ulangi Tur Fitur',
      steps: [
        {
          title: 'Input Transaksi Cukup Isi Nominal',
          body: 'Anda tidak perlu menghafal debit atau kredit. Pilih jenis transaksi UMKM yang sudah disiapkan lalu isi nominal rupiahnya.',
        },
        {
          title: 'Siklus Akuntansi 6 Langkah Otomatis',
          body: 'Setiap transaksi langsung membentuk Jurnal Umum, Buku Besar, Neraca Saldo, Penyesuaian, Laba Rugi, dan Neraca secara otomatis.',
        },
        {
          title: 'Saldo Kas & Filter Riwayat Lengkap',
          body: 'Pantau saldo kas harian, bulanan, dan tahunan serta filter riwayat transaksi berdasarkan tanggal, bulan, atau tahun.',
        },
        {
          title: 'Cetak PDF & Printer Bluetooth',
          body: 'Cetak laporan keuangan langsung ke printer kertas, unduh PDF, atau kirim struk laporan ke printer thermal Bluetooth terdekat.',
        },
        {
          title: 'Konsultasi Founder & 14 Materi Bisnis',
          body: 'Tingkatkan ke Paket Lengkap untuk konsultasi tatap muka 2 arah dengan founder, atau pelajari 14 materi bisnis dengan AI Tutor.',
        },
      ],
    },
    bookkeeping: {
      title: 'Pembukuan & Siklus Akuntansi UMKM',
      subtitle: 'Pencatatan otomatis yang disesuaikan dengan jenis usaha Anda.',
      loginRequiredTitle: 'Masuk untuk Mengakses Pembukuan Usaha',
      loginRequiredDesc: 'Silakan daftar atau masuk menggunakan nama perusahaan atau email Anda. Pengguna baru mendapatkan Trial Gratis 3 Bulan.',
      goToLogin: 'Masuk atau Daftar',
      dailyCash: 'Saldo Kas Harian',
      monthlyCash: 'Saldo Kas Bulanan',
      yearlyCash: 'Saldo Kas Tahunan',
      totalTransactions: 'Total Transaksi',
      quickInputTitle: 'Input Transaksi Cepat (Cukup Isi Nominal)',
      quickInputDesc: 'Sistem telah menyiapkan akun debit & kredit otomatis sesuai aktivitas UMKM Anda.',
      presetLabel: 'Pilih Aktivitas / Jenis Transaksi',
      amountLabel: 'Nominal (Rp)',
      dateLabel: 'Tanggal Transaksi',
      paymentMethodLabel: 'Metode Kas',
      notesLabel: 'Catatan Tambahan (Opsional)',
      saveEntryBtn: 'Simpan Transaksi',
      cashMethod: 'Tunai / Kas',
      bankMethod: 'Transfer Bank / QRIS',
      creditMethod: 'Tempo / Piutang-Utang',
      tabs: {
        overview: 'Ringkasan & Input',
        history: 'Riwayat Transaksi',
        journal: '1. Jurnal Umum',
        ledger: '2. Buku Besar',
        trialBalance: '3. Neraca Saldo',
        adjustments: '4. Penyesuaian',
        incomeStatement: '5. Laba Rugi',
        balanceSheet: '6. Neraca & Arus Kas',
      },
      filterPeriod: 'Filter Periode:',
      filterDate: 'Filter Tanggal',
      filterMonth: 'Filter Bulan',
      filterYear: 'Filter Tahun',
      allYears: 'Semua Tahun',
      clearFilters: 'Reset Filter',
      printReport: 'Print Laporan',
      exportPdf: 'Cetak PDF',
      bluetoothPrint: 'Cetak Bluetooth',
      bluetoothConnected: 'Printer Bluetooth Terhubung',
      bluetoothHelp: 'Hubungkan ke printer thermal Bluetooth terdekat (ESC/POS).',
      noTransactions: 'Belum ada transaksi pada periode ini. Mulai catat transaksi pertama Anda di panel input.',
      salesRevenue: 'Pendapatan Penjualan',
      cogsLabel: 'Harga Pokok / Bahan Baku',
      grossProfit: 'Laba Kotor (Gross Profit)',
      opExpenseLabel: 'Beban Operasional & Penyesuaian',
      netProfit: 'Laba / (Rugi) Bersih',
      endingCash: 'Saldo Kas Akhir',
      fixedAssets: 'Peralatan & Aset Tetap',
      colDate: 'Tanggal',
      colActivity: 'Aktivitas',
      colDebitCredit: 'Debit → Kredit',
      colAmount: 'Nominal',
      colAction: 'Aksi',
      colAccountDesc: 'Akun & Keterangan',
      colAccountName: 'Nama Akun',
      colTotalDebit: 'Total Debit',
      colTotalCredit: 'Total Kredit',
      balancedTotal: 'TOTAL SEIMBANG (BALANCED)',
      adjHint: 'Masukkan penyesuaian akhir periode (misalnya penyusutan peralatan usaha atau beban yang masih harus dibayar). Nilai ini otomatis masuk ke Laba Rugi dan Neraca.',
      adjDepLabel: 'Beban Penyusutan Peralatan (Rp)',
      adjAccruedLabel: 'Beban Terutang / Akrual Akhir Bulan (Rp)',
      assetsTitle: 'Aset (Assets)',
      cashBankLabel: 'Kas & Bank',
      receivablesLabel: 'Piutang Usaha',
      netEquipmentLabel: 'Peralatan & Aset Bersih',
      totalAssets: 'TOTAL ASET',
      liabilitiesEquityTitle: 'Liabilitas & Ekuitas',
      payablesLoansLabel: 'Utang Usaha & Pinjaman',
      paidInCapitalLabel: 'Modal Pemilik Disetor',
      retainedEarningsLabel: 'Laba Ditahan Periode Berjalan',
      drawingsLabel: 'Prive (Penarikan Pemilik)',
      totalLiabilitiesEquity: 'TOTAL LIABILITAS + EKUITAS',
    },
    packages: {
      title: 'Paket Layanan & Pembayaran',
      subtitle: 'Pilih paket pembukuan sesuai skala UMKM Anda. Setiap akun baru otomatis mendapat Trial 3 Bulan Gratis.',
      trialBannerTitle: 'Masa Uji Coba Gratis 3 Bulan Aktif untuk Pengguna Baru',
      trialBannerDesc: 'Coba seluruh alur pencatatan keuangan UMKM tanpa biaya selama 90 hari pertama.',
      activePlanLabel: 'Paket Aktif',
      recommendedLabel: 'Direkomendasikan untuk Pencatatan Lebih Lengkap',
      choosePlan: 'Pilih & Bayar Paket',
      currentPlan: 'Paket Saat Ini',
      paymentTitle: 'Formulir Pembayaran Paket',
      paymentSubtitle: 'Arahkan kursor atau ketuk Barcode QRIS resmi CuanRapi agar nominal terisi otomatis.',
      qrisOption: 'Barcode Pembayaran QRIS Resmi',
      gopayOption: 'QRIS Resmi',
      barcodeTba: 'Pindai kode QRIS resmi CuanRapi (ANNISA ZAMI · NMID: ID1026665751453) menggunakan e-wallet atau mobile banking Anda.',
      gopayTba: '',
      confirmPayBtn: 'Konfirmasi Pembayaran & Aktifkan Paket',
      paySuccess: 'Pembayaran berhasil dicatat! Paket Anda telah aktif.',
      autoNominalLabel: 'Nominal Pembayaran QRIS (Terisi Otomatis)',
      barcodeDirectedHint: 'Barcode diarahkan — nominal otomatis terkunci sesuai paket:',
      barcodeReadyBadge: 'Barcode QRIS Terarah · Nominal Siap',
      hoverToFillHint: 'Arahkan atau ketuk barcode QRIS di samping untuk mengisi nominal otomatis.',
      merchantLabel: 'Merchant QRIS: ANNISA ZAMI',
      nmidNotice: 'NMID: ID1026665751453 · Pembayaran Hanya Melalui Barcode QRIS',
      cancelBtn: 'Batal',
      tiers: {
        murah: {
          name: 'Paket Murah',
          audience: 'UMKM Perintis / Mikro',
          features: [
            'Input nominal transaksi harian otomatis',
            'Ringkasan saldo kas harian, bulanan & tahunan',
            'Riwayat transaksi filter tanggal, bulan & tahun',
          ],
        },
        sedang: {
          name: 'Paket Sedang',
          audience: 'UMKM Berkembang',
          features: [
            'Semua fitur Paket Murah',
            'Siklus Akuntansi 6 Langkah + Export PDF & Printer Bluetooth',
            'Konsultasi & Video Call 2 Arah dengan Founder (Limit 5x Panggilan)',
          ],
        },
        lengkap: {
          name: 'Paket Lengkap',
          audience: 'UMKM yang Membutuhkan Pencatatan Lebih Lengkap',
          features: [
            'Semua fitur Paket Sedang + pencatatan penyesuaian lengkap',
            'Rekomendasi pengelolaan keuangan langsung dari Founder',
            'Konsultasi Chat, Kalender & Video Call 2 Arah Founder Tanpa Batas (Unlimited)',
          ],
        },
      },
    },
    consultation: {
      title: 'Rekomendasi Founder & Konsultasi Virtual 2 Arah',
      subtitle: 'Diskusikan strategi keuangan usaha Anda langsung bersama tim founder CuanRapi.',
      lockedTitle: 'Tersedia di Paket Sedang (Limit 5x) & Paket Lengkap (Unlimited)',
      lockedDesc:
        'Jaringan konsultasi langsung dengan Founder terbuka bagi Paket Sedang (maksimal 5x panggilan) dan Paket Lengkap (tanpa batas / unlimited). Akun Trial dan Paket Murah belum dapat terhubung dengan Founder — silakan upgrade paket Anda untuk membuka chat, kalender janji temu real-time, dan video call 2 arah.',
      upgradeBtn: 'Pilih Paket Konsultasi',
      recommendationsTitle: 'Rekomendasi Pengelolaan dari Founder',
      chatTitle: 'Chat Konsultan (Kesepakatan Jadwal)',
      chatPlaceholder: 'Diskusikan jadwal janji temu atau kendala keuangan...',
      sendBtn: 'Kirim',
      calendarTitle: 'Kalender Janji Temu Web',
      dateLabel: 'Tanggal Pertemuan',
      timeLabel: 'Jam Pertemuan',
      topicLabel: 'Topik Konsultasi',
      consultantLabel: 'Pilih Konsultan / Founder',
      bookBtn: 'Ajukan Janji Temu',
      confirmBtn: 'Tetapkan di Kalender',
      videoCallTitle: 'Ruang Panggilan Tatap Muka Virtual (2 Arah)',
      joinCall: 'Mulai / Gabung Panggilan',
      leaveCall: 'Akhiri Panggilan',
      camOn: 'Kamera Aktif',
      camOff: 'Kamera Mati',
      micOn: 'Mikrofon Aktif',
      micOff: 'Mikrofon Mati',
      clientMode: 'Tampilan Pemilik UMKM',
      consultantMode: 'Tampilan Konsultan (2 Arah)',
      ruleNotice: 'Sesuai prosedur, sepakati jadwal via chat konsultan terlebih dahulu hingga status Terkonfirmasi di kalender sebelum panggilan dimulai.',
      manageMediaBtn: 'Izin Kamera & Mikrofon',
      joinRoomTitle: 'Ruang Panggilan Konsultasi 2 Arah',
      joinRoomDescActive: 'Anda sudah berada di dalam panggilan. Gunakan kontrol di bawah untuk kamera, mikrofon, dan audio.',
      joinRoomDescIdle: 'Klik Masuk / Gabung ke Panggilan untuk mengaktifkan kamera & mikrofon lalu terhubung langsung dengan konsultan Founder.',
      enterRoomBtn: 'Masuk / Gabung ke Panggilan',
      joinCallNowBtn: 'Gabung ke Panggilan Sekarang',
      viewCallRoomBtn: 'Lihat Ruang Panggilan',
      waitingInCallSuffix: 'Sedang Menunggu di Panggilan',
      enteredRoomSuffix: 'Sudah Masuk Ruang Konsultasi',
      pendingAccBadge: 'Menunggu ACC Founder',
      rejectedBadge: 'Ditolak',
      completedBadge: 'Selesai',
      submittingAppBtn: 'Mengirim Pengajuan...',
    },
    mediaConsent: {
      title: 'Persetujuan Akses Kamera & Mikrofon',
      subtitle: 'Sebelum panggilan virtual dimulai, Cuanrapi memerlukan persetujuan Anda untuk mengakses kamera dan mikrofon perangkat.',
      cameraLabel: 'Izinkan Akses Kamera',
      cameraDesc: 'Menampilkan video wajah Anda secara 2 arah di ruang konsultasi.',
      micLabel: 'Izinkan Akses Mikrofon',
      micDesc: 'Mengirimkan suara Anda ke lawan bicara selama sesi konsultasi berlangsung.',
      privacyNote: 'Aliran audio dan video dikirim langsung antar peserta (WebRTC) dan tidak direkam atau disimpan ke server.',
      browserStatusLabel: 'Status Izin Browser',
      statusGranted: 'Diizinkan',
      statusPrompt: 'Menunggu Persetujuan Anda',
      statusDenied: 'Diblokir Browser',
      statusUnsupported: 'Tidak Terdeteksi / Siap Diminta',
      approveAndStartBtn: 'Setujui & Mulai Panggilan',
      audioOnlyFallbackNotice: 'Anda dapat menonaktifkan kamera dan hanya mengizinkan mikrofon jika ingin panggilan suara saja.',
      declineBtn: 'Tolak / Chat Teks Saja',
      requestingBtn: 'Meminta Izin Perangkat...',
      errorNoSelection: 'Aktifkan minimal Kamera atau Mikrofon, atau pilih Chat Teks Saja.',
      errorBlockedHint: 'Akses ditolak browser atau perangkat tidak tersedia. Izinkan kamera/mikrofon pada ikon gembok di address bar browser lalu coba lagi.',
    },
    founderPortal: {
      profileTab: 'Profil & Struktur Organisasi',
      consoleTab: 'Portal Founder: Statistik, ACC & Pemantauan',
      consoleTitle: 'Pusat Kendali & Pemantauan Founder Cuanrapi',
      consoleSubtitle: 'Kelola persetujuan (ACC) janji temu, mulai panggilan konsultasi 2 arah, pantau ruang aktif, dan lihat statistik pengguna serta nama usaha UMKM.',
      activeFounderLabel: 'Identitas Founder Aktif',
      refreshBtn: 'Muat Ulang Data',
      liveSyncLabel: 'Pemantauan Real-Time Aktif',
      kpiTotalUsers: 'Total Pengguna & Usaha',
      kpiPayingCustomers: 'Pelanggan Paket Berbayar',
      kpiTrialUsers: 'Pengguna Masa Trial',
      kpiPendingAcc: 'Janji Temu Menunggu ACC',
      kpiTotalTx: 'Total Catatan Transaksi',
      kpiOnlineRooms: 'Koneksi / Panggilan Aktif',
      planDistTitle: 'Distribusi Paket Pelanggan Web',
      businessDistTitle: 'Sebaran Jenis Usaha UMKM',
      directoryTitle: 'Daftar Nama Usaha & Pelanggan Web',
      directorySubtitle: 'Data langsung seluruh usaha UMKM yang terdaftar dan menggunakan layanan Cuanrapi.',
      searchBusinessPlaceholder: 'Cari nama usaha, pemilik, atau kategori...',
      filterAllPlans: 'Semua Paket',
      colCompany: 'Nama Usaha / UMKM',
      colOwner: 'Pemilik',
      colCategory: 'Jenis Usaha',
      colPlan: 'Paket',
      colTransactions: 'Transaksi & Volume',
      colStatus: 'Kehadiran',
      colAction: 'Ruang',
      emptyBusinesses: 'Belum ada usaha UMKM yang mendaftar di platform.',
      appointmentsTitle: 'Antrean ACC Janji Temu Konsultasi',
      appointmentsSubtitle: 'Setujui (ACC) permintaan jadwal klien agar panggilan virtual 2 arah dapat langsung dibuka.',
      emptyAppointments: 'Belum ada permintaan janji temu dari klien UMKM.',
      accBtn: 'ACC Jadwal',
      completeBtn: 'Tandai Selesai',
      openRoomBtn: 'Masuk Ruang',
      statusRequested: 'Menunggu ACC',
      statusConfirmed: 'Disetujui (ACC)',
      statusCompleted: 'Selesai',
      monitorTitle: 'Pemantauan Ruang & Panggilan 2 Arah',
      monitorSubtitle: 'Pantau ruang konsultasi secara langsung, balas chat klien, dan mulai panggilan video dengan persetujuan kamera/mikrofon.',
      activeRoomLabel: 'Ruang Terpilih',
      selectRoomPrompt: 'Pilih salah satu usaha atau janji temu untuk memantau chat dan memulai panggilan.',
      inCallTag: 'Dalam Panggilan',
      onlineTag: 'Online di Ruang',
      offlineTag: 'Standby',
      startFounderCallBtn: 'Mulai Panggilan Founder',
      endFounderCallBtn: 'Akhiri Panggilan',
      chatWithClientPlaceholder: 'Kirim arahan atau konfirmasi jadwal ke pemilik usaha...',
      noRoomsYet: 'Belum ada ruang konsultasi aktif. Ruang otomatis tersedia saat UMKM mendaftar.',
    },
    businessTypes: [
      'Kuliner & F&B',
      'Fashion & Pakaian',
      'Toko Kelontong & Retail',
      'Jasa & Layanan',
      'Kerajinan & Handicraft',
      'Pertanian & Agribisnis',
      'Teknologi & Digital',
      'Kecantikan & Skincare',
      'Otomotif & Bengkel',
      'Lain-lain',
    ],
  },
  en: {
    nav: {
      home: 'Home',
      modules: 'Business Learning',
      aiStudio: 'AI Quiz & Chat',
      bookkeeping: 'Bookkeeping',
      packages: 'Plans & Advisory',
      founders: 'Founders',
      loginRegister: 'Sign In / Register',
      workspace: 'Workspace',
      logout: 'Sign Out',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      founderPortalBtn: 'Approvals & Founder Portal',
      profileMenu: 'Business Profile',
      profileBiodata: 'Owner & Business Biodata',
      profileReports: 'Quick Access: Financial Reports',
      reportOverview: 'Summary & Quick Input',
      reportIncome: 'Income Statement',
      reportBalance: 'Balance Sheet & Cash Flow',
      reportJournal: 'General Journal & Ledger',
      biodataOwner: 'Owner',
      biodataCompany: 'Company',
      biodataType: 'Category',
      biodataEmail: 'Email',
      biodataPhone: 'Phone',
      biodataOffice: 'Office',
      biodataAddress: 'Address',
      biodataPlan: 'Active Plan',
      coinCursorOn: 'Coin Cursor On',
      coinCursorOff: 'Standard Cursor',
      coinCursorTitle: 'Toggle CuanRapi gold coin cursor',
    },
    hero: {
      marqueeText: 'Welcome to CuanRapi',
      lanyardTagline: 'Grow ✣ Plan ✣ Profit',
      lanyardSolution: 'More Organized and Productive Financial Solutions for Indonesian MSMEs',
      lanyardIdentityLabel: 'Official Identity',
      advisoryTag: 'Indonesian MSME Private Advisory',
      subtitle: 'More Organized and Productive Financial Solutions for Indonesian MSMEs.',
      ctaPrimary: 'Start 3-Month Free Trial',
      ctaSecondary: 'Explore 14 Business Modules',
      ctaAiStudio: 'AI Quiz Generator & Chat',
      highlight1Title: 'Instant Nominal Input',
      highlight1Desc: 'Simply pick your MSME transaction preset and enter the amount. Journals, ledgers, and balance sheets build automatically.',
      highlight2Title: '14 Business Modules & AI Tutor',
      highlight2Desc: 'Complete curriculum-aligned MSME business lessons with an AI quiz generator and 24/7 learning assistant.',
      highlight3Title: 'PDF Export & Bluetooth Print',
      highlight3Desc: 'Print clean financial statements or connect directly to a nearby Bluetooth thermal printer.',
      kpiSectionTitle: 'Built for Indonesian MSMEs from Sabang to Merauke',
      editorialKicker: 'Private Banking Clarity for Indonesian MSMEs',
      atelierCaption: 'Indonesian Coffee, Fashion & Craft Ateliers',
      atelierSubcaption: 'Daily cash balance, balance sheet, and inventory clarity in one curated workspace.',
      editorialSectionSub: 'Curated MSME Visuals & Financial Infrastructure',
      pillar01Num: '01 / 06',
      pillar01Label: 'Automated Accounting Steps',
      pillar02Num: '14 Modules',
      pillar02Label: 'Curated Business Curriculum',
      pillar03Num: '90 Days',
      pillar03Label: 'Free Trial for New Accounts',
      gallery01Title: '01. Institutional Precision for Daily Cash & Balance Sheets',
      gallery01Desc: 'Every nominal transaction instantly builds General Journals, Ledgers, Trial Balances, Adjustments, Income Statements, and Balance Sheets.',
      gallery02Title: '02. Tailored for Local Apparel, Retail & Craft Studios',
      gallery02Desc: 'Industry-specific accounting presets paired with open access to 14 structured business management modules.',
      gallery03Title: '03. Culinary Production & Daily Cash Discipline',
      gallery03Desc: 'Monitor daily, monthly, and yearly liquidity with official PDF statements and instant Bluetooth thermal receipt printing.',
      gallery04Title: '04. Curated Practice Sets & Two-Way Founder Advisory',
      gallery04Desc: 'Master core MSME concepts with curated quizzes and schedule direct virtual consultations with the Cuanrapi founders.',
      videoControls: {
        play: 'Play',
        pause: 'Pause',
        prev: 'Previous Slide',
        next: 'Next Slide',
        slideLabel: 'Slide',
        liveAnimationBadge: 'ANIMATED MSME SHOWCASE',
      },
      videoSlides: [
        {
          id: 'umkm-ecosystem',
          stepLabel: 'MSME Ecosystem Animation',
          title: 'From Local Coffee Shops & Culinary to Craft Studios',
          caption: 'Watch how daily MSME sales and expenses flow automatically into clean, bank-grade financial statements.',
          highlights: ['Cash & QRIS Sales', 'Raw Materials & COGS', 'Real-Time Profit Chart'],
        },
        {
          id: 'step-1-auth',
          stepLabel: 'Step 01 · Register & CAPTCHA',
          title: 'Fast MSME Sign-Up & CAPTCHA-Protected Login',
          caption: 'Register your business in seconds (90-day free trial), then sign in anytime with Company Name / Account, Password, and CAPTCHA verification.',
          highlights: ['3-Month Free Trial', 'Business Profile Menu', 'Server CAPTCHA Security'],
        },
        {
          id: 'step-2-bookkeeping',
          stepLabel: 'Step 02 · Enter Nominal Only',
          title: 'Type the Amount, 6 Accounting Steps Run Automatically',
          caption: 'No manual debit-credit guesswork. General Journals, Ledgers, Trial Balances, Income Statements, and printable PDFs update instantly.',
          highlights: ['MSME Activity Presets', 'Income & Balance Sheet', 'PDF & Bluetooth Print'],
        },
        {
          id: 'step-3-ai-founder',
          stepLabel: 'Step 03 · Learn & Consult',
          title: '14 Business Modules, Live Streaming AI & Founder Calls',
          caption: 'Chat token-by-token in real time with the CuanRapi AI Study Assistant and connect live with Founders via Paket Lengkap.',
          highlights: ['Live Streaming AI Tutor', 'Curated Question Studio', '2-Way Founder Video Call'],
        },
      ],
    },
    modules: {
      badge: 'Open Access Without Login',
      title: 'MSME Business Learning Center',
      subtitle: 'Study 14 comprehensive business topics in Indonesian, English, or Mandarin with interactive AI quizzes and a study assistant.',
      selectLabel: 'Select Business Topic',
      rpsPrefix: 'Curriculum Alignment',
      exampleLabel: 'Case Study & Practical Example',
      keyTakeaway: 'Key Takeaway',
      quizTitle: 'Topic Comprehension Quiz (AI)',
      quizDesc: 'Automatically generate practice questions tailored to this module to sharpen your understanding.',
      generateQuiz: 'Generate Quiz Questions',
      generatingQuiz: 'Generating Quiz...',
      submitQuiz: 'Check Answers',
      retakeQuiz: 'Generate New Quiz',
      scoreLabel: 'Your Score',
      gamePoints: 'Points',
      gameStreak: 'Streak',
      gameLives: 'Lives',
      gameTimer: 'Time',
      gameQuestionOf: 'Level',
      gameNext: 'Next Level',
      gameFinish: 'See Final Score',
      gameVictoryTitle: 'Quiz Challenge Complete!',
      gameOverTitle: 'Out of Lives — Try Again!',
      gameAccuracy: 'Accuracy',
      gameBestStreak: 'Best Streak',
      gameSoundOn: 'Sound On',
      gameSoundOff: 'Sound Muted',
      gamePoweredBy: 'Cuanrapi Curated Question Bank',
      diffEasy: 'Basic',
      diffMedium: 'Intermediate',
      diffHard: 'Challenge',
      botTitle: 'Cuanrapi AI Study Assistant',
      botDesc: 'Ask about concepts, formulas, or active quiz questions in real time.',
      botPlaceholder: 'Ask a question about this topic or active quiz...',
      botSend: 'Send',
      botWelcome: 'Hello! I am ready to help you master this module in real time. Ask any question anytime.',
      botStreaming: 'Typing / streaming...',
      botStop: 'Stop',
      botClear: 'Clear Chat',
      botEnterHint: 'Enter to send · Shift+Enter for new line',
      botContextQuiz: 'Aware of active quiz on screen',
      botPreviewModeNotice: 'Real-Time Educational Preview Mode Active',
      botNetworkError: 'Connection to the AI assistant was interrupted. Please try again.',
    },
    aiStudio: {
      badge: 'Interactive Study Workspace · Question Generator & AI Tutor',
      title: 'Automatic Question Generator & AI Study Assistant',
      subtitle: 'Build structured practice sets on any topic, check instant scores with explanations, and discuss in real time with the AI Study Assistant.',
      tabGenerator: 'Question Generator',
      tabChatbot: 'AI Chatbot',
      splitView: 'Side-by-Side View',
      genTitle: '1. Automatic Question Generator',
      genSubtitle: 'Configure topic, question count, difficulty, and format, then click Generate Questions.',
      topicLabel: 'Learning Topic / Material',
      topicPlaceholder: 'Example: MSME SWOT Analysis, Basic Accounting Equation, Pricing Strategy...',
      quickTopicsLabel: 'Quick topics:',
      sampleTopics: [
        'MSME SWOT Analysis',
        'Accounting Cycle & Balance Sheet',
        '4P Marketing Strategy',
        'Daily Cash Flow Management',
        'Business Identity & Legal Forms',
      ],
      countLabel: 'Question Count',
      countUnit: 'Questions',
      difficultyLabel: 'Difficulty Level',
      diffEasy: 'Easy',
      diffMedium: 'Medium',
      diffHard: 'Hard',
      typeLabel: 'Question Type',
      typeMc: 'Multiple Choice',
      typeShort: 'Short Answer',
      typeCase: 'Case Study',
      generateBtn: 'Generate Questions',
      generatingBtn: 'Building Curated Questions...',
      copyBtn: 'Copy Questions',
      copiedBtn: 'Copied!',
      regenBtn: 'Regenerate',
      questionsListTitle: 'Question Set',
      autoScoreLabel: 'Auto Score',
      questionWord: 'Question',
      correctBadge: 'Correct',
      unansweredBadge: 'Unanswered',
      wrongBadge: 'Incorrect',
      hintBtn: 'Hint',
      hintPrefix: 'Hint:',
      discussBtn: 'Discuss',
      yourAnswerLabel: 'Your Answer',
      yourAnswerPlaceholder: 'Type your answer here before checking the answer key...',
      answerKeyPrefix: 'Answer Key:',
      stepsTitle: 'Step-by-Step Solution:',
      checkAnswersBtn: 'Check Answers',
      checkedAnswersBtn: 'Answers Checked',
      resetAnswersBtn: 'Reset Answers',
      askBotAboutSetBtn: 'Ask Chatbot About These Questions',
      chatbotTitle: '2. AI Chatbot (Study Assistant)',
      connectedQuestionsPrefix: 'Connected to',
      activeTopicPrefix: 'Active topic:',
      clearChatBtn: 'Clear History',
      streamingLabel: 'Typing / streaming...',
      stopStreamBtn: 'Stop',
      quickPromptsLabel: 'Quick Question Prompts:',
      chatPlaceholder: 'Ask freely about this topic or any question...',
      sendBtn: 'Send',
      enterHint: 'Enter to send · Shift+Enter for new line',
      welcomeMessage:
        'Hello! I am the CuanRapi AI Study Assistant. Ask freely about any business topic, request simpler explanations, or discuss the generated practice questions in real time.',
    },
    founders: {
      title: 'Founder Profiles & Organizational Structure',
      subtitle: 'The founding team of CuanRapi dedicated to helping MSMEs grow with disciplined, easy-to-read financial records.',
      photoHint: 'Official founder portrait',
      uploadPhoto: 'Upload Photo',
      orgTitle: 'Company Organizational Structure',
      visionTitle: 'Company Vision',
      visionText:
        'To become Indonesia’s foremost trusted and authoritative MSME financial management and business education platform, empowering micro, small, and medium enterprises with disciplined bookkeeping, financial independence, and sustainable competitiveness.',
      missionTitle: 'Company Mission',
      missionText:
        '1. Deliver automated, accounting-standard bookkeeping accessible to every MSME entrepreneur.\n2. Provide practical business education and intelligent AI guidance to elevate entrepreneurial financial literacy.\n3. Open direct strategic consultations with our founding team to accelerate healthy, profitable business growth.\n4. Uphold transparent, secure service governance centered on long-term client success.',
      tbaBadge: 'Official',
      portalCalloutKicker: 'Cuanrapi Founder Operations Portal',
      portalCalloutDesc:
        'Sign in with a Founder account to access Appointment Approval (ACC) tools, MSME customer analytics, and start 2-way consultation calls.',
      portalOpenBtn: 'Open Founder ACC Tools',
      portalLoginBtn: 'Founder Login & ACC Tools',
      roles: {
        jafar: {
          role: 'Chief Executive Officer & Lead Business Strategist',
          division: 'Executive Leadership & MSME Advisory',
        },
        davina: {
          role: 'Chief Operating Officer & Client Experience',
          division: 'Operations & Consultant Scheduling',
        },
        nadya: {
          role: 'Chief Financial Officer & Accounting Architect',
          division: 'Accounting Systems & Compliance',
        },
        annisa: {
          role: 'Chief Technology Officer & Product Lead',
          division: 'Platform Engineering & AI Learning',
        },
      },
    },
    auth: {
      loginTab: 'Sign In',
      registerTab: 'Register MSME',
      founderTab: 'Founder Sign In',
      loginTitle: 'Sign In to Your Business Account',
      loginSubtitle: 'Enter your Company Name / Account, Password, and 6-digit numeric CAPTCHA to continue.',
      loginIdentifierLabel: 'Company Name / Account',
      accountPlaceholder: 'e.g. Kopi Nusantara Jaya or owner@business.com',
      companyName: 'Company / Business Name',
      password: 'Password',
      captchaLabel: 'Numeric CAPTCHA Verification',
      captchaPlaceholder: 'Type the 6 CAPTCHA digits...',
      captchaRefresh: 'Refresh Digits',
      captchaMismatch: 'CAPTCHA digits do not match. Please check or refresh.',
      captchaLoading: 'Loading digits...',
      securityCode: 'Verification Code',
      requestCodeBtn: 'Refresh',
      codeSentNotice: 'Code:',
      loginBtn: 'Sign In Now',
      registerTitle: 'Register Your MSME',
      registerSubtitle: 'New accounts automatically enjoy a full 3-month free trial.',
      ownerName: 'Owner Full Name',
      email: 'Email Address',
      personalPhone: 'Personal Phone Number',
      officePhone: 'Office / Business Phone',
      officePhoneOptional: 'Optional',
      address: 'Business Address',
      businessType: 'MSME Business Type',
      selectBusinessType: 'Select business type...',
      customBusinessType: 'Enter Your Business Type',
      otherOption: 'Other',
      registerBtn: 'Register & Start 3-Month Trial',
      registerSuccessCode: 'Account created! Your 3-month free trial is now active.',
      showPasswordLabel: 'Show password',
      hidePasswordLabel: 'Hide password',
      forgotPasswordLink: 'Forgot Password?',
      forgotTitle: 'Reset Password via Email',
      forgotSubtitle: 'Enter your registered business email to receive a 6-digit verification code.',
      forgotEmailLabel: 'Registered Email',
      forgotEmailPlaceholder: 'e.g. owner@business.com',
      forgotSendCodeBtn: 'Send Verification Code',
      forgotSendingBtn: 'Sending Code...',
      forgotCodeLabel: 'Email Verification Code (6 Digits)',
      forgotCodePlaceholder: 'Enter the 6-digit code from your email...',
      forgotVerifyBtn: 'Verify Code',
      forgotVerifyingBtn: 'Verifying...',
      forgotResendBtn: 'Resend Code',
      forgotNewPasswordLabel: 'New Password (min. 6 characters)',
      forgotConfirmPasswordLabel: 'Confirm New Password',
      forgotPasswordMismatch: 'New password and confirmation do not match.',
      forgotSaveBtn: 'Save New Password',
      forgotSavingBtn: 'Saving...',
      forgotBackToLogin: 'Back to Sign In',
      forgotPreviewHint: 'Preview Mode (SMTP not configured yet) — Your verification code:',
      forgotSuccessReset: 'Password updated successfully! Please sign in with your new password.',
    },
    tour: {
      title: 'Cuanrapi Feature Tour',
      stepOf: 'Step',
      next: 'Next',
      prev: 'Back',
      finish: 'Finish & Start',
      replayTour: 'Replay Tour',
      steps: [
        {
          title: 'Just Enter the Amount',
          body: 'No manual debit/credit guesswork required. Pick a ready-made MSME preset and type the nominal figure.',
        },
        {
          title: 'Automatic 6-Step Accounting Cycle',
          body: 'Every transaction updates General Journal, General Ledger, Trial Balance, Adjustments, Income Statement, and Balance Sheet.',
        },
        {
          title: 'Daily, Monthly & Yearly Cash Filters',
          body: 'Track daily, monthly, and yearly cash balances and filter transaction history by exact date, month, or year.',
        },
        {
          title: 'Print, PDF & Bluetooth Thermal Printing',
          body: 'Print official reports, export clean PDFs, or pair with a nearby Bluetooth thermal printer.',
        },
        {
          title: 'Founder Advisory & 14 Business Modules',
          body: 'Unlock 2-way virtual video consultation with Paket Lengkap, or explore all 14 AI-supported business lessons.',
        },
      ],
    },
    bookkeeping: {
      title: 'MSME Bookkeeping & Accounting Cycle',
      subtitle: 'Automated financial reporting tailored to your business category.',
      loginRequiredTitle: 'Sign In to Access Business Bookkeeping',
      loginRequiredDesc: 'Register or sign in with your company name or email. Every new business gets a 3-Month Free Trial.',
      goToLogin: 'Sign In or Register',
      dailyCash: 'Daily Cash Balance',
      monthlyCash: 'Monthly Cash Balance',
      yearlyCash: 'Yearly Cash Balance',
      totalTransactions: 'Total Entries',
      quickInputTitle: 'Quick Transaction Entry (Nominal Only)',
      quickInputDesc: 'Accounts are automatically mapped to double-entry accounting for your MSME type.',
      presetLabel: 'Select Business Activity',
      amountLabel: 'Amount (IDR)',
      dateLabel: 'Transaction Date',
      paymentMethodLabel: 'Settlement Method',
      notesLabel: 'Notes (Optional)',
      saveEntryBtn: 'Save Entry',
      cashMethod: 'Cash',
      bankMethod: 'Bank Transfer / QRIS',
      creditMethod: 'Credit / Payables-Receivables',
      tabs: {
        overview: 'Summary & Entry',
        history: 'Transaction History',
        journal: '1. General Journal',
        ledger: '2. General Ledger',
        trialBalance: '3. Trial Balance',
        adjustments: '4. Adjustments',
        incomeStatement: '5. Income Statement',
        balanceSheet: '6. Balance Sheet & Cash',
      },
      filterPeriod: 'Period Filter:',
      filterDate: 'Filter Date',
      filterMonth: 'Filter Month',
      filterYear: 'Filter Year',
      allYears: 'All Years',
      clearFilters: 'Reset Filters',
      printReport: 'Print Report',
      exportPdf: 'Export PDF',
      bluetoothPrint: 'Bluetooth Print',
      bluetoothConnected: 'Bluetooth Printer Connected',
      bluetoothHelp: 'Connect to the nearest Bluetooth thermal printer (ESC/POS).',
      noTransactions: 'No transactions recorded for this filter. Add your first entry in the input panel.',
      salesRevenue: 'Sales Revenue',
      cogsLabel: 'Cost of Goods / Raw Materials',
      grossProfit: 'Gross Profit',
      opExpenseLabel: 'Operating Expenses & Adjustments',
      netProfit: 'Net Profit / (Loss)',
      endingCash: 'Ending Cash Balance',
      fixedAssets: 'Equipment & Fixed Assets',
      colDate: 'Date',
      colActivity: 'Activity',
      colDebitCredit: 'Debit → Credit',
      colAmount: 'Amount',
      colAction: 'Action',
      colAccountDesc: 'Account & Description',
      colAccountName: 'Account Name',
      colTotalDebit: 'Total Debit',
      colTotalCredit: 'Total Credit',
      balancedTotal: 'BALANCED TOTAL',
      adjHint: 'Enter period-end adjustments (e.g. equipment depreciation or accrued expenses). These flow automatically into the Income Statement and Balance Sheet.',
      adjDepLabel: 'Equipment Depreciation Expense (IDR)',
      adjAccruedLabel: 'Month-End Accrued Expenses (IDR)',
      assetsTitle: 'Assets',
      cashBankLabel: 'Cash & Bank',
      receivablesLabel: 'Accounts Receivable',
      netEquipmentLabel: 'Net Equipment & Assets',
      totalAssets: 'TOTAL ASSETS',
      liabilitiesEquityTitle: 'Liabilities & Equity',
      payablesLoansLabel: 'Accounts Payable & Loans',
      paidInCapitalLabel: 'Paid-in Owner Capital',
      retainedEarningsLabel: 'Current Period Net Profit',
      drawingsLabel: 'Owner Drawings',
      totalLiabilitiesEquity: 'TOTAL LIABILITIES + EQUITY',
    },
    packages: {
      title: 'Subscription Plans & Payment',
      subtitle: 'Choose the bookkeeping tier suited to your MSME. All new accounts start with a 3-Month Free Trial.',
      trialBannerTitle: '3-Month Free Trial Included for New Users',
      trialBannerDesc: 'Explore automated MSME bookkeeping free for your first 90 days.',
      activePlanLabel: 'Active Plan',
      recommendedLabel: 'Recommended for Complete MSME Recording',
      choosePlan: 'Select & Pay Plan',
      currentPlan: 'Current Plan',
      paymentTitle: 'Plan Payment Form',
      paymentSubtitle: 'Point at or tap the official CuanRapi QRIS Barcode to auto-fill the selected nominal.',
      qrisOption: 'Official QRIS Payment Barcode',
      gopayOption: 'Official QRIS',
      barcodeTba: 'Scan the official CuanRapi QRIS barcode (ANNISA ZAMI · NMID: ID1026665751453) with any e-wallet or mobile banking app.',
      gopayTba: '',
      confirmPayBtn: 'Confirm Payment & Activate Plan',
      paySuccess: 'Payment recorded! Your selected plan is now active.',
      autoNominalLabel: 'QRIS Payment Nominal (Auto-Filled)',
      barcodeDirectedHint: 'Barcode active — payment amount auto-locked to plan:',
      barcodeReadyBadge: 'QRIS Barcode Pointed · Nominal Ready',
      hoverToFillHint: 'Hover or tap the QRIS barcode on the left to auto-fill the nominal.',
      merchantLabel: 'QRIS Merchant: ANNISA ZAMI',
      nmidNotice: 'NMID: ID1026665751453 · QRIS Barcode Payment Only',
      cancelBtn: 'Cancel',
      tiers: {
        murah: {
          name: 'Starter Plan (Paket Murah)',
          audience: 'Micro & Early MSMEs',
          features: [
            'Automated daily nominal transaction entry',
            'Daily, monthly & yearly cash balance summaries',
            'Transaction history with date, month & year filters',
          ],
        },
        sedang: {
          name: 'Growth Plan (Paket Sedang)',
          audience: 'Growing MSMEs',
          features: [
            'All Starter Plan features included',
            '6-Step Accounting Cycle, PDF Export & Bluetooth Printing',
            'Founder Chat, Appointment & 2-Way Video Call (5x Call Limit)',
          ],
        },
        lengkap: {
          name: 'Complete Plan (Paket Lengkap)',
          audience: 'MSMEs Requiring Full Bookkeeping & Advisory',
          features: [
            'All Growth Plan features + period-end adjustments',
            'Personalized financial recommendations from Founders',
            'Unlimited Founder Chat, Calendar & 2-Way Video Calls',
          ],
        },
      },
    },
    consultation: {
      title: 'Founder Recommendations & 2-Way Virtual Consultation',
      subtitle: 'Review personalized financial guidance and hold live two-way video consultations with CuanRapi founders.',
      lockedTitle: 'Available in Paket Sedang (5x Limit) & Paket Lengkap (Unlimited)',
      lockedDesc:
        'Live network access to CuanRapi Founders is unlocked on Paket Sedang (up to 5 calls) and Paket Lengkap (unlimited calls). Trial and Paket Murah accounts cannot connect to Founders — upgrade your plan to unlock real-time scheduling and 2-way virtual video calls.',
      upgradeBtn: 'Upgrade Consultation Plan',
      recommendationsTitle: 'Management Recommendations from Founders',
      chatTitle: 'Consultant Chat (Schedule Agreement)',
      chatPlaceholder: 'Discuss consultation times or financial questions...',
      sendBtn: 'Send',
      calendarTitle: 'Web Appointment Calendar',
      dateLabel: 'Meeting Date',
      timeLabel: 'Meeting Time',
      topicLabel: 'Consultation Topic',
      consultantLabel: 'Consultant / Founder',
      bookBtn: 'Request Appointment',
      confirmBtn: 'Confirm on Calendar',
      videoCallTitle: 'Virtual Face-to-Face Call Room (2-Way)',
      joinCall: 'Start / Join Call',
      leaveCall: 'End Call',
      camOn: 'Camera On',
      camOff: 'Camera Off',
      micOn: 'Mic On',
      micOff: 'Mic Off',
      clientMode: 'MSME Owner View',
      consultantMode: 'Consultant View (2-Way)',
      ruleNotice: 'Please agree on a time via Consultant Chat first and confirm it on the calendar before starting your two-way video call.',
      manageMediaBtn: 'Camera & Mic Permissions',
      joinRoomTitle: '2-Way Consultation Call Room',
      joinRoomDescActive: 'You are currently in the call. Use the controls below for camera, microphone, and audio.',
      joinRoomDescIdle: 'Click Enter / Join Call to enable camera & microphone and connect live with a Founder consultant.',
      enterRoomBtn: 'Enter / Join Call',
      joinCallNowBtn: 'Join Call Now',
      viewCallRoomBtn: 'View Call Room',
      waitingInCallSuffix: 'is waiting in the call',
      enteredRoomSuffix: 'has joined the consultation room',
      pendingAccBadge: 'Awaiting Founder ACC',
      rejectedBadge: 'Declined',
      completedBadge: 'Completed',
      submittingAppBtn: 'Submitting Request...',
    },
    mediaConsent: {
      title: 'Camera & Microphone Access Consent',
      subtitle: 'Before starting a virtual consultation call, Cuanrapi asks for your explicit permission to access your camera and microphone.',
      cameraLabel: 'Allow Camera Access',
      cameraDesc: 'Shares your live video feed inside the 2-way consultation room.',
      micLabel: 'Allow Microphone Access',
      micDesc: 'Transmits your audio to the other participant during the call.',
      privacyNote: 'Media streams travel peer-to-peer via WebRTC and are never recorded or stored on Cuanrapi servers.',
      browserStatusLabel: 'Browser Permission Status',
      statusGranted: 'Granted',
      statusPrompt: 'Awaiting Your Consent',
      statusDenied: 'Blocked in Browser',
      statusUnsupported: 'Ready to Request',
      approveAndStartBtn: 'Approve & Start Call',
      audioOnlyFallbackNotice: 'You can disable camera and allow microphone only for an audio consultation.',
      declineBtn: 'Decline / Text Chat Only',
      requestingBtn: 'Requesting Device Access...',
      errorNoSelection: 'Enable at least Camera or Microphone, or choose Text Chat Only.',
      errorBlockedHint: 'Permission was denied or no media device was found. Please check your browser site permissions and retry.',
    },
    founderPortal: {
      profileTab: 'Profiles & Org Structure',
      consoleTab: 'Founder Portal: Stats, Approvals & Calls',
      consoleTitle: 'Cuanrapi Founder Operations & Monitoring',
      consoleSubtitle: 'Approve client appointments, initiate 2-way consultation calls, monitor live rooms, and inspect platform user & business statistics.',
      activeFounderLabel: 'Active Founder Identity',
      refreshBtn: 'Refresh Data',
      liveSyncLabel: 'Real-Time Monitoring Active',
      kpiTotalUsers: 'Registered Businesses & Users',
      kpiPayingCustomers: 'Paying Customers',
      kpiTrialUsers: 'Trial Accounts',
      kpiPendingAcc: 'Pending Approvals',
      kpiTotalTx: 'Recorded Transactions',
      kpiOnlineRooms: 'Live Peers / Active Calls',
      planDistTitle: 'Customer Plan Distribution',
      businessDistTitle: 'MSME Sector Breakdown',
      directoryTitle: 'Registered Businesses & Web Customers',
      directorySubtitle: 'Live directory of every MSME business using the Cuanrapi platform.',
      searchBusinessPlaceholder: 'Search business name, owner, or sector...',
      filterAllPlans: 'All Plans',
      colCompany: 'Business Name',
      colOwner: 'Owner',
      colCategory: 'Sector',
      colPlan: 'Plan',
      colTransactions: 'Entries & Volume',
      colStatus: 'Presence',
      colAction: 'Room',
      emptyBusinesses: 'No MSME businesses have registered yet.',
      appointmentsTitle: 'Appointment Approval Queue',
      appointmentsSubtitle: 'Approve client requests so 2-way virtual video calls can begin.',
      emptyAppointments: 'No consultation appointment requests yet.',
      accBtn: 'Approve',
      completeBtn: 'Mark Done',
      openRoomBtn: 'Open Room',
      statusRequested: 'Pending Approval',
      statusConfirmed: 'Approved',
      statusCompleted: 'Completed',
      monitorTitle: 'Live Room Monitor & 2-Way Call',
      monitorSubtitle: 'Monitor active rooms, reply via live chat, and start video calls after media permission approval.',
      activeRoomLabel: 'Selected Room',
      selectRoomPrompt: 'Select any business or appointment to monitor chat and start a call.',
      inCallTag: 'In Call',
      onlineTag: 'Online',
      offlineTag: 'Standby',
      startFounderCallBtn: 'Start Founder Call',
      endFounderCallBtn: 'End Call',
      chatWithClientPlaceholder: 'Send guidance or scheduling message to the MSME owner...',
      noRoomsYet: 'No consultation rooms exist yet. Rooms appear automatically once MSMEs register.',
    },
    businessTypes: [
      'Culinary & F&B',
      'Fashion & Apparel',
      'Grocery & Retail',
      'Services & Consulting',
      'Crafts & Handicraft',
      'Agriculture & Agribusiness',
      'Technology & Digital',
      'Beauty & Skincare',
      'Automotive & Workshop',
      'Other',
    ],
  },
  zh: {
    nav: {
      home: '首页',
      modules: '商业课程',
      aiStudio: 'AI 题库助教',
      bookkeeping: '账务记账',
      packages: '套餐与咨询',
      founders: '创始人简介',
      loginRegister: '登录 / 注册',
      workspace: '工作台',
      logout: '退出登录',
      lightMode: '浅色模式',
      darkMode: '深色模式',
      founderPortalBtn: '审批与创始人控制台',
      profileMenu: '企业档案',
      profileBiodata: '企业主与工商资料',
      profileReports: '财务报表快捷入口',
      reportOverview: '概览与快速录入',
      reportIncome: '利润表',
      reportBalance: '资产负债与现金流',
      reportJournal: '普通日记账与总账',
      biodataOwner: '负责人',
      biodataCompany: '企业名称',
      biodataType: '行业分类',
      biodataEmail: '电子邮箱',
      biodataPhone: '联系电话',
      biodataOffice: '办公电话',
      biodataAddress: '企业地址',
      biodataPlan: '当前套餐',
      coinCursorOn: '金币光标开启',
      coinCursorOff: '默认光标',
      coinCursorTitle: '开启/关闭 CuanRapi 金币光标特效',
    },
    hero: {
      marqueeText: '欢迎来到 CuanRapi',
      lanyardTagline: 'Grow ✣ Plan ✣ Profit',
      lanyardSolution: '为印尼中小微企业提供更有序、更高效的财务解决方案',
      lanyardIdentityLabel: '官方身份标识',
      advisoryTag: '印尼中小微企业专属顾问',
      subtitle: '为印尼中小微企业提供更有序、更高效的智能财务解决方案。',
      ctaPrimary: '免费试用 3 个月记账',
      ctaSecondary: '学习 14 门商业课程',
      ctaAiStudio: 'AI 自动出题与助教',
      highlight1Title: '极简金额录入',
      highlight1Desc: '只需选择常见业务类型并输入金额，日记账、总账和资产负债表自动生成。',
      highlight2Title: '14 门商业课程与 AI 导师',
      highlight2Desc: '完整覆盖教学大纲的商业课程，内置 AI 自动出题测验与全天候学习助手。',
      highlight3Title: 'PDF 导出与蓝牙打印',
      highlight3Desc: '直接导出规范财务报表或连接附近蓝牙热敏打印机进行实体打印。',
      kpiSectionTitle: '服务全印尼中小微企业',
      editorialKicker: '银行级严谨 · 面向印尼中小微企业',
      atelierCaption: '印尼精品咖啡、服饰与手作工坊',
      atelierSubcaption: '每日现金余额、资产负债表与库存流转一屏尽览。',
      editorialSectionSub: '中小微企业风貌与核心服务体系',
      pillar01Num: '01 / 06',
      pillar01Label: '六步自动会计循环',
      pillar02Num: '14 门课程',
      pillar02Label: '体系化商业知识库',
      pillar03Num: '90 天',
      pillar03Label: '新企业免费试用',
      gallery01Title: '01. 银行级精细记账与自动资产负债表',
      gallery01Desc: '只需录入业务金额，普通日记账、分类总账、试算平衡表、调整分录、利润表与资产负债表实时同步生成。',
      gallery02Title: '02. 专为服饰零售与本地设计工作室定制',
      gallery02Desc: '按行业预设记账科目，并免登录开放 14 门系统商业管理课程。',
      gallery03Title: '03. 餐饮烘焙生产与每日现金流管控',
      gallery03Desc: '按日、月、年透视现金余额，支持官方 PDF 导出与蓝牙热敏小票打印。',
      gallery04Title: '04. 精选测验题库与创始人双向视频辅导',
      gallery04Desc: '通过精选练习巩固商业认知，并预约创始团队进行一对一财务策略指导。',
      videoControls: {
        play: '播放',
        pause: '暂停',
        prev: '上一页',
        next: '下一页',
        slideLabel: '幻灯片',
        liveAnimationBadge: '中小微企业动态演示',
      },
      videoSlides: [
        {
          id: 'umkm-ecosystem',
          stepLabel: '中小微企业生态动画',
          title: '从精品咖啡、美食烘焙到地方手作工坊',
          caption: '直观体验中小微企业每日收支如何自动转化为银行级标准财务报表。',
          highlights: ['现金与 QRIS 收款', '原料采购与成本核算', '实时利润增长曲线'],
        },
        {
          id: 'step-1-auth',
          stepLabel: '步骤 01 · 注册与验证码登录',
          title: '极速企业注册与 CAPTCHA 安全登录',
          caption: '几秒完成企业入驻（享 90 天免费试用），支持公司名称/账号、密码与 CAPTCHA 安全验证登录。',
          highlights: ['3 个月免费试用', '企业档案与报表菜单', '服务端 CAPTCHA 校验'],
        },
        {
          id: 'step-2-bookkeeping',
          stepLabel: '步骤 02 · 仅填金额',
          title: '输入金额即可自动完成 6 步会计循环',
          caption: '无需手动编制借贷分录，日记账、总账、试算平衡表、利润表及 PDF 报表同步更新。',
          highlights: ['行业场景预设', '利润表与资产负债表', 'PDF 导出与蓝牙打印'],
        },
        {
          id: 'step-3-ai-founder',
          stepLabel: '步骤 03 · AI 学习与创始人咨询',
          title: '14 门商业课程、流式 AI 导师与创始人视频通话',
          caption: '与 CuanRapi AI 学习助手实时流式对话，升级完整套餐更可直连创始人视频咨询。',
          highlights: ['实时流式 AI 导师', '精选智能出题工坊', '创始人双向视频通话'],
        },
      ],
    },
    modules: {
      badge: '免登录免费学习',
      title: '中小微企业商业与管理课程',
      subtitle: '支持印尼语、英语与中文三语切换，包含 14 个完整商业模块、AI 出题测验与学习机器人。',
      selectLabel: '选择商业课程模块',
      rpsPrefix: '课程大纲关联',
      exampleLabel: '实战案例与应用场景',
      keyTakeaway: '核心要点',
      quizTitle: '课程理解测验（AI 出题）',
      quizDesc: '根据当前学习模块自动生成选择题，帮助巩固核心商业知识。',
      generateQuiz: '生成测验题目',
      generatingQuiz: '正在生成题目...',
      submitQuiz: '提交答案',
      retakeQuiz: '重新生成测验',
      scoreLabel: '您的得分',
      gamePoints: '积分',
      gameStreak: '连胜',
      gameLives: '生命',
      gameTimer: '倒计时',
      gameQuestionOf: '关卡',
      gameNext: '进入下一关',
      gameFinish: '查看最终成绩',
      gameVictoryTitle: '闯关测验完成！',
      gameOverTitle: '生命耗尽 — 再试一次！',
      gameAccuracy: '准确率',
      gameBestStreak: '最高连胜',
      gameSoundOn: '音效开启',
      gameSoundOff: '已静音',
      gamePoweredBy: 'Cuanrapi 精选商业题库',
      diffEasy: '基础',
      diffMedium: '进阶',
      diffHard: '挑战',
      botTitle: 'Cuanrapi AI 学习助手',
      botDesc: '随时针对本模块概念或当前测验题目进行实时流式问答。',
      botPlaceholder: '输入关于本课程或当前题目的问题...',
      botSend: '发送',
      botWelcome: '您好！我是您的实时商业学习助手，欢迎随时向我提问本模块的任何内容。',
      botStreaming: '正在输入 / 实时生成中...',
      botStop: '停止生成',
      botClear: '清空对话',
      botEnterHint: '按 Enter 发送 · Shift+Enter 换行',
      botContextQuiz: '已自动关联屏幕当前测验题目',
      botPreviewModeNotice: '实时教学预览模式已启用',
      botNetworkError: '连接 AI 学习助手中断，请重试。',
    },
    aiStudio: {
      badge: '互动学习工作台 · 自动出题与 AI 学习助手',
      title: '自动出题工坊与 AI 学习助手',
      subtitle: '根据所选商业主题生成结构化练习题，支持自动评分解析与实时流式 AI 对话答疑。',
      tabGenerator: '自动出题',
      tabChatbot: 'AI 对话助手',
      splitView: '并排分屏视图',
      genTitle: '1. 自动出题工坊',
      genSubtitle: '设置学习主题、题量、难度与题型，点击生成题目即可开始练习。',
      topicLabel: '学习主题 / 课程内容',
      topicPlaceholder: '例如：中小微企业 SWOT 分析、基础会计等式、定价策略...',
      quickTopicsLabel: '快捷主题：',
      sampleTopics: [
        '中小微企业 SWOT 分析',
        '会计循环与资产负债表',
        '4P 营销策略',
        '每日现金流管理',
        '企业身份与法律组织形式',
      ],
      countLabel: '题目数量',
      countUnit: '题',
      difficultyLabel: '难度等级',
      diffEasy: '简单',
      diffMedium: '中等',
      diffHard: '困难',
      typeLabel: '题目类型',
      typeMc: '选择题',
      typeShort: '简答题',
      typeCase: '案例分析',
      generateBtn: '生成题目',
      generatingBtn: '正在生成精选题目...',
      copyBtn: '复制题目',
      copiedBtn: '已复制！',
      regenBtn: '重新生成',
      questionsListTitle: '题目列表',
      autoScoreLabel: '自动评分',
      questionWord: '第',
      correctBadge: '回答正确',
      unansweredBadge: '未作答',
      wrongBadge: '有待加强',
      hintBtn: '提示',
      hintPrefix: '提示：',
      discussBtn: '讨论此题',
      yourAnswerLabel: '您的答案',
      yourAnswerPlaceholder: '在核对参考答案前先输入您的作答思路...',
      answerKeyPrefix: '参考答案：',
      stepsTitle: '分步解析：',
      checkAnswersBtn: '核对答案',
      checkedAnswersBtn: '已完成核对',
      resetAnswersBtn: '重置答案',
      askBotAboutSetBtn: '向 AI 助手提问本套题目',
      chatbotTitle: '2. AI 对话助手（实时学习导师）',
      connectedQuestionsPrefix: '已关联',
      activeTopicPrefix: '当前主题：',
      clearChatBtn: '清空记录',
      streamingLabel: '正在输入 / 实时生成中...',
      stopStreamBtn: '停止生成',
      quickPromptsLabel: '快捷提问示例：',
      chatPlaceholder: '自由提问课程概念或讨论练习题...',
      sendBtn: '发送',
      enterHint: 'Enter 发送 · Shift+Enter 换行',
      welcomeMessage:
        '您好！我是 CuanRapi AI 学习助手。您可以随时提问商业财务概念、请求通俗讲解，或针对刚刚生成的练习题进行实时讨论。',
    },
    founders: {
      title: '创始人团队与组织架构',
      subtitle: 'CuanRapi 创始团队致力于以清晰规范的财务工具助力中小微企业稳健成长。',
      photoHint: '创始人官方形象照',
      uploadPhoto: '上传照片',
      orgTitle: '公司组织架构',
      visionTitle: '公司愿景',
      visionText:
        '成为印尼领先、值得信赖且极具权威性的中小微企业财务管理与商业教育平台，赋能广大企业实现规范记账、财务独立与可持续竞争优势。',
      missionTitle: '公司使命',
      missionText:
        '1. 打造符合会计准则且人人都易上手的自动化记账系统。\n2. 提供实用商业课程与智能 AI 学习助手，全面提升企业家财商素养。\n3. 为完整套餐企业主开放与创始团队的一对一战略咨询通道，加速健康盈利成长。\n4. 坚守透明、安全的服务治理标准，助力客户取得长期商业成功。',
      tbaBadge: '官方发布',
      portalCalloutKicker: 'Cuanrapi 创始团队专属工作台',
      portalCalloutDesc:
        '使用创始人账号登录即可访问预约审批工具 (ACC)、中小微企业客户统计并开启双向视频咨询。',
      portalOpenBtn: '打开创始人审批工具',
      portalLoginBtn: '创始人登录与审批工具',
      roles: {
        jafar: {
          role: '首席执行官兼首席商业战略顾问',
          division: '高管领导力与中小微企业咨询',
        },
        davina: {
          role: '首席运营官兼客户体验负责人',
          division: '运营管理与顾问排期调度',
        },
        nadya: {
          role: '首席财务官兼会计系统架构师',
          division: '会计制度与财务合规体系',
        },
        annisa: {
          role: '首席技术官兼产品负责人',
          division: '平台工程架构与 AI 学习系统',
        },
      },
    },
    auth: {
      loginTab: '登录',
      registerTab: '企业注册',
      founderTab: '创始人登录',
      loginTitle: '登录您的企业账户',
      loginSubtitle: '请输入公司名称 / 账号、登录密码及 6 位数字 CAPTCHA 验证码以继续。',
      loginIdentifierLabel: '公司名称 / 账号',
      accountPlaceholder: '例如：Kopi Nusantara Jaya 或 owner@business.com',
      companyName: '公司 / 商号名称',
      password: '登录密码',
      captchaLabel: '数字 CAPTCHA 安全验证',
      captchaPlaceholder: '请输入上方 6 位数字验证码...',
      captchaRefresh: '刷新数字验证码',
      captchaMismatch: 'CAPTCHA 数字不匹配，请核对或刷新重试。',
      captchaLoading: '正在加载数字验证码...',
      securityCode: '验证码',
      requestCodeBtn: '刷新',
      codeSentNotice: '验证码：',
      loginBtn: '立即登录',
      registerTitle: '注册中小微企业账户',
      registerSubtitle: '新注册企业自动获赠完整 3 个月免费试用期。',
      ownerName: '企业主姓名',
      email: '电子邮箱',
      personalPhone: '个人联系电话',
      officePhone: '办公 / 店铺电话',
      officePhoneOptional: '选填',
      address: '企业详细地址',
      businessType: '中小微企业行业类型',
      selectBusinessType: '请选择行业类型...',
      customBusinessType: '请输入您的行业类型',
      otherOption: '其他',
      registerBtn: '注册并开启 3 个月免费试用',
      registerSuccessCode: '注册成功！您的 3 个月免费试用期已激活。',
      showPasswordLabel: '显示密码',
      hidePasswordLabel: '隐藏密码',
      forgotPasswordLink: '忘记密码？',
      forgotTitle: '通过邮箱重置密码',
      forgotSubtitle: '请输入您注册的企业邮箱以接收 6 位数字验证码。',
      forgotEmailLabel: '已注册邮箱',
      forgotEmailPlaceholder: '例如：owner@business.com',
      forgotSendCodeBtn: '发送验证码',
      forgotSendingBtn: '正在发送...',
      forgotCodeLabel: '邮箱验证码（6 位数字）',
      forgotCodePlaceholder: '请输入邮箱收到的 6 位数字验证码...',
      forgotVerifyBtn: '验证验证码',
      forgotVerifyingBtn: '正在验证...',
      forgotResendBtn: '重新发送验证码',
      forgotNewPasswordLabel: '设置新密码（至少 6 位）',
      forgotConfirmPasswordLabel: '确认新密码',
      forgotPasswordMismatch: '两次输入的新密码不一致。',
      forgotSaveBtn: '保存新密码',
      forgotSavingBtn: '正在保存...',
      forgotBackToLogin: '返回登录',
      forgotPreviewHint: '预览模式（尚未配置 SMTP 邮件服务器）— 您的验证码：',
      forgotSuccessReset: '密码已成功更新！请使用新密码重新登录。',
    },
    tour: {
      title: 'Cuanrapi 功能引导教程',
      stepOf: '步骤',
      next: '下一步',
      prev: '上一步',
      finish: '完成并开始',
      replayTour: '重播功能引导',
      steps: [
        {
          title: '只需填写金额即可记账',
          body: '无需手动编制借贷分录，系统预设常见业务场景，您只需输入金额即可。',
        },
        {
          title: '自动生成 6 步会计循环报表',
          body: '每笔交易实时同步生成普通日记账、分类总账、试算平衡表、调整分录、利润表和资产负债表。',
        },
        {
          title: '日/月/年现金余额与历史筛选',
          body: '随时查看每日、每月、每年现金余额，并按指定日期、月份或年份筛选交易明细。',
        },
        {
          title: 'PDF 导出与蓝牙打印机连接',
          body: '支持浏览器打印、导出 PDF 报表，或通过 Web 蓝牙直连附近热敏小票打印机。',
        },
        {
          title: '创始人咨询与 14 门商业课程',
          body: '升级完整套餐即可预约创始人双向视频指导，或免费学习带 AI 导师的 14 门商业课程。',
        },
      ],
    },
    bookkeeping: {
      title: '中小微企业记账与会计循环',
      subtitle: '根据您的行业类型自动生成的财务管理工作台。',
      loginRequiredTitle: '请先登录以使用记账功能',
      loginRequiredDesc: '请使用公司名称或邮箱注册或登录，新用户享有 3 个月免费试用。',
      goToLogin: '前往登录 / 注册',
      dailyCash: '今日现金余额',
      monthlyCash: '本月现金余额',
      yearlyCash: '本年现金余额',
      totalTransactions: '交易总笔数',
      quickInputTitle: '快速录入交易（仅需填金额）',
      quickInputDesc: '系统已根据中小微企业场景自动匹配借方与贷方会计科目。',
      presetLabel: '选择业务活动类型',
      amountLabel: '金额 (印尼盾 Rp)',
      dateLabel: '交易日期',
      paymentMethodLabel: '结算方式',
      notesLabel: '备注（选填）',
      saveEntryBtn: '保存记账',
      cashMethod: '现金',
      bankMethod: '银行转账 / QRIS',
      creditMethod: '赊账 / 应收应付',
      tabs: {
        overview: '概览与录入',
        history: '交易明细',
        journal: '1. 普通日记账',
        ledger: '2. 分类总账',
        trialBalance: '3. 试算平衡表',
        adjustments: '4. 期末调整',
        incomeStatement: '5. 利润表',
        balanceSheet: '6. 资产负债表',
      },
      filterPeriod: '期间筛选：',
      filterDate: '按日期筛选',
      filterMonth: '按月份筛选',
      filterYear: '按年份筛选',
      allYears: '全部年份',
      clearFilters: '重置筛选',
      printReport: '打印报表',
      exportPdf: '导出 PDF',
      bluetoothPrint: '蓝牙打印',
      bluetoothConnected: '蓝牙打印机已连接',
      bluetoothHelp: '连接附近蓝牙热敏打印机（ESC/POS 协议）。',
      noTransactions: '当前筛选条件下暂无交易记录，请在上方录入第一笔账目。',
      salesRevenue: '销售营业收入',
      cogsLabel: '营业成本 / 原材料采购',
      grossProfit: '毛利润 (Gross Profit)',
      opExpenseLabel: '营业费用与期末调整',
      netProfit: '净利润 / (亏损)',
      endingCash: '期末现金余额',
      fixedAssets: '设备与固定资产',
      colDate: '日期',
      colActivity: '业务活动',
      colDebitCredit: '借方 → 贷方',
      colAmount: '金额',
      colAction: '操作',
      colAccountDesc: '会计科目与摘要',
      colAccountName: '科目名称',
      colTotalDebit: '借方合计',
      colTotalCredit: '贷方合计',
      balancedTotal: '借贷平衡合计',
      adjHint: '请输入期末调整金额（例如设备折旧或应计未付费用），系统将自动同步至利润表和资产负债表。',
      adjDepLabel: '设备折旧费用 (Rp)',
      adjAccruedLabel: '月末应计费用 (Rp)',
      assetsTitle: '资产 (Assets)',
      cashBankLabel: '现金与银行存款',
      receivablesLabel: '应收账款',
      netEquipmentLabel: '设备与净固定资产',
      totalAssets: '资产总计',
      liabilitiesEquityTitle: '负债与所有者权益',
      payablesLoansLabel: '应付账款与借款',
      paidInCapitalLabel: '实收资本',
      retainedEarningsLabel: '本期留存收益',
      drawingsLabel: '业主提用 (Prive)',
      totalLiabilitiesEquity: '负债与权益总计',
    },
    packages: {
      title: '服务套餐与在线支付',
      subtitle: '选择适合您企业规模的记账套餐，新注册企业享有 3 个月免费试用。',
      trialBannerTitle: '新用户专享 3 个月免费试用期',
      trialBannerDesc: '注册即可免付费体验完整中小微企业日常记账流程 90 天。',
      activePlanLabel: '当前套餐',
      recommendedLabel: '推荐：适合需要更完整记账与指导的企业',
      choosePlan: '选择并支付套餐',
      currentPlan: '当前使用中',
      paymentTitle: '套餐支付表单',
      paymentSubtitle: '将鼠标悬停或轻触 CuanRapi 官方 QRIS 收款码即可自动填入对应套餐金额。',
      qrisOption: '官方 QRIS 收款二维码',
      gopayOption: '官方 QRIS',
      barcodeTba: '请使用手机银行或电子钱包扫描官方 QRIS（ANNISA ZAMI · NMID: ID1026665751453）。',
      gopayTba: '',
      confirmPayBtn: '确认付款并激活套餐',
      paySuccess: '付款已确认！您的套餐已立即激活。',
      autoNominalLabel: 'QRIS 应付金额（自动填入）',
      barcodeDirectedHint: '二维码已指向 — 金额已自动锁定为所选套餐：',
      barcodeReadyBadge: 'QRIS 已指向 · 金额已自动填充',
      hoverToFillHint: '将鼠标移至或点击左侧 QRIS 二维码以自动填入金额。',
      merchantLabel: 'QRIS 商户：ANNISA ZAMI',
      nmidNotice: 'NMID: ID1026665751453 · 仅支持官方 QRIS 二维码付款',
      cancelBtn: '取消',
      tiers: {
        murah: {
          name: '基础套餐 (Paket Murah)',
          audience: '初创与微型企业',
          features: [
            '日常金额快速录入自动记账',
            '每日、每月、每年现金余额汇总',
            '按日期、月份与年份筛选交易记录',
          ],
        },
        sedang: {
          name: '成长套餐 (Paket Sedang)',
          audience: '成长期中小微企业',
          features: [
            '包含基础套餐全部功能',
            '完整 6 步会计循环、PDF 导出与蓝牙小票打印',
            '创始人顾问聊天与双向视频通话（限 5 次通话）',
          ],
        },
        lengkap: {
          name: '完整套餐 (Paket Lengkap)',
          audience: '需要完整记账与顾问辅导的企业',
          features: [
            '包含成长套餐全部功能及期末调整分录',
            '创始人团队一对一财务管理建议',
            '顾问实时聊天、预约日历与不限次数双向视频通话',
          ],
        },
      },
    },
    consultation: {
      title: '创始人管理建议与双向视频咨询',
      subtitle: '与 CuanRapi 创始团队在线沟通并预约一对一双向视频财务辅导。',
      lockedTitle: '开放于成长套餐 (限 5 次) 与完整套餐 (不限次数)',
      lockedDesc:
        '与创始人实时连线咨询向成长套餐（最多 5 次通话）与完整套餐（不限次数）用户开放。试用版与基础套餐 (Paket Murah) 暂不支持连接创始人网络，请升级套餐以解锁实时预约与双向视频通话。',
      upgradeBtn: '升级咨询套餐',
      recommendationsTitle: '创始人财务管理建议',
      chatTitle: '顾问聊天（预约沟通）',
      chatPlaceholder: '与顾问沟通预约时间或财务疑问...',
      sendBtn: '发送',
      calendarTitle: '网页预约日历',
      dateLabel: '预约日期',
      timeLabel: '预约时间',
      topicLabel: '咨询主题',
      consultantLabel: '选择创始人 / 顾问',
      bookBtn: '提交预约申请',
      confirmBtn: '确认写入日历',
      videoCallTitle: '双向在线视频咨询室',
      joinCall: '开始 / 加入视频通话',
      leaveCall: '结束通话',
      camOn: '摄像头已开启',
      camOff: '摄像头已关闭',
      micOn: '麦克风已开启',
      micOff: '麦克风已静音',
      clientMode: '企业主视角',
      consultantMode: '顾问视角（双向联调）',
      ruleNotice: '请先通过顾问聊天协商时间并在日历确认预约，随后即可开启双向实时视频通话。',
      manageMediaBtn: '摄像头与麦克风权限',
      joinRoomTitle: '双向视频咨询通话室',
      joinRoomDescActive: '您已在通话中，请使用下方按钮控制摄像头、麦克风与音频。',
      joinRoomDescIdle: '点击进入/加入通话以授权摄像头与麦克风并与创始人顾问实时连线。',
      enterRoomBtn: '进入 / 加入通话',
      joinCallNowBtn: '立即加入通话',
      viewCallRoomBtn: '查看通话室',
      waitingInCallSuffix: '正在通话中等待',
      enteredRoomSuffix: '已进入咨询室',
      pendingAccBadge: '等待创始人审批',
      rejectedBadge: '已拒绝',
      completedBadge: '已完成',
      submittingAppBtn: '正在提交预约...',
    },
    mediaConsent: {
      title: '摄像头与麦克风使用授权',
      subtitle: '在开启双向视频咨询前，Cuanrapi 需要征得您的明确同意以访问设备摄像头和麦克风。',
      cameraLabel: '允许使用摄像头',
      cameraDesc: '用于在双向咨询室中向对方展示您的实时画面。',
      micLabel: '允许使用麦克风',
      micDesc: '用于在通话期间向对方传输您的语音。',
      privacyNote: '音视频流通过 WebRTC 点对点传输，绝不会录制或存储于服务器。',
      browserStatusLabel: '浏览器权限状态',
      statusGranted: '已授权',
      statusPrompt: '等待您的确认',
      statusDenied: '已被浏览器拒绝',
      statusUnsupported: '准备请求权限',
      approveAndStartBtn: '同意并开启通话',
      audioOnlyFallbackNotice: '您可以关闭摄像头仅开启麦克风进行纯语音咨询。',
      declineBtn: '拒绝 / 仅文字聊天',
      requestingBtn: '正在请求设备权限...',
      errorNoSelection: '请至少启用摄像头或麦克风，或选择仅文字聊天。',
      errorBlockedHint: '浏览器未授予权限或未检测到设备，请在浏览器地址栏允许权限后重试。',
    },
    founderPortal: {
      profileTab: '团队简介与组织架构',
      consoleTab: '创始人控制台：统计、审批与通话',
      consoleTitle: 'Cuanrapi 创始人运营与实时监控中心',
      consoleSubtitle: '审批企业预约（ACC）、发起双向视频咨询、实时监控咨询室状态并查看网站用户与入驻企业统计。',
      activeFounderLabel: '当前操作创始人',
      refreshBtn: '刷新数据',
      liveSyncLabel: '实时监控已连接',
      kpiTotalUsers: '注册用户与企业总数',
      kpiPayingCustomers: '付费套餐客户数',
      kpiTrialUsers: '免费试用企业数',
      kpiPendingAcc: '待审批预约',
      kpiTotalTx: '平台累计记账笔数',
      kpiOnlineRooms: '在线连接 / 通话中',
      planDistTitle: '网页客户套餐分布',
      businessDistTitle: '中小微企业行业分布',
      directoryTitle: '入驻企业名称与客户统计清单',
      directorySubtitle: '实时展示所有在 Cuanrapi 注册并使用记账服务的企业名单。',
      searchBusinessPlaceholder: '搜索企业名称、负责人或行业...',
      filterAllPlans: '全部套餐',
      colCompany: '企业名称',
      colOwner: '负责人',
      colCategory: '行业类型',
      colPlan: '套餐等级',
      colTransactions: '记账笔数与流水',
      colStatus: '在线状态',
      colAction: '咨询室',
      emptyBusinesses: '目前暂无注册的中小微企业。',
      appointmentsTitle: '预约审批队列 (ACC)',
      appointmentsSubtitle: '批准客户的预约请求后即可开启双向实时视频通话。',
      emptyAppointments: '暂无客户提交预约申请。',
      accBtn: '批准预约',
      completeBtn: '标记完成',
      openRoomBtn: '进入房间',
      statusRequested: '待审批',
      statusConfirmed: '已批准 (ACC)',
      statusCompleted: '已完成',
      monitorTitle: '实时咨询室监控与双向通话',
      monitorSubtitle: '实时监控在线企业咨询室、文字沟通并在授权摄像头/麦克风后发起通话。',
      activeRoomLabel: '当前监控房间',
      selectRoomPrompt: '请选择任意企业或预约记录以查看聊天并发起通话。',
      inCallTag: '通话中',
      onlineTag: '在线',
      offlineTag: '离线待命',
      startFounderCallBtn: '创始人发起通话',
      endFounderCallBtn: '结束通话',
      chatWithClientPlaceholder: '向企业主发送财务指导或日程确认消息...',
      noRoomsYet: '暂无咨询室记录，企业注册后将自动生成专属咨询室。',
    },
    businessTypes: [
      '餐饮美食 (F&B)',
      '服装时尚',
      '杂货零售',
      '生活与专业服务',
      '手工艺品',
      '农业与农副产品',
      '科技与数字业务',
      '美妆护肤',
      '汽车与维修',
      '其他',
    ],
  },
};
