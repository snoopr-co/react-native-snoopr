import type { Story } from '../types/story';
import type { ExperimentAssignment } from '../types/analytics.types';
import { API_BASE_URL, CDN_URL } from '../config/default-config';
import { logger } from '../utils/logger';

/**
 * Result of fetching a live story, includes experiment assignment if applicable
 */
export interface FetchStoryResult {
  story: Story;
  experiment: ExperimentAssignment | null;
}

/**
 * API Service for fetching story data from the backend
 *
 * URLs are configured in src/config/default-config.ts
 * SDK users cannot override these - they are controlled by the SDK package
 */
export class ApiService {
  private baseUrl: string;
  private cdnUrl: string | null;
  private visitorId: string | null = null;
  private userId: string | null = null;

  constructor() {
    this.baseUrl = API_BASE_URL;
    this.cdnUrl = CDN_URL;
  }

  /**
   * Set the visitor ID for A/B testing assignment
   * This should be called with the device ID from AnalyticsService
   */
  setVisitorId(visitorId: string): void {
    this.visitorId = visitorId;
    logger.log('[API] Visitor ID set for A/B testing:', visitorId);
  }

  /**
   * Set the user ID for A/B testing (for logged-in users)
   * When set, this takes precedence over visitor ID for experiment assignment
   */
  setUserId(userId: string | null): void {
    this.userId = userId;
    logger.log('[API] User ID set for A/B testing:', userId || '(cleared)');
  }

  /**
   * Fetch the live story for a given appId and storyVersion
   *
   * @param appId - The app ID from Snoopr dashboard
   * @param storyVersion - The story version (e.g., 'v1', 'v2', 'v3')
   * @returns Promise that resolves to FetchStoryResult (story + experiment), or null if not found
   *
   * @example
   * ```ts
   * const service = new ApiService();
   * const result = await service.fetchLiveStory('app-xxx', 'v1');
   * if (result) {
   *   console.log('Story:', result.story);
   *   console.log('Experiment:', result.experiment);
   * }
   * ```
   */
  async fetchLiveStory(appId: string, storyVersion: string): Promise<FetchStoryResult | null> {
    logger.log('[API] ========================================');
    logger.log('[API] 🚀 Starting fetchLiveStory request');
    logger.log('[API] Parameters:', { appId, storyVersion });

    // Try CDN first if configured (recommended for production)
    if (this.cdnUrl) {
      logger.log('[API] ========================================');
      logger.log('[API] 🌐 USING CLOUDFRONT CDN (Primary)');
      logger.log('[API] CDN URL:', this.cdnUrl);
      logger.log('[API] ========================================');
      const cdnResult = await this.fetchFromCDN(appId, storyVersion);
      if (cdnResult) {
        return cdnResult;
      }
      logger.log('[API] ⚠️ CDN fetch failed, falling back to API Gateway...');
    } else {
      logger.log('[API] ⚠️ No CDN URL configured - using API Gateway directly');
    }

    // Fallback to API Gateway (no A/B testing support)
    logger.log('[API] ========================================');
    logger.log('[API] 🔄 USING API GATEWAY (Fallback)');
    logger.log('[API] API URL:', this.baseUrl);
    logger.log('[API] ⚠️ Note: A/B testing not available via API Gateway fallback');
    logger.log('[API] ========================================');
    return this.fetchFromAPI(appId, storyVersion);
  }

