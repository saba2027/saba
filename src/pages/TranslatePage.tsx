import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  FileText,
  History,
  Languages,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { useVisitorTracking } from '../hooks/useVisitorTracking';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { HudCorners } from '../components/HudCorners';

type TranslationMode = 'instant' | 'document' | 'localization';
type TranslationTone = 'formal' | 'natural' | 'academic' | 'creative';

interface SavedTranslation {
  id: string;
  mode: TranslationMode;
  sourceLang: string;
  targetLang: string;
  detectedLang: string;
  tone: string;
  sourceText: string;
  translatedText: string;
  createdAt?: Date | null;
}

const LANGUAGES = [
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'الإنجليزية' },
  { code: 'fr', label: 'الفرنسية' },
  { code: 'es', label: 'الإسبانية' },
  { code: 'de', label: 'الألمانية' },
  { code: 'tr', label: 'التركية' },
  { code: 'ru', label: 'الروسية' },
  { code: 'zh', label: 'الصينية' },
  { code: 'ja', label: 'اليابانية' },
  { code: 'ur', label: 'الأردية' },
];

const MODES: { id: TranslationMode; label: string; desc: string; icon: typeof Languages }[] = [
  {
    id: 'instant',
    label: 'الترجمة الفورية',
    desc: 'ترجمة سريعة ودقيقة بين 10 لغات مع كشف تلقائي للغة المصدر.',
    icon: Languages,
  },
  {
    id: 'document',
    label: 'ترجمة المستندات والرسائل',
    desc: 'حفظ التنسيق والعناوين مع رفع وتنزيل ملفات txt النصية.',
    icon: FileText,
  },
  {
    id: 'localization',
    label: 'التوطين وصياغة الأعمال',
    desc: 'تكييف المعنى ثقافياً مع ملاحظات موجزة على أبرز اختيارات الصياغة.',
    icon: Sparkles,
  },
];

const TONES: { id: TranslationTone; label: string }[] = [
  { id: 'formal', label: 'رسمي واحترافي' },
  { id: 'natural', label: 'طبيعي ومبسّط' },
  { id: 'academic', label: 'أكاديمي' },
  { id: 'creative', label: 'أدبي وإبداعي' },
];

const RTL_LANGS = new Set(['ar', 'ur']);

