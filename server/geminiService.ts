import { GoogleGenAI } from '@google/genai';

export interface ActiveQuizContext {
  question?: string;
  options?: string[];
  selectedOptionIndex?: number | null;
  explanation?: string;
}

export interface StreamTutorInput {
  message: string;
  history?: { role: string; text: string }[];
  moduleTitle?: string;
  moduleSummary?: string;
  language?: 'id' | 'en' | 'zh';
  activeQuiz?: ActiveQuizContext | null;
  generatedQuestionsContext?: string;
}

export type GeminiErrorCode =
  | 'GEMINI_API_KEY_MISSING'
  | 'GEMINI_QUOTA_EXCEEDED'
  | 'GEMINI_INVALID_KEY'
  | 'GEMINI_UPSTREAM_ERROR';

export class GeminiServiceError extends Error {
  code: GeminiErrorCode;
  status: number;

  constructor(code: GeminiErrorCode, status: number, message: string) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function isGeminiConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

export function createServerGeminiClient(): GoogleGenAI | null {
  if (!isGeminiConfigured()) return null;
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function resolveLanguageLabel(language?: string): string {
  if (language === 'en') return 'English';
  if (language === 'zh') return 'Mandarin Chinese (Simplified)';
  return 'Bahasa Indonesia';
}

export function buildTutorSystemInstruction(input: StreamTutorInput): string {
  const langLabel = resolveLanguageLabel(input.language);
  const topicBlock = input.moduleTitle
    ? `Active learning module: "${input.moduleTitle}".${
        input.moduleSummary ? `\nModule summary: ${input.moduleSummary}` : ''
      }`
    : 'General MSME (UMKM) business and accounting learning workspace.';

  let quizBlock = '';
  if (input.activeQuiz?.question) {
    const letters = ['A', 'B', 'C', 'D'];
    const optsText = Array.isArray(input.activeQuiz.options)
      ? input.activeQuiz.options
          .map((opt, idx) => `${letters[idx] ?? idx + 1}. ${opt}`)
          .join('\n')
      : '';
    const picked =
      typeof input.activeQuiz.selectedOptionIndex === 'number' &&
      input.activeQuiz.selectedOptionIndex >= 0
        ? `\nUser's selected option: ${
            letters[input.activeQuiz.selectedOptionIndex] ??
            input.activeQuiz.selectedOptionIndex + 1
          }`
        : '';
    quizBlock = `\n\nActive Quiz Question currently displayed on screen:\nQuestion: ${input.activeQuiz.question}${
      optsText ? `\nOptions:\n${optsText}` : ''
    }${picked}${
      input.activeQuiz.explanation
        ? `\nExplanation reference: ${input.activeQuiz.explanation}`
        : ''
    }`;
  }

  const generatedBlock = input.generatedQuestionsContext
    ? `\n\nGenerated practice set context:\n${input.generatedQuestionsContext.slice(0, 4500)}`
    : '';

  return `You are "Asisten Belajar AI CuanRapi" — a warm, precise, interactive MSME (UMKM) business and accounting tutor.
Respond strictly in ${langLabel}.
${topicBlock}${quizBlock}${generatedBlock}

Response style guidelines:
- Answer clearly, concisely, and accurately in ${langLabel}.
- Use numbered steps or bullet points when explaining concepts, formulas, or quiz questions.
- If the user asks about the quiz currently on screen, directly reference its question and options and guide them clearly.`;
}

export function buildTutorPrompt(input: StreamTutorInput): string {
  const recentHistory = Array.isArray(input.history)
    ? input.history
        .slice(-10)
        .map((item) => {
          const speaker = item.role === 'user' ? 'User' : 'Asisten Belajar';
          return `${speaker}: ${String(item.text || '')}`;
        })
        .join('\n')
    : '';

  return `${recentHistory ? `Conversation history:\n${recentHistory}\n\n` : ''}Current user question: ${input.message}`;
}

export function classifyGeminiError(err: unknown): GeminiServiceError {
  const rawMsg = err instanceof Error ? err.message : String(err || '');
  if (rawMsg === 'GEMINI_API_KEY_MISSING') {
    return new GeminiServiceError(
      'GEMINI_API_KEY_MISSING',
      503,
      'GEMINI_API_KEY is not configured in server Secrets.'
    );
  }
  if (rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    return new GeminiServiceError(
      'GEMINI_QUOTA_EXCEEDED',
      429,
      'Kuota permintaan Gemini AI sedang penuh sementara. Silakan tunggu sebentar lalu coba lagi.'
    );
  }
  if (
    rawMsg.includes('403') ||
    rawMsg.includes('400') ||
    rawMsg.includes('API_KEY_INVALID') ||
    rawMsg.includes('PERMISSION_DENIED')
  ) {
    return new GeminiServiceError(
      'GEMINI_INVALID_KEY',
      403,
      'Kunci Gemini API pada server tidak valid atau belum memiliki izin akses model.'
    );
  }
  return new GeminiServiceError(
    'GEMINI_UPSTREAM_ERROR',
    500,
    'Terjadi kendala koneksi saat menghubungi layanan Gemini AI. Silakan coba lagi.'
  );
}

export async function tanyaGemini(promptText: string, systemInstruction?: string): Promise<string> {
  const ai = createServerGeminiClient();
  if (!ai) {
    throw new GeminiServiceError(
      'GEMINI_API_KEY_MISSING',
      503,
      'GEMINI_API_KEY is not configured in server Secrets.'
    );
  }
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: promptText,
      ...(systemInstruction
        ? {
            config: {
              systemInstruction,
            },
          }
        : {}),
    });
    return response.text ?? '';
  } catch (err) {
    throw classifyGeminiError(err);
  }
}

export async function* streamGeminiTutorReply(
  input: StreamTutorInput,
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  const ai = createServerGeminiClient();
  if (!ai) {
    throw new GeminiServiceError(
      'GEMINI_API_KEY_MISSING',
      503,
      'GEMINI_API_KEY is not configured in server Secrets.'
    );
  }

  const systemInstruction = buildTutorSystemInstruction(input);
  const promptText = buildTutorPrompt(input);

  try {
    const stream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: promptText,
      config: {
        systemInstruction,
      },
    });

    for await (const chunk of stream) {
      if (signal?.aborted) {
        break;
      }
      const text = chunk.text;
      if (text) {
        yield text;
      }
    }
  } catch (err) {
    if (signal?.aborted) return;
    throw classifyGeminiError(err);
  }
}
