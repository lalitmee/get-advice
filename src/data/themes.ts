import { CardRatio, CardTheme, CardThemeId, QuoteFontId } from '../types/advice';

export const QUOTE_FONTS: Record<
  QuoteFontId,
  { id: QuoteFontId; name: string; styleLabel: string; fontClass: string }
> = {
  newsreader: {
    id: 'newsreader',
    name: 'Newsreader',
    styleLabel: 'Editorial Serif',
    fontClass: 'font-serif',
  },
  lora: {
    id: 'lora',
    name: 'Lora',
    styleLabel: 'Classic Serif',
    fontClass: 'font-[family-name:var(--font-lora)]',
  },
  sans: {
    id: 'sans',
    name: 'Plus Jakarta Sans',
    styleLabel: 'Modern Sans',
    fontClass: 'font-sans',
  },
  mono: {
    id: 'mono',
    name: 'JetBrains Mono',
    styleLabel: 'Typewriter Mono',
    fontClass: 'font-mono',
  },
};

export const CARD_THEMES: Record<CardThemeId, CardTheme> = {
  paper: {
    id: 'paper',
    name: 'Editorial Paper',
    swatch: '#faf7f2',
    background: 'linear-gradient(145deg, #fdfbf7 0%, #f3ede2 100%)',
    text: '#1c1917',
    muted: '#78716c',
    accent: '#b45309',
    border: '#e7e0d3',
    fontClass: 'font-serif',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Ink',
    swatch: '#18181b',
    background: 'linear-gradient(145deg, #18181b 0%, #09090b 100%)',
    text: '#fafafa',
    muted: '#a1a1aa',
    accent: '#fbbf24',
    border: '#27272a',
    fontClass: 'font-serif',
  },
  terracotta: {
    id: 'terracotta',
    name: 'Warm Terracotta',
    swatch: '#9a3412',
    background: 'linear-gradient(145deg, #9a3412 0%, #7c2d12 100%)',
    text: '#fff7ed',
    muted: '#fed7aa',
    accent: '#fdba74',
    border: '#c2410c',
    fontClass: 'font-serif',
  },
  sage: {
    id: 'sage',
    name: 'Forest Sage',
    swatch: '#14532d',
    background: 'linear-gradient(145deg, #14532d 0%, #052e16 100%)',
    text: '#f0fdf4',
    muted: '#bbf7d0',
    accent: '#86efac',
    border: '#166534',
    fontClass: 'font-sans',
  },
  mono: {
    id: 'mono',
    name: 'Typewriter Mono',
    swatch: '#e4e4e7',
    background: 'linear-gradient(145deg, #f4f4f5 0%, #e4e4e7 100%)',
    text: '#09090b',
    muted: '#52525b',
    accent: '#2563eb',
    border: '#d4d4d8',
    fontClass: 'font-mono',
  },
};

export const CARD_RATIOS: Record<CardRatio, { label: string; className: string }> = {
  landscape: { label: '16:9', className: 'min-h-[300px] sm:min-h-[340px]' },
  square: { label: '1:1', className: 'aspect-square max-w-lg' },
  portrait: { label: '4:5', className: 'aspect-[4/5] max-w-md' },
};
