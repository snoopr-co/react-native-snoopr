/**
 * Theme mode configured in admin panel
 * - 'light': Story only supports light mode
 * - 'dark': Story only supports dark mode
 * - 'both': Story supports both modes (device/app controlled)
 */
export type ThemeMode = 'light' | 'dark' | 'both';

/**
 * Currently active mode for rendering
 */
export type ActiveMode = 'light' | 'dark';

/**
 * Color scheme preference
 * - 'light': Always use light mode
 * - 'dark': Always use dark mode
 * - 'system': Follow device color scheme
 */
export type ColorSchemePreference = 'light' | 'dark' | 'system';

/**
 * Theme configuration from story data
 */
export interface ThemeConfig {
  themeMode?: ThemeMode;
  lightThemeId?: string;
  darkThemeId?: string;
}

/**
 * Screen-level theme overrides
 */
export interface ThemeOverrides {
  backgroundColor?: string;
  titleColor?: string;
  bodyColor?: string;
  primaryButtonColor?: string;
  primaryButtonTextColor?: string;
  secondaryButtonColor?: string;
  secondaryButtonTextColor?: string;
  progressActiveColor?: string;
  progressInactiveColor?: string;
}

/**
 * Theme context value provided to components
 */
export interface ThemeContextValue {
  /** Current active mode (light or dark) */
  activeMode: ActiveMode;

  /** Theme mode from story config */
  themeMode: ThemeMode;

  /** Whether story supports both modes */
  isDualMode: boolean;

  /** Manually set active mode (only works if isDualMode) */
  setActiveMode: (mode: ActiveMode) => void;

  /** Screen-level theme overrides for current mode */
  screenOverrides?: ThemeOverrides;
}

/**
 * Properties that support light/dark variants
 */
export const THEMEABLE_PROPERTIES = {
  text: [
    'color',
    'fontFamily',
    'fontSize',
    'fontWeight',
    'lineHeight',
    'letterSpacing',
    'textAlign',
  ],
  button: [
    'backgroundColor',
    'textColor',
    'fontSize',
    'fontWeight',
  ],
  shape: [
    'fill',
    'strokeColor',
  ],
  progressIndicator: [
    'activeColor',
    'inactiveColor',
  ],
  screen: [
    'backgroundColor',
  ],
} as const;
