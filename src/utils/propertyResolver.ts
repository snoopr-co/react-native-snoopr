import { ActiveMode } from '../types/theme';

/**
 * Get the mode-specific property key
 * e.g., ('color', 'light') => 'colorLight'
 */
export function getModePropertyKey(prop: string, mode: ActiveMode): string {
  const capitalizedMode = mode.charAt(0).toUpperCase() + mode.slice(1);
  return `${prop}${capitalizedMode}`;
}

/**
 * Resolve a property value based on current mode
 *
 * Resolution order:
 * 1. Mode-specific property (e.g., colorLight when mode='light')
 * 2. Base property (e.g., color)
 * 3. Default value
 */
export function resolveModeProperty<T>(
  element: Record<string, any>,
  prop: string,
  mode: ActiveMode,
  defaultValue: T
): T {
  const modeKey = getModePropertyKey(prop, mode);

  // Check mode-specific property first
  if (element[modeKey] !== undefined) {
    return element[modeKey] as T;
  }

  // Fall back to base property
  if (element[prop] !== undefined) {
    return element[prop] as T;
  }

  // Use default
  return defaultValue;
}

/**
 * Resolve multiple properties at once
 */
export function resolveElementProperties<T extends Record<string, any>>(
  element: Record<string, any>,
  props: (keyof T)[],
  mode: ActiveMode,
  defaults: T
): T {
  const resolved = { ...defaults };

  for (const prop of props) {
    const key = prop as string;
    resolved[prop] = resolveModeProperty(element, key, mode, defaults[prop]);
  }

  return resolved;
}
