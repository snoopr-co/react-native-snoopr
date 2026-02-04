import { Platform } from 'react-native';
import { useFonts } from '../contexts/FontContext';
import { useTheme } from '../contexts/ThemeContext';
import { FontWeight } from '../constants/fonts';

interface FontResolverResult {
  fontFamily: string | undefined;
  fontSize: number;
  fontWeight: FontWeight;
  lineHeight: number | undefined;
  letterSpacing: number | undefined;
}

interface FontProperties {
  fontFamily?: string;
  fontFamilyLight?: string;
  fontFamilyDark?: string;
  fontSize?: number;
  fontSizeLight?: number;
  fontSizeDark?: number;
  fontWeight?: FontWeight;
  fontWeightLight?: FontWeight;
  fontWeightDark?: FontWeight;
  lineHeight?: number;
  lineHeightLight?: number;
  lineHeightDark?: number;
  letterSpacing?: number;
  letterSpacingLight?: number;
  letterSpacingDark?: number;
}

export function useFontResolver(element: FontProperties): FontResolverResult {
  const { resolveFontFamily } = useFonts();
  const { activeMode, isDualMode } = useTheme();

  // Resolve font family based on mode
  let fontFamilyValue: string | undefined;
  if (isDualMode) {
    fontFamilyValue = activeMode === 'light'
      ? element.fontFamilyLight ?? element.fontFamily
      : element.fontFamilyDark ?? element.fontFamily;
  } else {
    fontFamilyValue = element.fontFamily;
  }

  // Resolve font weight based on mode
  let fontWeightValue: FontWeight = 400;
  if (isDualMode) {
    fontWeightValue = activeMode === 'light'
      ? element.fontWeightLight ?? element.fontWeight ?? 400
      : element.fontWeightDark ?? element.fontWeight ?? 400;
  } else {
    fontWeightValue = element.fontWeight ?? 400;
  }

  // Resolve font size based on mode
  let fontSizeValue: number = 16;
  if (isDualMode) {
    fontSizeValue = activeMode === 'light'
      ? element.fontSizeLight ?? element.fontSize ?? 16
      : element.fontSizeDark ?? element.fontSize ?? 16;
  } else {
    fontSizeValue = element.fontSize ?? 16;
  }

  // Resolve line height based on mode
  let lineHeightValue: number | undefined;
  if (isDualMode) {
    lineHeightValue = activeMode === 'light'
      ? element.lineHeightLight ?? element.lineHeight
      : element.lineHeightDark ?? element.lineHeight;
  } else {
    lineHeightValue = element.lineHeight;
  }

  // Resolve letter spacing based on mode
  let letterSpacingValue: number | undefined;
  if (isDualMode) {
    letterSpacingValue = activeMode === 'light'
      ? element.letterSpacingLight ?? element.letterSpacing
      : element.letterSpacingDark ?? element.letterSpacing;
  } else {
    letterSpacingValue = element.letterSpacing;
  }

  const resolvedFontFamily = resolveFontFamily(fontFamilyValue, fontWeightValue);
  
  // Android Fix: If we have a resolved custom font family (which includes the weight in the name),
  // we must reset the fontWeight style to 'normal' (400).
  // Otherwise, Android may fail to apply the font or double-apply the weight.
  const resolvedFontWeight = 
    Platform.OS === 'android' && resolvedFontFamily
      ? 400
      : fontWeightValue;

  return {
    fontFamily: resolvedFontFamily,
    fontSize: fontSizeValue,
    fontWeight: resolvedFontWeight,
    lineHeight: lineHeightValue,
    letterSpacing: letterSpacingValue,
  };
}
