import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Flame,
  Gamepad2,
  Heart,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Star,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { BUSINESS_MODULES } from '../data/businessModules';
import { getCuratedModuleQuiz } from '../data/curatedQuestions';
import { streamTutorResponse } from '../services/geminiTutorService';
import { ModuleDiagram } from './ModuleDiagram';
import type { TranslationDict } from '../i18n/translations';
import type { Language, QuizQuestion } from '../types';

interface BusinessModulesViewProps {
  language: Language;
  t: TranslationDict;
  selectedModuleId: string;
  onSelectModule: (id: string) => void;
}

interface ChatItem {
  role: 'user' | 'bot';
  text: string;
}

type GamePhase = 'idle' | 'playing' | 'finished';
type Difficulty = 'easy' | 'medium' | 'hard';

const QUESTION_SECONDS = 25;
const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export function BusinessModulesView({
  language,
  t,
  selectedModuleId,
  onSelectModule,
}: BusinessModulesViewProps) {
  const activeModule =
    BUSINESS_MODULES.find((m) => m.id === selectedModuleId) ?? BUSINESS_MODULES[0];

  const content =
    language === 'en'
      ? activeModule.enContent
      : language === 'zh'
      ? activeModule.zhContent
      : activeModule.idContent;

  const [imgFailed, setImgFailed] = useState(false);

  // Gemini AI Quiz Game State
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [gamePhase, setGamePhase] = useState<GamePhase>('idle');
  const [currentLevel, setCurrentLevel] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // AI Tutor Chat state (Real-time streaming)
  const [chatHistory, setChatHistory] = useState<Record<string, ChatItem[]>>({});
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const [streamMode, setStreamMode] = useState<'gemini-live' | 'preview-fallback' | null>(null);
  const streamAbortRef = useRef<AbortController | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const currentChat = chatHistory[activeModule.id] ?? [
    { role: 'bot', text: t.modules.botWelcome },
  ];

  useEffect(() => {
    setImgFailed(false);
  }, [activeModule.id]);

  useEffect(() => {
    return () => {
      streamAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [currentChat, chatLoading]);

  const playTone = (type: 'correct' | 'wrong' | 'win') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'correct') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (type === 'wrong') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.22);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        osc.frequency.setValueAtTime(783.99, now + 0.2);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.46);
      }
    } catch {
      // Ignore audio restriction errors
    }
  };

  useEffect(() => {
    if (gamePhase !== 'playing' || selectedOption !== null) return;
    if (timeLeft <= 0) {
      setSelectedOption(-1);
      setStreak(0);
      setLives((l) => Math.max(0, l - 1));
      playTone('wrong');
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [gamePhase, selectedOption, timeLeft]);

  const handleModuleChange = (id: string) => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setChatLoading(false);
    onSelectModule(id);
    setQuizQuestions([]);
    setGamePhase('idle');
    setCurrentLevel(0);
    setSelectedOption(null);
    setPoints(0);
    setStreak(0);
    setBestStreak(0);
    setLives(3);
    setCorrectCount(0);
    setQuizError('');
    setChatError('');
  };

  const handleGenerateQuiz = () => {
    setQuizLoading(true);
    setQuizError('');
    setGamePhase('idle');
    setCurrentLevel(0);
    setSelectedOption(null);
    setPoints(0);
    setStreak(0);
    setBestStreak(0);
    setLives(3);
    setCorrectCount(0);
    setTimeLeft(QUESTION_SECONDS);

    const list = getCuratedModuleQuiz(activeModule.id, language, difficulty);
    setQuizQuestions(list);
    setQuizLoading(false);
    if (list.length > 0) {
      setGamePhase('playing');
    }
  };

  const handlePickOption = (oIdx: number) => {
    if (selectedOption !== null || gamePhase !== 'playing') return;
    const currentQ = quizQuestions[currentLevel];
    if (!currentQ) return;

    setSelectedOption(oIdx);
    const isCorrect = oIdx === currentQ.correctIndex;
    if (isCorrect) {
      const nextStreak = streak + 1;
      const speedBonus = Math.round(timeLeft * 4);
      const comboBonus = (nextStreak - 1) * 25;
      setPoints((p) => p + 100 + speedBonus + comboBonus);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrectCount((c) => c + 1);
      playTone('correct');
    } else {
      setStreak(0);
      setLives((l) => Math.max(0, l - 1));
      playTone('wrong');
    }
  };

  const handleNextLevel = () => {
    if (lives <= 0 || currentLevel + 1 >= quizQuestions.length) {
      setGamePhase('finished');
      if (lives > 0) playTone('win');
      return;
    }
    setCurrentLevel((lvl) => lvl + 1);
    setSelectedOption(null);
    setTimeLeft(QUESTION_SECONDS);
  };

  const activeQuestion = quizQuestions[currentLevel];

  const handleStopStream = () => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setChatLoading(false);
  };

  const handleClearChat = () => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setChatLoading(false);
    setChatError('');
    setChatHistory((prev) => ({
      ...prev,
      [activeModule.id]: [{ role: 'bot', text: t.modules.botWelcome }],
    }));
  };

  const submitChatMessage = async () => {
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading) return;

    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;

    const moduleIdSnapshot = activeModule.id;
    setChatError('');
    const priorAndUser: ChatItem[] = [...currentChat, { role: 'user', text: trimmed }];
    setChatHistory((prev) => ({
      ...prev,
      [moduleIdSnapshot]: [...priorAndUser, { role: 'bot', text: '' }],
    }));
    setChatInput('');
    setChatLoading(true);

    const quizCtx =
      gamePhase === 'playing' && activeQuestion
        ? {
            question: activeQuestion.question,
            options: activeQuestion.options,
            selectedOptionIndex: selectedOption,
            explanation: activeQuestion.explanation,
          }
        : null;

    await streamTutorResponse(
      {
        endpoint: '/api/ai/chat/stream',
        message: trimmed,
        history: priorAndUser.map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          text: m.text,
        })),
        language,
        moduleTitle: content.title,
        moduleSummary: content.summary,
        activeQuiz: quizCtx,
      },
      {
        signal: controller.signal,
        onMode: (mode) => setStreamMode(mode),
        onChunk: (chunk) => {
          setChatHistory((prev) => {
            const list = prev[moduleIdSnapshot] ?? priorAndUser;
            const updated = [...list];
            const lastIdx = updated.length - 1;
            if (lastIdx >= 0 && updated[lastIdx].role === 'bot') {
              updated[lastIdx] = {
                role: 'bot',
                text: updated[lastIdx].text + chunk,
              };
            }
            return { ...prev, [moduleIdSnapshot]: updated };
          });
        },
        onComplete: () => {
          setChatLoading(false);
          if (streamAbortRef.current === controller) {
            streamAbortRef.current = null;
          }
        },
        onError: (friendlyMessage) => {
          setChatError(friendlyMessage || t.modules.botNetworkError);
          setChatHistory((prev) => {
            const list = prev[moduleIdSnapshot] ?? [];
            if (list.length > 0 && list[list.length - 1].role === 'bot' && !list[list.length - 1].text) {
              return { ...prev, [moduleIdSnapshot]: list.slice(0, -1) };
            }
            return prev;
          });
          setChatLoading(false);
        },
      }
    );
  };

  const handleSendChat = (e: FormEvent) => {
    e.preventDefault();
    void submitChatMessage();
  };

  const handleChatKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitChatMessage();
    }
  };
  const accuracy =
    quizQuestions.length > 0 ? Math.round((correctCount / quizQuestions.length) * 100) : 0;
  const starCount = accuracy >= 80 ? 3 : accuracy >= 50 ? 2 : accuracy > 0 ? 1 : 0;

  return (
    <div className="space-y-8 pb-16">
      {/* Header & Dropdown Selector */}
      <div className="rounded-2xl border border-[#123499]/25 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 p-4 sm:p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl min-w-0">
            <p className="text-xs font-semibold text-[#123499] dark:text-[#5eaf73]">
              {t.modules.badge}
            </p>
            <h1 className="mt-1 font-display text-2xl md:text-3xl font-bold text-[#00072d] dark:text-white tracking-tight">
              {t.modules.title}
            </h1>
            <p className="mt-2 text-sm md:text-base text-[#051650]/85 dark:text-[#eef3ff]/75">
              {t.modules.subtitle}
            </p>
          </div>

          <div className="w-full lg:w-96 shrink-0 min-w-0">
            <label
              htmlFor="module-select"
              className="block text-xs font-semibold text-[#051650] dark:text-[#eef3ff]/80 mb-1.5"
            >
              {t.modules.selectLabel}
            </label>
            <select
              id="module-select"
              value={activeModule.id}
              onChange={(e) => handleModuleChange(e.target.value)}
              className="w-full rounded-xl border border-[#123499]/30 dark:border-white/25 bg-[#dbe7ff] dark:bg-[#00072d] px-4 py-3 text-sm font-medium text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
            >
              {BUSINESS_MODULES.map((m) => {
                const modTitle =
                  language === 'en'
                    ? m.enContent.title
                    : language === 'zh'
                    ? m.zhContent.title
                    : m.idContent.title;
                return (
                  <option key={m.id} value={m.id}>
                    {String(m.number).padStart(2, '0')}. {modTitle}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {/* Main Split: Rich Learning Content + AI Study Assistant */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Detailed Sub-Material Content + Illustration + Diagram + Gemini AI Quiz Game */}
        <div className="lg:col-span-8 min-w-0 space-y-8">
          <article className="rounded-2xl border border-[#123499]/25 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 overflow-hidden">
            {/* Editorial Illustration Header (Every Module Unique) */}
            <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-[#120D54] to-[#123499]">
              {activeModule.imagePath === 'svg:global-trade' ? (
                <svg viewBox="0 0 800 450" className="h-full w-full" aria-label={content.title}>
                  <defs>
                    <linearGradient id="gt-bg" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#0f172a" />
                      <stop offset="55%" stopColor="#120D54" />
                      <stop offset="100%" stopColor="#1d4ed8" />
                    </linearGradient>
                  </defs>
                  <rect width="800" height="450" fill="url(#gt-bg)" />
                  <circle cx="490" cy="185" r="150" fill="#1e3a8a" fillOpacity="0.45" stroke="#60a5fa" strokeWidth="2" />
                  <ellipse cx="490" cy="185" rx="75" ry="150" fill="none" stroke="#60a5fa" strokeOpacity="0.45" strokeWidth="1.5" />
                  <line x1="340" y1="185" x2="640" y2="185" stroke="#60a5fa" strokeOpacity="0.45" strokeWidth="1.5" />
                  <path d="M120 270 Q320 95 575 160" fill="none" stroke="#FFC700" strokeWidth="3.5" strokeDasharray="8 6" />
                  <circle cx="120" cy="270" r="8" fill="#5eaf73" />
                  <circle cx="575" cy="160" r="9" fill="#FFC700" />
                  {/* Shipping containers & export plane motif */}
                  <rect x="88" y="292" width="120" height="58" rx="6" fill="#0ea5e9" stroke="#ffffff" strokeOpacity="0.4" />
                  <rect x="218" y="274" width="130" height="76" rx="6" fill="#f59e0b" stroke="#ffffff" strokeOpacity="0.4" />
                  <rect x="358" y="302" width="110" height="48" rx="6" fill="#5eaf73" stroke="#ffffff" strokeOpacity="0.4" />
                  <text x="112" y="325" fill="#0f172a" fontSize="14" fontWeight="700" fontFamily="Poppins, sans-serif">EXPORT</text>
                  <text x="236" y="317" fill="#0f172a" fontSize="14" fontWeight="700" fontFamily="Poppins, sans-serif">HALAL · ISO</text>
                  <text x="380" y="331" fill="#0f172a" fontSize="13" fontWeight="700" fontFamily="Poppins, sans-serif">ASEAN+</text>
                </svg>
              ) : activeModule.imagePath === 'svg:business-it' ? (
                <svg viewBox="0 0 800 450" className="h-full w-full" aria-label={content.title}>
                  <defs>
                    <linearGradient id="it-bg" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#090d2d" />
                      <stop offset="50%" stopColor="#120D54" />
                      <stop offset="100%" stopColor="#0a2472" />
                    </linearGradient>
                  </defs>
                  <rect width="800" height="450" fill="url(#it-bg)" />
                  {/* Tablet / Cloud Dashboard */}
                  <rect x="130" y="70" width="380" height="235" rx="18" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                  <rect x="152" y="96" width="160" height="72" rx="10" fill="#1e293b" />
                  <rect x="328" y="96" width="160" height="72" rx="10" fill="#1e293b" />
                  <polyline points="168,265 230,225 288,242 365,195 462,175" fill="none" stroke="#5eaf73" strokeWidth="4" strokeLinecap="round" />
                  <rect x="172" y="118" width="84" height="12" rx="4" fill="#FFC700" />
                  <rect x="348" y="118" width="96" height="12" rx="4" fill="#38bdf8" />
                  {/* 2FA Shield & Thermal Printer Card */}
                  <rect x="550" y="96" width="150" height="165" rx="16" fill="#1e3a8a" fillOpacity="0.7" stroke="#5eaf73" strokeWidth="2" />
                  <circle cx="625" cy="155" r="28" fill="#5eaf73" fillOpacity="0.2" stroke="#5eaf73" strokeWidth="2.5" />
                  <path d="M613 155 L622 164 L640 146" stroke="#5eaf73" strokeWidth="4" fill="none" strokeLinecap="round" />
                  <text x="582" y="218" fill="#ffffff" fontSize="14" fontWeight="700" fontFamily="Poppins, sans-serif">2FA CLOUD</text>
                  <text x="585" y="238" fill="#FFC700" fontSize="12" fontWeight="600" fontFamily="Poppins, sans-serif">BLUETOOTH POS</text>
                </svg>
              ) : activeModule.imagePath === 'svg:personal-finance' ? (
                <svg viewBox="0 0 800 450" className="h-full w-full" aria-label={content.title}>
                  <defs>
                    <linearGradient id="pf-bg" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#120D54" />
                      <stop offset="100%" stopColor="#064e3b" />
                    </linearGradient>
                  </defs>
                  <rect width="800" height="450" fill="url(#pf-bg)" />
                  {/* Left Vault: Rekening Usaha */}
                  <rect x="95" y="92" width="250" height="190" rx="16" fill="#0f172a" fillOpacity="0.85" stroke="#FFC700" strokeWidth="2.5" />
                  <text x="122" y="132" fill="#FFC700" fontSize="16" fontWeight="700" fontFamily="Poppins, sans-serif">KAS USAHA</text>
                  <rect x="122" y="156" width="190" height="14" rx="5" fill="#38bdf8" />
                  <rect x="122" y="184" width="145" height="14" rx="5" fill="#5eaf73" />
                  <rect x="122" y="212" width="110" height="14" rx="5" fill="#94a3b8" />
                  {/* Separation Wall */}
                  <line x1="400" y1="70" x2="400" y2="305" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="3" strokeDasharray="8 6" />
                  {/* Right Vault: Anggaran Pribadi 50/30/20 */}
                  <rect x="455" y="92" width="250" height="190" rx="16" fill="#0f172a" fillOpacity="0.85" stroke="#5eaf73" strokeWidth="2.5" />
                  <text x="482" y="132" fill="#5eaf73" fontSize="16" fontWeight="700" fontFamily="Poppins, sans-serif">PRIBADI 50/30/20</text>
                  <rect x="482" y="160" width="195" height="22" rx="6" fill="#1e293b" />
                  <rect x="482" y="160" width="98" height="22" rx="6" fill="#38bdf8" />
                  <rect x="580" y="160" width="58" height="22" rx="6" fill="#FFC700" />
                  <rect x="638" y="160" width="39" height="22" rx="6" fill="#5eaf73" />
                  <text x="482" y="216" fill="#e2e8f0" fontSize="13" fontWeight="600" fontFamily="Poppins, sans-serif">Dana Darurat &amp; Pensiun</text>
                </svg>
              ) : !imgFailed ? (
                <img
                  src={activeModule.imagePath}
                  alt={content.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-8 text-white/80 font-display text-xl font-bold">
                  {content.title}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#00072d]/85 via-[#00072d]/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <p className="text-xs font-semibold text-[#5eaf73]">
                  {String(activeModule.number).padStart(2, '0')} · {t.modules.rpsPrefix}:{' '}
                  {content.rpsLink}
                </p>
                <h2 className="mt-1 font-display text-2xl md:text-3xl font-bold leading-tight">
                  {content.title}
                </h2>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-8">
              {/* Summary Lead */}
              <p className="text-sm md:text-base leading-relaxed text-[#051650] dark:text-[#eef3ff]/90 font-medium border-b border-[#123499]/15 dark:border-white/10 pb-5">
                {content.summary}
              </p>

              {/* Conceptual Visual Diagram */}
              <ModuleDiagram type={activeModule.diagramType} language={language} />

              {/* Full Narrative Sub-Materials */}
              <div className="space-y-8">
                {content.sections.map((section, idx) => (
                  <section
                    key={idx}
                    className="space-y-4 border-b border-[#123499]/10 dark:border-white/10 pb-6 last:border-b-0 last:pb-0"
                  >
                    <h3 className="font-display text-lg md:text-xl font-bold text-[#0a2472] dark:text-white">
                      {section.heading}
                    </h3>

                    <div className="space-y-3 text-sm md:text-[15px] leading-[1.75] text-[#051650]/95 dark:text-[#eef3ff]/85">
                      {section.paragraphs.map((para, pIdx) => (
                        <p key={pIdx}>{para}</p>
                      ))}
                    </div>

                    {section.howToSteps && section.howToSteps.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {section.howToSteps.map((step, sIdx) => (
                          <div
                            key={sIdx}
                            className="rounded-xl border border-[#123499]/20 dark:border-white/15 bg-[#dbe7ff] dark:bg-[#00072d]/60 p-4"
                          >
                            <p className="font-display text-xs md:text-sm font-bold text-[#0a2472] dark:text-[#5eaf73]">
                              {step.stepTitle}
                            </p>
                            <p className="mt-1.5 text-xs md:text-sm leading-relaxed text-[#051650]/90 dark:text-[#eef3ff]/80">
                              {step.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.example && (
                      <div className="rounded-xl border border-[#123499]/25 dark:border-white/15 bg-[#d1e0ff] dark:bg-[#00072d]/80 p-4 text-sm text-[#00072d] dark:text-[#eef3ff]">
                        <p className="font-semibold text-[#0a2472] dark:text-[#5eaf73] text-xs mb-1">
                          {t.modules.exampleLabel}
                        </p>
                        <p className="leading-relaxed">{section.example}</p>
                      </div>
                    )}
                  </section>
                ))}
              </div>

              <div className="rounded-xl bg-[#0a2472] dark:bg-[#123499] p-5 text-white">
                <p className="text-xs font-semibold text-[#5eaf73]">{t.modules.keyTakeaway}</p>
                <p className="mt-1.5 text-sm md:text-base leading-relaxed">{content.keyTakeaway}</p>
              </div>
            </div>
          </article>

          {/* Interactive Gamified AI Quiz Arena (Connected to Gemini AI) */}
          <section className="rounded-2xl border border-[#123499]/30 dark:border-white/15 bg-gradient-to-br from-[#123499] via-[#0a2472] to-[#051650] text-white p-6 md:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <p className="text-[11px] font-semibold text-[#5eaf73] mb-1">
                  {t.modules.gamePoweredBy}
                </p>
                <h3 className="font-display text-xl font-bold flex items-center gap-2">
                  <Gamepad2 className="h-5 w-5 text-[#5eaf73]" />
                  <span>{t.modules.quizTitle}</span>
                </h3>
                <p className="mt-1 text-sm text-white/80">{t.modules.quizDesc}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Difficulty Selector */}
                <div className="flex items-center gap-1 rounded-xl bg-[#00072d]/50 border border-white/15 p-1">
                  {(
                    [
                      ['easy', t.modules.diffEasy],
                      ['medium', t.modules.diffMedium],
                      ['hard', t.modules.diffHard],
                    ] as [Difficulty, string][]
                  ).map(([lvl, label]) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        difficulty === lvl
                          ? 'bg-white text-[#0a2472]'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  aria-label={soundEnabled ? t.modules.gameSoundOn : t.modules.gameSoundOff}
                  className="rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 p-2.5 text-white cursor-pointer"
                >
                  {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={handleGenerateQuiz}
                  disabled={quizLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-5 py-2.5 text-sm font-bold text-[#00072d] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {quizLoading
                      ? t.modules.generatingQuiz
                      : gamePhase !== 'idle'
                      ? t.modules.retakeQuiz
                      : t.modules.generateQuiz}
                  </span>
                </button>
              </div>
            </div>

            {quizError && (
              <div className="rounded-xl border border-red-400/50 bg-red-950/60 p-4 text-sm text-red-100">
                {quizError}
              </div>
            )}

            {gamePhase === 'playing' && activeQuestion && (
              <div className="space-y-5">
                {/* Game HUD Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-[#00072d]/55 border border-white/15 p-3.5 text-xs">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-amber-400 shrink-0" />
                    <div>
                      <p className="text-white/65">{t.modules.gamePoints}</p>
                      <p className="font-mono-num text-base font-bold text-white">{points}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-orange-400 shrink-0" />
                    <div>
                      <p className="text-white/65">{t.modules.gameStreak}</p>
                      <p className="font-mono-num text-base font-bold text-white">{streak}x</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-rose-400 shrink-0" />
                    <div>
                      <p className="text-white/65">{t.modules.gameLives}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {[0, 1, 2].map((i) => (
                          <Heart
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < lives ? 'fill-rose-400 text-rose-400' : 'text-white/25'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock
                      className={`h-4 w-4 shrink-0 ${
                        timeLeft <= 6 ? 'text-rose-400' : 'text-[#5eaf73]'
                      }`}
                    />
                    <div>
                      <p className="text-white/65">{t.modules.gameTimer}</p>
                      <p
                        className={`font-mono-num text-base font-bold ${
                          timeLeft <= 6 ? 'text-rose-300' : 'text-[#5eaf73]'
                        }`}
                      >
                        {timeLeft}s
                      </p>
                    </div>
                  </div>
                </div>

                {/* Level & Timer Progress */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-white/80">
                    <span>
                      {t.modules.gameQuestionOf} {currentLevel + 1} / {quizQuestions.length}
                    </span>
                    <span className="font-mono-num">
                      {Math.round((timeLeft / QUESTION_SECONDS) * 100)}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className={`h-full transition-all duration-300 ${
                        timeLeft <= 6 ? 'bg-rose-400' : 'bg-[#5eaf73]'
                      }`}
                      style={{ width: `${(timeLeft / QUESTION_SECONDS) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Active Question Card */}
                <div className="rounded-xl bg-white/10 border border-white/15 p-5 space-y-4">
                  <p className="font-display text-base md:text-lg font-bold text-white leading-snug">
                    {activeQuestion.question}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeQuestion.options.map((opt, oIdx) => {
                      const answered = selectedOption !== null;
                      const isPicked = selectedOption === oIdx;
                      const isCorrect = oIdx === activeQuestion.correctIndex;

                      let btnStyle =
                        'border-white/20 bg-[#00072d]/45 hover:bg-[#1f47b2] text-white';
                      if (answered) {
                        if (isCorrect) {
                          btnStyle =
                            'border-[#5eaf73] bg-[#5eaf73] text-[#00072d] font-bold';
                        } else if (isPicked && !isCorrect) {
                          btnStyle = 'border-rose-400 bg-rose-600/80 text-white';
                        } else {
                          btnStyle = 'border-white/10 bg-[#00072d]/25 text-white/55';
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={answered}
                          onClick={() => handlePickOption(oIdx)}
                          className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm transition-all cursor-pointer ${btnStyle}`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-black/25 font-mono-num text-xs font-bold">
                              {OPTION_KEYS[oIdx] || oIdx + 1}
                            </span>
                            <span>{opt}</span>
                          </div>
                          {answered && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                          )}
                          {answered && isPicked && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption !== null && (
                    <div className="mt-4 rounded-xl bg-[#00072d]/65 border border-white/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-xs md:text-sm text-white/90 leading-relaxed">
                        {activeQuestion.explanation}
                      </p>
                      <button
                        type="button"
                        onClick={handleNextLevel}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-5 py-2.5 text-xs font-bold text-[#00072d] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>
                          {lives <= 0 || currentLevel + 1 >= quizQuestions.length
                            ? t.modules.gameFinish
                            : t.modules.gameNext}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {gamePhase === 'finished' && (
              <div className="rounded-xl bg-[#00072d]/65 border border-white/15 p-6 text-center space-y-5">
                <div className="flex justify-center gap-2">
                  {[0, 1, 2].map((i) => (
                    <Star
                      key={i}
                      className={`h-8 w-8 ${
                        i < starCount
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-white/25'
                      }`}
                    />
                  ))}
                </div>

                <h4 className="font-display text-2xl font-bold text-white">
                  {lives > 0 ? t.modules.gameVictoryTitle : t.modules.gameOverTitle}
                </h4>

                <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-xs text-white/70">{t.modules.gamePoints}</p>
                    <p className="font-mono-num text-xl font-bold text-[#5eaf73]">{points}</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-xs text-white/70">{t.modules.gameAccuracy}</p>
                    <p className="font-mono-num text-xl font-bold text-white">{accuracy}%</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-xs text-white/70">{t.modules.gameBestStreak}</p>
                    <p className="font-mono-num text-xl font-bold text-amber-300">{bestStreak}x</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateQuiz}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-6 py-3 text-sm font-bold text-[#00072d] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.modules.retakeQuiz}</span>
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Right: Real-Time Streaming AI Learning Bot */}
        <aside className="lg:col-span-4 min-w-0 lg:sticky lg:top-24 rounded-2xl border border-[#123499]/25 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/85 flex flex-col h-[520px] sm:h-[600px]">
          <div className="border-b border-[#123499]/15 dark:border-white/10 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0a2472] text-white">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#00072d] dark:text-white truncate">
                    {t.modules.botTitle}
                  </h3>
                  <p className="text-[11px] text-[#051650]/75 dark:text-[#eef3ff]/70 truncate">
                    {String(activeModule.number).padStart(2, '0')} · {content.title}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClearChat}
                title={t.modules.botClear}
                aria-label={t.modules.botClear}
                className="inline-flex items-center gap-1 rounded-lg border border-[#123499]/20 dark:border-white/20 bg-[#dbe7ff] dark:bg-[#00072d] hover:bg-[#c8daff] px-2.5 py-1.5 text-[11px] font-semibold text-[#0a2472] dark:text-white shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.modules.botClear}</span>
              </button>
            </div>

            <p className="text-xs text-[#051650]/80 dark:text-[#eef3ff]/75">
              {t.modules.botDesc}
            </p>

            {(gamePhase === 'playing' && activeQuestion) || streamMode === 'preview-fallback' ? (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {gamePhase === 'playing' && activeQuestion && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#5eaf73]/20 px-2 py-0.5 text-[10px] font-semibold text-[#14532d] dark:text-[#5eaf73]">
                    <Sparkles className="h-3 w-3" />
                    <span>{t.modules.botContextQuiz}</span>
                  </span>
                )}
                {streamMode === 'preview-fallback' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#123499]/10 dark:bg-white/10 px-2 py-0.5 text-[10px] font-medium text-[#0a2472] dark:text-[#eef3ff]/80">
                    {t.modules.botPreviewModeNotice}
                  </span>
                )}
              </div>
            ) : null}
          </div>

          <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {currentChat.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#0a2472] text-white'
                      : 'bg-[#d5e3ff] dark:bg-[#00072d] text-[#00072d] dark:text-[#eef3ff]'
                  }`}
                >
                  {msg.text || (chatLoading && idx === currentChat.length - 1 ? '...' : '')}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-[#d5e3ff]/70 dark:bg-[#00072d]/70 px-3 py-2 text-xs text-[#051650]/80 dark:text-[#eef3ff]/80">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#123499] dark:text-[#5eaf73]" />
                  <span>{t.modules.botStreaming}</span>
                </span>
                <button
                  type="button"
                  onClick={handleStopStream}
                  className="inline-flex items-center gap-1 rounded-md bg-rose-600 hover:bg-rose-700 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                >
                  <Square className="h-3 w-3 fill-current" />
                  <span>{t.modules.botStop}</span>
                </button>
              </div>
            )}
            {chatError && (
              <div className="rounded-lg bg-red-50 dark:bg-red-950/50 p-2.5 text-xs text-red-700 dark:text-red-200">
                {chatError}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSendChat}
            className="border-t border-[#123499]/15 dark:border-white/10 p-3 space-y-1.5"
          >
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={handleChatKeyDown}
                placeholder={t.modules.botPlaceholder}
                className="flex-1 resize-none rounded-xl border border-[#123499]/25 dark:border-white/20 bg-[#dbe7ff] dark:bg-[#00072d] px-3.5 py-2 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
              />
              {chatLoading ? (
                <button
                  type="button"
                  onClick={handleStopStream}
                  aria-label={t.modules.botStop}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-rose-600 hover:bg-rose-700 px-3.5 text-xs font-bold text-white cursor-pointer shrink-0"
                >
                  <Square className="h-4 w-4 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  aria-label={t.modules.botSend}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] px-4 text-sm font-semibold text-white cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="text-[10px] text-[#051650]/65 dark:text-[#eef3ff]/60 px-1">
              {t.modules.botEnterHint}
            </p>
          </form>
        </aside>
      </div>
    </div>
  );
}
