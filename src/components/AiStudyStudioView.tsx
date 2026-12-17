import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Columns2,
  HelpCircle,
  Loader2,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Trash2,
  XCircle,
} from 'lucide-react';
import { generateCuratedQuestions } from '../data/curatedQuestions';
import { streamTutorResponse } from '../services/geminiTutorService';
import type { TranslationDict } from '../i18n/translations';
import type {
  GeneratedQuestionItem,
  Language,
  QuestionDifficulty,
  QuestionType,
  StudyChatMessage,
} from '../types';

const CHAT_STORAGE_KEY = 'cuanrapi_ai_study_chat_history';
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

type StudioTab = 'generator' | 'chatbot';

interface AiStudyStudioViewProps {
  language: Language;
  t: TranslationDict;
}

export function AiStudyStudioView({ language, t }: AiStudyStudioViewProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('generator');
  const [splitView, setSplitView] = useState<boolean>(false);

  // 1. Generator Soal Otomatis state
  const [topic, setTopic] = useState<string>(t.aiStudio.sampleTopics[0]);
  const [count, setCount] = useState<3 | 5 | 10>(5);
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('menengah');
  const [questionType, setQuestionType] = useState<QuestionType>('pilihan_ganda');

  const [questions, setQuestions] = useState<GeneratedQuestionItem[]>([]);
  const [generatedMeta, setGeneratedMeta] = useState<{
    topic: string;
    difficulty: QuestionDifficulty;
    questionType: QuestionType;
  } | null>(null);
  const [generating, setGenerating] = useState<boolean>(false);
  const [genError, setGenError] = useState<string>('');

  // User answers & checking state
  const [mcAnswers, setMcAnswers] = useState<Record<number, number>>({});
  const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState<boolean>(false);
  const [visibleHints, setVisibleHints] = useState<Record<number, boolean>>({});
  const [copiedBanner, setCopiedBanner] = useState<boolean>(false);

  // 2. Real-time Streaming AI Chatbot state
  const [chatMessages, setChatMessages] = useState<StudyChatMessage[]>(() => {
    try {
      const saved = sessionStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StudyChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [
      {
        id: 'welcome',
        role: 'assistant',
        text: t.aiStudio.welcomeMessage,
        timestamp: new Date().toISOString(),
      },
    ];
  });
  const [chatInput, setChatInput] = useState<string>('');
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string>('');
  const [streamMode, setStreamMode] = useState<'gemini-live' | 'preview-fallback' | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const streamAbortRef = useRef<AbortController | null>(null);

  // Keep welcome bubble synced with selected language if user hasn't chatted yet
  useEffect(() => {
    setChatMessages((prev) => {
      if (prev.length === 1 && prev[0].id.startsWith('welcome')) {
        return [{ ...prev[0], text: t.aiStudio.welcomeMessage }];
      }
      return prev;
    });
  }, [t.aiStudio.welcomeMessage]);

  useEffect(() => {
    try {
      sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatMessages));
    } catch {
      // Ignore storage error
    }
  }, [chatMessages]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, chatLoading]);

  useEffect(() => {
    return () => {
      streamAbortRef.current?.abort();
    };
  }, []);

  // Serialize active generated questions as compact context for the Chatbot
  const questionsContextText = useMemo(() => {
    if (questions.length === 0) return '';
    return questions
      .map((q, idx) => {
        const opts =
          q.options && q.options.length > 0
            ? '\n  Options: ' +
              q.options.map((o, i) => `${OPTION_LETTERS[i] ?? i + 1}. ${o}`).join(' | ')
            : '';
        return `Q${idx + 1}: ${q.question}${opts}\n  Key: ${q.answerKey}`;
      })
      .join('\n\n');
  }, [questions]);

  // Score calculation for Multiple Choice
  const mcScore = useMemo(() => {
    if (!checked || generatedMeta?.questionType !== 'pilihan_ganda' || questions.length === 0) {
      return null;
    }
    let correct = 0;
    for (const q of questions) {
      if (mcAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const percent = Math.round((correct / questions.length) * 100);
    return { correct, total: questions.length, percent };
  }, [checked, generatedMeta, questions, mcAnswers]);

  const handleGenerateQuestions = (e?: FormEvent) => {
    if (e) e.preventDefault();
    const cleanTopic = topic.trim();
    if (!cleanTopic) {
      setGenError(t.aiStudio.topicPlaceholder);
      return;
    }

    setGenerating(true);
    setGenError('');
    setChecked(false);
    setMcAnswers({});
    setTextAnswers({});
    setVisibleHints({});
    setCopiedBanner(false);

    const list = generateCuratedQuestions({
      topic: cleanTopic,
      count,
      difficulty,
      questionType,
    });
    setQuestions(list);
    setGeneratedMeta({
      topic: cleanTopic,
      difficulty,
      questionType,
    });
    setGenerating(false);
  };

  const handleCopyQuestions = async () => {
    if (questions.length === 0) return;
    const typeLabel =
      generatedMeta?.questionType === 'isian_singkat'
        ? t.aiStudio.typeShort
        : generatedMeta?.questionType === 'studi_kasus'
        ? t.aiStudio.typeCase
        : t.aiStudio.typeMc;

    const lines: string[] = [
      `${t.aiStudio.questionsListTitle}: ${generatedMeta?.topic ?? topic}`,
      `${t.aiStudio.difficultyLabel}: ${generatedMeta?.difficulty ?? difficulty} | ${t.aiStudio.typeLabel}: ${typeLabel}`,
      '',
    ];

    questions.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.question}`);
      if (q.options && q.options.length > 0) {
        q.options.forEach((opt, oIdx) => {
          lines.push(`   ${OPTION_LETTERS[oIdx] ?? oIdx + 1}. ${opt}`);
        });
      }
      if (checked) {
        lines.push(`   ${t.aiStudio.answerKeyPrefix} ${q.answerKey}`);
        if (q.steps && q.steps.length > 0) {
          lines.push(`   ${t.aiStudio.stepsTitle} ${q.steps.join(' ')}`);
        }
      }
      lines.push('');
    });

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedBanner(true);
      window.setTimeout(() => setCopiedBanner(false), 3200);
    } catch {
      setGenError('Clipboard access unavailable.');
    }
  };

  const handleStopStream = () => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setChatLoading(false);
  };

  const sendChatMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || chatLoading) return;

    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;

    setChatError('');
    const userMsg: StudyChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toISOString(),
    };
    const assistantMsgId = `a-${Date.now() + 1}`;
    const placeholderMsg: StudyChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
      timestamp: new Date().toISOString(),
    };

    const historyWithUser = [...chatMessages, userMsg];
    setChatMessages([...historyWithUser, placeholderMsg]);
    setChatInput('');
    setChatLoading(true);

    const activeQuiz =
      questions.length > 0
        ? {
            question: questions[0].question,
            options: questions[0].options,
            selectedOptionIndex: mcAnswers[questions[0].id] ?? null,
            explanation: questions[0].steps?.[0],
          }
        : null;

    await streamTutorResponse(
      {
        endpoint: '/api/ai/study-chat/stream',
        message: clean,
        history: historyWithUser.map((m) => ({ role: m.role, text: m.text })),
        language,
        moduleTitle: generatedMeta?.topic || topic,
        activeQuiz,
        generatedQuestionsContext: questionsContextText,
      },
      {
        signal: controller.signal,
        onMode: (mode) => setStreamMode(mode),
        onChunk: (chunk) => {
          setChatMessages((prev) =>
            prev.map((m) => (m.id === assistantMsgId ? { ...m, text: m.text + chunk } : m))
          );
        },
        onComplete: () => {
          setChatLoading(false);
          if (streamAbortRef.current === controller) {
            streamAbortRef.current = null;
          }
        },
        onError: (friendlyMessage) => {
          setChatError(friendlyMessage || t.modules.botNetworkError);
          setChatMessages((prev) =>
            prev.filter((m) => !(m.id === assistantMsgId && !m.text))
          );
          setChatLoading(false);
        },
      }
    );
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendChatMessage(chatInput);
  };

  const handleChatKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendChatMessage(chatInput);
    }
  };

  const handleClearChat = () => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setChatLoading(false);
    setChatMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: t.aiStudio.welcomeMessage,
        timestamp: new Date().toISOString(),
      },
    ]);
    setChatError('');
  };

  const handleDiscussQuestionInChat = (questionNumber: number) => {
    setActiveTab('chatbot');
    const topicName = generatedMeta?.topic || topic;
    const prompt =
      language === 'en'
        ? `Please walk me through question #${questionNumber} on "${topicName}" step by step so it is easy to understand.`
        : language === 'zh'
        ? `请分步讲解关于“${topicName}”的第 ${questionNumber} 题，让我更容易理解。`
        : `Tolong jelaskan pembahasan soal nomor ${questionNumber} dari topik "${topicName}" secara langkah demi langkah agar mudah dipahami.`;
    void sendChatMessage(prompt);
  };

  const quickPrompts = useMemo(() => {
    const activeName = generatedMeta?.topic || topic || 'UMKM';
    if (language === 'en') {
      return questions.length > 0
        ? [
            `Explain "${activeName}" again in simple words`,
            'Walk through question #1 step by step',
            `What common mistakes happen in ${activeName}?`,
            `Give a real MSME example of "${activeName}"`,
          ]
        : [
            `Explain core concepts of "${activeName}" clearly`,
            `Give 3 practical MSME examples for "${activeName}"`,
            `What formulas or steps matter most in "${activeName}"?`,
            'Summarize the key points concisely for quick study',
          ];
    }
    if (language === 'zh') {
      return questions.length > 0
        ? [
            `用通俗易懂的语言重新讲解“${activeName}”`,
            '分步解析第 1 题的解题思路',
            `学习“${activeName}”时最常见的误区有哪些？`,
            `给出“${activeName}”在中小微企业中的实际案例`,
          ]
        : [
            `系统讲解“${activeName}”的核心概念`,
            `举 3 个“${activeName}”在中小微企业中的应用案例`,
            `“${activeName}”中最关键的公式或步骤是什么？`,
            '帮我整理成简明的要点总结方便记忆',
          ];
    }
    return questions.length > 0
      ? [
          `Jelaskan ulang materi "${activeName}" dengan bahasa sederhana`,
          'Bahas langkah demi langkah soal nomor 1 yang baru dibuat',
          `Apa kesalahan yang paling sering terjadi saat memahami ${activeName}?`,
          `Berikan contoh penerapan nyata "${activeName}" untuk UMKM`,
        ]
      : [
          `Jelaskan konsep dasar "${activeName}" secara terstruktur`,
          `Berikan 3 contoh nyata penerapan "${activeName}" di usaha kecil`,
          `Apa rumus atau langkah penting yang wajib diingat dari "${activeName}"?`,
          'Buatkan rangkuman singkat dalam bentuk poin agar mudah dihafal',
        ];
  }, [generatedMeta, topic, questions.length, language]);

  const showGenerator = splitView || activeTab === 'generator';
  const showChatbot = splitView || activeTab === 'chatbot';

  return (
    <div className="space-y-6 pb-16">
      {/* Page Header + Tab Navigation */}
      <section className="rounded-2xl border border-[#123499]/25 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-4 sm:p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl min-w-0">
            <p className="text-xs font-semibold text-[#123499] dark:text-[#5eaf73]">
              {t.aiStudio.badge}
            </p>
            <h1 className="mt-1.5 font-display text-2xl md:text-3xl font-bold text-[#00072d] dark:text-white tracking-tight text-balance">
              {t.aiStudio.title}
            </h1>
            <p className="mt-2 text-sm md:text-base text-[#051650]/85 dark:text-[#eef3ff]/80">
              {t.aiStudio.subtitle}
            </p>
          </div>

          {/* Clean Navigation Tabs + Desktop Split Toggle */}
          <div className="flex flex-wrap items-center gap-2 max-w-full">
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#123499]/25 dark:border-white/15 bg-[#dbe7ff] dark:bg-[#00072d]/70 p-1 max-w-full">
              <button
                type="button"
                onClick={() => {
                  setSplitView(false);
                  setActiveTab('generator');
                }}
                className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-lg px-3 sm:px-4 py-2 text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
                  !splitView && activeTab === 'generator'
                    ? 'bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                    : 'text-[#051650] dark:text-[#eef3ff]/80 hover:text-[#00072d] dark:hover:text-white'
                }`}
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>{t.aiStudio.tabGenerator}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSplitView(false);
                  setActiveTab('chatbot');
                }}
                className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-lg px-3 sm:px-4 py-2 text-xs md:text-sm font-semibold transition-colors cursor-pointer ${
                  !splitView && activeTab === 'chatbot'
                    ? 'bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                    : 'text-[#051650] dark:text-[#eef3ff]/80 hover:text-[#00072d] dark:hover:text-white'
                }`}
              >
                <Bot className="h-4 w-4 shrink-0" />
                <span>{t.aiStudio.tabChatbot}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSplitView((s) => !s)}
              className={`hidden xl:inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                splitView
                  ? 'border-[#0a2472] bg-[#0a2472] text-white dark:border-[#5eaf73] dark:bg-[#5eaf73] dark:text-[#00072d]'
                  : 'border-[#123499]/25 dark:border-white/20 bg-[#dbe7ff] dark:bg-[#00072d]/60 text-[#0a2472] dark:text-white hover:bg-[#c8daff]'
              }`}
            >
              <Columns2 className="h-4 w-4" />
              <span>{t.aiStudio.splitView}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div
        className={
          splitView
            ? 'grid grid-cols-1 xl:grid-cols-12 gap-8 items-start'
            : 'mx-auto max-w-5xl'
        }
      >
        {/* FITUR 1: GENERATOR SOAL OTOMATIS */}
        {showGenerator && (
          <section
            className={`${
              splitView ? 'xl:col-span-7 min-w-0' : ''
            } space-y-6 rounded-2xl border border-[#123499]/25 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 p-4 sm:p-6 md:p-8`}
          >
            <div className="border-b border-[#123499]/15 dark:border-white/10 pb-4">
              <h2 className="font-display text-xl font-bold text-[#00072d] dark:text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#123499] dark:text-[#5eaf73]" />
                <span>{t.aiStudio.genTitle}</span>
              </h2>
              <p className="mt-1 text-sm text-[#051650]/80 dark:text-[#eef3ff]/75">
                {t.aiStudio.genSubtitle}
              </p>
            </div>

            {/* Form Konfigurasi Soal */}
            <form onSubmit={handleGenerateQuestions} className="space-y-5">
              <div>
                <label
                  htmlFor="study-topic-input"
                  className="block text-xs font-semibold text-[#051650] dark:text-[#eef3ff]/85 mb-1.5"
                >
                  {t.aiStudio.topicLabel}
                </label>
                <input
                  id="study-topic-input"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder={t.aiStudio.topicPlaceholder}
                  className="w-full rounded-xl border border-[#123499]/30 dark:border-white/20 bg-[#dbe7ff] dark:bg-[#00072d] px-4 py-3 text-sm font-medium text-[#00072d] dark:text-white placeholder:text-[#051650]/50 dark:placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-[#051650]/75 dark:text-[#eef3ff]/65 mr-1">
                    {t.aiStudio.quickTopicsLabel}
                  </span>
                  {t.aiStudio.sampleTopics.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setTopic(sample)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        topic === sample
                          ? 'border-[#0a2472] bg-[#0a2472] text-white dark:border-[#5eaf73] dark:bg-[#5eaf73] dark:text-[#00072d]'
                          : 'border-[#123499]/20 dark:border-white/15 bg-[#dbe7ff]/80 dark:bg-[#00072d]/50 text-[#051650] dark:text-[#eef3ff]/80 hover:bg-[#c8daff] dark:hover:bg-[#123499]/60'
                      }`}
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Jumlah Soal */}
                <div>
                  <span className="block text-xs font-semibold text-[#051650] dark:text-[#eef3ff]/85 mb-1.5">
                    {t.aiStudio.countLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#123499]/25 dark:border-white/15 bg-[#dbe7ff] dark:bg-[#00072d] p-1">
                    {([3, 5, 10] as const).map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setCount(num)}
                        className={`rounded-lg py-2 text-xs font-semibold font-mono-num transition-colors cursor-pointer ${
                          count === num
                            ? 'bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                            : 'text-[#051650] dark:text-[#eef3ff]/75 hover:text-[#00072d] dark:hover:text-white'
                        }`}
                      >
                        {num} {t.aiStudio.countUnit}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tingkat Kesulitan */}
                <div>
                  <span className="block text-xs font-semibold text-[#051650] dark:text-[#eef3ff]/85 mb-1.5">
                    {t.aiStudio.difficultyLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#123499]/25 dark:border-white/15 bg-[#dbe7ff] dark:bg-[#00072d] p-1">
                    {(
                      [
                        ['mudah', t.aiStudio.diffEasy],
                        ['menengah', t.aiStudio.diffMedium],
                        ['sulit', t.aiStudio.diffHard],
                      ] as [QuestionDifficulty, string][]
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDifficulty(key)}
                        className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          difficulty === key
                            ? 'bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                            : 'text-[#051650] dark:text-[#eef3ff]/75 hover:text-[#00072d] dark:hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tipe Soal */}
                <div>
                  <span className="block text-xs font-semibold text-[#051650] dark:text-[#eef3ff]/85 mb-1.5">
                    {t.aiStudio.typeLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#123499]/25 dark:border-white/15 bg-[#dbe7ff] dark:bg-[#00072d] p-1">
                    {(
                      [
                        ['pilihan_ganda', t.aiStudio.typeMc],
                        ['isian_singkat', t.aiStudio.typeShort],
                        ['studi_kasus', t.aiStudio.typeCase],
                      ] as [QuestionType, string][]
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setQuestionType(key)}
                        className={`rounded-lg px-1.5 py-2 text-[11px] font-semibold transition-colors truncate cursor-pointer ${
                          questionType === key
                            ? 'bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                            : 'text-[#051650] dark:text-[#eef3ff]/75 hover:text-[#00072d] dark:hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  disabled={generating}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#5eaf73] dark:hover:bg-[#4d9960] px-6 py-3 text-sm font-bold text-white dark:text-[#00072d] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t.aiStudio.generatingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>{t.aiStudio.generateBtn}</span>
                    </>
                  )}
                </button>

                {questions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyQuestions()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#123499]/25 dark:border-white/20 bg-[#dbe7ff] dark:bg-[#00072d] hover:bg-[#c6daff] dark:hover:bg-[#123499]/70 px-4 py-2.5 text-xs font-semibold text-[#0a2472] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedBanner ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#5eaf73]" />
                          <span>{t.aiStudio.copiedBtn}</span>
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="h-3.5 w-3.5" />
                          <span>{t.aiStudio.copyBtn}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleGenerateQuestions()}
                      disabled={generating}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#123499]/25 dark:border-white/20 bg-[#dbe7ff] dark:bg-[#00072d] hover:bg-[#c6daff] dark:hover:bg-[#123499]/70 px-4 py-2.5 text-xs font-semibold text-[#0a2472] dark:text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
                      <span>{t.aiStudio.regenBtn}</span>
                    </button>
                  </div>
                )}
              </div>
            </form>

            {/* Error State */}
            {genError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/60 p-4 text-sm text-rose-800 dark:text-rose-100 flex items-start gap-2.5">
                <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-300 mt-0.5" />
                <span>{genError}</span>
              </div>
            )}

            {/* Hasil Soal yang Di-Generate */}
            {questions.length > 0 && (
              <div className="space-y-6 border-t border-[#123499]/15 dark:border-white/10 pt-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#00072d] dark:text-white">
                      {t.aiStudio.questionsListTitle}: {generatedMeta?.topic}
                    </h3>
                    <p className="text-xs text-[#051650]/75 dark:text-[#eef3ff]/70">
                      {questions.length} {t.aiStudio.countUnit} ·{' '}
                      <span className="capitalize font-semibold">
                        {generatedMeta?.difficulty === 'mudah'
                          ? t.aiStudio.diffEasy
                          : generatedMeta?.difficulty === 'sulit'
                          ? t.aiStudio.diffHard
                          : t.aiStudio.diffMedium}
                      </span>{' '}
                      ·{' '}
                      {generatedMeta?.questionType === 'isian_singkat'
                        ? t.aiStudio.typeShort
                        : generatedMeta?.questionType === 'studi_kasus'
                        ? t.aiStudio.typeCase
                        : t.aiStudio.typeMc}
                    </p>
                  </div>

                  {mcScore && (
                    <div className="rounded-xl bg-[#0a2472] dark:bg-[#123499] px-4 py-2.5 text-white">
                      <p className="text-[11px] text-white/75">{t.aiStudio.autoScoreLabel}</p>
                      <p className="font-mono-num text-lg font-bold text-[#5eaf73]">
                        {mcScore.correct} / {mcScore.total} ({mcScore.percent}%)
                      </p>
                    </div>
                  )}
                </div>

                {/* Daftar Kartu Soal */}
                <div className="space-y-5">
                  {questions.map((item, idx) => {
                    const qNum = idx + 1;
                    const isMc =
                      generatedMeta?.questionType === 'pilihan_ganda' &&
                      item.options &&
                      item.options.length > 0;
                    const pickedIdx = mcAnswers[item.id];
                    const isMcCorrect = isMc && checked && pickedIdx === item.correctIndex;

                    return (
                      <article
                        key={item.id ?? idx}
                        className="rounded-xl border border-[#123499]/20 dark:border-white/15 bg-[#dbe7ff]/75 dark:bg-[#00072d]/55 p-5 space-y-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#123499] dark:text-[#5eaf73]">
                              <span className="font-mono-num">
                                {t.aiStudio.questionWord} {qNum}
                              </span>
                              {checked && isMc && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={`inline-flex items-center gap-1 ${
                                      isMcCorrect
                                        ? 'text-emerald-700 dark:text-[#5eaf73]'
                                        : 'text-rose-700 dark:text-rose-300'
                                    }`}
                                  >
                                    {isMcCorrect ? (
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                    ) : (
                                      <XCircle className="h-3.5 w-3.5" />
                                    )}
                                    <span>
                                      {isMcCorrect
                                        ? t.aiStudio.correctBadge
                                        : pickedIdx === undefined
                                        ? t.aiStudio.unansweredBadge
                                        : t.aiStudio.wrongBadge}
                                    </span>
                                  </span>
                                </>
                              )}
                            </div>
                            <p className="text-sm md:text-[15px] font-medium leading-relaxed text-[#00072d] dark:text-white whitespace-pre-line">
                              {item.question}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.hint && !checked && (
                              <button
                                type="button"
                                onClick={() =>
                                  setVisibleHints((prev) => ({
                                    ...prev,
                                    [item.id]: !prev[item.id],
                                  }))
                                }
                                title={t.aiStudio.hintBtn}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#123499]/20 dark:border-white/15 bg-white/70 dark:bg-[#051650] px-2.5 py-1.5 text-[11px] font-semibold text-[#0a2472] dark:text-[#eef3ff] hover:bg-white cursor-pointer"
                              >
                                <HelpCircle className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">{t.aiStudio.hintBtn}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDiscussQuestionInChat(qNum)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#123499]/25 dark:border-[#5eaf73]/35 bg-[#eaf1ff] dark:bg-[#051650] px-2.5 py-1.5 text-[11px] font-semibold text-[#0a2472] dark:text-[#5eaf73] hover:bg-white dark:hover:bg-[#123499]/60 cursor-pointer"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">{t.aiStudio.discussBtn}</span>
                            </button>
                          </div>
                        </div>

                        {visibleHints[item.id] && item.hint && !checked && (
                          <div className="rounded-lg bg-[#eaf1ff] dark:bg-[#051650]/85 border border-[#123499]/20 dark:border-white/10 px-3.5 py-2.5 text-xs text-[#051650] dark:text-[#eef3ff]/85">
                            <span className="font-semibold">{t.aiStudio.hintPrefix} </span>
                            {item.hint}
                          </div>
                        )}

                        {/* Pilihan Ganda Options */}
                        {isMc ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {item.options.map((opt, oIdx) => {
                              const isPicked = pickedIdx === oIdx;
                              const isRightOpt = oIdx === item.correctIndex;

                              let optStyle =
                                'border-[#123499]/20 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 hover:border-[#0a2472] hover:bg-white dark:hover:bg-[#123499]/50 text-[#00072d] dark:text-white';

                              if (!checked && isPicked) {
                                optStyle =
                                  'border-[#0a2472] bg-[#0a2472] text-white dark:border-[#5eaf73] dark:bg-[#1f47b2] dark:text-white font-semibold';
                              } else if (checked) {
                                if (isRightOpt) {
                                  optStyle =
                                    'border-[#5eaf73] bg-[#5eaf73] text-[#00072d] font-bold';
                                } else if (isPicked && !isRightOpt) {
                                  optStyle =
                                    'border-rose-500 bg-rose-600 text-white font-semibold';
                                } else {
                                  optStyle =
                                    'border-[#123499]/10 dark:border-white/10 bg-[#eaf1ff]/50 dark:bg-[#051650]/40 text-[#051650]/65 dark:text-white/50';
                                }
                              }

                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  disabled={checked}
                                  onClick={() =>
                                    setMcAnswers((prev) => ({
                                      ...prev,
                                      [item.id]: oIdx,
                                    }))
                                  }
                                  className={`flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs md:text-sm transition-colors cursor-pointer disabled:cursor-default ${optStyle}`}
                                >
                                  <div className="flex items-start gap-2.5">
                                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-black/10 dark:bg-white/15 font-mono-num text-[11px] font-bold mt-0.5">
                                      {OPTION_LETTERS[oIdx] ?? oIdx + 1}
                                    </span>
                                    <span className="leading-snug">{opt}</span>
                                  </div>
                                  {checked && isRightOpt && (
                                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                                  )}
                                  {checked && isPicked && !isRightOpt && (
                                    <XCircle className="h-4 w-4 shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div>
                            <label
                              htmlFor={`answer-text-${item.id}`}
                              className="block text-xs font-medium text-[#051650]/80 dark:text-[#eef3ff]/75 mb-1.5"
                            >
                              {t.aiStudio.yourAnswerLabel}
                            </label>
                            <textarea
                              id={`answer-text-${item.id}`}
                              rows={generatedMeta?.questionType === 'studi_kasus' ? 3 : 2}
                              value={textAnswers[item.id] ?? ''}
                              onChange={(e) =>
                                setTextAnswers((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value,
                                }))
                              }
                              placeholder={t.aiStudio.yourAnswerPlaceholder}
                              className="w-full rounded-xl border border-[#123499]/25 dark:border-white/20 bg-[#eaf1ff] dark:bg-[#051650] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                            />
                          </div>
                        )}

                        {checked && (
                          <div className="rounded-xl border border-[#123499]/25 dark:border-[#5eaf73]/30 bg-[#eaf1ff] dark:bg-[#051650] p-4 space-y-2.5">
                            <div className="text-xs md:text-sm text-[#00072d] dark:text-white">
                              <span className="font-bold text-[#0a2472] dark:text-[#5eaf73]">
                                {t.aiStudio.answerKeyPrefix}{' '}
                              </span>
                              <span>
                                {isMc && item.correctIndex >= 0
                                  ? `${OPTION_LETTERS[item.correctIndex] ?? ''}. ${
                                      item.options[item.correctIndex] || item.answerKey
                                    }`
                                  : item.answerKey}
                              </span>
                            </div>

                            {item.steps && item.steps.length > 0 && (
                              <div className="space-y-1 border-t border-[#123499]/10 dark:border-white/10 pt-2">
                                <p className="text-xs font-bold text-[#123499] dark:text-[#5eaf73]">
                                  {t.aiStudio.stepsTitle}
                                </p>
                                <ul className="space-y-1 text-xs md:text-[13px] leading-relaxed text-[#051650] dark:text-[#eef3ff]/85">
                                  {item.steps.map((step, sIdx) => (
                                    <li key={sIdx}>{step}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>

                {/* Tombol Periksa Jawaban & Aksi Bawah */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#123499]/15 dark:border-white/10">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setChecked(true)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-6 py-3 text-sm font-bold text-[#00072d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {checked ? t.aiStudio.checkedAnswersBtn : t.aiStudio.checkAnswersBtn}
                      </span>
                    </button>

                    {checked && (
                      <button
                        type="button"
                        onClick={() => {
                          setChecked(false);
                          setMcAnswers({});
                          setTextAnswers({});
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#123499]/25 dark:border-white/20 bg-[#dbe7ff] dark:bg-[#00072d] hover:bg-[#c6daff] dark:hover:bg-[#123499]/70 px-4 py-3 text-xs font-semibold text-[#0a2472] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{t.aiStudio.resetAnswersBtn}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSplitView(false);
                        setActiveTab('chatbot');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>{t.aiStudio.askBotAboutSetBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* FITUR 2: AI CHATBOT (ASISTEN BELAJAR REAL-TIME STREAMING) */}
        {showChatbot && (
          <section
            className={`${
              splitView ? 'xl:col-span-5 xl:sticky xl:top-24 min-w-0' : ''
            } rounded-2xl border border-[#123499]/25 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/85 flex flex-col h-[580px] sm:h-[680px]`}
          >
            {/* Header Chatbot */}
            <div className="border-b border-[#123499]/15 dark:border-white/10 p-5 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0a2472] text-white dark:bg-[#1f47b2]">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-[#00072d] dark:text-white truncate">
                    {t.aiStudio.chatbotTitle}
                  </h2>
                  <p className="text-xs text-[#051650]/80 dark:text-[#eef3ff]/75 truncate">
                    {questions.length > 0
                      ? `${t.aiStudio.connectedQuestionsPrefix} ${questions.length} ${t.aiStudio.countUnit} "${generatedMeta?.topic}"`
                      : `${t.aiStudio.activeTopicPrefix} ${topic || 'UMKM'}`}
                  </p>
                  {streamMode === 'preview-fallback' && (
                    <span className="mt-1 inline-block rounded-md bg-[#123499]/10 dark:bg-white/10 px-2 py-0.5 text-[10px] font-medium text-[#0a2472] dark:text-[#eef3ff]/80">
                      {t.modules.botPreviewModeNotice}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleClearChat}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#123499]/25 dark:border-white/20 bg-[#dbe7ff] dark:bg-[#00072d] hover:bg-[#c8daff] dark:hover:bg-[#123499]/60 px-3 py-2 text-xs font-semibold text-[#0a2472] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t.aiStudio.clearChatBtn}</span>
              </button>
            </div>

            {/* Daftar Pesan Riwayat Chat */}
            <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                        : 'bg-[#d5e3ff] dark:bg-[#00072d] text-[#00072d] dark:text-[#eef3ff] border border-[#123499]/15 dark:border-white/10'
                    }`}
                  >
                    {msg.text || (chatLoading && msg.role === 'assistant' ? '...' : '')}
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#d5e3ff] dark:bg-[#00072d] px-4 py-2.5 text-xs font-medium text-[#051650] dark:text-[#eef3ff]/80">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#123499] dark:text-[#5eaf73]" />
                    <span>{t.aiStudio.streamingLabel}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleStopStream}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-600 hover:bg-rose-700 px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
                  >
                    <Square className="h-3 w-3 fill-current" />
                    <span>{t.aiStudio.stopStreamBtn}</span>
                  </button>
                </div>
              )}

              {chatError && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/60 p-3 text-xs text-rose-800 dark:text-rose-100">
                  {chatError}
                </div>
              )}
            </div>

            {/* Contoh Pertanyaan Cepat (Quick Prompts) */}
            <div className="border-t border-[#123499]/15 dark:border-white/10 bg-[#dbe7ff]/70 dark:bg-[#00072d]/45 px-4 py-3 space-y-2">
              <p className="text-[11px] font-semibold text-[#051650]/80 dark:text-[#eef3ff]/75">
                {t.aiStudio.quickPromptsLabel}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    disabled={chatLoading}
                    onClick={() => void sendChatMessage(qp)}
                    className="rounded-lg border border-[#123499]/20 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650] hover:bg-white dark:hover:bg-[#123499]/60 px-2.5 py-1.5 text-[11px] font-medium text-[#0a2472] dark:text-[#eef3ff] text-left transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {qp}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Chat (Enter to Send, Shift+Enter Newline + Stop Control) */}
            <form
              onSubmit={handleChatSubmit}
              className="border-t border-[#123499]/15 dark:border-white/10 p-3.5 space-y-1.5"
            >
              <div className="flex items-end gap-2.5">
                <textarea
                  rows={2}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={handleChatKeyDown}
                  placeholder={t.aiStudio.chatPlaceholder}
                  className="flex-1 resize-none rounded-xl border border-[#123499]/25 dark:border-white/20 bg-[#dbe7ff] dark:bg-[#00072d] px-4 py-2.5 text-sm text-[#00072d] dark:text-white placeholder:text-[#051650]/50 dark:placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
                {chatLoading ? (
                  <button
                    type="button"
                    onClick={handleStopStream}
                    aria-label={t.aiStudio.stopStreamBtn}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 text-xs font-bold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span className="hidden sm:inline">{t.aiStudio.stopStreamBtn}</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!chatInput.trim()}
                    aria-label={t.aiStudio.sendBtn}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#5eaf73] dark:hover:bg-[#4d9960] px-4 text-sm font-bold text-white dark:text-[#00072d] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">{t.aiStudio.sendBtn}</span>
                  </button>
                )}
              </div>
              <p className="text-[10px] text-[#051650]/65 dark:text-[#eef3ff]/60 px-1">
                {t.aiStudio.enterHint}
              </p>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
