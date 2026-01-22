/**
 * Targeting types for showing carousels to specific user segments
 */

/**
 * Device targeting configuration
 */
export interface DeviceTargeting {
  /** Target specific platform */
  platform?: 'ios' | 'android';
  /** Minimum OS version required */
  minOSVersion?: string;
  /** Maximum OS version allowed */
  maxOSVersion?: string;
  /** Target specific device type */
  deviceType?: 'phone' | 'tablet';
}

/**
 * Behavioral targeting configuration
 */
export interface BehaviorTargeting {
  /** Minimum number of app sessions */
  minSessionCount?: number;
  /** Minimum number of screen views */
  minScreenViews?: number;
  /** User must have completed this carousel */
  hasCompletedCarousel?: string;
  /** User must NOT have completed this carousel */
  hasNotCompletedCarousel?: string;
}

/**
 * Targeting rules for showing carousels
 */
export interface TargetingRules {
  /** User segments (admin-defined groups) */
  segments?: string[];

  /** User properties that must match */
  userProperties?: Record<string, unknown>;

  /** Device targeting rules */
  device?: DeviceTargeting;

  /** Behavioral targeting rules */
  behavior?: BehaviorTargeting;

  /** Percentage rollout (0-100) for A/B testing */
  percentage?: number;
}
