import React, {
  type ReactNode,
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
  useLayoutEffect,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ColorSchemePreference, ActiveMode } from '../types/theme';
import { SnooprContext } from './SnooprContext';
import { FontProvider } from '../contexts/FontContext';
import { FontLoadResult } from '../utils/fontLoader';
import { StoryModal } from '../components/StoryModal';
import { STATIC_STORIES } from '../data/staticStories';
import { _setSnooprContext, _setSnooprConfig, Snoopr } from '../api/Snoopr';
import { ApiService } from '../services/ApiService';
import { AnalyticsService } from '../services/AnalyticsService';
import type {
  Story,
  ShowScreenOptions,
  StoryResponses,
  ExperimentAssignment,
  ShowStoryOptions,
  StoryResponse,
  UserProperties,
} from '../types';
import { logger, setDevMode } from '../utils/logger';

// Storage keys
const SEEN_SCREENS_KEY = '@snoopr:seen_screens';
const COMPLETED_KEY = '@snoopr:completed';
const USER_ID_KEY = '@snoopr:user_id';
const USER_PROPERTIES_KEY = '@snoopr:user_properties';

export interface SnooprProviderProps {
  /**
   * API key from Snoopr dashboard (required)
   */
  apiKey: string;

  /**
   * App ID from Snoopr dashboard (required)
   */
  appId: string;

  /**
   * Story version to display - e.g., "v1", "v2", "v3"
   * Specify which version of the story to show to users
   * @default "v1"
   */
  storyVersion?: string;

  /**
   * Use static embedded data instead of remote fetch (Phase 1)
   * @default false
   */
  useStatic?: boolean;

  /**
   * Enable analytics tracking
   * @default true
   */
  enableAnalytics?: boolean;

  /**
   * Enable debug logging for analytics
   * @default false
   */
  analyticsDebug?: boolean;

  /**
   * Enable development mode to verify SDK integration.
   * When true, sends a ping to Snoopr backend on initialization to confirm setup.
   * Set to false (or omit) in production to prevent unnecessary network calls.
   * @default false
   */
  devMode?: boolean;

  /**
   * Child components
   */
  children: ReactNode;

  /**
   * Whether to load Snoopr fonts automatically (default: true)
   */
  loadFonts?: boolean;

  /**
   * Prefix for font family names (default: 'Snoopr-')
   */
  fontFamilyPrefix?: string;

  /**
   * Callback when fonts finish loading
   */
  onFontsLoaded?: (result: FontLoadResult) => void;

  /**
   * Color scheme preference
   * - 'light': Always use light mode
   * - 'dark': Always use dark mode
   * - 'system': Follow device color scheme (default)
   */
  colorScheme?: ColorSchemePreference;

  /**
   * Callback when color scheme changes
   */
  onColorSchemeChange?: (mode: ActiveMode) => void;
}

/**
 * SnooprProvider - Root provider for the Snoopr SDK
 *
 * Wrap your app with this provider to enable Snoopr functionality.
 *
 * @example
 * ```tsx
 * import { SnooprProvider } from 'react-native-snoopr';
 *
 * export default function App() {
 *   return (
 *     <SnooprProvider
 *       appId="app-xxx"
 *       apiKey="sk_live_xxx"
 *       devMode={true} // Enable during development to verify integration
 *     >
 *       <YourApp />
 *     </SnooprProvider>
 *   );
 * }
 * ```
 */
