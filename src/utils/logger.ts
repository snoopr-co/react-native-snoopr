/**
 * Snoopr SDK Logger
 *
 * Centralized logging utility that respects devMode setting.
 * Only logs when devMode is enabled to keep production apps clean.
 */

let isDevMode = false;

/**
 * Enable or disable logging (called by SnooprProvider)
 */
export function setDevMode(enabled: boolean): void {
  isDevMode = enabled;
}

/**
 * Check if dev mode is enabled
 */
export function getDevMode(): boolean {
  return isDevMode;
}

/**
 * Log info message (only in devMode)
 */
export function log(...args: any[]): void {
  if (isDevMode) {
    console.log('[Snoopr]', ...args);
  }
}

/**
 * Log warning message (only in devMode)
 */
export function warn(...args: any[]): void {
  if (isDevMode) {
    console.warn('[Snoopr]', ...args);
  }
}

/**
 * Log error message (always logs - errors are important)
 */
export function error(...args: any[]): void {
  console.error('[Snoopr]', ...args);
}

/**
 * Log a separator line (only in devMode)
 */
export function separator(): void {
  if (isDevMode) {
    console.log('[Snoopr] ========================================');
  }
}

export const logger = {
  log,
  warn,
  error,
  separator,
  setDevMode,
  getDevMode,
};
