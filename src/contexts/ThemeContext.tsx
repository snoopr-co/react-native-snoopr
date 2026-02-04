import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useMemo,
} from 'react';
import { useColorScheme } from 'react-native';
import {
  ThemeContextValue,
  ThemeMode,
  ActiveMode,
  ColorSchemePreference,
  ThemeOverrides,
} from '../types/theme';

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: ReactNode;

  /** Theme mode from story data */
  themeMode?: ThemeMode;

  /** App-level color scheme preference */
  colorSchemePreference?: ColorSchemePreference;

  /** Screen-level overrides for light mode */
  screenOverridesLight?: ThemeOverrides;

  /** Screen-level overrides for dark mode */
  screenOverridesDark?: ThemeOverrides;

  /** Callback when mode changes */
  onModeChange?: (mode: ActiveMode) => void;
}

export function ThemeProvider({
  children,
  themeMode = 'light',
  colorSchemePreference = 'system',
  screenOverridesLight,
  screenOverridesDark,
  onModeChange,
}: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [manualMode, setManualMode] = useState<ActiveMode | null>(null);

  // Determine active mode
  const activeMode = useMemo<ActiveMode>(() => {
    // If story only supports one mode, use that
    if (themeMode === 'light') return 'light';
    if (themeMode === 'dark') return 'dark';

    // If manual override set, use that
    if (manualMode) return manualMode;

    // If app preference is explicit, use that
    if (colorSchemePreference === 'light') return 'light';
    if (colorSchemePreference === 'dark') return 'dark';

    // Follow system
    return systemColorScheme === 'dark' ? 'dark' : 'light';
  }, [themeMode, manualMode, colorSchemePreference, systemColorScheme]);

  const isDualMode = themeMode === 'both';

  // Get screen overrides for current mode
  const screenOverrides = useMemo(() => {
    if (!isDualMode) {
      return screenOverridesLight ?? screenOverridesDark;
    }
    return activeMode === 'light' ? screenOverridesLight : screenOverridesDark;
  }, [activeMode, isDualMode, screenOverridesLight, screenOverridesDark]);

  // Notify on mode change
  useEffect(() => {
    onModeChange?.(activeMode);
  }, [activeMode, onModeChange]);

  const setActiveMode = (mode: ActiveMode) => {
    if (isDualMode) {
      setManualMode(mode);
    }
  };

  const value: ThemeContextValue = {
    activeMode,
    themeMode,
    isDualMode,
    setActiveMode,
    screenOverrides,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    // Return default light mode if used outside provider
    return {
      activeMode: 'light',
      themeMode: 'light',
      isDualMode: false,
      setActiveMode: () => {},
      screenOverrides: undefined,
    };
  }
  return context;
}
