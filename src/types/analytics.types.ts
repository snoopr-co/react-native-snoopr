/**
 * Analytics types for tracking story events
 */

/**
 * Analytics event types
 */
export type EventType =
  // Story Events
  | 'story_viewed' // Story shown to user
  | 'story_dismissed' // User dismissed before completing
  | 'story_completed' // User reached last screen
  | 'story_skipped' // User clicked skip button
  // Screen Events
  | 'screen_viewed' // Individual screen viewed
  | 'screen_time' // Time spent on screen
  // Interaction Events
  | 'button_clicked' // Button interaction
  | 'element_clicked' // Any element clicked
  | 'element_interaction' // Data capture element interaction (selection, toggle)
  | 'swipe_gesture' // User swiped
  | 'link_clicked' // Link/CTA clicked
  // Error Events
  | 'story_error' // Error loading/rendering story
  | 'api_error'; // API request failed

/**
 * Base analytics event structure
 */
export interface AnalyticsEvent {
  // Event Identity
  event: EventType;
  eventId: string; // Unique event ID (UUID v4)

  // App Context
  appId: string; // App identifier from dashboard

  // Story Context (if applicable)
  storyId?: string; // Story identifier
  storyName?: string; // Human-readable story name
  storyVersion?: string; // Story version (e.g., "v1", "v2")

  // Screen Context (if applicable)
  screenIndex?: number; // 0-based screen index
  screenId?: string; // Unique screen identifier

  // Element Context (if applicable)
  elementId?: string; // Element identifier
  elementType?: string; // Element type (button, image, etc.)

  // User Context
  userId?: string; // Identified user ID (if set)
  deviceId: string; // Unique device identifier (AsyncStorage)
  sessionId: string; // Session identifier

  // Timing
  timestamp: number; // Client timestamp (Unix ms)
  serverTimestamp?: number; // Server timestamp (Unix ms) - added by Lambda

  // Device Info
  platform: 'ios' | 'android' | 'web';
  osVersion: string; // e.g., "iOS 17.2"
  appVersion: string; // Host app version
  sdkVersion: string; // Snoopr SDK version

  // Location (optional)
  country?: string; // ISO country code (from IP)
  region?: string; // Region/state
  city?: string; // City

  // Network
  ip?: string; // IP address (added by Lambda)
  userAgent?: string; // User agent (added by Lambda)

  // A/B Testing Context (Phase 4)
  experimentId?: string; // Experiment ID (if user is in an experiment)
  variantId?: string; // Variant ID assigned to user

  // Custom Properties
  properties?: Record<string, any>; // Additional event-specific data
}

/**
 * Analytics payload for tracking (subset of AnalyticsEvent)
 * Used by SDK before enrichment
 */
export interface AnalyticsPayload {
  event: EventType;
  storyId?: string;
  storyName?: string;
  storyVersion?: string;
  screenIndex?: number;
  screenId?: string;
  elementId?: string;
  elementType?: string;
  userId?: string;
  appVersion?: string;
  // A/B Testing Context (Phase 4)
  experimentId?: string;
  variantId?: string;
  properties?: Record<string, any>;
}

/**
 * Experiment assignment from CloudFront edge routing
 */
export interface ExperimentAssignment {
  experimentId: string;
  variantId: string;
}

/**
 * Analytics service configuration
 */
export interface AnalyticsConfig {
  appId: string;
  apiKey?: string;
  userId?: string;
  enabled?: boolean;
  debug?: boolean;
}
