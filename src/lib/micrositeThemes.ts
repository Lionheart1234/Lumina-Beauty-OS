import { MicrositeFont, MicrositePreset, MicrositeTheme } from '../types';

export const MICROSITE_PRESETS: Record<
  Exclude<MicrositePreset, 'custom'>,
  { label: string; description: string; theme: MicrositeTheme }
> = {
  upscale: {
    label: 'Upscale',
    description: 'Ivory editorial, jet black type & brushed gold',
    theme: {
      preset: 'upscale',
      backgroundColor: '#F6F2EA',
      cardColor: '#FFFFFF',
      textColor: '#121214',
      accentColor: '#B58E4C',
      fontStyle: 'editorial',
    },
  },
  funky: {
    label: 'Funky',
    description: 'Deep electric violet, cream & bold hot magenta',
    theme: {
      preset: 'funky',
      backgroundColor: '#140B29',
      cardColor: '#211342',
      textColor: '#FFF9F0',
      accentColor: '#FF4D8D',
      fontStyle: 'architectural',
    },
  },
  trendy: {
    label: 'Trendy',
    description: 'Warm blush-sand, creamy rose-linen & terracotta',
    theme: {
      preset: 'trendy',
      backgroundColor: '#EBD5CC',
      cardColor: '#FDF6F2',
      textColor: '#2A1A17',
      accentColor: '#C85A44',
      fontStyle: 'luxury_serif',
    },
  },
  basic: {
    label: 'Basic',
    description: 'Clean pure white, soft gray & crisp black',
    theme: {
      preset: 'basic',
      backgroundColor: '#FFFFFF',
      cardColor: '#F4F4F5',
      textColor: '#18181B',
      accentColor: '#18181B',
      fontStyle: 'modern',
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
    label: 'Bold Funky',
    subtitle: 'Space Grotesk + Plus Jakarta Sans',
    headingFamily: "'Space Grotesk', sans-serif",
    bodyFamily: "'Plus Jakarta Sans', sans-serif",
  },
};

export function resolveMicrositeTheme(theme?: MicrositeTheme, fallbackAccent?: string): MicrositeTheme {
  if (theme) return theme;
  return {
    ...MICROSITE_PRESETS.upscale.theme,
    accentColor: fallbackAccent || MICROSITE_PRESETS.upscale.theme.accentColor,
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
