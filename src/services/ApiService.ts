import type { Carousel } from '../types/carousel';
import type { ExperimentAssignment } from '../types/analytics.types';
import { API_BASE_URL, CDN_URL } from '../config/default-config';

/**
 * Result of fetching a live story, includes experiment assignment if applicable
 */
export interface FetchStoryResult {
  story: Carousel;
  experiment: ExperimentAssignment | null;
}

/**
 * API Service for fetching carousel data from the backend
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
    console.log('[Snoopr API] Visitor ID set for A/B testing:', visitorId);
  }

  /**
   * Set the user ID for A/B testing (for logged-in users)
   * When set, this takes precedence over visitor ID for experiment assignment
   */
  setUserId(userId: string | null): void {
    this.userId = userId;
    console.log('[Snoopr API] User ID set for A/B testing:', userId || '(cleared)');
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
    console.log('[Snoopr API] ========================================');
    console.log('[Snoopr API] 🚀 Starting fetchLiveStory request');
    console.log('[Snoopr API] Parameters:', { appId, storyVersion });

    // Try CDN first if configured (recommended for production)
    if (this.cdnUrl) {
      console.log('[Snoopr API] ========================================');
      console.log('[Snoopr API] 🌐 USING CLOUDFRONT CDN (Primary)');
      console.log('[Snoopr API] CDN URL:', this.cdnUrl);
      console.log('[Snoopr API] ========================================');
      const cdnResult = await this.fetchFromCDN(appId, storyVersion);
      if (cdnResult) {
        return cdnResult;
      }
      console.log('[Snoopr API] ⚠️ CDN fetch failed, falling back to API Gateway...');
    } else {
      console.log('[Snoopr API] ⚠️ No CDN URL configured - using API Gateway directly');
    }

    // Fallback to API Gateway (no A/B testing support)
    console.log('[Snoopr API] ========================================');
    console.log('[Snoopr API] 🔄 USING API GATEWAY (Fallback)');
    console.log('[Snoopr API] API URL:', this.baseUrl);
    console.log('[Snoopr API] ⚠️ Note: A/B testing not available via API Gateway fallback');
    console.log('[Snoopr API] ========================================');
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

      console.log('[Snoopr CDN] ========================================');
      console.log('[Snoopr CDN] 📡 FETCHING STORY FROM CLOUDFRONT');
      console.log('[Snoopr CDN] Full URL:', url);
      console.log('[Snoopr CDN] ========================================');

      // Build headers for A/B testing
      const headers: Record<string, string> = {
        'Accept': 'application/json',
      };

      // Include visitor ID for experiment assignment (required for A/B testing)
      if (this.visitorId) {
        headers['x-snoopr-visitor-id'] = this.visitorId;
        console.log('[Snoopr CDN] 🧪 A/B Testing: Sending visitor ID');
      }

      // Include user ID if set (takes precedence for logged-in users)
      if (this.userId) {
        headers['x-snoopr-user-id'] = this.userId;
        console.log('[Snoopr CDN] 🧪 A/B Testing: Sending user ID');
      }

      console.log('[Snoopr CDN] 📤 Making HTTP GET request...');
      const requestStartTime = Date.now();

      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      const requestDuration = Date.now() - requestStartTime;
      console.log(`[Snoopr CDN] ⏱️ Request completed in ${requestDuration}ms`);

      if (!response.ok) {
        console.warn(`[Snoopr CDN] ⚠️ CDN request failed: ${response.status}`);
        return null;
      }

      // Read experiment assignment from response headers
      const experimentId = response.headers.get('x-snoopr-experiment-id');
      const variantId = response.headers.get('x-snoopr-variant-id');

      let experiment: ExperimentAssignment | null = null;
      if (experimentId && variantId) {
        experiment = { experimentId, variantId };
        console.log('[Snoopr CDN] 🧪 A/B Testing: User assigned to experiment');
        console.log('[Snoopr CDN]    Experiment ID:', experimentId);
        console.log('[Snoopr CDN]    Variant ID:', variantId);
      }

      const data = await response.json();

      console.log('[Snoopr CDN] ========================================');
      console.log('[Snoopr CDN] ✅ SUCCESS: Story fetched from CloudFront');
      console.log('[Snoopr CDN] Story data:', {
        id: data.id,
        name: data.name,
        screensCount: data.screens?.length || 0,
      });
      if (experiment) {
        console.log('[Snoopr CDN] Experiment:', experiment);
      }
      console.log('[Snoopr CDN] ========================================');

      return {
        story: data as Carousel,
        experiment,
      };
    } catch (error) {
      console.error('[Snoopr CDN] ❌ CDN fetch error:', error instanceof Error ? error.message : String(error));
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

      console.log('[Snoopr API] ========================================');
      console.log('[Snoopr API] 📡 FETCHING STORY FROM API GATEWAY');
      console.log('[Snoopr API] Full URL:', url);
      console.log('[Snoopr API] ========================================');
      console.log('[Snoopr API] 📤 Making HTTP GET request...');

      const requestStartTime = Date.now();

      // Fetch the data
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const requestDuration = Date.now() - requestStartTime;
      console.log(`[Snoopr API] ⏱️ Request completed in ${requestDuration}ms`);
      console.log('[Snoopr API] 📥 Response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: {
          contentType: response.headers.get('content-type'),
        },
      });

      if (response.status === 404) {
        console.warn('[Snoopr API] ⚠️ 404 Not Found');
        console.warn(
          `[Snoopr API] No live story found for appId=${appId}, storyVersion=${storyVersion}`
        );
        console.warn('[Snoopr API] This could mean:');
        console.warn('[Snoopr API] 1. No story exists for this app+version combination');
        console.warn('[Snoopr API] 2. Story exists but is not marked as "live"');
        console.warn('[Snoopr API] 3. Wrong appId or storyVersion');
        console.warn('[Snoopr API] 4. Account is suspended and stories have been removed from CDN');
        return null;
      }

      if (response.status === 402) {
        console.error('[Snoopr API] ❌ 402 Payment Required - Account Suspended');
        console.error('[Snoopr API] Story access is blocked until the account is reactivated.');
        console.error('[Snoopr API] Please update payment method in the Snoopr dashboard.');
        return null;
      }

      if (!response.ok) {
        console.error('[Snoopr API] ❌ HTTP Error');
        console.error(`[Snoopr API] Status: ${response.status} ${response.statusText}`);

        try {
          const errorText = await response.text();
          console.error('[Snoopr API] Response body:', errorText);
        } catch (e) {
          console.error('[Snoopr API] Could not read error response body');
        }

        return null;
      }

      console.log('[Snoopr API] 📦 Parsing JSON response...');

      // Parse the JSON response
      const data = await response.json();

      console.log('[Snoopr API] ========================================');
      console.log('[Snoopr API] ✅ SUCCESS: Story fetched from API Gateway');
      console.log('[Snoopr API] Story data:', {
        id: data.id,
        name: data.name,
        status: data.status,
        isLive: data.isLive,
        storyVersion: data.storyVersion,
        screensCount: data.screens?.length || 0,
      });
      console.log('[Snoopr API] ⚠️ Note: No experiment assignment (API Gateway fallback)');
      console.log('[Snoopr API] ========================================');

      // API Gateway doesn't do A/B routing, so experiment is null
      return {
        story: data as Carousel,
        experiment: null,
      };
    } catch (error) {
      console.error('[Snoopr API] ========================================');
      console.error('[Snoopr API] ❌ FATAL ERROR in fetchFromAPI');
      console.error('[Snoopr API] Error type:', error instanceof Error ? error.name : typeof error);
      console.error('[Snoopr API] Error message:', error instanceof Error ? error.message : String(error));
      console.error('[Snoopr API] Stack trace:', error instanceof Error ? error.stack : 'N/A');
      console.error('[Snoopr API] This could be a network error, CORS issue, or invalid URL');
      console.error('[Snoopr API] ========================================');
      return null;
    }
  }

  /**
   * @deprecated Use fetchLiveStory instead
   * Fetch a carousel from the API (legacy method)
   *
   * @param appId - The app ID (passed from SnooprProvider)
   * @param carouselId - The carousel/screen ID (e.g., 'welcome-carousel')
   * @returns Promise that resolves to the Carousel data
   *
   * @example
   * ```ts
   * const service = new ApiService();
   * const carousel = await service.fetchCarousel('snoopr-demo', 'welcome-carousel');
   * ```
   */
  async fetchCarousel(appId: string, carouselId: string): Promise<Carousel | null> {
    try {
      // Construct the objectId - prepend 'carousel#' if not already present
      const objectId = carouselId.startsWith('carousel#')
        ? carouselId
        : `carousel#${carouselId}`;

      // URL-encode the objectId (specifically the # character becomes %23)
      const encodedObjectId = encodeURIComponent(objectId);

      // Construct the full URL
      const url = `${this.baseUrl}/v1/fetch/${appId}/${encodedObjectId}`;

      console.log(`[Snoopr API] Fetching carousel: ${url}`);

      // Fetch the data
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error(
          `[Snoopr API] Failed to fetch carousel: ${response.status} ${response.statusText}`
        );
        return null;
      }

      // Parse the JSON response
      const data = await response.json();

      console.log(`[Snoopr API] Successfully fetched carousel: ${carouselId}`);

      return data as Carousel;
    } catch (error) {
      console.error('[Snoopr API] Error fetching carousel:', error);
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
