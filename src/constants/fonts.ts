export const SNOOPR_FONTS = {
  'Inter': {
    weights: [400, 500, 600, 700],
    category: 'sans-serif',
  },
  'Roboto': {
    weights: [400, 500, 700],
    category: 'sans-serif',
  },
  'Open Sans': {
    weights: [400, 500, 600, 700],
    category: 'sans-serif',
  },
  'Montserrat': {
    weights: [400, 500, 600, 700],
    category: 'sans-serif',
  },
  'Poppins': {
    weights: [400, 500, 600, 700],
    category: 'sans-serif',
  },
  'Lato': {
    weights: [400, 700],
    category: 'sans-serif',
  },
  'Playfair Display': {
    weights: [400, 500, 600, 700],
    category: 'serif',
  },
  'Merriweather': {
    weights: [400, 700],
    category: 'serif',
  },
  'Source Code Pro': {
    weights: [400, 500, 600, 700],
    category: 'monospace',
  },
} as const;

export type SnooprFontFamily = keyof typeof SNOOPR_FONTS | 'System Default' | 'system';
export type FontWeight = 400 | 500 | 600 | 700;

// Maps font + weight to React Native font family name
export const getFontFamilyName = (
  fontFamily: string,
  weight: FontWeight,
  prefix: string = 'Snoopr-'
): string | undefined => {
  if (fontFamily === 'System Default' || fontFamily === 'system') {
    return undefined; // Use system default
  }

  // React Native requires specific font file names
  // e.g., "Snoopr-Inter-Medium" for Inter weight 500
  // WE SCOPE THE FONT NAME TO AVOID CONFLICTS WITH HOST APP FONTS
  const weightNames: Record<FontWeight, string> = {
    400: 'Regular',
    500: 'Medium',
    600: 'SemiBold',
    700: 'Bold',
  };

  const suffix = weightNames[weight];
  // Remove spaces from font family name, e.g. "Open Sans" -> "OpenSans"
  const cleanFamily = fontFamily.replace(/\s/g, '');

  if (prefix) {
    return `${prefix}${cleanFamily}-${suffix}`;
  }
  return `${cleanFamily}-${suffix}`;
};
