/**
 * Default Configuration for Snoopr SDK
 *
 * IMPORTANT: When publishing the SDK for production use, update these URLs
 * to point to production infrastructure.
 *
 * Current Environment: DEVELOPMENT
 *
 * To switch to production:
 * 1. Update ENVIRONMENT to 'production'
 * 2. Update API_BASE_URL to production API Gateway URL
 * 3. Update CDN_URL to production CloudFront domain
 * 4. Rebuild the SDK: npm run build
 * 5. Publish: npm publish
 */

/**
 * Current environment
 * Change this to 'production' when publishing for production use
 */
export const ENVIRONMENT: 'development' | 'production' = 'development';

/**
 * API Gateway Base URL
 *
 * Development: https://api-dev.snoopr.co
 * Production: https://api.snoopr.co
 */
export const API_BASE_URL = 'https://api-dev.snoopr.co';

/**
 * CloudFront CDN URL for compiled stories
 *
 * Development: https://cdn-dev.snoopr.co
 * Production: https://cdn.snoopr.co
 */
export const CDN_URL = 'https://cdn-dev.snoopr.co';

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