  /**
   * Fetch from CDN (CloudFront + S3) with A/B testing support
   * @private
   */
  private async fetchFromCDN(appId: string, storyVersion: string): Promise<FetchStoryResult | null> {
    try {
      // CDN URL format: https://d123456.cloudfront.net/app-xxx/v1/live.json
      const url = `${this.cdnUrl}/${appId}/${storyVersion}/live.json`;

      logger.log('[CDN] ========================================');
      logger.log('[CDN] 📡 FETCHING STORY FROM CLOUDFRONT');
      logger.log('[CDN] Full URL:', url);
      logger.log('[CDN] ========================================');

      // Build headers for A/B testing
      const headers: Record<string, string> = {
        'Accept': 'application/json',
        // Prevent client-side disk caching (Android OkHttp) while still using CDN cache
        'Cache-Control': 'no-cache',
      };

      // Include visitor ID for experiment assignment (required for A/B testing)
      if (this.visitorId) {
        headers['x-snoopr-visitor-id'] = this.visitorId;
        logger.log('[CDN] 🧪 A/B Testing: Sending visitor ID');
      }

      // Include user ID if set (takes precedence for logged-in users)
      if (this.userId) {
        headers['x-snoopr-user-id'] = this.userId;
        logger.log('[CDN] 🧪 A/B Testing: Sending user ID');
      }

      logger.log('[CDN] 📤 Making HTTP GET request...');
      const requestStartTime = Date.now();

      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      const requestDuration = Date.now() - requestStartTime;
      logger.log(`⏱️ CDN Request completed in ${requestDuration}ms`);

      if (!response.ok) {
        logger.warn(`⚠️ CDN request failed: ${response.status}`);
        return null;
      }

      // Read experiment assignment from response headers
      const experimentId = response.headers.get('x-snoopr-experiment-id');
      const variantId = response.headers.get('x-snoopr-variant-id');

      let experiment: ExperimentAssignment | null = null;
      if (experimentId && variantId) {
        experiment = { experimentId, variantId };
        logger.log('[CDN] 🧪 A/B Testing: User assigned to experiment');
        logger.log('[CDN]    Experiment ID:', experimentId);
        logger.log('[CDN]    Variant ID:', variantId);
      }

      const data = await response.json();

      logger.log('[CDN] ========================================');
      logger.log('[CDN] ✅ SUCCESS: Story fetched from CloudFront');
      logger.log('[CDN] Story data:', {
        id: data.id,
        name: data.name,
        screensCount: data.screens?.length || 0,
      });
      if (experiment) {
        logger.log('[CDN] Experiment:', experiment);
      }
      logger.log('[CDN] ========================================');

      return {
        story: data as Story,
        experiment,
      };
    } catch (error) {
      logger.error('[CDN] ❌ CDN fetch error:', error instanceof Error ? error.message : String(error));
      return null;
    }
  }