export function SnooprProvider({
  apiKey,
  appId,
  storyVersion = 'v1',
  useStatic = false,
  enableAnalytics = true,
  analyticsDebug = false,
  devMode = false,
  loadFonts = true,
  fontFamilyPrefix = 'Snoopr-',
  colorScheme = 'system',
  onFontsLoaded,
  onColorSchemeChange,
  children,
}: SnooprProviderProps): JSX.Element {
  // Configure logger based on devMode
  setDevMode(devMode);

  logger.separator();
  logger.log('SnooprProvider initializing...');
  logger.log('Configuration:', {
    appId,
    storyVersion,
    useStatic,
    enableAnalytics,
    devMode,
    hasApiKey: !!apiKey,
  });
  logger.separator();

  // Validate storyVersion format
  if (!/^v\d+$/.test(storyVersion)) {
    logger.error(
      '❌ ERROR: Invalid storyVersion format. Must be v1, v2, v3, etc.'
    );
    logger.error('Received:', storyVersion);
    return <>{children}</>;
  }

  const [currentStory, setCurrentStory] = useState<Story | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [options, setOptions] = useState<ShowScreenOptions>({});
  // A/B Testing: Track current experiment assignment
  const [, setCurrentExperiment] = useState<ExperimentAssignment | null>(null);

  // Create API service instance (uses default config)
  const [apiService] = useState(() => {
    logger.log('Creating ApiService with default configuration');
    return new ApiService();
  });

  // Create Analytics service instance
  const analyticsRef = useRef<AnalyticsService>();

  // User context refs (for targeting - Phase 2+)
  const userIdRef = useRef<string | null>(null);
  const userPropertiesRef = useRef<UserProperties>({});

  // Track timeouts for cleanup on unmount
  const cleanupTimeoutsRef = useRef<Set<NodeJS.Timeout>>(new Set());

  useEffect(() => {
    logger.log('✅ SnooprProvider mounted successfully');
    logger.log('Analytics enabled:', enableAnalytics);

    if (appId && enableAnalytics) {
      logger.log('Initializing AnalyticsService...');
      const analyticsService = new AnalyticsService({
        appId,
        apiKey,
        enabled: enableAnalytics,
        debug: analyticsDebug,
      });
      analyticsRef.current = analyticsService;

      // A/B Testing: Set visitor ID on API service for experiment assignment
      // Device ID is generated by AnalyticsService and used as visitor ID
      analyticsService.waitForInitialization().then(() => {
        const deviceId = analyticsService.getDeviceId();
        if (deviceId) {
          apiService.setVisitorId(deviceId);
          logger.log('🧪 A/B Testing: Visitor ID set on ApiService');
        }
      });
    }

    return () => {
      logger.log('SnooprProvider unmounting...');
      analyticsRef.current?.cleanup();
      // Clear any pending timeouts to prevent state updates after unmount
      cleanupTimeoutsRef.current.forEach((timeoutId) => clearTimeout(timeoutId));
      cleanupTimeoutsRef.current.clear();
    };
  }, [appId, apiKey, enableAnalytics, analyticsDebug, apiService]);

  if (!useStatic && !appId) {
    logger.warn(
      '⚠️ WARNING: Missing appId. Please provide an appId to use the API. ' +
        'Get your credentials at https://dashboard.snoopr.io'
    );
  }

  const showScreen = useCallback(
    async (storyId: string, showOptions?: ShowScreenOptions) => {
      logger.separator();
      logger.log('📱 showScreen() called');
      logger.log('Parameters:', {
        storyId,
        storyVersion,
        appId,
        useStatic,
        options: showOptions,
      });

      let story: Story | null = null;

      if (useStatic) {
        logger.log('📦 Using static story data');
        // Phase 1: Use static data
        story = STATIC_STORIES[storyId] || null;

        if (!story) {
          logger.error(
            `❌ ERROR: Story "${storyId}" not found in static data`
          );
          logger.log('Available storys:', Object.keys(STATIC_STORIES));
          return;
        }
        logger.log('✅ Static story loaded:', story.name);
      } else {
        logger.log('🌐 Fetching live story from API...');

        // Phase 2: Fetch LIVE story for this version
        if (!appId || !storyVersion) {
          logger.error('❌ ERROR: Cannot fetch story - missing required fields');
          logger.error('Required: appId and storyVersion');
          logger.error('Current values:', { appId, storyVersion });
          return;
        }

        logger.log('📡 Fetching live story for:', {
          appId,
          storyVersion,
          apiBaseUrl: apiService.getBaseUrl(),
        });

        try {
          // Fetch live story (now returns FetchStoryResult with story + experiment)
          const result = await apiService.fetchLiveStory(appId, storyVersion);

          if (!result) {
            logger.warn('⚠️ No live story found');
            logger.warn(
              `No live story found for version "${storyVersion}". ` +
              `Please publish a story with this version in the Snoopr dashboard.`
            );
            logger.warn('Steps to fix:');
            logger.warn('1. Go to Snoopr dashboard');
            logger.warn('2. Create a story for this app');
            logger.warn('3. Set storyVersion to:', storyVersion);
            logger.warn('4. Mark the story as "Live"');
            return; // Show nothing, app continues working
          }

          story = result.story;

          // A/B Testing: Store experiment assignment and set on analytics
          if (result.experiment) {
            logger.log('🧪 A/B Testing: User assigned to experiment');
            logger.log('   Experiment ID:', result.experiment.experimentId);
            logger.log('   Variant ID:', result.experiment.variantId);
            setCurrentExperiment(result.experiment);
            analyticsRef.current?.setExperiment(result.experiment);
          } else {
            // Clear any previous experiment context
            setCurrentExperiment(null);
            analyticsRef.current?.setExperiment(null);
          }

          logger.log('✅ Successfully fetched live story:', {
            id: story.id,
            name: story.name,
            screens: story.screens?.length || 0,
            isLive: story.isLive,
            storyVersion: story.storyVersion,
            experiment: result.experiment ? {
              experimentId: result.experiment.experimentId,
              variantId: result.experiment.variantId,
            } : null,
          });
        } catch (error) {
          logger.error('❌ ERROR: Failed to fetch live story');
          logger.error('Error details:', error);
          logger.error('Stack:', error instanceof Error ? error.stack : 'N/A');
          return;
        }
      }

      // Track story viewed event (now includes storyVersion)
      analyticsRef.current?.track({
        event: 'story_viewed',
        storyId: story.id,
        storyName: story.name,
        storyVersion: storyVersion, // NEW
        properties: {
          trigger: showOptions?.trigger || 'manual',
          screensCount: story.screens.length,
        },
      });

      setCurrentStory(story);
      setOptions(showOptions || {});
      setIsVisible(true);
    },
    [useStatic, appId, storyVersion, apiService]
  );

  const dismissScreen = useCallback(() => {
    logger.log('dismissScreen()');

    // Track story dismissed event
    if (currentStory) {
      analyticsRef.current?.track({
        event: 'story_dismissed',
        storyId: currentStory.id,
        storyName: currentStory.name,
        storyVersion: storyVersion, // NEW
        properties: {
          dismissed: true,
        },
      });
    }

    setIsVisible(false);
    if (options.onDismiss) {
      options.onDismiss();
    }
    // Clear after animation (with cleanup tracking)
    const timeoutId = setTimeout(() => {
      cleanupTimeoutsRef.current.delete(timeoutId);
      setCurrentStory(null);
      setOptions({});
    }, 300);
    cleanupTimeoutsRef.current.add(timeoutId);
  }, [options, currentStory, storyVersion]);

  const handleComplete = useCallback((responses: StoryResponses) => {
    logger.log('Story completed');
    logger.log('Collected responses:', responses);

    // Track story completed event with response summary
    if (currentStory) {
      analyticsRef.current?.track({
        event: 'story_completed',
        storyId: currentStory.id,
        storyName: currentStory.name,
        storyVersion: storyVersion,
        properties: {
          completed: true,
          screensCount: currentStory.screens.length,
          responsesCollected: {
            selectionFields: Object.keys(responses.selections).length,
            toggleFields: Object.keys(responses.toggles).length,
          },
        },
      });
    }

    setIsVisible(false);
    if (currentStory) {
      markScreenAsSeen(currentStory.id);
    }

    // Call showScreen-level onFinish (per-call handling)
    if (options.onFinish) {
      options.onFinish(responses);
    }

    // Also call legacy onComplete for backward compatibility
    if (options.onComplete) {
      options.onComplete();
    }

    // Clear after animation (with cleanup tracking)
    const timeoutId = setTimeout(() => {
      cleanupTimeoutsRef.current.delete(timeoutId);
      setCurrentStory(null);
      setOptions({});
    }, 300);
    cleanupTimeoutsRef.current.add(timeoutId);
  }, [currentStory, options, storyVersion]);

  const hasSeenScreen = useCallback(async (storyId: string) => {
    try {
      const seenScreens = await AsyncStorage.getItem(SEEN_SCREENS_KEY);
      if (!seenScreens) return false;

      const seenArray = JSON.parse(seenScreens) as string[];
      return seenArray.includes(storyId);
    } catch (error) {
      logger.error('Error checking seen screens:', error);
      return false;
    }
  }, []);

  const markScreenAsSeen = useCallback(async (storyId: string) => {
    try {
      const seenScreens = await AsyncStorage.getItem(SEEN_SCREENS_KEY);
      const seenArray = seenScreens ? (JSON.parse(seenScreens) as string[]) : [];

      if (!seenArray.includes(storyId)) {
        seenArray.push(storyId);
        await AsyncStorage.setItem(SEEN_SCREENS_KEY, JSON.stringify(seenArray));
        logger.log(`Marked "${storyId}" as seen`);
      }
    } catch (error) {
      logger.error('Error marking screen as seen:', error);
    }
  }, []);

  // ============================================================================
  // Phase 1: New Methods - Completion Tracking
  // ============================================================================

  const hasCompleted = useCallback(async (contentId: string): Promise<boolean> => {
    try {
      const data = await AsyncStorage.getItem(COMPLETED_KEY);
      if (!data) return false;
      const completed = JSON.parse(data) as string[];
      return completed.includes(contentId);
    } catch (error) {
      logger.error('Error checking completion:', error);
      return false;
    }
  }, []);

  const markCompleted = useCallback(async (contentId: string): Promise<void> => {
    try {
      const data = await AsyncStorage.getItem(COMPLETED_KEY);
      const completed = data ? (JSON.parse(data) as string[]) : [];
      if (!completed.includes(contentId)) {
        completed.push(contentId);
        await AsyncStorage.setItem(COMPLETED_KEY, JSON.stringify(completed));
        logger.log(`Marked "${contentId}" as completed`);
      }
    } catch (error) {
      logger.error('Error marking completed:', error);
    }
  }, []);

  const resetCompleted = useCallback(async (contentId?: string): Promise<void> => {
    try {
      if (contentId) {
        const data = await AsyncStorage.getItem(COMPLETED_KEY);
        const completed = data ? (JSON.parse(data) as string[]) : [];
        const filtered = completed.filter(id => id !== contentId);
        await AsyncStorage.setItem(COMPLETED_KEY, JSON.stringify(filtered));
        logger.log(`Reset completion for "${contentId}"`);
      } else {
        await AsyncStorage.removeItem(COMPLETED_KEY);
        logger.log('Reset all completions');
      }
    } catch (error) {
      logger.error('Error resetting completed:', error);
    }
  }, []);

  // ============================================================================
  // Phase 1: New Methods - User Context
  // ============================================================================

  const identify = useCallback((userId: string, properties?: UserProperties): void => {
    userIdRef.current = userId;
    AsyncStorage.setItem(USER_ID_KEY, userId).catch((error) => {
      logger.error('Error storing user ID:', error);
    });

    if (properties) {
      userPropertiesRef.current = { ...userPropertiesRef.current, ...properties };
      AsyncStorage.setItem(USER_PROPERTIES_KEY, JSON.stringify(userPropertiesRef.current)).catch((error) => {
        logger.error('Error storing user properties:', error);
      });
    }

    // Update services
    apiService.setUserId(userId);
    analyticsRef.current?.setUserId(userId);

    logger.log('User identified:', userId);
  }, [apiService]);

  const setUserProperties = useCallback((properties: UserProperties): void => {
    userPropertiesRef.current = { ...userPropertiesRef.current, ...properties };
    AsyncStorage.setItem(USER_PROPERTIES_KEY, JSON.stringify(userPropertiesRef.current)).catch((error) => {
      logger.error('Error storing user properties:', error);
    });
    logger.log('User properties updated:', properties);
  }, []);

  const resetUser = useCallback(async (): Promise<void> => {
    userIdRef.current = null;
    userPropertiesRef.current = {};

    // Update services
    apiService.setUserId(null);
    analyticsRef.current?.setUserId(null);

    await AsyncStorage.multiRemove([USER_ID_KEY, USER_PROPERTIES_KEY, COMPLETED_KEY]);
    logger.log('User reset');
  }, [apiService]);

  // ============================================================================
  // Phase 1: New Methods - Show Story
  // ============================================================================

  const showStory = useCallback(async (storyOptions?: ShowStoryOptions): Promise<StoryResponse> => {
    const { showOnlyOnce = true, onFinish, onDismiss } = storyOptions || {};

    // Generate content ID for this story
    const contentId = `story:${appId}:${storyVersion}`;

    logger.separator();
    logger.log('📖 showStory() called');
    logger.log('Content ID:', contentId);
    logger.log('Options:', { showOnlyOnce });

    // Check completion (if showOnlyOnce)
    if (showOnlyOnce) {
      const completed = await hasCompleted(contentId);
      if (completed) {
        logger.log('Story already completed, skipping');
        return { completed: true, contentId, selections: {}, toggles: {} };
      }
    }

    // Fetch live story using existing API service
    if (!appId || !storyVersion) {
      logger.error('❌ ERROR: Cannot fetch story - missing appId or storyVersion');
      return { completed: false, contentId, selections: {}, toggles: {} };
    }

    try {
      const result = await apiService.fetchLiveStory(appId, storyVersion);

      if (!result?.story) {
        logger.log('No live story found');
        return { completed: false, contentId, selections: {}, toggles: {} };
      }

      const story = result.story;

      // Handle A/B testing experiment assignment
      if (result.experiment) {
        setCurrentExperiment(result.experiment);
        analyticsRef.current?.setExperiment(result.experiment);
      }

      logger.log('✅ Story fetched:', story.name);

      // Show story and wait for response
      return new Promise((resolve) => {
        const handleFinish = async (responses: StoryResponses) => {
          // Mark as completed
          if (showOnlyOnce) {
            await markCompleted(contentId);
          }

          const response: StoryResponse = {
            completed: true,
            contentId,
            selections: responses.selections,
            toggles: responses.toggles,
          };

          onFinish?.(response);
          resolve(response);
        };

        const handleDismiss = () => {
          onDismiss?.();
          resolve({ completed: false, contentId, selections: {}, toggles: {} });
        };

        // Track story viewed event
        analyticsRef.current?.track({
          event: 'story_viewed',
          storyId: story.id,
          storyName: story.name,
          storyVersion: storyVersion,
          properties: {
            trigger: 'showStory',
            screensCount: story.screens.length,
          },
        });

        // Set up the story display
        setCurrentStory(story);
        setOptions({
          onFinish: handleFinish,
          onDismiss: handleDismiss,
        });
        setIsVisible(true);
      });
    } catch (error) {
      logger.error('❌ ERROR: Failed to fetch story:', error);
      return { completed: false, contentId, selections: {}, toggles: {} };
    }
  }, [appId, storyVersion, apiService, hasCompleted, markCompleted]);

  const contextValue = useMemo(() => ({
    // Existing methods
    showScreen,
    dismissScreen,
    hasSeenScreen,
    markScreenAsSeen,
    // New Phase 1 methods
    showStory,
    hasCompleted,
    resetCompleted,
    identify,
    setUserProperties,
    resetUser,
  }), [
    showScreen,
    dismissScreen,
    hasSeenScreen,
    markScreenAsSeen,
    showStory,
    hasCompleted,
    resetCompleted,
    identify,
    setUserProperties,
    resetUser,
  ]);

  // Set the context reference IMMEDIATELY during render (not in useEffect)
  // This ensures the context is available before any child components mount
  useLayoutEffect(() => {
    logger.separator();
    logger.log('🔧 Setting up context in useLayoutEffect...');
    logger.log('Context value:', {
      hasShowScreen: typeof showScreen === 'function',
      hasDismissScreen: typeof dismissScreen === 'function',
      hasHasSeenScreen: typeof hasSeenScreen === 'function',
      hasMarkScreenAsSeen: typeof markScreenAsSeen === 'function',
    });

    _setSnooprContext(contextValue);
    _setSnooprConfig({ appId, apiKey });

    logger.log('✅ Context set up complete');
    logger.separator();

    return () => {
      logger.log('🧹 Cleaning up context...');
      _setSnooprContext(null);
      _setSnooprConfig(null);
    };
  }, [contextValue, appId, apiKey]);

  // Dev mode: automatically test integration on initialization
  useEffect(() => {
    if (devMode) {
      logger.log('🔧 Dev mode enabled - testing integration...');
      Snoopr.testIntegration().then((result) => {
        if (result.success) {
          if (result.alreadyIntegrated) {
            logger.log('✅ SDK already integrated at:', result.integratedAt);
          } else {
            logger.log('✅ Integration test successful!');
          }
        } else {
          logger.error('❌ Integration test failed:', result.error);
        }
      }).catch((error) => {
        logger.error('❌ Integration test error:', error);
      });
    }
  }, [devMode]);

  const handleScreenChange = useCallback(
    (index: number) => {
      // Track screen viewed event
      if (currentStory) {
        const currentScreen = currentStory.screens[index];
        analyticsRef.current?.track({
          event: 'screen_viewed',
          storyId: currentStory.id,
          storyName: currentStory.name,
          screenIndex: index,
          screenId: currentScreen?.id || `screen_${index}`,
          properties: {
            screenTitle: currentScreen?.id,
          },
        });
      }

      // Call user's onScreenChange callback
      if (options.onScreenChange) {
        options.onScreenChange(index);
      }
    },
    [currentStory, options]
  );

  return (
    <SnooprContext.Provider value={contextValue}>
      <FontProvider
        loadFonts={loadFonts}
        fontFamilyPrefix={fontFamilyPrefix}
        onFontsLoaded={onFontsLoaded}
      >
        {children}
        {currentStory && (
          <StoryModal
            story={currentStory}
            visible={isVisible}
            onDismiss={dismissScreen}
            onComplete={handleComplete}
            onScreenChange={handleScreenChange}
            analytics={analyticsRef.current}
            colorSchemePreference={colorScheme}
            onColorSchemeChange={onColorSchemeChange}
          />
        )}
      </FontProvider>
    </SnooprContext.Provider>
  );
}