export function TranslatePage() {
  const { user, openAuthModal } = useAuth();
  const { recordTranslationUsed } = useVisitorTracking();
  const { play } = useSoundEffects();

  const [mode, setMode] = useState<TranslationMode>('instant');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('en');
  const [tone, setTone] = useState<TranslationTone>('formal');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [detectedLang, setDetectedLang] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<SavedTranslation[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadHistory = useCallback(async () => {
    if (!user || !user.emailVerified) {
      setHistory([]);
      return;
    }
    setHistoryLoading(true);
    const path = `users/${user.uid}/translations`;
    try {
      const q = query(
        collection(db, 'users', user.uid, 'translations'),
        orderBy('createdAt', 'desc'),
        limit(15),
      );
      const snap = await getDocs(q);
      const items: SavedTranslation[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        items.push({
          id: docSnap.id,
          mode: d.mode as TranslationMode,
          sourceLang: String(d.sourceLang ?? 'auto'),
          targetLang: String(d.targetLang ?? 'en'),
          detectedLang: String(d.detectedLang ?? ''),
          tone: String(d.tone ?? 'formal'),
          sourceText: String(d.sourceText ?? ''),
          translatedText: String(d.translatedText ?? ''),
          createdAt:
            d.createdAt && typeof d.createdAt.toDate === 'function'
              ? d.createdAt.toDate()
              : null,
        });
      });
      setHistory(items);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Non-fatal
      }
    } finally {
      setHistoryLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const handleSwapLanguages = () => {
    if (sourceLang === 'auto') return;
    play('tab');
    const prevSource = sourceLang;
    const prevTarget = targetLang;
    setSourceLang(prevTarget);
    setTargetLang(prevSource);
    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText(sourceText);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.txt') && file.type !== 'text/plain') {
      setErrorMsg('يرجى اختيار ملف نصي بصيغة .txt فقط.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setSourceText(content.slice(0, 6000));
      setErrorMsg(
        content.length > 6000 ? 'تم استيراد أول 6000 حرف فقط لمراعاة الحد المسموح للترجمة.' : null,
      );
    };
    reader.onerror = () => {
      setErrorMsg('تعذّر قراءة الملف النصي.');
    };
    reader.readAsText(file, 'utf-8');
    event.target.value = '';
  };

  const handleDownload = () => {
    if (!translatedText) return;
    const blob = new Blob([translatedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `saba-translation-${targetLang}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const saveToHistory = async (payload: {
    detected: string;
    result: string;
  }) => {
    if (!user || !user.emailVerified) return;
    const path = `users/${user.uid}/translations`;
    try {
      await addDoc(collection(db, 'users', user.uid, 'translations'), {
        uid: user.uid,
        mode,
        sourceLang,
        targetLang,
        detectedLang: payload.detected.slice(0, 64),
        tone,
        sourceText: sourceText.trim().slice(0, 6000),
        translatedText: payload.result.slice(0, 10000),
        createdAt: serverTimestamp(),
      });
      void loadHistory();
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Non-fatal
      }
    }
  };

  const handleDeleteHistory = async (id: string) => {
    if (!user) return;
    const path = `users/${user.uid}/translations/${id}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'translations', id));
      setHistory((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        // Non-fatal
      }
    }
  };

  const handleTranslate = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = sourceText.trim();
    if (!cleaned) {
      setErrorMsg('يرجى إدخال نص للترجمة أولاً.');
      return;
    }

    play('launch');
    setLoading(true);
    setErrorMsg(null);
    setNotes('');

    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleaned,
          sourceLang,
          targetLang,
          mode,
          tone,
        }),
      });
      const data = (await response.json()) as {
        translatedText?: string;
        detectedLanguage?: string;
        notes?: string;
        error?: string;
      };

      if (!response.ok || !data.translatedText) {
        setErrorMsg(data.error || 'تعذّر إتمام الترجمة حالياً. يرجى المحاولة مرة أخرى.');
        return;
      }

      setTranslatedText(data.translatedText);
      const detected = data.detectedLanguage || '';
      setDetectedLang(detected);
      setNotes(data.notes || '');
      recordTranslationUsed();
      void saveToHistory({ detected: detected || sourceLang, result: data.translatedText });
    } catch {
      setErrorMsg('تعذّر الاتصال بخدمة الترجمة. يرجى التحقق من الشبكة والمحاولة مجدداً.');
    } finally {
      setLoading(false);
    }
  };

  const currentModeMeta = MODES.find((m) => m.id === mode) ?? MODES[0];
  const targetIsRtl = RTL_LANGS.has(targetLang);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header className="border-b border-slate-900/10 pb-8 dark:border-white/10">
        <p
          dir="ltr"
          style={{ color: 'var(--holo-secondary)' }}
          className="saba-tabular text-xs font-bold tracking-[0.14em]"
        >
          SABA AI // TRANSLATION SUITE
        </p>
        <h1 className="saba-metallic-heading mt-2 font-display text-3xl font-extrabold sm:text-4xl">
          خدمات الترجمة بالذكاء الاصطناعي
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-8 text-slate-600 sm:text-base dark:text-slate-300">
          ثلاث خدمات ترجمة متكاملة مدعومة بالذكاء الاصطناعي بدقة عالية وصياغة طبيعية تحافظ على المعنى والتنسيق. متاحة مباشرةً للزوار دون اشتراط التسجيل.
        </p>
      </header>

      {/* Service Mode Tabs */}
      <div
        role="tablist"
        aria-label="أنواع خدمات الترجمة"
        className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3"
      >
        {MODES.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (item.id !== mode) play('tab');
                setMode(item.id);
              }}
              className={`relative rounded-2xl border p-4 text-right transition-all cursor-pointer ${
                active
                  ? 'saba-cta-holo'
                  : 'saba-hud-panel text-[#0F172A] hover:border-[color:var(--holo-primary)] dark:text-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="font-display text-sm font-bold sm:text-base">{item.label}</span>
              </div>
              <p
                className={`mt-2 text-xs leading-6 ${
                  active ? 'opacity-90' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {item.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Translation Workspace */}
      <form
        onSubmit={(e) => void handleTranslate(e)}
        className="saba-hud-panel relative mt-8 rounded-2xl p-5 sm:p-7"
      >
        <HudCorners tone="mixed" size="sm" />

        {/* Controls Bar */}
        <div className="flex flex-col gap-3 border-b border-slate-900/10 pb-5 lg:flex-row lg:items-center lg:justify-between dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="لغة المصدر"
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="min-h-10 rounded-xl border border-slate-900/15 bg-white px-3 text-sm font-semibold text-[#0F172A] dark:border-white/15 dark:bg-[#04070F] dark:text-[#F8FAFC]"
            >
              <option value="auto">الكشف التلقائي</option>
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSwapLanguages}
              disabled={sourceLang === 'auto'}
              aria-label="تبديل اللغتين"
              title="تبديل اللغتين"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-900/15 bg-white text-[#0F172A] transition-colors hover:border-[color:var(--holo-primary)] disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-[#04070F] dark:text-[#F8FAFC] cursor-pointer"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <select
              aria-label="لغة الهدف"
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="min-h-10 rounded-xl border border-slate-900/15 bg-white px-3 text-sm font-semibold text-[#0F172A] dark:border-white/15 dark:bg-[#04070F] dark:text-[#F8FAFC]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">الأسلوب:</span>
            <select
              aria-label="الأسلوب اللغوي"
              value={tone}
              onChange={(e) => setTone(e.target.value as TranslationTone)}
              className="min-h-10 rounded-xl border border-slate-900/15 bg-white px-3 text-xs font-semibold text-[#0F172A] dark:border-white/15 dark:bg-[#04070F] dark:text-[#F8FAFC]"
            >
              {TONES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>

            {mode === 'document' && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,text/plain"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-900/15 bg-white px-3 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[color:var(--holo-primary)] dark:border-white/15 dark:bg-[#04070F] dark:text-[#F8FAFC] cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>رفع ملف .txt</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Dual Text Panes */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <label htmlFor="translate-source" className="font-semibold">
                النص الأصلي ({currentModeMeta.label})
              </label>
              <span className="saba-tabular" dir="ltr">
                {sourceText.length} / 6000
              </span>
            </div>
            <textarea
              id="translate-source"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              maxLength={6000}
              rows={9}
              placeholder={
                mode === 'document'
                  ? 'الصق نص المستند أو الرسالة هنا، أو ارفع ملف .txt...'
                  : 'اكتب أو الصق النص المراد ترجمته...'
              }
              className="w-full flex-1 resize-y rounded-xl border border-slate-900/15 bg-white/90 p-4 text-sm leading-7 text-[#0F172A] placeholder:text-slate-400 focus:border-[color:var(--holo-primary)] focus:outline-none dark:border-white/15 dark:bg-[#04070F]/85 dark:text-[#F8FAFC]"
            />
          </div>

          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span className="font-semibold">
                الترجمة الناتجة
                {detectedLang ? ` · اكتُشفت: ${detectedLang}` : ''}
              </span>
              <div className="flex items-center gap-1.5">
                {translatedText && (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleCopy()}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-900/12 px-2 py-1 text-[11px] font-semibold hover:border-[color:var(--holo-primary)] dark:border-white/15 cursor-pointer"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
                    </button>
                    {mode === 'document' && (
                      <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-900/12 px-2 py-1 text-[11px] font-semibold hover:border-[color:var(--holo-primary)] dark:border-white/15 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>تنزيل</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
            <div
              dir={targetIsRtl ? 'rtl' : 'ltr'}
              aria-live="polite"
              className="min-h-[228px] w-full flex-1 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-900/12 bg-[#EEF2F7]/70 p-4 text-sm leading-7 text-[#0F172A] dark:border-[color:var(--holo-border)] dark:bg-[#080E1C]/85 dark:text-[#F8FAFC]"
            >
              {loading ? (
                <div className="flex h-full min-h-[180px] items-center justify-center gap-2 text-slate-500 dark:text-slate-300" dir="rtl">
                  <Loader2 className="h-5 w-5 animate-spin" style={{ color: 'var(--holo-primary)' }} />
                  <span>جارٍ الترجمة بدقة عالية...</span>
                </div>
              ) : translatedText ? (
                translatedText
              ) : (
                <p className="text-slate-500 dark:text-slate-400" dir="rtl">
                  ستظهر الترجمة هنا فور الضغط على زر «ترجمة بالذكاء الاصطناعي».
                </p>
              )}
            </div>
          </div>
        </div>

        {notes && (
          <div className="mt-4 rounded-xl border border-[color:var(--holo-border-sec)] bg-white/75 p-3.5 text-xs leading-6 text-slate-700 dark:bg-[#04070F]/75 dark:text-slate-200">
            <span className="font-bold" style={{ color: 'var(--holo-secondary)' }}>
              ملاحظات الصياغة:{' '}
            </span>
            {notes}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs leading-6 text-rose-700 dark:text-rose-300"
          >
            {errorMsg}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            تتم معالجة الترجمة عبر خادم محمي ولا تُحفظ نصوص الزوار غير المسجلين.
          </p>
          <div className="flex items-center gap-2.5">
            {sourceText && (
              <button
                type="button"
                onClick={() => {
                  setSourceText('');
                  setTranslatedText('');
                  setDetectedLang('');
                  setNotes('');
                  setErrorMsg(null);
                }}
                className="min-h-11 rounded-xl border border-slate-900/12 px-4 text-sm font-medium text-slate-700 hover:bg-slate-200/70 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
              >
                مسح
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !sourceText.trim()}
              className="saba-cta-scan saba-cta-holo inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-6 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              <span>ترجمة بالذكاء الاصطناعي</span>
            </button>
          </div>
        </div>
      </form>

      {/* Private History (Signed-in Users Only) */}
      <section className="saba-hud-panel saba-hud-panel-emerald relative mt-8 rounded-2xl p-6">
        <HudCorners tone="emerald" size="sm" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5" style={{ color: 'var(--holo-secondary)' }} aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              سجل ترجماتك الخاص
            </h2>
          </div>
          {!user && (
            <button
              type="button"
              onClick={openAuthModal}
              className="rounded-lg border border-[color:var(--holo-border)] bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[color:var(--holo-primary)] dark:bg-[#04070F]/80 dark:text-[#F8FAFC] cursor-pointer"
            >
              سجّل الدخول لحفظ السجل
            </button>
          )}
        </div>

        {!user ? (
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
            يمكنك استخدام الترجمة بحرية دون حساب. لحفظ ترجماتك السابقة والرجوع إليها لاحقاً بخصوصية تامة، سجّل الدخول عبر Google أو Apple.
          </p>
        ) : historyLoading ? (
          <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>جارٍ تحميل السجل...</span>
          </div>
        ) : history.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            لا توجد ترجمات محفوظة بعد. ستُحفظ ترجماتك تلقائياً في مساحتك الخاصة.
          </p>
        ) : (
          <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {history.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-slate-900/10 bg-white/80 p-4 dark:border-white/10 dark:bg-[#04070F]/75"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    style={{ color: 'var(--holo-secondary)' }}
                    className="text-[11px] font-bold"
                  >
                    {item.detectedLang || item.sourceLang} ←{' '}
                    {LANGUAGES.find((l) => l.code === item.targetLang)?.label ?? item.targetLang}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleDeleteHistory(item.id)}
                    aria-label="حذف السجل"
                    className="rounded-md p-1 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                  {item.sourceText}
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {item.translatedText}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
