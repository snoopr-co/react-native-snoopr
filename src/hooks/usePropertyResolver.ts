import { useMemo } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { resolveModeProperty } from '../utils/propertyResolver';

/**
 * Hook to resolve mode-aware properties from an element
 */
export function usePropertyResolver() {
  const { activeMode, isDualMode } = useTheme();

  return useMemo(() => ({
    /**
     * Resolve a single property
     */
    resolve: <T>(
      element: Record<string, any>,
      prop: string,
      defaultValue: T
    ): T => {
      if (!isDualMode) {
        return element[prop] ?? defaultValue;
      }
      return resolveModeProperty(element, prop, activeMode, defaultValue);
    },

    /**
     * Resolve color property
     */
    resolveColor: (
      element: Record<string, any>,
      prop: string = 'color',
      defaultValue: string = '#000000'
    ): string => {
      if (!isDualMode) {
        return element[prop] ?? defaultValue;
      }
      return resolveModeProperty(element, prop, activeMode, defaultValue);
    },

    /**
     * Resolve background color
     */
    resolveBackgroundColor: (
      element: Record<string, any>,
      defaultValue: string = 'transparent'
    ): string => {
      if (!isDualMode) {
        return element.backgroundColor ?? defaultValue;
      }
      return resolveModeProperty(element, 'backgroundColor', activeMode, defaultValue);
    },

    /**
     * Current active mode
     */
    activeMode,

    /**
     * Whether dual mode is active
     */
    isDualMode,
  }), [activeMode, isDualMode]);
}
