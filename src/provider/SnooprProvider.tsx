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
import { SnooprContext } from './SnooprContext';
import { CarouselModal } from '../components/CarouselModal';
import { STATIC_CAROUSELS } from '../data/staticCarousels';
import { _setSnooprContext, _setSnooprConfig, Snoopr } from '../api/Snoopr';
import { ApiService } from '../services/ApiService';
import { AnalyticsService } from '../services/AnalyticsService';
import type { Carousel, ShowScreenOptions, CarouselResponses, ExperimentAssignment } from '../types';

const SEEN_SCREENS_KEY = '@snoopr:seen_screens';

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
   * Callback when any carousel finishes with collected response data.
   * This is called whenever a user completes a carousel, with all captured
   * selections and toggle values from data capture elements.
   *
   * @param responses - All collected user responses from the carousel
   *
   * @example
   * ```tsx
   * <SnooprProvider
   *   appId="app-xxx"
   *   apiKey="sk_live_xxx"
   *   onFinish={(responses) => {
   *     // Access selection values by element name (configured in admin)
   *     const interests = responses.selections['user_interests'];
   *     const plan = responses.selections['selected_plan'];
   *
   *     // Access toggle values
   *     const notifications = responses.toggles['notifications_enabled'];
   *
   *     // Send to your backend
   *     saveUserPreferences({ interests, plan, notifications });
   *   }}
   * >
   *   <App />
   * </SnooprProvider>
   * ```
   */
  onFinish?: (responses: CarouselResponses) => void;

  /**
   * Child components
   */
  children: ReactNode;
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
  onFinish: providerOnFinish,
  children,
}: SnooprProviderProps): JSX.Element {
  console.log('[Snoopr] ========================================');
  console.log('[Snoopr] SnooprProvider initializing...');
  console.log('[Snoopr] Configuration:', {
    appId,
    storyVersion,
    useStatic,
    enableAnalytics,
    devMode,
    hasApiKey: !!apiKey,
  });
  console.log('[Snoopr] ========================================');

  // Validate storyVersion format
  if (!/^v\d+$/.test(storyVersion)) {
    console.error(
      '[Snoopr] ❌ ERROR: Invalid storyVersion format. Must be v1, v2, v3, etc.'
    );
    console.error('[Snoopr] Received:', storyVersion);
    return <>{children}</>;
  }

  const [currentCarousel, setCurrentCarousel] = useState<Carousel | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [options, setOptions] = useState<ShowScreenOptions>({});
  // A/B Testing: Track current experiment assignment
  const [, setCurrentExperiment] = useState<ExperimentAssignment | null>(null);

  // Create API service instance (uses default config)
  const [apiService] = useState(() => {
    console.log('[Snoopr] Creating ApiService with default configuration');
    return new ApiService();
  });

  // Create Analytics service instance
  const analyticsRef = useRef<AnalyticsService>();

  useEffect(() => {
    console.log('[Snoopr] ✅ SnooprProvider mounted successfully');
    console.log('[Snoopr] Analytics enabled:', enableAnalytics);

    if (appId && enableAnalytics) {
      console.log('[Snoopr] Initializing AnalyticsService...');
      const analyticsService = new AnalyticsService({
        appId,
        apiKey,
        enabled: enableAnalytics,
        debug: analyticsDebug,
      });
      analyticsRef.current = analyticsService;

      // A/B Testing: Set visitor ID on API service for experiment assignment
      // Device ID is generated by AnalyticsService and used as visitor ID
      const deviceId = analyticsService.getDeviceId();
      if (deviceId) {
        apiService.setVisitorId(deviceId);
        console.log('[Snoopr] 🧪 A/B Testing: Visitor ID set on ApiService');
      }
    }

    return () => {
      console.log('[Snoopr] SnooprProvider unmounting...');
      analyticsRef.current?.cleanup();
    };
  }, [appId, apiKey, enableAnalytics, analyticsDebug, apiService]);

  if (!useStatic && !appId) {
    console.warn(
      '[Snoopr] ⚠️ WARNING: Missing appId. Please provide an appId to use the API. ' +
        'Get your credentials at https://dashboard.snoopr.io'
    );
  }

  const showScreen = useCallback(
    async (carouselId: string, showOptions?: ShowScreenOptions) => {
      console.log('[Snoopr] ========================================');
      console.log(`[Snoopr] 📱 showScreen() called`);
      console.log('[Snoopr] Parameters:', {
        carouselId,
        storyVersion,
        appId,
        useStatic,
        options: showOptions,
      });

      let carousel: Carousel | null = null;

      if (useStatic) {
        console.log('[Snoopr] 📦 Using static carousel data');
        // Phase 1: Use static data
        carousel = STATIC_CAROUSELS[carouselId] || null;

        if (!carousel) {
          console.error(
            `[Snoopr] ❌ ERROR: Carousel "${carouselId}" not found in static data`
          );
          console.log('[Snoopr] Available carousels:', Object.keys(STATIC_CAROUSELS));
          return;
        }
        console.log('[Snoopr] ✅ Static carousel loaded:', carousel.name);
      } else {
        console.log('[Snoopr] 🌐 Fetching live story from API...');

        // Phase 2: Fetch LIVE story for this version
        if (!appId || !storyVersion) {
          console.error('[Snoopr] ❌ ERROR: Cannot fetch story - missing required fields');
          console.error('[Snoopr] Required: appId and storyVersion');
          console.error('[Snoopr] Current values:', { appId, storyVersion });
          return;
        }

        console.log('[Snoopr] 📡 Fetching live story for:', {
          appId,
          storyVersion,
          apiBaseUrl: apiService.getBaseUrl(),
        });

        try {
          // Fetch live story (now returns FetchStoryResult with story + experiment)
          const result = await apiService.fetchLiveStory(appId, storyVersion);

          if (!result) {
            console.warn('[Snoopr] ⚠️ No live story found');
            console.warn(
              `[Snoopr] No live story found for version "${storyVersion}". ` +
              `Please publish a story with this version in the Snoopr dashboard.`
            );
            console.warn('[Snoopr] Steps to fix:');
            console.warn('[Snoopr] 1. Go to Snoopr dashboard');
            console.warn('[Snoopr] 2. Create a story for this app');
            console.warn('[Snoopr] 3. Set storyVersion to:', storyVersion);
            console.warn('[Snoopr] 4. Mark the story as "Live"');
            return; // Show nothing, app continues working
          }

          carousel = result.story;

          // A/B Testing: Store experiment assignment and set on analytics
          if (result.experiment) {
            console.log('[Snoopr] 🧪 A/B Testing: User assigned to experiment');
            console.log('[Snoopr]    Experiment ID:', result.experiment.experimentId);
            console.log('[Snoopr]    Variant ID:', result.experiment.variantId);
            setCurrentExperiment(result.experiment);
            analyticsRef.current?.setExperiment(result.experiment);
          } else {
            // Clear any previous experiment context
            setCurrentExperiment(null);
            analyticsRef.current?.setExperiment(null);
          }

          console.log('[Snoopr] ✅ Successfully fetched live story:', {
            id: carousel.id,
            name: carousel.name,
            screens: carousel.screens?.length || 0,
            isLive: carousel.isLive,
            storyVersion: carousel.storyVersion,
            experiment: result.experiment ? {
              experimentId: result.experiment.experimentId,
              variantId: result.experiment.variantId,
            } : null,
          });
        } catch (error) {
          console.error('[Snoopr] ❌ ERROR: Failed to fetch live story');
          console.error('[Snoopr] Error details:', error);
          console.error('[Snoopr] Stack:', error instanceof Error ? error.stack : 'N/A');
          return;
        }
      }

      // Track carousel viewed event (now includes storyVersion)
      analyticsRef.current?.track({
        event: 'carousel_viewed',
        carouselId: carousel.id,
        carouselName: carousel.name,
        carouselVersion: carousel.version,
        storyVersion: storyVersion, // NEW
        properties: {
          trigger: showOptions?.trigger || 'manual',
          screensCount: carousel.screens.length,
        },
      });

      setCurrentCarousel(carousel);
      setOptions(showOptions || {});
      setIsVisible(true);
    },
    [useStatic, appId, storyVersion, apiService]
  );

  const dismissScreen = useCallback(() => {
    console.log('[Snoopr] dismissScreen()');

    // Track carousel dismissed event
    if (currentCarousel) {
      analyticsRef.current?.track({
        event: 'carousel_dismissed',
        carouselId: currentCarousel.id,
        carouselName: currentCarousel.name,
        carouselVersion: currentCarousel.version,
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
    // Clear after animation
    setTimeout(() => {
      setCurrentCarousel(null);
      setOptions({});
    }, 300);
  }, [options, currentCarousel, storyVersion]);

  const handleComplete = useCallback((responses: CarouselResponses) => {
    console.log('[Snoopr] Carousel completed');
    console.log('[Snoopr] Collected responses:', responses);

    // Track carousel completed event with response summary
    if (currentCarousel) {
      analyticsRef.current?.track({
        event: 'carousel_completed',
        carouselId: currentCarousel.id,
        carouselName: currentCarousel.name,
        carouselVersion: currentCarousel.version,
        storyVersion: storyVersion,
        properties: {
          completed: true,
          screensCount: currentCarousel.screens.length,
          responsesCollected: {
            selectionFields: Object.keys(responses.selections).length,
            toggleFields: Object.keys(responses.toggles).length,
          },
        },
      });
    }

    setIsVisible(false);
    if (currentCarousel) {
      markScreenAsSeen(currentCarousel.id);
    }

    // Call provider-level onFinish (centralized handling)
    if (providerOnFinish) {
      providerOnFinish(responses);
    }

    // Call showScreen-level onFinish (per-call handling)
    if (options.onFinish) {
      options.onFinish(responses);
    }

    // Also call legacy onComplete for backward compatibility
    if (options.onComplete) {
      options.onComplete();
    }

    // Clear after animation
    setTimeout(() => {
      setCurrentCarousel(null);
      setOptions({});
    }, 300);
  }, [currentCarousel, options, storyVersion, providerOnFinish]);

  const hasSeenScreen = useCallback(async (carouselId: string) => {
    try {
      const seenScreens = await AsyncStorage.getItem(SEEN_SCREENS_KEY);
      if (!seenScreens) return false;

      const seenArray = JSON.parse(seenScreens) as string[];
      return seenArray.includes(carouselId);
    } catch (error) {
      console.error('[Snoopr] Error checking seen screens:', error);
      return false;
    }
  }, []);

  const markScreenAsSeen = useCallback(async (carouselId: string) => {
    try {
      const seenScreens = await AsyncStorage.getItem(SEEN_SCREENS_KEY);
      const seenArray = seenScreens ? (JSON.parse(seenScreens) as string[]) : [];

      if (!seenArray.includes(carouselId)) {
        seenArray.push(carouselId);
        await AsyncStorage.setItem(SEEN_SCREENS_KEY, JSON.stringify(seenArray));
        console.log(`[Snoopr] Marked "${carouselId}" as seen`);
      }
    } catch (error) {
      console.error('[Snoopr] Error marking screen as seen:', error);
    }
  }, []);

  const contextValue = useMemo(() => ({
    showScreen,
    dismissScreen,
    hasSeenScreen,
    markScreenAsSeen,
  }), [showScreen, dismissScreen, hasSeenScreen, markScreenAsSeen]);

  // Set the context reference IMMEDIATELY during render (not in useEffect)
  // This ensures the context is available before any child components mount
  useLayoutEffect(() => {
    console.log('[Snoopr] ========================================');
    console.log('[Snoopr] 🔧 Setting up context in useLayoutEffect...');
    console.log('[Snoopr] Context value:', {
      hasShowScreen: typeof showScreen === 'function',
      hasDismissScreen: typeof dismissScreen === 'function',
      hasHasSeenScreen: typeof hasSeenScreen === 'function',
      hasMarkScreenAsSeen: typeof markScreenAsSeen === 'function',
    });

    _setSnooprContext(contextValue);
    _setSnooprConfig({ appId, apiKey });

    console.log('[Snoopr] ✅ Context set up complete');
    console.log('[Snoopr] ========================================');

    return () => {
      console.log('[Snoopr] 🧹 Cleaning up context...');
      _setSnooprContext(null);
      _setSnooprConfig(null);
    };
  }, [contextValue, appId, apiKey]);

  // Dev mode: automatically test integration on initialization
  useEffect(() => {
    if (devMode) {
      console.log('[Snoopr] 🔧 Dev mode enabled - testing integration...');
      Snoopr.testIntegration().then((result) => {
        if (result.success) {
          if (result.alreadyIntegrated) {
            console.log('[Snoopr] ✅ SDK already integrated at:', result.integratedAt);
          } else {
            console.log('[Snoopr] ✅ Integration test successful!');
          }
        } else {
          console.error('[Snoopr] ❌ Integration test failed:', result.error);
        }
      });
    }
  }, [devMode]);

  const handleScreenChange = useCallback(
    (index: number) => {
      // Track screen viewed event
      if (currentCarousel) {
        const currentScreen = currentCarousel.screens[index];
        analyticsRef.current?.track({
          event: 'screen_viewed',
          carouselId: currentCarousel.id,
          carouselName: currentCarousel.name,
          carouselVersion: currentCarousel.version,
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
    [currentCarousel, options]
  );

  return (
    <SnooprContext.Provider value={contextValue}>
      {children}
      {currentCarousel && (
        <CarouselModal
          carousel={currentCarousel}
          visible={isVisible}
          onDismiss={dismissScreen}
          onComplete={handleComplete}
          onScreenChange={handleScreenChange}
          analytics={analyticsRef.current}
        />
      )}
    </SnooprContext.Provider>
  );
}
