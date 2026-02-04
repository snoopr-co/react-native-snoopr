import type { CanvasElement } from './elements';
import type { StoryTrigger, TriggerType } from './trigger.types';
import type { TargetingRules } from './targeting.types';
import type { NavigationConfig } from './navigation.types';
import { ThemeMode, ThemeOverrides } from './theme';

/**
 * A single screen in a story
 */
export interface Screen {
  id: string;
  name: string;
  order: number;
  canvas: {
    backgroundColor?: string;
    backgroundColorLight?: string;
    backgroundColorDark?: string;
    backgroundImage?: string;
  };
  elements: CanvasElement[];

  // Theme overrides for this screen
  themeOverrides?: ThemeOverrides;
  themeOverridesLight?: ThemeOverrides;
  themeOverridesDark?: ThemeOverrides;
}

/**
 * Complete story configuration
 */
export interface Story {
  id: string;
  name: string;
  description?: string;
  status: 'draft' | 'active' | 'paused' | 'archived';
  screens: Screen[];
  version: number;
  appId: string;
  storyVersion: string; // Story version (v1, v2, v3, etc.)
  isLive: boolean; // Whether this is the live story
  trigger?: StoryTrigger;
  targeting?: TargetingRules;
  navigation?: NavigationConfig;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;

  // Theme configuration
  themeMode?: ThemeMode;
  lightThemeId?: string;
  darkThemeId?: string;
}

/**
 * Collected responses from data capture elements
 * Key is the element's `name` field (variable name)
 */
export interface StoryResponses {
  /**
   * Selections from select-list, card-select, bubble-picker, checkbox-list, image-select-grid
   * Each key is the element's name, value is array of selected values
   */
  selections: Record<string, string[]>;

  /**
   * Toggle values from toggle and toggle-list elements
   * Each key is the element's name, value is the toggle state(s)
   */
  toggles: Record<string, boolean | Record<string, boolean>>;
}

/**
 * User properties for targeting and analytics
 */
export interface UserProperties {
  [key: string]: string | number | boolean | string[];
}

/**
 * Options for showing a story
 */
export interface ShowStoryOptions {
  /**
   * If true (default), story only shows once per app.
   * If false, story shows every time this is called.
   * @default true
   */
  showOnlyOnce?: boolean;

  /**
   * Callback when story completes
   */
  onFinish?: (response: StoryResponse) => void;

  /**
   * Callback when story is dismissed
   */
  onDismiss?: () => void;
}

/**
 * Response from showing a story
 */
export interface StoryResponse {
  /** Whether the story was completed (not dismissed) */
  completed: boolean;
  /** Content ID for this story */
  contentId: string;
  /** Selection values from data capture elements */
  selections: Record<string, string[]>;
  /** Toggle values from toggle elements */
  toggles: Record<string, boolean | Record<string, boolean>>;
}

/**
 * Options for showing a screen
 */
export interface ShowScreenOptions {
  /**
   * How the story was triggered (for analytics tracking)
   * @default 'manual'
   */
  trigger?: TriggerType;

  /**
   * Callback when user completes the story (legacy - no response data)
   * @deprecated Use onFinish instead to receive captured response data
   */
  onComplete?: () => void;

  /**
   * Callback when story finishes with all captured response data
   * This is the recommended way to receive user input from data capture elements
   *
   * @param responses - All collected user responses from selection and input elements
   *
   * @example
   * ```tsx
   * Snoopr.showScreen('onboarding', {
   *   onFinish: (responses) => {
   *     // Access selection values by element name
   *     const interests = responses.selections['user_interests'];
   *     const plan = responses.selections['selected_plan'];
   *
   *     // Access toggle values by element name
   *     const notifications = responses.toggles['notifications_enabled'];
   *     const darkMode = responses.toggles['dark_mode'];
   *
   *     // Send to your backend
   *     saveUserPreferences({ interests, plan, notifications, darkMode });
   *   }
   * });
   * ```
   */
  onFinish?: (responses: StoryResponses) => void;

  /**
   * Callback when user dismisses the story
   */
  onDismiss?: () => void;

  /**
   * Callback when screen changes
   * @param index - The index of the current screen
   */
  onScreenChange?: (index: number) => void;
}
