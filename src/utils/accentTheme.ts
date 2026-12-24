export type AccentPaletteId = 'gold' | 'emerald' | 'neoBlue';

export const ACCENT_STORAGE_KEY = 'saba-accent-palette';

export interface AccentPaletteMeta {
  id: AccentPaletteId;
  label: string;
  shortLabel: string;
  swatchColor: string;
  secondaryColor: string;
}

export const ACCENT_PALETTES: readonly AccentPaletteMeta[] = [
  {
    id: 'gold',
    label: 'ذهبي ملكي',
    shortLabel: 'ذهبي',
    swatchColor: '#F5D061',
    secondaryColor: '#10E5A0',
  },
  {
    id: 'emerald',
    label: 'زمردي كمّي',
    shortLabel: 'زمردي',
    swatchColor: '#10E5A0',
    secondaryColor: '#38BDF8',
  },
  {
    id: 'neoBlue',
    label: 'أزرق نيوي',
    shortLabel: 'أزرق',
    swatchColor: '#38BDF8',
    secondaryColor: '#818CF8',
  },
] as const;

const VALID_IDS: readonly AccentPaletteId[] = ['gold', 'emerald', 'neoBlue'];

/**
 * التحقق الآمن من قيمة لوحة ألوان الهولوغرام المحفوظة في localStorage.
 */
export function parseAccentPalette(raw: string | null | undefined): AccentPaletteId {
  if (raw && VALID_IDS.includes(raw as AccentPaletteId)) {
    return raw as AccentPaletteId;
  }
  return 'gold';
}

/**
 * الحصول على اللوحة التالية عند التبديل الدوري من الزر المصغّر على الجوال.
 */
export function getNextAccentPalette(current: AccentPaletteId): AccentPaletteId {
  const idx = VALID_IDS.indexOf(current);
  return VALID_IDS[(idx + 1) % VALID_IDS.length];
}
