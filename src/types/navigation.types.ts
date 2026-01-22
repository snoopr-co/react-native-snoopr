/**
 * Navigation configuration types for carousel behavior
 */

/**
 * Auto-advance configuration
 */
export interface AutoAdvanceConfig {
  /** Enable auto-advance */
  enabled: boolean;
  /** Duration in seconds per screen */
  duration: number;
  /** Pause auto-advance when user touches screen */
  pauseOnTouch: boolean;
}

/**
 * Navigation configuration for carousel
 */
export interface NavigationConfig {
  // Swipe gesture
  /** Enable swipe gesture */
  swipeEnabled: boolean;
  /** Swipe direction */
  swipeDirection: 'horizontal' | 'vertical' | 'both';

  // Skip button
  /** Show skip button */
  showSkipButton: boolean;
  /** Skip button position */
  skipButtonPosition: 'top-left' | 'top-right' | 'bottom';
  /** Skip button text */
  skipButtonText: string;
  /** Skip button color (pre-applied from theme) */
  skipButtonColor?: string;

  // Progress indicator
  /** Show progress indicator */
  showProgressIndicator: boolean;
  /** Progress indicator position */
  progressPosition: 'top' | 'bottom';

  // Auto-advance
  /** Auto-advance configuration */
  autoAdvance?: AutoAdvanceConfig;

  // Completion behavior
  /** Auto-dismiss on completion */
  dismissOnComplete: boolean;
  /** Show close button */
  closeButtonEnabled: boolean;
  /** Close button color (pre-applied from theme) */
  closeButtonColor?: string;
}
