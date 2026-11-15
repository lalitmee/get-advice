export type CardThemeId = 'paper' | 'midnight' | 'terracotta' | 'sage' | 'mono';

export type QuoteFontId = 'newsreader' | 'lora' | 'sans' | 'mono';

export type CardRatio = 'landscape' | 'square' | 'portrait';

export type AppView = 'studio' | 'search' | 'vault';

export type StudioMode = 'daily' | 'shuffle';

export type AdviceCategory =
  | 'all'
  | 'career'
  | 'focus'
  | 'mindset'
  | 'relationships'
  | 'creativity';

export interface AdviceSlip {
  id: number;
  advice: string;
  category?: Exclude<AdviceCategory, 'all'>;
  source?: 'adviceslip' | 'curated';
}

export interface SavedSlip extends AdviceSlip {
  savedAt: string;
  note: string;
  tags: string[];
  themeId: CardThemeId;
  isDaily?: boolean;
}

export interface CardTheme {
  id: CardThemeId;
  name: string;
  swatch: string;
  background: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
  fontClass: string;
}
