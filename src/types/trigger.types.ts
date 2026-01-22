/**
 * Trigger types for automatic carousel display
 */
export type TriggerType =
  | 'first_open' // First app launch
  | 'screen_view' // When user views specific screen
  | 'event' // Custom event fired
  | 'app_update' // App version changed
  | 'time_based' // After X days/hours
  | 'manual'; // Explicit Snoopr.showScreen()

/**
 * Frequency control for carousel displays
 */
export interface FrequencyConfig {
  /** Maximum number of times to show this carousel */
  maxImpressions?: number;
  /** Cooldown period in hours between shows */
  cooldownPeriod?: number;
  /** Don't show again if user dismissed */
  respectDismissal?: boolean;
  /** Only show once per app session */
  showOncePerSession?: boolean;
}

/**
 * Trigger configuration for when to show a carousel
 */
export interface CarouselTrigger {
  /** Type of trigger */
  type: TriggerType;

  /** For 'screen_view' trigger: which screen to watch */
  screenName?: string;

  /** For 'event' trigger: which event to watch */
  eventName?: string;
  /** For 'event' trigger: required event properties */
  eventProperties?: Record<string, unknown>;

  /** For 'time_based' trigger: delay in milliseconds */
  delay?: number;

  /** For 'app_update' trigger: minimum app version */
  minVersion?: string;
  /** For 'app_update' trigger: maximum app version */
  maxVersion?: string;

  /** Frequency control */
  frequency: FrequencyConfig;
}

/**
 * Default frequency config
 */
export const DEFAULT_FREQUENCY: FrequencyConfig = {
  maxImpressions: undefined, // No limit
  cooldownPeriod: undefined, // No cooldown
  respectDismissal: true, // Respect dismissals
  showOncePerSession: false, // Can show multiple times
};
