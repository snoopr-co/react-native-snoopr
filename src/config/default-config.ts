/**
 * Default Configuration for Snoopr SDK
 *
 * Current Environment: PRODUCTION
 */

/**
 * Current environment
 * Note: This SDK always runs in production mode
 */
export const ENVIRONMENT = 'production' as const;

/**
 * API Gateway Base URL
 */
export const API_BASE_URL = 'https://api.snoopr.co';

/**
 * CloudFront CDN URL for compiled stories
 */
export const CDN_URL = 'https://cdn.snoopr.co';

/**
 * Analytics Endpoint URL
 *
 * Development: https://api-dev.snoopr.co/v1/events
 * Production: https://api.snoopr.co/v1/events
 */
export const ANALYTICS_ENDPOINT = `${API_BASE_URL}/v1/events`;

/**
 * Configuration object for easy access
 */
export const DEFAULT_CONFIG = {
  environment: ENVIRONMENT,
  apiBaseUrl: API_BASE_URL,
  cdnUrl: CDN_URL,
  analyticsEndpoint: ANALYTICS_ENDPOINT,
} as const;

/**
 * Get the current configuration
 * This function can be extended in the future to support runtime configuration
 */
export function getConfig() {
  return DEFAULT_CONFIG;
}
