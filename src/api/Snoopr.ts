import type { ShowScreenOptions, ShowStoryOptions, StoryResponse, UserProperties } from '../types';
import { triggerManager } from '../triggers/TriggerManager';
import { targetingEngine } from '../targeting/TargetingEngine';
import { API_BASE_URL } from '../config/default-config';
import { logger } from '../utils/logger';

// This will be set by the SnooprProvider
let contextRef: {
  // Existing methods
  showScreen: (storyId: string, options?: ShowScreenOptions) => Promise<void>;
  dismissScreen: () => void;
  hasSeenScreen: (storyId: string) => Promise<boolean>;
  markScreenAsSeen: (storyId: string) => Promise<void>;
  // New Phase 1 methods
  showStory: (options?: ShowStoryOptions) => Promise<StoryResponse>;
  hasCompleted: (contentId: string) => Promise<boolean>;
  resetCompleted: (contentId?: string) => Promise<void>;
  identify: (userId: string, properties?: UserProperties) => void;
  setUserProperties: (properties: UserProperties) => void;
  resetUser: () => Promise<void>;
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
  logger.separator();
  logger.log('🔗 _setSnooprContext() called');
  logger.log('Context:', {
    hasContext: !!context,
    // Existing methods
    hasShowScreen: !!(context?.showScreen),
    hasDismissScreen: !!(context?.dismissScreen),
    hasHasSeenScreen: !!(context?.hasSeenScreen),
    hasMarkScreenAsSeen: !!(context?.markScreenAsSeen),
    // New Phase 1 methods
    hasShowStory: !!(context?.showStory),
    hasHasCompleted: !!(context?.hasCompleted),
    hasIdentify: !!(context?.identify),
  });
  contextRef = context;
  logger.log('✅ Context set successfully');
  logger.separator();
}

/**
 * Snoopr - Main API for controlling screens
 *
 * @example
 * ```tsx
 * import { Snoopr } from 'react-native-snoopr';
 *
 * // Show a screen
 * Snoopr.showScreen('welcome-story', {
 *   onComplete: () => console.log('Completed!'),
 *   onDismiss: () => console.log('Dismissed'),
 * });
 *
 * // Dismiss current screen
 * Snoopr.dismissScreen();
 *
 * // Check if seen
 * const seen = await Snoopr.hasSeenScreen('welcome-story');
 * ```
 */
