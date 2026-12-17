import { BUSINESS_MODULES } from '../data/businessModules';
import type { BusinessModule, Language, ModuleText } from '../types';

export interface ActiveQuizPromptContext {
  question?: string;
  options?: string[];
  selectedOptionIndex?: number | null;
  explanation?: string;
}

export interface TutorStreamRequest {
  endpoint: '/api/ai/chat/stream' | '/api/ai/study-chat/stream';
  message: string;
  history: { role: 'user' | 'assistant'; text: string }[];
  language: Language;
  moduleTitle?: string;
  moduleSummary?: string;
  activeQuiz?: ActiveQuizPromptContext | null;
  generatedQuestionsContext?: string;
}

export interface TutorStreamCallbacks {
  onChunk: (chunk: string) => void;
  onMode?: (mode: 'gemini-live' | 'preview-fallback') => void;
  onComplete: (fullText: string) => void;
  onError: (friendlyMessage: string) => void;
  signal?: AbortSignal;
}

function getModuleText(mod: BusinessModule, language: Language): ModuleText {
  return language === 'en' ? mod.enContent : language === 'zh' ? mod.zhContent : mod.idContent;
}

function findMatchingModule(moduleTitle?: string): BusinessModule | undefined {
  if (!moduleTitle) return undefined;
  const target = moduleTitle.toLowerCase().trim();
  if (!target) return undefined;

  const exact = BUSINESS_MODULES.find((m) =>
    [m.idContent.title, m.enContent.title, m.zhContent.title].some((title) =>
      title.toLowerCase().includes(target) || target.includes(title.toLowerCase())
    )
  );
  if (exact) return exact;

  const words = target.split(/[^a-z0-9\u4e00-\u9fff]+/i).filter((w) => w.length >= 3);
  let bestMod: BusinessModule | undefined;
  let bestScore = 0;

  for (const mod of BUSINESS_MODULES) {
    const combined = `${mod.idContent.title} ${mod.enContent.title} ${mod.zhContent.title} ${mod.idContent.summary} ${mod.enContent.summary}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (combined.includes(w)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMod = mod;
    }
  }
  return bestScore > 0 ? bestMod : undefined;
}

function extractRequestedQuestionBlock(
  contextText: string,
  userMessage: string
): { num: number; body: string } | null {
  const numMatch = userMessage.match(/(?:nomor|no\.?|#|soal|question|第)\s*(\d+)/i) || userMessage.match(/\b(\d+)\b/);
  const targetNum = numMatch ? Number(numMatch[1]) : 1;
  const blocks = contextText.split(/\n\n+/).filter((b) => b.trim());
  if (blocks.length === 0) return null;
  const idx = Math.max(0, Math.min(blocks.length - 1, targetNum - 1));
  return { num: idx + 1, body: blocks[idx] };
}

/**
 * Generates a contextual, topic- & quiz-aware educational response when the
 * server preview environment does not yet have a configured Gemini Secret,
 * streaming it word-by-word so the interactive chat UI remains deeply useful.
 */
function buildPreviewEducationalReply(req: TutorStreamRequest): string {
  const { language, moduleTitle, moduleSummary, activeQuiz, message, generatedQuestionsContext } = req;
  const matchedModule = findMatchingModule(moduleTitle);
  const modText = matchedModule ? getModuleText(matchedModule, language) : null;
  const topic =
    modText?.title ||
    moduleTitle ||
    (language === 'en'
      ? 'MSME Business & Finance'
      : language === 'zh'
      ? '中小微企业商业与财务'
      : 'Bisnis & Keuangan UMKM');
  const qLower = message.toLowerCase();
  const letters = ['A', 'B', 'C', 'D'];

  const asksSpecificQuestionNum =
    /(?:nomor|no\.?|#|soal|question|bahas|mengapa|kenapa|opsi|option|explain.*#\d|第\s*\d+\s*题)/i.test(
      message
    );

  // 1. Generated practice set specific discussion (e.g. "bahas nomor 1")
  if (generatedQuestionsContext && asksSpecificQuestionNum) {
    const qBlock = extractRequestedQuestionBlock(generatedQuestionsContext, message);
    if (qBlock) {
      if (language === 'en') {
        return `Here is the breakdown for **Question #${qBlock.num}** on **${topic}**:\n\n${qBlock.body}\n\nStudy tip: Compare each choice against the key principle in the Answer Key above, and verify why distractors contradict sound MSME discipline.`;
      }
      if (language === 'zh') {
        return `以下是 **${topic}** 第 **${qBlock.num}** 题的思路解析：\n\n${qBlock.body}\n\n解题提示：将四个选项与参考答案的核心财务/管理原则逐一对照，重点排除违背账户分离或复式记账逻辑的干扰项。`;
      }
      return `Berikut pembahasan terstruktur untuk **Soal Nomor ${qBlock.num}** (${topic}):\n\n${qBlock.body}\n\nTips memahami cepat: cocokkan kata kunci soal dengan kunci jawaban di atas, lalu perhatikan mengapa opsi pengecoh bertentangan dengan prinsip pembukuan atau manajemen UMKM yang sehat.`;
    }
  }

  // 2. Active Module Quiz on screen
  if (
    activeQuiz?.question &&
    (qLower.includes('kuis') ||
      qLower.includes('soal') ||
      qLower.includes('quiz') ||
      qLower.includes('jawaban') ||
      qLower.includes('opsi') ||
      qLower.includes('题'))
  ) {
    const optsSummary = Array.isArray(activeQuiz.options)
      ? activeQuiz.options.map((o, i) => `${letters[i] ?? i + 1}. ${o}`).join('\n')
      : '';
    if (language === 'en') {
      return [
        `Let's review the active quiz question for **${topic}**:`,
        `Question: "${activeQuiz.question}"`,
        optsSummary ? `Options:\n${optsSummary}` : '',
        activeQuiz.explanation
          ? `Key reasoning:\n${activeQuiz.explanation}`
          : modText?.keyTakeaway || 'Focus on matching the business principle from this module with daily MSME cash-flow discipline.',
      ]
        .filter(Boolean)
        .join('\n\n');
    }
    if (language === 'zh') {
      return [
        `我们来解析当前 **${topic}** 的测验题目：`,
        `题目：“${activeQuiz.question}”`,
        optsSummary ? `选项：\n${optsSummary}` : '',
        activeQuiz.explanation
          ? `核心思路：\n${activeQuiz.explanation}`
          : modText?.keyTakeaway || '建议结合本模块的核心财务管理原则与中小微企业实际场景进行对比判断。',
      ]
        .filter(Boolean)
        .join('\n\n');
    }
    return [
      `Mari kita bahas soal kuis yang sedang tampil untuk topik **${topic}**:`,
      `Pertanyaan: "${activeQuiz.question}"`,
      optsSummary ? `Pilihan jawaban:\n${optsSummary}` : '',
      activeQuiz.explanation
        ? `Pembahasan inti:\n${activeQuiz.explanation}`
        : modText?.keyTakeaway || 'Kunci utamanya adalah menghubungkan prinsip modul ini dengan praktik pencatatan kas dan operasional UMKM sehari-hari.',
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  // 3. Rich Module-grounded response when matching BUSINESS_MODULES content exists
  if (modText) {
    const asksExample =
      qLower.includes('contoh') ||
      qLower.includes('kasus') ||
      qLower.includes('example') ||
      qLower.includes('case') ||
      qLower.includes('案例');
    const asksSummary =
      qLower.includes('rangkum') ||
      qLower.includes('ringkas') ||
      qLower.includes('inti') ||
      qLower.includes('summary') ||
      qLower.includes('总结');
    const asksSteps =
      qLower.includes('langkah') ||
      qLower.includes('rumus') ||
      qLower.includes('cara') ||
      qLower.includes('step') ||
      qLower.includes('formula') ||
      qLower.includes('步骤') ||
      qLower.includes('公式');

    const firstSection = modText.sections[0];
    const exampleSection = modText.sections.find((s) => s.example) ?? firstSection;
    const stepsSection = modText.sections.find((s) => s.howToSteps && s.howToSteps.length > 0);

    if (asksExample && exampleSection?.example) {
      return language === 'en'
        ? `Real MSME example for **${topic}**:\n\n${exampleSection.example}\n\nKey takeaway: ${modText.keyTakeaway}`
        : language === 'zh'
        ? `**${topic}** 的中小微企业实战案例：\n\n${exampleSection.example}\n\n核心要点：${modText.keyTakeaway}`
        : `Contoh penerapan nyata untuk materi **${topic}**:\n\n${exampleSection.example}\n\nIntisari utama: ${modText.keyTakeaway}`;
    }

    if (asksSteps && stepsSection?.howToSteps) {
      const stepsList = stepsSection.howToSteps
        .map((st, i) => `${i + 1}. ${st.stepTitle}: ${st.detail}`)
        .join('\n');
      return language === 'en'
        ? `Practical steps & key framework for **${topic}** (${stepsSection.heading}):\n\n${stepsList}\n\nKey takeaway: ${modText.keyTakeaway}`
        : language === 'zh'
        ? `**${topic}** 实操步骤（${stepsSection.heading}）：\n\n${stepsList}\n\n核心要点：${modText.keyTakeaway}`
        : `Langkah praktis & kerangka penting **${topic}** (${stepsSection.heading}):\n\n${stepsList}\n\nIntisari utama: ${modText.keyTakeaway}`;
    }

    if (asksSummary) {
      const bulletHeadings = modText.sections.map((s, idx) => `${idx + 1}. ${s.heading}`).join('\n');
      return language === 'en'
        ? `Concise summary of **${topic}**:\n\n${modText.summary}\n\nCore Pillars:\n${bulletHeadings}\n\nMain Takeaway:\n${modText.keyTakeaway}`
        : language === 'zh'
        ? `**${topic}** 知识点总结：\n\n${modText.summary}\n\n核心结构：\n${bulletHeadings}\n\n关键结论：\n${modText.keyTakeaway}`
        : `Rangkuman ringkas materi **${topic}**:\n\n${modText.summary}\n\nPoin Pembahasan:\n${bulletHeadings}\n\nIntisari Utama:\n${modText.keyTakeaway}`;
    }

    // Topic-matched default answer with real section detail
    const leadPara = firstSection?.paragraphs?.[0] || modText.summary;
    return language === 'en'
      ? `Regarding your question on **${topic}**:\n\n${modText.summary}\n\n${firstSection?.heading ? `${firstSection.heading}:\n` : ''}${leadPara}\n\nKey takeaway: ${modText.keyTakeaway}`
      : language === 'zh'
      ? `针对您在 **${topic}** 中的问题，为您整理核心解析：\n\n${modText.summary}\n\n${firstSection?.heading ? `${firstSection.heading}：\n` : ''}${leadPara}\n\n核心要点：${modText.keyTakeaway}`
      : `Penjelasan terstruktur untuk pertanyaan Anda pada topik **${topic}**:\n\n${modText.summary}\n\n${firstSection?.heading ? `${firstSection.heading}:\n` : ''}${leadPara}\n\nIntisari utama: ${modText.keyTakeaway}`;
  }

  // 4. Clean general fallback when user enters a custom free-form study topic
  if (language === 'en') {
    return [
      `Here is a structured explanation for **${topic}**:`,
      moduleSummary || 'This topic strengthens how your MSME plans operations, controls cash flow, and evaluates sustainable profitability.',
      'Practical steps you can apply right away:\n1. Separate your business cash account from personal spending.\n2. Record every daily sales and expense nominal consistently in CuanRapi Bookkeeping.\n3. Review your gross margin and operating expense ratio each week before scaling.',
    ].join('\n\n');
  }

  if (language === 'zh') {
    return [
      `以下是关于 **${topic}** 的结构化讲解：`,
      moduleSummary || '该模块旨在帮助中小微企业规范日常运营、强化现金流管理并持续提升盈利质量。',
      '可立即落地的实操步骤：\n1. 严格区分企业经营账户与个人生活开支。\n2. 每天在 CuanRapi 记账模块录入营业收入与采购成本金额。\n3. 每周复盘毛利率与运营费用占比，确保资金健康周转。',
    ].join('\n\n');
  }

  return [
    `Berikut penjelasan terstruktur untuk materi **${topic}**:`,
    moduleSummary || 'Materi ini membantu pelaku UMKM menata strategi usaha, mengendalikan arus kas, dan menjaga margin keuntungan tetap sehat.',
    `Langkah praktis yang bisa langsung Anda terapkan:\n1. Pisahkan kas usaha dari pengeluaran pribadi agar laporan keuangan akurat.\n2. Catat setiap nominal penjualan dan biaya operasional harian di menu Pembukuan CuanRapi.\n3. Evaluasi rasio laba bersih dan perputaran kas setiap akhir minggu.`,
  ].join('\n\n');
}

async function streamSimulatedText(
  fullText: string,
  callbacks: TutorStreamCallbacks
): Promise<void> {
  const tokens = fullText.split(/(\s+)/);
  let assembled = '';
  for (const token of tokens) {
    if (callbacks.signal?.aborted) {
      callbacks.onComplete(assembled);
      return;
    }
    assembled += token;
    callbacks.onChunk(token);
    await new Promise((resolve) => window.setTimeout(resolve, 18));
  }
  callbacks.onComplete(assembled);
}

/**
 * Streams real-time AI tutor responses from the server SSE endpoint
 * (backed by @google/genai on the server). If the preview environment has not
 * set GEMINI_API_KEY yet, cleanly streams an educational, module- & quiz-aware
 * response without crashing the chat experience.
 */
export async function streamTutorResponse(
  req: TutorStreamRequest,
  callbacks: TutorStreamCallbacks
): Promise<void> {
  try {
    const response = await fetch(req.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: callbacks.signal,
      body: JSON.stringify({
        message: req.message,
        history: req.history.map((h) => ({
          role: h.role === 'user' ? 'user' : 'assistant',
          text: h.text,
        })),
        language: req.language,
        moduleTitle: req.moduleTitle,
        moduleSummary: req.moduleSummary,
        activeTopic: req.moduleTitle,
        activeQuiz: req.activeQuiz ?? undefined,
        generatedQuestionsContext: req.generatedQuestionsContext,
      }),
    });

    if (!response.ok) {
      let errMsg = '';
      let errCode = '';
      try {
        const errJson = (await response.json()) as { error?: string; code?: string };
        errMsg = errJson.error || '';
        errCode = errJson.code || '';
      } catch {
        errMsg = '';
      }

      if (
        response.status === 503 ||
        errCode === 'GEMINI_API_KEY_MISSING' ||
        errCode === 'GEMINI_INVALID_KEY' ||
        errCode === 'GEMINI_QUOTA_EXCEEDED'
      ) {
        callbacks.onMode?.('preview-fallback');
        await streamSimulatedText(buildPreviewEducationalReply(req), callbacks);
        return;
      }

      const fallbackMessage =
        req.language === 'en'
          ? 'Unable to process AI response right now. Please try again.'
          : req.language === 'zh'
          ? '暂时无法获取 AI 回复，请稍后重试。'
          : 'Gagal memproses jawaban AI saat ini. Silakan coba beberapa saat lagi.';
      callbacks.onError(errMsg || fallbackMessage);
      return;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/event-stream') || !response.body) {
      const data = (await response.json()) as { reply?: string; mode?: string };
      if (data.mode === 'preview-fallback') {
        callbacks.onMode?.('preview-fallback');
        await streamSimulatedText(buildPreviewEducationalReply(req), callbacks);
        return;
      }
      callbacks.onMode?.('gemini-live');
      const text = data.reply || '';
      await streamSimulatedText(text, callbacks);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let assembled = '';
    let switchedToFallback = false;

    while (true) {
      if (callbacks.signal?.aborted) {
        try {
          await reader.cancel();
        } catch {
          // Ignore cancel error
        }
        callbacks.onComplete(assembled);
        return;
      }

      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const payloadStr = line.slice(5).trim();
        if (!payloadStr || payloadStr === '[DONE]') continue;

        try {
          const parsed = JSON.parse(payloadStr) as {
            chunk?: string;
            mode?: 'gemini-live' | 'preview-fallback';
            error?: string;
            code?: string;
            done?: boolean;
          };

          if (parsed.mode === 'preview-fallback') {
            switchedToFallback = true;
            callbacks.onMode?.('preview-fallback');
            await streamSimulatedText(buildPreviewEducationalReply(req), callbacks);
            return;
          }

          if (parsed.mode === 'gemini-live') {
            callbacks.onMode?.('gemini-live');
          }

          if (parsed.error) {
            if (
              parsed.code === 'GEMINI_API_KEY_MISSING' ||
              parsed.code === 'GEMINI_INVALID_KEY' ||
              parsed.code === 'GEMINI_QUOTA_EXCEEDED'
            ) {
              switchedToFallback = true;
              callbacks.onMode?.('preview-fallback');
              await streamSimulatedText(buildPreviewEducationalReply(req), callbacks);
              return;
            }
            callbacks.onError(parsed.error);
            return;
          }

          if (parsed.chunk) {
            assembled += parsed.chunk;
            callbacks.onChunk(parsed.chunk);
          }
        } catch {
          // Ignore partial SSE JSON fragment
        }
      }
    }

    if (!switchedToFallback) {
      callbacks.onComplete(assembled);
    }
  } catch (err) {
    if (callbacks.signal?.aborted) {
      return;
    }
    const msg =
      err instanceof Error && err.name === 'AbortError'
        ? ''
        : req.language === 'en'
        ? 'Network connection to the AI assistant was interrupted. Please try again.'
        : req.language === 'zh'
        ? '连接 AI 学习助手时网络中断，请重试。'
        : 'Koneksi jaringan ke Asisten AI terputus. Silakan kirim ulang pesan Anda.';
    if (msg) {
      callbacks.onError(msg);
    }
  }
}
