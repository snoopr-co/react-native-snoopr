import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { loadSnooprFonts, FontLoadResult } from '../utils/fontLoader';
import { getFontFamilyName, FontWeight } from '../constants/fonts';
import { logger } from '../utils/logger';

export interface FontContextValue {
  fontsLoaded: boolean;
  fontLoadError: Error | null;
  resolveFontFamily: (fontName: string | undefined, weight?: FontWeight) => string | undefined;
}

const FontContext = createContext<FontContextValue | null>(null);

export interface FontProviderProps {
  children: ReactNode;
  /** Whether to load Snoopr fonts automatically (default: true) */
  loadFonts?: boolean;
  /** Prefix for font family names (default: 'Snoopr-') */
  fontFamilyPrefix?: string;
  /** Callback when fonts finish loading */
  onFontsLoaded?: (result: FontLoadResult) => void;
}

export function FontProvider({
  children,
  loadFonts = true,
  fontFamilyPrefix = 'Snoopr-',
  onFontsLoaded
}: FontProviderProps) {
  const [fontsLoaded, setFontsLoaded] = useState(!loadFonts);
  const [fontLoadError, setFontLoadError] = useState<Error | null>(null);

  useEffect(() => {
    if (!loadFonts) return;

    // Load fonts with the configured prefix
    // Note: loadSnooprFonts currently bundles fonts with 'Snoopr-' prefix.
    // If we wanted to support dynamic prefixes for LOADING, we'd need to change loadSnooprFonts.
    // For now, loadFonts=true means we load the bundled 'Snoopr-' fonts.
    
    loadSnooprFonts()
      .then((result) => {
        setFontsLoaded(result.success);
        if (!result.success) {
          // If loading fails, we might still want to proceed, but fonts won't display correctly
          setFontLoadError(result.error || new Error('Font loading failed'));
        }
        onFontsLoaded?.(result);
      })
      .catch((error) => {
        // Handle unexpected errors during font loading
        logger.warn('Font loading error:', error);
        const fontError = error instanceof Error ? error : new Error('Font loading failed');
        setFontLoadError(fontError);
        setFontsLoaded(false);
        onFontsLoaded?.({ success: false, loaded: [], failed: [], error: fontError });
      });
  }, [loadFonts, onFontsLoaded]);

  const resolveFontFamily = (
    fontName: string | undefined,
    weight: FontWeight = 400
  ): string | undefined => {
    if (!fontName || fontName === 'System Default' || fontName === 'system') {
      return undefined;
    }

    // If we are supposed to load fonts but haven't yet, fall back to system
    if (loadFonts && !fontsLoaded) {
      return undefined; 
    }

    return getFontFamilyName(fontName, weight, fontFamilyPrefix);
  };

  return (
    <FontContext.Provider value={{ fontsLoaded, fontLoadError, resolveFontFamily }}>
      {children}
    </FontContext.Provider>
  );
}

export function useFonts(): FontContextValue {
  const context = useContext(FontContext);
  if (!context) {
    throw new Error('useFonts must be used within a FontProvider');
  }
  return context;
}
