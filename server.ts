import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_LANGS = new Map<string, string>([
  ['auto', 'الكشف التلقائي'],
  ['ar', 'العربية'],
  ['en', 'الإنجليزية'],
  ['fr', 'الفرنسية'],
  ['es', 'الإسبانية'],
  ['de', 'الألمانية'],
  ['tr', 'التركية'],
  ['ru', 'الروسية'],
  ['zh', 'الصينية'],
  ['ja', 'اليابانية'],
  ['ur', 'الأردية'],
]);

const ALLOWED_MODES = new Map<string, string>([
  ['instant', 'ترجمة فورية واضحة ودقيقة مع الحفاظ على المعنى الأصلي.'],
  [
    'document',
    'ترجمة مستند أو رسالة مع الحفاظ التام على الفقرات والعناوين والنقاط والتنسيق المهني والأرقام.',
  ],
  [
    'localization',
    'توطين ثقافي وصياغة احترافية طبيعية تناسب الجمهور المستهدف مع ملاحظات موجزة حول أبرز اختيارات الصياغة.',
  ],
]);

const ALLOWED_TONES = new Map<string, string>([
  ['formal', 'رسمي واحترافي'],
  ['natural', 'طبيعي ومبسّط'],
  ['academic', 'أكاديمي ودقيق'],
  ['creative', 'أدبي وإبداعي متزن'],
]);

const INVALID_COUNTRY_CODES = new Set(['ZZ', 'XX', 'T1', '']);

// Lightweight in-memory rate limiter per client IP (30 req / 60s)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= 30) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function normalizeCountryCode(raw: string | string[] | undefined): string | null {
  if (!raw) return null;
  const value = (Array.isArray(raw) ? raw[0] : raw).trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(value) || INVALID_COUNTRY_CODES.has(value)) {
    return null;
  }
  return value;
}

let cachedAiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!cachedAiClient) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAiClient;
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  // Transparent server-side country detection from reverse-proxy headers only
  app.get('/api/geo', (req, res) => {
    const headerCandidates = [
      req.headers['cf-ipcountry'],
      req.headers['x-appengine-country'],
      req.headers['x-country-code'],
      req.headers['x-vercel-ip-country'],
      req.headers['x-forwarded-country'],
    ];

    let detected: string | null = null;
    for (const candidate of headerCandidates) {
      const code = normalizeCountryCode(candidate);
      if (code) {
        detected = code;
        break;
      }
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      countryCode: detected ?? 'ZZ',
      source: detected ? 'proxy-header' : 'unavailable',
    });
  });

  // Server-side AI Translation endpoint backed by Gemini Interactions API
  app.post('/api/translate', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'تم تجاوز حد طلبات الترجمة مؤقتاً. يرجى الانتظار دقيقة ثم المحاولة مرة أخرى.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const sourceLang = typeof body?.sourceLang === 'string' ? body.sourceLang.trim() : 'auto';
    const targetLang = typeof body?.targetLang === 'string' ? body.targetLang.trim() : 'en';
    const mode = typeof body?.mode === 'string' ? body.mode.trim() : 'instant';
    const tone = typeof body?.tone === 'string' ? body.tone.trim() : 'formal';

    if (!text) {
      res.status(400).json({ error: 'يرجى إدخال نص للترجمة.' });
      return;
    }
    if (text.length > 6000) {
      res.status(400).json({ error: 'النص يتجاوز الحد الأقصى المسموح به (6000 حرف).' });
      return;
    }
    if (!ALLOWED_LANGS.has(sourceLang)) {
      res.status(400).json({ error: 'لغة المصدر غير مدعومة.' });
      return;
    }
    if (!ALLOWED_LANGS.has(targetLang) || targetLang === 'auto') {
      res.status(400).json({ error: 'يرجى اختيار لغة هدف صالحة.' });
      return;
    }
    if (!ALLOWED_MODES.has(mode)) {
      res.status(400).json({ error: 'نمط الترجمة غير صالح.' });
      return;
    }
    if (!ALLOWED_TONES.has(tone)) {
      res.status(400).json({ error: 'الأسلوب اللغوي غير صالح.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'خدمة الترجمة بالذكاء الاصطناعي غير متاحة حالياً لعدم توفر مفتاح الخدمة في إعدادات الخادم (Settings > Secrets).',
      });
      return;
    }

    const sourceLabel = ALLOWED_LANGS.get(sourceLang) ?? sourceLang;
    const targetLabel = ALLOWED_LANGS.get(targetLang) ?? targetLang;
    const modeDesc = ALLOWED_MODES.get(mode) ?? '';
    const toneDesc = ALLOWED_TONES.get(tone) ?? '';

    const systemInstruction = [
      'أنت مترجم محترف متعدد اللغات تابع لشركة سبأ — منصة مُلوك سَبَأ.',
      `المهمة: ${modeDesc}`,
      `لغة المصدر: ${sourceLang === 'auto' ? 'اكتشف لغة المصدر تلقائياً' : sourceLabel}.`,
      `لغة الهدف: ${targetLabel}.`,
      `الأسلوب المطلوب: ${toneDesc}.`,
      'حافظ على الدقة التامة، المعنى، الأسماء، الروابط، والتنسيق (الأسطر الجديدة والنقاط). لا تضف مقدمات أو تعليقات خارج الحقول المحددة.',
      'أعد النتيجة بصيغة JSON مطابقة للمخطط المطلوب فقط.',
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: text,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              translatedText: {
                type: 'string',
                description: 'The exact translated output preserving formatting and paragraphs.',
              },
              detectedLanguage: {
                type: 'string',
                description: 'Arabic name of the detected source language (e.g., العربية, الإنجليزية).',
              },
              notes: {
                type: 'string',
                description:
                  'Optional brief Arabic note on terminology/style choice (empty string for instant mode if unnecessary).',
              },
            },
            required: ['translatedText', 'detectedLanguage', 'notes'],
          },
        },
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({
          error: 'لم يُرجِع محرك الترجمة نصاً صالحاً. يرجى المحاولة مرة أخرى.',
        });
        return;
      }

      const parsed = JSON.parse(rawOutput) as {
        translatedText?: string;
        detectedLanguage?: string;
        notes?: string;
      };

      if (!parsed.translatedText || typeof parsed.translatedText !== 'string') {
        res.status(502).json({
          error: 'تعذّر قراءة نتيجة الترجمة. يرجى المحاولة مرة أخرى.',
        });
        return;
      }

      res.json({
        translatedText: parsed.translatedText,
        detectedLanguage:
          typeof parsed.detectedLanguage === 'string' && parsed.detectedLanguage.trim()
            ? parsed.detectedLanguage.trim()
            : sourceLabel,
        notes: typeof parsed.notes === 'string' ? parsed.notes.trim() : '',
        toneApplied: toneDesc,
        mode,
        targetLang,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Translation API error:', message);

      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'تم استهلاك حصة الترجمة مؤقتاً. يرجى المحاولة لاحقاً أو ترقية الخطة.',
        });
        return;
      }

      if (
        message.includes('403') ||
        message.includes('PERMISSION_DENIED') ||
        message.includes('API_KEY_INVALID')
      ) {
        res.status(503).json({
          error: 'يرجى التحقق من مفتاح الخدمة في إعدادات الأسرار (Settings > Secrets).',
        });
        return;
      }

      res.status(502).json({
        error: 'تعذّر إتمام الترجمة حالياً بسبب خطأ مؤقت في الخادم. يرجى المحاولة مرة أخرى.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Saba server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
