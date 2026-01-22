import type { ShowScreenOptions } from '../types';
import { triggerManager } from '../triggers/TriggerManager';
import { targetingEngine } from '../targeting/TargetingEngine';
import { API_BASE_URL } from '../config/default-config';

// This will be set by the SnooprProvider
let contextRef: {
  showScreen: (carouselId: string, options?: ShowScreenOptions) => Promise<void>;
  dismissScreen: () => void;
  hasSeenScreen: (carouselId: string) => Promise<boolean>;
  markScreenAsSeen: (carouselId: string) => Promise<void>;
} | null = null;

// Config reference for API credentials (set by SnooprProvider)
let configRef: { appId: string; apiKey: string } | null = null;

/**
 * Internal function to set the config reference
 * Called by SnooprProvider
 */
export function _setSnooprConfig(config: typeof configRef): void {
  configRef = config;
}

/**
 * Internal function to set the context reference
 * Called by SnooprProvider
 */
export function _setSnooprContext(context: typeof contextRef): void {
  console.log('[Snoopr API] ========================================');
  console.log('[Snoopr API] 🔗 _setSnooprContext() called');
  console.log('[Snoopr API] Context:', {
    hasContext: !!context,
    hasShowScreen: !!(context?.showScreen),
    hasDismissScreen: !!(context?.dismissScreen),
    hasHasSeenScreen: !!(context?.hasSeenScreen),
    hasMarkScreenAsSeen: !!(context?.markScreenAsSeen),
  });
  contextRef = context;
  console.log('[Snoopr API] ✅ Context set successfully');
  console.log('[Snoopr API] ========================================');
}

/**
 * Snoopr - Main API for controlling screens
 *
 * @example
 * ```tsx
 * import { Snoopr } from 'react-native-snoopr';
 *
 * // Show a screen
 * Snoopr.showScreen('welcome-carousel', {
 *   onComplete: () => console.log('Completed!'),
 *   onDismiss: () => console.log('Dismissed'),
 * });
 *
 * // Dismiss current screen
 * Snoopr.dismissScreen();
 *
 * // Check if seen
 * const seen = await Snoopr.hasSeenScreen('welcome-carousel');
 * ```
 */
export const Snoopr = {
  /**
   * Show a carousel screen by ID
   *
   * @param carouselId - The ID of the carousel to show
   * @param options - Optional callbacks and configuration
   * @returns Promise that resolves when the carousel is shown
   */
  showScreen: async (carouselId: string, options?: ShowScreenOptions): Promise<void> => {
    console.log('[Snoopr API] ========================================');
    console.log('[Snoopr API] 📱 Snoopr.showScreen() called');
    console.log('[Snoopr API] Parameters:', { carouselId, options });
    console.log('[Snoopr API] Context status:', {
      hasContext: !!contextRef,
      hasShowScreenMethod: !!(contextRef?.showScreen),
    });

    if (!contextRef) {
      console.error('[Snoopr API] ❌ CRITICAL ERROR: SnooprProvider context not found!');
      console.error('[Snoopr API] This means:');
      console.error('[Snoopr API] 1. Your app is NOT wrapped with <SnooprProvider>');
      console.error('[Snoopr API] 2. OR SnooprProvider failed to mount');
      console.error('[Snoopr API] 3. OR _setSnooprContext() was never called');
      console.error('[Snoopr API] ');
      console.error('[Snoopr API] Expected setup:');
      console.error('[Snoopr API] <SnooprProvider appId="..." storyVersion="v1">');
      console.error('[Snoopr API]   <YourApp />');
      console.error('[Snoopr API] </SnooprProvider>');
      console.error('[Snoopr API] ========================================');
      throw new Error('SnooprProvider not found. Make sure your app is wrapped with <SnooprProvider>');
    }

    console.log('[Snoopr API] ✅ Context found, delegating to SnooprProvider.showScreen()');
    console.log('[Snoopr API] ========================================');

    try {
      await contextRef.showScreen(carouselId, options);
    } catch (error) {
      console.error('[Snoopr API] ❌ Error in showScreen:', error);
      throw error;
    }
  },

  /**
   * Dismiss the currently showing carousel
   */
  dismissScreen: (): void => {
    if (!contextRef) {
      console.error(
        '[Snoopr] SnooprProvider not found. Make sure your app is wrapped with <SnooprProvider>'
      );
      return;
    }
    contextRef.dismissScreen();
  },

  /**
   * Check if a carousel has been seen by the user
   *
   * @param carouselId - The ID of the carousel to check
   * @returns Promise that resolves to true if seen, false otherwise
   */
  hasSeenScreen: async (carouselId: string): Promise<boolean> => {
    if (!contextRef) {
      console.error(
        '[Snoopr] SnooprProvider not found. Make sure your app is wrapped with <SnooprProvider>'
      );
      return false;
    }
    return contextRef.hasSeenScreen(carouselId);
  },

  /**
   * Mark a carousel as seen
   *
   * @param carouselId - The ID of the carousel to mark as seen
   */
  markScreenAsSeen: async (carouselId: string): Promise<void> => {
    if (!contextRef) {
      console.error(
        '[Snoopr] SnooprProvider not found. Make sure your app is wrapped with <SnooprProvider>'
      );
      return;
    }
    return contextRef.markScreenAsSeen(carouselId);
  },

  /**
   * Track a custom event (for event-based triggers)
   *
   * @param eventName - Name of the event
   * @param properties - Optional event properties
   */
  trackEvent: async (
    eventName: string,
    properties?: Record<string, unknown>
  ): Promise<void> => {
    await triggerManager.triggerEvent(eventName, properties);
  },

  /**
   * Track a screen view (for screen_view triggers)
   *
   * @param _screenName - Name of the screen (reserved for future use)
   */
  trackScreenView: async (_screenName: string): Promise<void> => {
    await targetingEngine.incrementScreenViews();
    // Could also trigger carousels with screen_view trigger here
  },

  /**
   * Set user properties for targeting
   *
   * @param properties - User properties
   */
  setUserProperties: (properties: Record<string, unknown>): void => {
    targetingEngine.setUserProperties(properties);
  },

  /**
   * Identify user for targeting and analytics
   *
   * @param userId - Unique user identifier
   */
  identify: (userId: string): void => {
    targetingEngine.identify(userId);
  },

  /**
   * Set user segments for targeting
   *
   * @param segments - Array of segment names
   */
  setUserSegments: (segments: string[]): void => {
    targetingEngine.setUserSegments(segments);
  },

  /**
   * Test SDK integration with Snoopr backend.
   * Call once to verify setup before publishing stories.
   *
   * @returns Promise with integration test result
   */
  testIntegration: async (): Promise<{
    success: boolean;
    alreadyIntegrated?: boolean;
    integratedAt?: string;
    error?: string;
  }> => {
    if (!configRef) {
      console.error('[Snoopr] SnooprProvider not initialized');
      return { success: false, error: 'SnooprProvider not initialized' };
    }

    try {
      const response = await fetch(`${API_BASE_URL}/v1/integration/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': configRef.apiKey,
        },
        body: JSON.stringify({ appId: configRef.appId }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[Snoopr] Integration test failed:', response.status, errorText);
        return { success: false, error: `HTTP ${response.status}` };
      }

      const result = await response.json();
      console.log('[Snoopr] Integration test successful:', result);
      return result;
    } catch (error) {
      console.error('[Snoopr] Integration test error:', error);
      return { success: false, error: String(error) };
    }
  },
};