export const Snoopr = {
  /**
   * Show a story screen by ID
   *
   * @param storyId - The ID of the story to show
   * @param options - Optional callbacks and configuration
   * @returns Promise that resolves when the story is shown
   */
  showScreen: async (storyId: string, options?: ShowScreenOptions): Promise<void> => {
    logger.separator();
    logger.log('📱 Snoopr.showScreen() called');
    logger.log('Parameters:', { storyId, options });
    logger.log('Context status:', {
      hasContext: !!contextRef,
      hasShowScreenMethod: !!(contextRef?.showScreen),
    });

    if (!contextRef) {
      logger.error('❌ CRITICAL ERROR: SnooprProvider context not found!');
      logger.error('This means:');
      logger.error('1. Your app is NOT wrapped with <SnooprProvider>');
      logger.error('2. OR SnooprProvider failed to mount');
      logger.error('3. OR _setSnooprContext() was never called');
      logger.error('');
      logger.error('Expected setup:');
      logger.error('<SnooprProvider appId="..." storyVersion="v1">');
      logger.error('  <YourApp />');
      logger.error('</SnooprProvider>');
      logger.separator();
      throw new Error('SnooprProvider not found. Make sure your app is wrapped with <SnooprProvider>');
    }

    logger.log('✅ Context found, delegating to SnooprProvider.showScreen()');
    logger.separator();

    try {
      await contextRef.showScreen(storyId, options);
    } catch (error) {
      logger.error('❌ Error in showScreen:', error);
      throw error;
    }
  },

  /**
   * Dismiss the currently showing story
   */
  dismissScreen: (): void => {
    if (!contextRef) {
      logger.error(
        ' SnooprProvider not found. Make sure your app is wrapped with <SnooprProvider>'
      );
      return;
    }
    contextRef.dismissScreen();
  },

  /**
   * Check if a story has been seen by the user
   *
   * @param storyId - The ID of the story to check
   * @returns Promise that resolves to true if seen, false otherwise
   */
  hasSeenScreen: async (storyId: string): Promise<boolean> => {
    if (!contextRef) {
      logger.error(
        ' SnooprProvider not found. Make sure your app is wrapped with <SnooprProvider>'
      );
      return false;
    }
    return contextRef.hasSeenScreen(storyId);
  },

  /**
   * Mark a story as seen
   *
   * @param storyId - The ID of the story to mark as seen
   */
  markScreenAsSeen: async (storyId: string): Promise<void> => {
    if (!contextRef) {
      logger.error(
        ' SnooprProvider not found. Make sure your app is wrapped with <SnooprProvider>'
      );
      return;
    }
    return contextRef.markScreenAsSeen(storyId);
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
    // Could also trigger storys with screen_view trigger here
  },

  /**
   * Set user properties for targeting and analytics
   *
   * @param properties - User properties
   */
  setUserProperties: (properties: UserProperties): void => {
    // Use context-based implementation (Phase 1)
    if (contextRef) {
      contextRef.setUserProperties(properties);
    }
    // Also update targeting engine for backward compatibility
    targetingEngine.setUserProperties(properties);
  },

  /**
   * Identify user for targeting and analytics
   *
   * @param userId - Unique user identifier
   * @param properties - Optional user properties to set
   */
  identify: (userId: string, properties?: UserProperties): void => {
    // Use context-based implementation (Phase 1)
    if (contextRef) {
      contextRef.identify(userId, properties);
    }
    // Also update targeting engine for backward compatibility
    targetingEngine.identify(userId);
    if (properties) {
      targetingEngine.setUserProperties(properties);
    }
  },

  /**
   * Set user segments for targeting
   *
   * @param segments - Array of segment names
   */
  setUserSegments: (segments: string[]): void => {
    targetingEngine.setUserSegments(segments);
  },

  // ============================================================================
  // Phase 1: New Methods
  // ============================================================================

  /**
   * Show the live story for the current app and version.
   * By default, story only shows once (cached). Use showOnlyOnce: false to show every time.
   *
   * @param options - Optional configuration and callbacks
   * @returns Promise with story response data
   *
   * @example
   * ```tsx
   * // Basic usage - show once
   * const response = await Snoopr.showStory();
   *
   * // With callbacks
   * await Snoopr.showStory({
   *   onFinish: (response) => savePreferences(response.selections),
   *   onDismiss: () => console.log('Dismissed'),
   * });
   *
   * // Force show (for testing)
   * await Snoopr.showStory({ showOnlyOnce: false });
   * ```
   */
  showStory: async (options?: ShowStoryOptions): Promise<StoryResponse> => {
    if (!contextRef) {
      logger.error('SnooprProvider not found. Make sure your app is wrapped with <SnooprProvider>');
      return { completed: false, contentId: '', selections: {}, toggles: {} };
    }
    return contextRef.showStory(options);
  },

  /**
   * Check if content has been completed by the user.
   *
   * @param contentId - The content ID to check
   * @returns Promise that resolves to true if completed
   */
  hasCompleted: async (contentId: string): Promise<boolean> => {
    if (!contextRef) {
      logger.error('SnooprProvider not found.');
      return false;
    }
    return contextRef.hasCompleted(contentId);
  },

  /**
   * Reset completion state for content.
   * Useful for testing or allowing users to see content again.
   *
   * @param contentId - Optional content ID. If omitted, resets all completions.
   */
  resetCompleted: async (contentId?: string): Promise<void> => {
    if (!contextRef) {
      logger.error('SnooprProvider not found.');
      return;
    }
    return contextRef.resetCompleted(contentId);
  },

  /**
   * Reset all Snoopr user state (for logout).
   * Clears user ID, properties, and completion history.
   */
  reset: async (): Promise<void> => {
    if (!contextRef) {
      logger.error('SnooprProvider not found.');
      return;
    }
    return contextRef.resetUser();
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
      logger.error('SnooprProvider not initialized');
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
        logger.error('Integration test failed:', response.status, errorText);
        return { success: false, error: `HTTP ${response.status}` };
      }

      const result = await response.json();
      logger.log('Integration test successful:', result);
      return result;
    } catch (error) {
      logger.error('Integration test error:', error);
      return { success: false, error: String(error) };
    }
  },
};
