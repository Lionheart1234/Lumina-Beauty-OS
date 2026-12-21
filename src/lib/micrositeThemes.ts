import { MicrositeFont, MicrositePreset, MicrositeTheme } from '../types';

export const MICROSITE_PRESETS: Record<
  Exclude<MicrositePreset, 'custom'>,
  { label: string; description: string; theme: MicrositeTheme }
> = {
  ivory_editorial: {
    label: 'Ivory Editorial',
    description: 'Warm alabaster canvas, jet black type & brushed gold',
    theme: {
      preset: 'ivory_editorial',
      backgroundColor: '#F6F2EA',
      cardColor: '#FFFFFF',
      textColor: '#121214',
      accentColor: '#B58E4C',
      fontStyle: 'editorial',
    },
  },
  obsidian_gold: {
    label: 'Obsidian & Gold',
    description: 'Deep matte black, warm ivory type & champagne gold',
    theme: {
      preset: 'obsidian_gold',
      backgroundColor: '#0A0A0B',
      cardColor: '#151519',
      textColor: '#F5F1E8',
      accentColor: '#C9A86A',
      fontStyle: 'editorial',
    },
  },
  espresso_linen: {
    label: 'Espresso & Linen',
    description: 'Rich espresso studio tones with warm cream & bronze',
    theme: {
      preset: 'espresso_linen',
      backgroundColor: '#17120F',
      cardColor: '#221B16',
      textColor: '#F4ECE1',
      accentColor: '#CFA36A',
      fontStyle: 'luxury_serif',
    },
  },
  noir_alabaster: {
    label: 'Noir & Alabaster',
    description: 'Ultra-minimal pure black & crisp architectural porcelain',
    theme: {
      preset: 'noir_alabaster',
      backgroundColor: '#08080A',
      cardColor: '#121215',
      textColor: '#FAF9F6',
      accentColor: '#D8BC83',
      fontStyle: 'architectural',
    },
  },
};

export const MICROSITE_FONTS: Record<
  MicrositeFont,
  { label: string; subtitle: string; headingFamily: string; bodyFamily: string }
> = {
  editorial: {
    label: 'Editorial Vogue',
    subtitle: 'Cormorant Garamond + Plus Jakarta Sans',
    headingFamily: "'Cormorant Garamond', Georgia, serif",
    bodyFamily: "'Plus Jakarta Sans', sans-serif",
  },
  luxury_serif: {
    label: 'Classic Luxury',
    subtitle: 'Playfair Display + Plus Jakarta Sans',
    headingFamily: "'Playfair Display', Georgia, serif",
    bodyFamily: "'Plus Jakarta Sans', sans-serif",
  },
  modern: {
    label: 'Modern Clean',
    subtitle: 'Outfit + Plus Jakarta Sans',
    headingFamily: "'Outfit', sans-serif",
    bodyFamily: "'Plus Jakarta Sans', sans-serif",
  },
  architectural: {
    label: 'Studio Architectural',
    subtitle: 'Space Grotesk + Plus Jakarta Sans',
    headingFamily: "'Space Grotesk', sans-serif",
    bodyFamily: "'Plus Jakarta Sans', sans-serif",
  },
};

export function resolveMicrositeTheme(theme?: MicrositeTheme, fallbackAccent?: string): MicrositeTheme {
  if (theme) return theme;
  return {
    ...MICROSITE_PRESETS.ivory_editorial.theme,
    accentColor: fallbackAccent || MICROSITE_PRESETS.ivory_editorial.theme.accentColor,
  };
}

/**
 * Computes whether a hex color is light so we can automatically choose crisp
 * black or ivory contrast text on cards, inputs, and accent buttons.
 */
export function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}