  /**
   * Fetch from API Gateway (fallback, no A/B testing)
   * @private
   */
  private async fetchFromAPI(appId: string, storyVersion: string): Promise<FetchStoryResult | null> {
    try {
      // Construct the URL with query parameters
      const url = `${this.baseUrl}/v1/stories/live?appId=${encodeURIComponent(appId)}&storyVersion=${encodeURIComponent(storyVersion)}`;

      logger.log('[API] ========================================');
      logger.log('[API] 📡 FETCHING STORY FROM API GATEWAY');
      logger.log('[API] Full URL:', url);
      logger.log('[API] ========================================');
      logger.log('[API] 📤 Making HTTP GET request...');

      const requestStartTime = Date.now();

      // Fetch the data
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Prevent client-side disk caching (Android OkHttp)
          'Cache-Control': 'no-cache',
        },
      });

      const requestDuration = Date.now() - requestStartTime;
      logger.log(`[API] ⏱️ Request completed in ${requestDuration}ms`);
      logger.log('[API] 📥 Response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: {
          contentType: response.headers.get('content-type'),
        },
      });

      if (response.status === 404) {
        logger.warn('[API] ⚠️ 404 Not Found');
        logger.warn(
          `[API] No live story found for appId=${appId}, storyVersion=${storyVersion}`
        );
        logger.warn('[API] This could mean:');
        logger.warn('[API] 1. No story exists for this app+version combination');
        logger.warn('[API] 2. Story exists but is not marked as "live"');
        logger.warn('[API] 3. Wrong appId or storyVersion');
        logger.warn('[API] 4. Account is suspended and stories have been removed from CDN');
        return null;
      }

      if (response.status === 402) {
        logger.error('[API] ❌ 402 Payment Required - Account Suspended');
        logger.error('[API] Story access is blocked until the account is reactivated.');
        logger.error('[API] Please update payment method in the Snoopr dashboard.');
        return null;
      }

      if (!response.ok) {
        logger.error('[API] ❌ HTTP Error');
        logger.error(`[API] Status: ${response.status} ${response.statusText}`);

        try {
          const errorText = await response.text();
          logger.error('[API] Response body:', errorText);
        } catch (e) {
          logger.error('[API] Could not read error response body');
        }

        return null;
      }

      logger.log('[API] 📦 Parsing JSON response...');

      // Parse the JSON response
      const data = await response.json();

      logger.log('[API] ========================================');
      logger.log('[API] ✅ SUCCESS: Story fetched from API Gateway');
      logger.log('[API] Story data:', {
        id: data.id,
        name: data.name,
        status: data.status,
        isLive: data.isLive,
        storyVersion: data.storyVersion,
        screensCount: data.screens?.length || 0,
      });
      logger.log('[API] ⚠️ Note: No experiment assignment (API Gateway fallback)');
      logger.log('[API] ========================================');

      // API Gateway doesn't do A/B routing, so experiment is null
      return {
        story: data as Story,
        experiment: null,
      };
    } catch (error) {
      logger.error('[API] ========================================');
      logger.error('[API] ❌ FATAL ERROR in fetchFromAPI');
      logger.error('[API] Error type:', error instanceof Error ? error.name : typeof error);
      logger.error('[API] Error message:', error instanceof Error ? error.message : String(error));
      logger.error('[API] Stack trace:', error instanceof Error ? error.stack : 'N/A');
      logger.error('[API] This could be a network error, CORS issue, or invalid URL');
      logger.error('[API] ========================================');
      return null;
    }
  }

  /**
   * @deprecated Use fetchLiveStory instead
   * Fetch a story from the API (legacy method)
   *
   * @param appId - The app ID (passed from SnooprProvider)
   * @param storyId - The story/screen ID (e.g., 'welcome-story')
   * @returns Promise that resolves to the Story data
   *
   * @example
   * ```ts
   * const service = new ApiService();
   * const story = await service.fetchStory('snoopr-demo', 'welcome-story');
   * ```
   */
  async fetchStory(appId: string, storyId: string): Promise<Story | null> {
    try {
      // Construct the objectId - prepend 'story#' if not already present
      const objectId = storyId.startsWith('story#')
        ? storyId
        : `story#${storyId}`;

      // URL-encode the objectId (specifically the # character becomes %23)
      const encodedObjectId = encodeURIComponent(objectId);

      // Construct the full URL
      const url = `${this.baseUrl}/v1/fetch/${appId}/${encodedObjectId}`;

      logger.log(`[API] Fetching story: ${url}`);

      // Fetch the data
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Prevent client-side disk caching (Android OkHttp)
          'Cache-Control': 'no-cache',
        },
      });

      if (!response.ok) {
        logger.error(
          `[API] Failed to fetch story: ${response.status} ${response.statusText}`
        );
        return null;
      }

      // Parse the JSON response
      const data = await response.json();

      logger.log(`[API] Successfully fetched story: ${storyId}`);

      return data as Story;
    } catch (error) {
      logger.error('[API] Error fetching story:', error);
      return null;
    }
  }

  /**
   * Get the current base URL (for debugging)
   *
   * @returns The current base URL
   */
  getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Get the current CDN URL (for debugging)
   *
   * @returns The current CDN URL or null if not set
   */
  getCdnUrl(): string | null {
    return this.cdnUrl;
  }
}

/**
 * Default API service instance
 */
export const apiService = new ApiService();
